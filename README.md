# 🐦 Balkonkonzert

A React Native app built as a personal gift — tracking when 18 bird species start singing relative to sunrise in Potsdam-Babelsberg, Germany. Includes Google Sign-In, cloud-synced feeding station tracking, dark mode, and local notifications.

> **Background:** Built for International Women's Day 🌸 for someone who loves birds and the balcony view.

---

## 📱 Features

### 🏠 Dashboard (Home)

- **Personalized greeting** using first name from Google account (Guten Morgen, Guten Abend, etc.)
- **Sunrise time** for today shown in the hero card
- **Night detection** — past civil dusk, the bird card shows a night message with tomorrow's sunrise time
- **Last 5 birds** that started singing (traffic-light chips: orange = now, green = past)
- **Feeding station preview** — top 3 stations by priority with due indicator
- **Pull-to-refresh** and auto-reload when navigating back to the tab

### 🐦 Timeline

- All 18 bird species in chronological order relative to sunrise
- **Dawn gradient** line color: near-black (−80 min) → dark navy → blue-grey → amber → warm yellow → bright yellow at sunrise
- **Traffic-light icons**: 🔴 future · 🟠 currently singing · 🟢 already sang
- Auto-refreshes every 60 seconds
- Bird descriptions with images (5 real photos + fallback placeholder)

### 🥗 Feeding Stations

- Add, edit, and delete bird feeding stations
- Track last feeding date per station
- Automatic priority sorting by due date
- **Synced to Firebase Firestore** per user — survives reinstalls and device changes
- Local AsyncStorage fallback if Firestore is unreachable
- Pull-to-refresh and auto-reload on tab focus

### 🔔 Notifications

- Toggle bird-song notifications on/off in Settings
- Only schedules future notifications (no spam for already-sung birds)
- Groups birds into 10-minute intervals to reduce noise
- **Test button** to send a test notification in 15 seconds
- Persisted across app restarts via AsyncStorage

### 🔐 Authentication

- Google Sign-In via Firebase Auth
- First name shown in dashboard greeting
- All feeding data scoped per user
- Clean sign-out from Settings

### 🌙 Dark Mode

