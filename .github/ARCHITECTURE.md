# System Architecture

High-level system design and component interactions for Balkonkonzert.

## 🎯 Project Vision

Balkonkonzert is a mobile app that displays when different bird species sing on a balcony, relative to sunrise. It provides:

- **Real-time timeline** of birds singing throughout the morning
- **Intelligent notifications** when birds start singing
- **Beautiful visualization** with dawn-gradient color-coded timeline
- **Educational content** with bird facts and images
- **Google authentication** — personalized greeting, per-user data
- **Feeding station tracking** — cloud-synced via Firestore with local fallback
- **Dark mode** — full MD3 Material Design light/dark theme

## 📊 System Components

### 1. **Data Layer** (Single Source of Truth)

**File:** `data/birdTimeline.ts`

```
BirdTimeline Data
├── 18 Bird Species
│   ├── Name (German)
│   ├── Offset (minutes relative to sunrise)
│   ├── Image filename
│   └── Description (interesting fact)
└── Static (doesn't change at runtime)
```

**Responsibility:**

- Define all bird data
- Ensure data consistency
- Easy to add/remove birds

**Not responsible for:**

- Calculations (done in libs/timeline.ts)
- UI rendering (done in screens)

### 2. **Business Logic Layer**

#### **Timeline Logic** (`libs/timeline.tsx`)

Purpose: Transform raw bird data into UI-ready timeline items.

```typescript
Input:  birdTimeline (raw data)
   ↓
Process:
  ├─ Get today's sunrise via suncalc
  ├─ For each bird:
  │  ├─ Calculate singing time
  │  ├─ Determine status (past/current/future)
  │  ├─ Calculate line color (7-stop dawn gradient)
  │  ├─ Calculate icon color (traffic light: red/orange/green)
  │  └─ Render description with image
  └─ Return sorted array
   ↓
Output: TimelineItem[] (ready for UI)
```

**Key Algorithms:**

- **Dawn gradient**: 7-stop interpolation from near-black (−80 min) → bright yellow (sunrise) → light yellow (+10 min)
- **Traffic-light icons**: 🔴 future · 🟠 currently singing · 🟢 past
- **Status calculation**: Compare current time with bird singing time
- **Night detection**: `getDusk()` from suncalc, shows night message when past civil dusk
- **Image fallback**: Check if image available, show placeholder if not

#### **Sunrise / Dusk Calculation** (`libs/sun.ts`)

Purpose: Get accurate sunrise and dusk times for Potsdam, Germany.

```typescript
Input:  Today's date
   ↓
Algorithm:
  ├─ Use suncalc library
  ├─ Apply coordinates (52.39°N, 13.07°E — Potsdam-Babelsberg)
  └─ Return Date objects for sunrise, dusk, tomorrow's sunrise
   ↓
Exports: getSunrise(), getDusk(), getTomorrowSunrise()
```

Output: Today's sunrise time

```

**Why Accurate Sunrise:**

- Bird offsets are relative to sunrise
- Seasonal variations important (20+ minute difference)
- suncalc provides ±1 minute accuracy

#### **Notification System** (`libs/notifications.ts`)

Purpose: Schedule and manage local notifications.

```

User toggles in Settings
↓
requestNotificationPermissions()
├─ Android: Create notification channel
└─ iOS: Request user permission
↓
scheduleNotifications()
├─ Get all birds (future only)
├─ Group by 10-minute intervals
├─ For each group:
│ └─ Schedule with TIME_INTERVAL trigger (seconds until)
└─ Persist to AsyncStorage
↓
Notifications delivered at scheduled times

```

**Design Decision: `SchedulableTriggerInputTypes.TIME_INTERVAL`**
- Date-based triggers fire immediately in some Expo versions
- `TIME_INTERVAL` with seconds is reliable across all builds

**Design Decision: 10-minute intervals**
- Reduces notification spam
- Groups similar singing times
- Better battery usage

#### **Authentication** (`libs/auth.ts`, `hooks/useAuth.ts`)

Purpose: Google Sign-In via Firebase Auth.

```

