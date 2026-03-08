# Balkonkonzert Development Guide

Deep dive into the technical architecture and development details.

## 🏗️ Architecture Overview

### Data Flow Architecture

```
┌─────────────────────┐
│ birdTimeline Data   │ (18 bird species with offsets)
│ - name              │
│ - offset (rel. to   │
│   sunrise)          │
│ - image             │
│ - description       │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  getTimeLineData()  │ (libs/timeline.ts)
│                     │
│ For each bird:      │
│ 1. Calculate time   │
│ 2. Determine status │
│ 3. Calculate colors │
│ 4. Render image+text│
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  TimelineItem[]     │ (Formatted for UI)
│ - time (HH:MM)      │
│ - title (bird name) │
│ - description (JSX) │
│ - icon (React node) │
│ - iconColor (hex)   │
│ - lineColor (hsl)   │
│ - status            │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  Timeline.tsx       │ (Renders with flatlist)
│                     │
│ react-native-       │
│ timeline-flatlist   │
└─────────────────────┘
```

### Notification Flow

```
┌──────────────────────┐
│ Settings Toggle      │ (settings.tsx)
│ Notifications ON/OFF │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Request Permissions  │ (notifications.ts)
│ (Android/iOS)        │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Schedule             │ (notifications.ts)
│ Notifications        │
│                      │
│ - Group by 10min     │
│ - Filter future only │
│ - Schedule with time │
└──────┬───────────────┘
       │
       ▼
┌──────────────────────┐
│ Persist to           │ (AsyncStorage)
│ AsyncStorage         │
│ notifications_       │
│ enabled: true        │
└──────┬───────────────┘
       │
       │ (On app restart)
       │
       ▼
┌──────────────────────┐
│ Re-check and         │ (_layout.tsx)
│ Re-schedule          │ (500ms delayed)
│ if enabled           │
└──────────────────────┘
```

## 🎨 Color System

### Timeline Line Colors (HSL Interpolation)

Bird offset determines hue: -80 to +10 minutes relative to sunrise.

**Before Sunrise (-80 to 0 min)**

- Offset: -80 → Hue: 240° (dark blue)
- Offset: 0 → Hue: 30° (orange)
- Linear interpolation: `hue = 240 + ((offset + 80) / 80) * (30 - 240)`
- Lightness also changes: 30% → 50% (increases as sunrise approaches)

**After Sunrise (0 to +10 min)**

- Offset: 0 → Hue: 30° (orange)
- Offset: +10 → Hue: 60° (yellow)
- Linear interpolation: `hue = 30 + (offset / 10) * (60 - 30)`
- Lightness stays at: 50%

### Icon Colors (Status-based)

From `libs/timeline.ts`:

```typescript
const timeDiffMinutes = (now.getTime() - time.getTime()) / (1000 * 60);

if (timeDiffMinutes >= 0 && timeDiffMinutes < 1) {
  iconColor = "#e74c3c"; // RED - Currently singing
  status = "current";
} else if (timeDiffMinutes >= 1) {
  iconColor = "#4a4a4a"; // DARK GRAY - Already sang
  status = "past";
} else {
  iconColor = "#bdc3c7"; // LIGHT GRAY - Will sing later
  status = "future";
}
```

## ⏰ Sunrise Calculation

### Location: Potsdam, Germany

- **Latitude**: 52.390569°N
- **Longitude**: 13.064473°E
- **Library**: `suncalc` v1.9.0

### How It Works (in `libs/sun.ts`)

```typescript
import SunCalc from "suncalc";

export const getSunrise = (): Date => {
  const today = new Date();
  const times = SunCalc.getTimes(today, LAT, LON);
  return times.sunrise; // Returns today's sunrise time
};
```

### Time Calculation

For each bird:

```typescript
const sunrise = getSunrise(); // Get today's sunrise
const birdTime = new Date(sunrise);
birdTime.setMinutes(
  birdTime.getMinutes() + bird.offset, // Add bird's offset
);
// Result: Exact time this bird starts singing today
```

## 📱 UI Components & Styling

### React Native Paper Components Used

| Component           | Location                | Purpose                                      |
| ------------------- | ----------------------- | -------------------------------------------- |
| `Card`              | Multiple files          | Sections with elevation shadow               |
| `Text` variants     | Multiple files          | Typography (headlineMedium, bodySmall, etc.) |
| `List.Item`         | index.tsx, settings.tsx | List rows with icons                         |
| `Surface`           | timeline.tsx            | Elevated containers                          |
| `Switch`            | setting.tsx             | Toggle notifications                         |
| `ActivityIndicator` | setting.tsx             | Loading state                                |
| `Divider`           | settings.tsx            | Visual separators                            |