- Full MD3 Material Design dark/light theme
- Follows system preference automatically
- Brand green (`#2f6f4f` light / `#4a9e72` dark) as primary accent
- All screens, cards, chips, and icons theme-aware

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- `npm install -g eas-cli`
- Android device/emulator or iOS device/simulator
- Firebase project with Google Auth enabled (see [Firebase Setup](#-firebase-setup))

### Install & Run

```bash
git clone <repository-url>
cd balkonkonzert
npm install

# Add your Firebase config files (NOT committed to git):
# - google-services.json  → project root
# - GoogleService-Info.plist → project root (iOS only)

npx expo start
```

> ⚠️ Notifications and Google Sign-In require a **development or release build** — they do not work in Expo Go.

### Build APK for device sharing

```bash
eas build --platform android --profile preview
```

Download the `.apk` from the EAS dashboard and install directly on the device.

---

## 🔧 Firebase Setup

This app uses Firebase for authentication and Firestore. The config files are gitignored — you need to supply your own.

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Authentication → Google Sign-In**
3. Create a **Firestore** database
4. Add an **Android app** (package: `com.balkonkonzert.app`) and download `google-services.json` → place in project root
5. Paste the Firestore security rules from `firestore.rules` into the Firebase console
6. Set your Web Client ID in `app.json` → `extra.googleClientId`

---

## 📂 Project Structure

```
balkonkonzert/
├── app/
│   ├── _layout.tsx           # Root layout — PaperProvider + MD3 theme + Google Sign-In init
│   ├── login.tsx             # Login screen with Google Sign-In
│   └── (tabs)/
│       ├── _layout.tsx       # Tab navigation
│       ├── index.tsx         # Dashboard — greeting, birds, feeding preview
│       ├── timeline.tsx      # Full bird timeline
│       ├── feeding.tsx       # Feeding stations CRUD
│       └── settings.tsx      # Notifications toggle, feeding toggle, sign-out
│
├── components/
│   └── FeedingModal.tsx      # Add/edit feeding station modal
│
├── data/
│   └── birdTimeline.ts       # 18 birds: name, offset (min rel. to sunrise), image, description
│
├── libs/
│   ├── timeline.tsx          # getTimeLineData() — transforms bird data to TimelineItem[]
│   ├── sun.ts                # getSunrise(), getDusk(), getTomorrowSunrise() (Potsdam coords)
│   ├── notifications.ts      # scheduleNotifications(), scheduleTestNotification()
│   ├── feeding.ts            # isFeedingDue(), sortByPriority(), formatting helpers
│   ├── storage.ts            # AsyncStorage helpers (local fallback)
│   ├── storage-firebase.ts   # Firestore CRUD for feeding stations
│   ├── firebase.ts           # Firebase app init
│   └── auth.ts               # Google Sign-In helpers
│
├── hooks/
│   └── useAuth.ts            # Firebase Auth state hook
│
├── constants/
│   ├── colors.ts             # Brand colors
│   └── spacing.ts            # Spacing scale
│
├── firestore.rules           # Firestore security rules (deploy via Firebase console)
├── app.json                  # Expo config — icons, plugins, googleClientId
├── eas.json                  # EAS Build profiles (development, preview, production)
└── google-services.json      # ⛔ gitignored — add manually after cloning
```

---

## 🏗️ Architecture

### Core Data Flow

```
data/birdTimeline.ts  (18 birds × offset in minutes)
        ↓
libs/timeline.tsx  getTimeLineData()
        ↓  adds: absolute time, line color (dawn gradient), icon color, status
TimelineItem[]
        ↓
app/(tabs)/timeline.tsx   (react-native-timeline-flatlist)
app/(tabs)/index.tsx      (dashboard preview)
libs/notifications.ts     (scheduled local notifications)
```

### Key Design Decisions

| Decision                             | Reason                                                 |
| ------------------------------------ | ------------------------------------------------------ |
| All times relative to sunrise        | Stays accurate year-round as sunrise shifts seasonally |
| HSL interpolation for line color     | Smooth dawn gradient across 90-minute window           |
| Firestore + local fallback           | Works offline; cloud sync when connection restored     |
| 10-min notification grouping         | Avoids spam from clustered bird singing times          |
| No Redux/Context                     | State is local + derived; no complex sync needed       |
| `useFocusEffect` on all data screens | Instant refresh when navigating back to a tab          |

### Color System

**Timeline line** (offset-based):

| Offset  | Color                   |
| ------- | ----------------------- |
| −80 min | near-black `#0d0f14`    |
| −55 min | dark navy `#1a2340`     |
| −40 min | blue-grey `#2e4a6e`     |
| −20 min | amber `#b8620a`         |
| −5 min  | warm yellow `#d4920c`   |
| 0 min   | bright yellow `#f5c518` |
| +10 min | light yellow `#f7d94e`  |

**Bird icons** (status-based): 🔴 `#e74c3c` future · 🟠 `#f39c12` current · 🟢 `#27ae60` past

---

## ⚙️ Configuration

### Change Location

Edit `libs/sun.ts`:

```typescript
const LAT = 52.390569; // Potsdam-Babelsberg
const LON = 13.064473;
```

### Add a Bird

1. Add entry to `data/birdTimeline.ts` (name, offset, image, description)
2. Optionally add image to `assets/images/`
3. If adding image: update `availableImages` map in `libs/timeline.tsx`

### Add a Screen

1. Create `app/(tabs)/newscreen.tsx` with `SafeAreaView edges={["top"]}`
2. Add `<Tabs.Screen>` entry in `app/(tabs)/_layout.tsx`

---

## 📋 Dependencies

| Package                                     | Version  | Purpose                   |
| ------------------------------------------- | -------- | ------------------------- |
| `expo`                                      | ~54.0.33 | Framework                 |
| `expo-router`                               | ~6.0.23  | File-based navigation     |
| `react-native-paper`                        | ^5.15.0  | MD3 Material Design UI    |
| `@react-native-firebase/app`                | ^23.8.6  | Firebase core             |
| `@react-native-firebase/auth`               | ^23.8.6  | Authentication            |
| `@react-native-firebase/firestore`          | ^23.8.6  | Cloud database            |
| `@react-native-google-signin/google-signin` | ^16.1.2  | Google OAuth              |
| `expo-notifications`                        | ~0.32.16 | Local notifications       |
| `@react-native-async-storage/async-storage` | ^2.2.0   | Local persistence         |
| `suncalc`                                   | ^1.9.0   | Sunrise/dusk calculations |
| `react-native-timeline-flatlist`            | ^1.0.0   | Timeline visualization    |
| `date-fns`                                  | ^4.1.0   | Date formatting           |

---

## 🔒 Security Notes

- `google-services.json` and `GoogleService-Info.plist` are gitignored — never commit them
- Firestore rules in `firestore.rules` enforce per-user data isolation
- Google OAuth Client ID in `app.json` is Android-restricted and safe in the codebase

---

## 🐛 Troubleshooting

| Problem                     | Fix                                                                          |
| --------------------------- | ---------------------------------------------------------------------------- |
| Notifications don't work    | Requires dev or preview build — not supported in Expo Go                     |
| Google Sign-In fails        | Check `googleClientId` in `app.json` matches your Firebase OAuth client      |
| Firestore permission denied | Deploy `firestore.rules` in Firebase console → Firestore → Rules             |
| Birds show wrong times      | Check `getSunrise()` in `libs/sun.ts`; verify offsets in `birdTimeline.ts`   |
| Images not showing          | Filename must match exactly; update `availableImages` in `libs/timeline.tsx` |
| App won't start             | Run `npm install`, then `npx expo start --clear`                             |

---

**Happy bird watching! 🐦🌅**
