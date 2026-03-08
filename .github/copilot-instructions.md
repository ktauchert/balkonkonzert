# Copilot Instructions for Balkonkonzert

AI agents working on this codebase should understand these key patterns and architectural decisions.

## Architecture Overview

**Balkonkonzert** is a React Native + Expo app displaying 18 bird species and when they sing relative to sunrise in Potsdam, Germany.

### Core Data Flow

```
birdTimeline.ts (18 birds × offset)
  → getTimeLineData() (adds times, colors, status)
  → TimelineItem[] (UI-ready format)
  → Timeline/Index screens + Notifications
```

**Key insight**: All times are RELATIVE TO SUNRISE (offset in minutes), not absolute. The `getSunrise()` function calculates today's sunrise; bird offsets are added to this. This allows the timeline to remain accurate year-round as sunrise times change seasonally.

## Critical Workflows

### Development

```bash
npm start                                    # Start dev server
# Then press: a (Android), i (iOS), w (web), j (Expo Go)
```

### Notifications (Requires Development Build)

```bash
eas login
eas build --profile development --platform android
npx expo start --dev-client                  # NOT regular expo start
```

**Why**: `expo-notifications` and full AsyncStorage reliability require native code. Expo Go (scanning QR) won't work for notifications.

### Building for Production

```bash
eas build --platform android                 # Creates release APK
eas build --platform ios                     # Creates iOS IPA
```

## Project-Specific Conventions

### 1. Time Calculations

- **Always** derive from `getSunrise()` in `libs/sun.ts` (Potsdam: 52.39°N, 13.06°E)
- Bird offsets are minutes BEFORE sunrise = negative, AFTER = positive
- Example: Gartenrotschwanz at offset -80 = sings 80 minutes before sunrise

### 2. Color System (For Timeline Line)

- HSL hue interpolation based on bird offset (-80 to +10 minutes)
- **Before sunrise** (-80 to 0): hue 240° (dark blue) → 30° (orange)
  - Formula: `hue = 240 + ((offset + 80) / 80) * (30 - 240)`
  - Lightness also changes: 30% → 50% (darker pre-sunrise for contrast)
- **After sunrise** (0 to +10): hue 30° (orange) → 60° (yellow)
  - Formula: `hue = 30 + (offset / 10) * (60 - 30)`