### Timeline Component (`react-native-timeline-flatlist`)

**Configuration in `timeline.tsx`:**

```typescript
<Timeline
  data={rawData}
  circleSize={30}
  circleColor="#e74c3c"
  lineColor="#999"
  innerCircle="icon"      // Shows icon inside circle
  showTime
  isUsingFlatlist={true}
  timeContainerStyle={...}
  timeStyle={...}
  descriptionStyle={...}
/>
```

**Key Props:**

- `data`: Array of `TimelineItem` objects
- `circleSize`: Diameter of timeline circles (pixels)
- `innerCircle`: "icon" | "dot" | "element"
- `lineColor`: Color of vertical line
- `showTime`: Display time text (HH:MM)
- `isUsingFlatlist`: Optimize for FlatList rendering

## 🔔 Notification System Details

### Android Notification Channels

From `notifications.ts`:

```typescript
const channel = await Notifications.setNotificationChannelAsync("default", {
  name: "Vogel-Benachrichtigungen",
  importance: Notifications.AndroidImportance.HIGH,
  vibrationPattern: [0, 250, 250, 250],
  lightColor: "#2f6f4f",
  sound: "default",
  enableVibrate: true,
});
```

### 10-Minute Interval Grouping Algorithm

```typescript
// Group birds by 10-minute intervals
const groupedByTime = new Map<number, BirdData[]>();

for (const bird of futurebirds) {
  const birdMinutes = bird.offset; // e.g., -80, -70, -60
  const bucket = Math.floor(birdMinutes / 10) * 10; // e.g., -80, -70, -60

  if (!groupedByTime.has(bucket)) {
    groupedByTime.set(bucket, []);
  }
  groupedByTime.get(bucket)!.push(bird);
}

// Schedule one notification per bucket
for (const [bucket, birds] of groupedByTime.entries()) {
  const notificationTime = sunrise + bucket minutes;
  schedule({
    trigger: { at: notificationTime },
    content: {
      title: `${birds.length} Vögel beginnen zu singen!`,
      body: birds.map(b => b.name).join(', ')
    }
  });
}
```

**Why 10-minute intervals?**

- Reduces notification spam from individual birds
- Groups similar singing times together
- More practical for user awareness

## 💾 AsyncStorage Persistence

### Data Stored

```typescript
// In settings.tsx
await AsyncStorage.setItem("notifications_enabled", JSON.stringify(isEnabled));
```

### Retrieval on App Start

```typescript
// In _layout.tsx (with 500ms delay)
useEffect(() => {
  const timer = setTimeout(async () => {
    const notificationsEnabled = await AsyncStorage.getItem(
      "notifications_enabled",
    );
    if (notificationsEnabled === "true") {
      await scheduleNotifications();
    }
  }, 500);

  return () => clearTimeout(timer);
}, []);
```

**500ms Delay Reason:**

- Allows native modules to fully initialize on startup
- Prevents "AsyncStorage is not available" errors
- Ensures notification scheduling works reliably

## 🖼️ Image Handling

### Image Files Location

```
assets/images/
├── Gartenrotschwanz.png     ✓ Available
├── Rotkehlchen.png          ✓ Available
├── Blaumeise.png            ✓ Available
├── Kohlmeise.png            ✓ Available
├── Star.png                 ✓ Available
└── (others show fallback)
```

### Fallback System

In `libs/timeline.ts` → `renderDescription()`:

```typescript
const availableImages = {
  "Gartenrotschwanz.png": require("../assets/images/Gartenrotschwanz.png"),
  "Rotkehlchen.png": require("../assets/images/Rotkehlchen.png"),
  "Blaumeise.png": require("../assets/images/Blaumeise.png"),
  "Kohlmeise.png": require("../assets/images/Kohlmeise.png"),
  "Star.png": require("../assets/images/Star.png"),
};

const hasImage = imagePath && availableImages[imagePath];

if (hasImage) {
  // Render actual image
  <Image source={availableImages[imagePath!]} />;
} else {
  // Show placeholder
  <View style={{ backgroundColor: '#f0f0f0' }}>
    <Text>Bild nicht verfügbar</Text>
  </View>;
}
```

**To Add More Images:**