App starts → useAuth() monitors Firebase Auth state
↓
If no user → Redirect to login.tsx
↓
User taps "Mit Google anmelden"
↓
googleSignIn() → Google OAuth → Firebase credential
↓
Firebase user stored → useAuth returns user
↓
All screens: first name shown in greeting
Feeding data: scoped to user.uid

```

#### **Feeding Station Logic** (`libs/feeding.ts`, `libs/storage-firebase.ts`)

Purpose: CRUD for feeding stations, synced to Firestore.

```

Firestore (primary)
└─ /feedingStations/{docId}
userId, name, intervalDays, lastFed, notes
↓ fallback on network error
AsyncStorage (local cache)
└─ feeding_stations (JSON array)

```

**Firestore write strategy:** `.set({ merge: true })` instead of `.update()` — avoids permission errors on docs created before the userId field was added.

### 3. **State Management Layer**

#### **Cloud State** (Firestore)

```

Firestore
└── /feedingStations/{docId}
└── Per user, synced across devices
└── Queried by userId == auth.currentUser.uid

```

#### **Persistent State** (AsyncStorage)

```

AsyncStorage
├── notifications_enabled (boolean)
└── feeding_stations (JSON — local fallback only)

```

#### **Auth State** (Firebase Auth)

```

Firebase Auth
└── currentUser (email, displayName, uid)
└── Monitored by useAuth() hook
└── Redirects to /login if null

```

#### **Local Component State** (React Hooks)

Each screen manages its own:

- UI toggles (switch, expanded cards)
- Loading states
- Form inputs

#### **Derived State** (Computed)

Recalculated every render:

- `TimelineItem[]` from `getTimeLineData()`
- Bird status (computed from time comparison)
- Colors (computed from offset/time)

**Why this approach:**

- Minimal state reduces bugs
- Single source of truth (bird data)
- No complex state synchronization
- Easy to debug (all state visible)

### 4. **UI Layer** (Presentation)

#### **Navigation** (`app/(tabs)/_layout.tsx`)

```

Root Layout (\_layout.tsx)
├── PaperProvider (MD3 light/dark theme, brand green)
├── Google Sign-In init
└── Tabs Navigation
├── Tab 1: "Jetzt" (Dashboard)
│ └── app/(tabs)/index.tsx
├── Tab 2: "Timeline"
│ └── app/(tabs)/timeline.tsx
├── Tab 3: "Futter" (Feeding)
│ └── app/(tabs)/feeding.tsx
└── Tab 4: "Einstellungen" (Settings)
└── app/(tabs)/settings.tsx

```

**Framework:** Expo Router (file-based routing)
**UI Library:** react-native-paper (Material Design)

#### **Screens**

##### **Index Screen / Dashboard** (`app/(tabs)/index.tsx`)

- **Purpose:** Personalized home screen with widget-style cards
- **Data sources:** `getTimeLineData()`, `getFeedingStationsFromFirestore()`, `getSunrise()`, `getDusk()`
- **Refresh rate:** Every 60 seconds + `useFocusEffect` + pull-to-refresh
- **Night mode:** After `getDusk()`, bird card shows sleep message + tomorrow's sunrise

```

┌─────────────────────────┐
│ Guten Morgen, [Name]! 🎵│
│ Potsdam-Babelsberg │
│ ☀ Sonnenaufgang 06:12 │
│ 🌙 Nacht (if past dusk) │
├─────────────────────────┤
│ 🐦 Gerade am Singen │
│ - Gartenrotschwanz 🟠 │
│ - Blaumeise 🟢 │
├─────────────────────────┤
│ 🥗 Futterstellen │
│ - Balkon (FÄLLIG) │
│ - Garten (2 Tage) │
└─────────────────────────┘