- **Icon colors** (status-based, not offset-based):
  - Red (#e74c3c): current (0-1 minute window)
  - Dark gray (#4a4a4a): past (already sang)
  - Light gray (#bdc3c7): future (will sing later)

### 3. UI Language & Content

- **German throughout**: UI strings, descriptions, brand (Potsdam location)
- Bird descriptions are interesting facts (see `data/birdTimeline.ts`)
- Use `react-native-paper` components (Card, Text, List.Item, Switch, Surface)

### 4. Data Structure for Birds

```typescript
interface BirdData {
  name: string; // German name (e.g., "Gartenrotschwanz")
  offset: number; // Minutes relative to sunrise (e.g., -80)
  image: string; // Filename (e.g., "Gartenrotschwanz.png")
  description: string; // Interesting fact in German
}
```

Only 5 images exist: `Gartenrotschwanz.png`, `Rotkehlchen.png`, `Blaumeise.png`, `Kohlmeise.png`, `Star.png`. Others show fallback placeholder view.

### 5. Complex Descriptions (React.ReactNode)

`TimelineItem.description` is JSX (React.ReactNode), NOT a string. The `renderDescription()` helper in `libs/timeline.ts` handles:

- Text paragraph + optional image
- Fallback gray placeholder if image unavailable
- Hardcoded `require()` mapping for images (must be dynamically required, not from prop)

When adding UI that displays descriptions, use the already-rendered JSX, don't convert back to string.

### 6. State Management

- **No Redux/Context**: Each component manages local state
- **Persistence**: Only `notifications_enabled` boolean in AsyncStorage
- **Computed state**: `getTimeLineData()` recalculated on every render (fast, ~1ms)
- **Real-time updates**: Screens refresh every 60 seconds (see `timeline.tsx` useEffect)

### 7. AsyncStorage Initialization

Root layout (`app/_layout.tsx`) has **500ms delay** before reading AsyncStorage:

```typescript
setTimeout(() => {
  initNotifications();
}, 500);
```

**Why**: Native modules need boot time. Ignoring this causes "AsyncStorage not available" errors on startup.

## File Organization

### Core Logic (Immutable Data Layer)

- `data/birdTimeline.ts`: Single source of truth, 18 birds with metadata
- `libs/timeline.ts`: Business logic—transforms `birdTimeline` → `TimelineItem[]` with times, colors, descriptions
- `libs/sun.ts`: Sunrise calculation (suncalc library, Potsdam coordinates)
- `libs/notifications.ts`: Permission handling + scheduling (10-minute interval bucketing)

### UI Layer

- `app/(tabs)/_layout.tsx`: Tab navigation (Jetzt, Timeline, Settings)
- `app/(tabs)/index.tsx`: Shows active birds with refresh every 60s
- `app/(tabs)/timeline.tsx`: Full timeline with react-native-timeline-flatlist
- `app/(tabs)/setting.tsx`: Notification toggle + app info
- `app/_layout.tsx`: Root with PaperProvider + notification init

### Assets & Config

- `app.json`: Expo configuration (icon, splash, plugins)
- `eas.json`: EAS Build profiles (development = dev client with notifications)
- `assets/images/`: Only 5 bird images available

## Integration Points & Patterns

### Adding a Bird

1. Add to `data/birdTimeline.ts` (BirdData object)
2. Optional: Add image to `assets/images/` (PNG)
3. If adding image: Update `availableImages` map in `libs/timeline.ts` renderDescription()
4. Restart app (no rebuild needed if only data/image changed)

### Adding a Screen

1. Create `app/(tabs)/newscreen.tsx` with SafeAreaView (edges={["top"]})
2. Import react-native-paper components for Material Design consistency
3. Add to `app/(tabs)/_layout.tsx` Tabs.Screen
4. Use consistent color theme (#2f6f4f green for accents)

### Modifying Timeline Rendering

- Don't add/remove fields from `TimelineItem` interface without updating `libs/timeline.ts` getTimeLineData()
- The `react-native-timeline-flatlist` component expects: time, title, description, icon, iconColor, lineColor
- Icons must be JSX (View/Icon), not just color strings

### Notifications Workflow

1. User toggles switch in `setting.tsx`
2. Calls `requestNotificationPermissions()` (Android channel setup)
3. Calls `scheduleNotifications()` which:
   - Groups birds by 10-minute intervals (bucketing algorithm)
   - Only schedules FUTURE birds (after current time)
   - Stores one notification per interval with all birds in that window
4. Persists `notifications_enabled` to AsyncStorage
5. On next app start, checks AsyncStorage and re-schedules if true

## Common Mistakes to Avoid

- ❌ Absolute times instead of sunrise-relative offsets
- ❌ Treating descriptions as strings (they're JSX)
- ❌ Forgetting SafeAreaView with edges={["top"]} on new screens
- ❌ Importing bird images dynamically (must be hardcoded requires in renderDescription)
- ❌ Calling scheduleNotifications() without canceling previous ones first
- ❌ Testing notifications with Expo Go (dev build required)
- ❌ Changing color hex codes without understanding the timeline gradient (use HSL hue)
- ❌ Not using getSunrise() for time calculations (would break seasonal accuracy)

## Dependencies to Know

| Package                                   | Version | Role                                                  |
| ----------------------------------------- | ------- | ----------------------------------------------------- |
| expo                                      | 54.0.33 | Framework & native modules                            |
| expo-router                               | 6.0.23  | File-based tab navigation                             |
| react-native-paper                        | 5.15.0  | Material Design UI (Card, Text, List, Switch, etc.)   |
| react-native-timeline-flatlist            | 1.0.0   | Timeline visualization component                      |
| expo-notifications                        | 0.32.16 | Local notifications (dev build only)                  |
| @react-native-async-storage/async-storage | 2.2.0   | Persistent settings (v2.2.0 for SDK 54 compatibility) |
| suncalc                                   | 1.9.0   | Sunrise/sunset calculations                           |
| date-fns                                  | 4.1.0   | Date utilities                                        |

## Documentation References

- **Architecture deep-dive**: `.github/ARCHITECTURE.md`
- **Development details**: `.github/DEVELOPMENT.md`
- **Installation/setup**: `.github/INSTALL.md`
- **Contributing guidelines**: `.github/CONTRIBUTING.md`

---

**Key Principle**: This is a local-only, sunrise-relative timeline app. All times derive from getSunrise(). No backend, no internet required, no user accounts.