1. Add PNG file to `assets/images/YourBird.png`
2. Import in `renderDescription()`:
   ```typescript
   "YourBird.png": require("../assets/images/YourBird.png"),
   ```
3. Update bird data in `birdTimeline.ts`:
   ```typescript
   { name: "Your Bird", offset: -45, image: "YourBird.png", ... }
   ```

## 🔄 State Management

### Local Component State

- Used for UI toggles (notifications, expanded cards)
- Each component manages its own state independently

### Persistent State (AsyncStorage)

- `notifications_enabled`: Persists across app sessions

### Derived State (Computed)

- `TimelineItem[]`: Computed on each render from bird data + sunrise
- Bird status: Computed based on current time vs bird time
- Colors: Computed based on offset and current time

### No Global State Manager

- App is simple enough that local state + AsyncStorage suffice
- Consider `Redux` or `Context API` if complexity grows

## 🧪 Testing Strategies

### Unit Testing Ideas

```typescript
// Test color calculation
describe("getTimeLineData", () => {
  it("calculates hue correctly before sunrise", () => {
    // test hue interpolation at offset -80, -40, 0
  });

  it("calculates status correctly", () => {
    // test past/current/future determination
  });
});
```

### Integration Testing

- Manually test on Android emulator
- Manually test on iOS simulator
- Test on real device for notifications

### Test Checklist

- [ ] Birds appear in correct order
- [ ] Times are correct relative to today's sunrise
- [ ] Colors transition smoothly from blue to orange to yellow
- [ ] Icons show correct colors based on status
- [ ] Images load when available
- [ ] Notifications schedule and display correctly
- [ ] Settings persist after app restart
- [ ] SafeArea properly handles notches
- [ ] Scrolling is smooth (no jank)

## 📦 Building & Deployment

### Development Build (Android)

```bash
eas build --profile development --platform android
```

Creates APK with dev client for hot reload.

### Production Build (Android)

```bash
eas build --platform android --auto-submit
```

### Production Build (iOS)

```bash
eas build --platform ios
```

### Version Management

Update in `app.json`:

```json
{
  "expo": {
    "version": "1.0.0"
  }
}
```

## 🔐 Permissions

### Android

Handled by `expo-notifications` plugin in `app.json`:

- Notification permission (requested at runtime)
- Calendar permission (for scheduling)

### iOS

Handled by `expo-notifications` plugin:

- User prompted on first notification request
- Settings app for granular control

## 🚀 Performance Optimization

### Current Optimizations

- `TimelineItem[]` computed once per render (sunrise time is stable within day)
- `FlatList` with `isUsingFlatlist={true}` for efficient rendering
- 60-second refresh interval in `index.tsx` (not constant re-renders)

### Potential Optimizations

- Memoize `TimelineItem[]` with `useMemo`
- Virtual scrolling if bird list grows significantly
- Lighthouse audits for performance

## 🔗 External Dependencies Analysis

### Required (Core Functionality)

- `expo`, `expo-router`: Framework
- `react-native-paper`: UI components
- `react-native-timeline-flatlist`: Timeline visualization

### Optional Features

- `expo-notifications`: Local notifications (requires dev build)
- `suncalc`: Accurate sunrise calculation
- `date-fns`: Date manipulation utilities

### Why These Versions?

- Expo 54.0.33: Latest stable with good support
- AsyncStorage 2.2.0: Compatible with Expo SDK 54 (v3.x has issues)
- React Native Paper 5.15.0: Stable Material Design implementation

## 📝 Code Comments & Documentation

### When to Comment

- Explain non-obvious color interpolation math
- Document bird offset meaning (relative to sunrise)
- Explain 10-minute interval grouping rationale
- Document AsyncStorage 500ms delay reason

### Code Example with Comments

```typescript
// Calculate hue interpolation based on bird's singing time relative to sunrise
// Before sunrise: interpolates from dark blue (240°) to orange (30°)
// After sunrise: interpolates from orange (30°) to yellow (60°)
const hue =
  item.offset < 0
    ? 240 + ((item.offset + 80) / 80) * (30 - 240) // Blue to orange
    : 30 + (item.offset / 10) * (60 - 30); // Orange to yellow
```

---

## 🎯 Next Steps for Development

1. **Immediate**: Run app locally with `npx expo start`
2. **Test**: Verify timeline colors and notifications
3. **Extend**: Add more birds, images, or features
4. **Deploy**: Build with EAS and install on device
5. **Share**: Contribute improvements via pull requests

Happy hacking! 🐦🚀