```

##### **Timeline Screen** (`app/(tabs)/timeline.tsx`)

- **Purpose:** Show all 18 birds in chronological order
- **Data source:** `getTimeLineData()`
- **Component:** react-native-timeline-flatlist
- **Shows:** Time, bird name, description, image

```

┌─────────────────────────────┐
│ Timeline: Vogelgesang │
├─────────────────────────────┤
│ 4:40 │
│ 🔵 Gartenrotschwanz │
│ "Der Gartenrotschwanz..." │
│ [Image: Gartenrotschwanz] │
│ │
│ 4:50 │
│ 🔵 Hausrotschwanz │
│ "Der Hausrotschwanz..." │
│ [Image unavailable] │
│ ... (16 more birds) ... │
└─────────────────────────────┘

```

##### **Settings Screen** (`app/(tabs)/settings.tsx`)

- **Purpose:** Configure notifications, feeding toggle, account, legal info
- **Data:** `notifications_enabled` + `feeding_enabled` from AsyncStorage, Firebase Auth user
- **Actions:** Toggle notifications, test notification (fires in 15s), sign out

```

┌──────────────────────────┐
│ Einstellungen │
├──────────────────────────┤
│ 🔔 Erinnerungen [● ] │
│ [Test-Benachrichtigung] │
├──────────────────────────┤
│ 🥗 Futterstellen [● ] │
├──────────────────────────┤
│ 👤 Account │
│ user@example.com │
│ [Abmelden] │
├──────────────────────────┤
│ Impressum (Legal) │
└──────────────────────────┘

```

### 5. **Integration Points**

#### **At App Launch** (`app/_layout.tsx`)

```

App Starts
↓
500ms delay
(ensures native modules initialized)
↓
Read AsyncStorage: notifications_enabled
↓
If enabled:
└─ Call scheduleNotifications()
└─ Schedule all future birds
└─ System will deliver notifications

```

**Why 500ms delay:**

- Native modules need boot time
- Prevents "AsyncStorage not initialized" errors
- Reliable on slow devices

#### **When User Toggles Notifications** (settings.tsx)

```

User presses switch
↓
Request permissions
├─ Android: Already granted (created channel)
└─ iOS: Prompt user
↓
Save to AsyncStorage: notifications_enabled
↓
conditionalNotifications: true
└─ Call scheduleNotifications()
└─ Show alert with count
↓
Notifications: false
└─ Call cancelAllNotifications()
└─ Show alert

```

## 🔄 Data Flow Diagram

```

┌──────────────────────────────────────┐
│ Sunrise Time │
│ (from suncalc library) │
│ Today: 6:15 AM (example) │
└──────────────────┬───────────────────┘
│
▼
┌─────────────────────┐
│ Bird Data │
│ [ │
│ { │
│ name: "...", │
│ offset: -80, │ (singing at 4:55 AM)
│ image: "...", │
│ description:"" │
│ }, │
│ ... (18 birds) │
│ ] │
└──────────┬──────────┘
│
▼
┌────────────────────────┐
│ getTimeLineData() │
│ │
│ For each bird: │
│ ├─ Calculate time │
│ ├─ Calculate color │
│ ├─ Determine status │
│ └─ Render image+text │
└──────────┬─────────────┘
│
▼
┌────────────────────────┐
│ TimelineItem[] │
│ [ │
│ { │
│ time: "4:55", │
│ title: "...", │
│ description: <View/>
│ icon: <View/>, │
│ iconColor: redd, │
│ lineColor: hsl(), │
│ status: "current" │
│ }, │
│ ... (18 items) │
│ ] │
└──────────┬─────────────┘
│
┌─────────┴─────────┐
│ │
▼ ▼
Timeline Screen Index Screen
(3-18 birds) (filtered)
│ │
└─────────┬─────────┘
│
▼
Rendered UI
(React Native Components)

```

## 🎨 Color System Architecture

### Color Calculation Strategy

**Offset Range:** -80 to +10 minutes (relative to sunrise)

**Before Sunrise (-80 to 0)**

- Want: Dark blue to orange transition
- Implementation: HSL hue interpolation
  - -80 min: hue 240° (blue), lightness 30%
  - 0 min: hue 30° (orange), lightness 50%
  - Formula: `hue = 240 + (offset + 80) / 80 * (30 - 240)`

**After Sunrise (0 to +10)**

- Want: Orange to yellow transition
- Implementation: HSL hue interpolation
  - 0 min: hue 30° (orange), lightness 50%
  - +10 min: hue 60° (yellow), lightness 50%
  - Formula: `hue = 30 + offset / 10 * (60 - 30)`

### Why HSL Instead of Hex?

- **Hex colors**: Fixed values, hard to interpolate smoothly
- **HSL colors**: Continuous spectrum, natural transitions
- **Result**: Beautiful blue→orange→yellow gradient

### Icon Color (Status-based)

| Status  | Time Diff | Color                | Meaning           |
| ------- | --------- | -------------------- | ----------------- |
| current | 0-1 min   | #e74c3c (red)        | Singing right now |
| past    | ≥1 min    | #4a4a4a (dark gray)  | Already sang      |
| future  | <0 min    | #bdc3c7 (light gray) | Will sing later   |

## 🔐 Permissions Architecture

### Android

```

App starts
├─ Checks: Do we have notification permission?
├─ If NO: Request runtime permission
│ └─ User sees: "Allow notifications?"
├─ If YES: Continue
└─ Create notification channel on first run

```

### iOS

```

App starts
├─ Checks: Do we have notification permission?
├─ If NO: Wait for user to enable in Settings
├─ If PROVISIONING_REQUIRED: Show permission request
│ └─ User sees: "Balkonkonzert wants to send notifications"
└─ Continue

```

**Handled by:** `expo-notifications` plugin + `requestNotificationPermissions()` function

## 🚀 Performance Considerations

### Current Performance

- **Timeline render:** ~16ms (60 fps)
- **Data transformation:** <1ms (simple array map)
- **Notification scheduling:** ~100ms (async)
- **App startup:** ~2s (including native module init)

### Memory Usage

- **Runtime data:** <10MB (small bird dataset)
- **AsyncStorage:** <1KB (single boolean setting)
- **Image assets:** ~5MB total (fallback system used)

### Battery Impact

- **Location:** Not used (static coordinates)
- **Background:** Not running (local notifications only)
- **Refresh:** 60-second interval in UI (minimal)

## 🔄 Update Strategy

### Data Updates (Bird Info)

1. Update `data/birdTimeline.ts`
2. Add/update images in `assets/images/`
3. Update `libs/timeline.ts` → `renderDescription()`
4. Restart app (no rebuild needed)

### Code Updates

1. Modify source files
2. Save (hot reload takes effect immediately)
3. Test changes in real-time

### Rebuild Scenarios

- Add new npm dependencies → `npm install` then restart
- Change Expo config → rebuild dev client
- Change permissions → rebuild dev client

## 📈 Scalability

### Current Limits

- **Birds:** 18 (easy to display, no performance issues)
- **History:** No persistence (could add with SQLite)
- **Locations:** Single (currently Potsdam)

### To Support Growth

| Feature    | Current | Limit | Solution            |
| ---------- | ------- | ----- | ------------------- |
| Bird count | 18      | 100+  | Virtual scrolling   |
| Locations  | 1       | Many  | SQLite + selector   |
| History    | None    | Weeks | SQLite database     |
| Users      | 1       | Many  | Backend sync needed |

---

This architecture prioritizes:

1. **Simplicity** - Easy to understand and modify
2. **Reliability** - Minimal dependencies, local-first
3. **Performance** - Fast startup, smooth rendering
4. **Maintainability** - Clear separation of concerns
```
