# Contributing to Balkonkonzert

Thank you for your interest in contributing to the Balkonkonzert bird song app! This guide will help you get set up for development.

## 📋 Prerequisites

- **Node.js 18+** - [Download](https://nodejs.org/)
- **npm 9+** - Comes with Node.js
- **Git** - [Download](https://git-scm.com/)
- **EAS CLI** - `npm install -g eas-cli` (for building development versions)
- **Android Studio** or **Xcode** (for emulators/simulators)

## 🚀 Development Setup

### 1. Clone and Install

```bash
git clone <repository-url>
cd balkonkonzert
npm install
```

### 2. Start Development Server

```bash
npx expo start
```

Then press:

- `a` - Android emulator
- `i` - iOS simulator
- `w` - Web preview
- `j` - Run in Expo Go (limited features)

### 3. Development with Notifications (Optional)

If you're working on notification features, you'll need a development build:

```bash
eas login
eas build --profile development --platform android
npx expo start --dev-client
```

## 💻 Code Style

### TypeScript

- All code should be written in TypeScript
- Run type checker: `npx tsc --noEmit`
- No `any` types without explicit reasons and comments

### Naming Conventions

- **Components**: PascalCase (e.g., `BirdTimeline.tsx`)
- **Files**: kebab-case or PascalCase for components
- **Functions**: camelCase (e.g., `getTimeLineData()`)
- **Constants**: UPPER_SNAKE_CASE for truly constant values

### Formatting

- Use semicolons
- 2-space indentation
- Max line length: 100 characters when reasonable

## 📂 Where to Add Changes

### Adding a New Bird

1. Edit `data/birdTimeline.ts` - Add bird to the array
2. Add bird image to `assets/images/BirdName.png` (optional)
3. Update `libs/timeline.ts` - Add image to `availableImages` mapping if you added an image

Example:

```typescript
// data/birdTimeline.ts
{
  name: "Neue Vogelart",
  offset: -45,
  image: "NeueVogelart.png",
  description: "Eine interessante Beschreibung über den Vogel..."
}

// libs/timeline.ts - in renderDescription() function
"NeueVogelart.png": require("../assets/images/NeueVogelart.png"),
```

### Adding a New Screen

1. Create `app/(tabs)/newscreen.tsx`
2. Add navigation entry in `app/(tabs)/_layout.tsx`
3. Example structure:

```typescript
import { SafeAreaView } from 'react-native-safe-area-context';
import { View } from 'react-native';
import { Card, Text } from 'react-native-paper';

export default function NewScreen() {
  return (
    <SafeAreaView edges={['top']}>
      <View style={{ flex: 1 }}>
        <Card>
          <Card.Content>
            <Text variant="headlineMedium">New Content</Text>
          </Card.Content>
        </Card>
      </View>
    </SafeAreaView>
  );
}
```

### Modifying Colors

Edit `constants/colors.ts` and update all references across the app. Check these files:

- `app/(tabs)/_layout.tsx` - Tab bar
- `app.json` - Notification icon color
- `libs/timeline.ts` - Timeline line colors

### Changing Sunrise Location

Edit `libs/sun.ts`:

```typescript
const LAT = 52.390569; // Change latitude
const LON = 13.064473; // Change longitude
```

## 🧪 Testing

### Type Checking

```bash
npx tsc --noEmit
```

### Manual Testing Checklist

- [ ] Test on Android emulator
- [ ] Test on iOS simulator (if on Mac)
- [ ] Test timeline rendering with correct colors
- [ ] Test notifications (if changed notification code)
- [ ] Test settings persistence (toggle notifications, reload app)
- [ ] Test on actual device if possible

## 📦 Key Project Files to Understand

**Before making changes, familiarize yourself with:**

1. **`data/birdTimeline.ts`** - The single source of truth for bird data
   - TypeScript `BirdData` interface
   - 18 bird species with offsets, images, descriptions

2. **`libs/timeline.ts`** - Core timeline logic
   - `getTimeLineData()` - Main transformation function
   - Color interpolation algorithm
   - Status calculation (past/current/future)
   - Image rendering with fallback

3. **`app/(tabs)/timeline.tsx`** - Main timeline UI
   - Timeline component configuration
   - SafeAreaView setup
   - Icon rendering on timeline

4. **`libs/notifications.ts`** - Notification scheduling
   - Permission handling
   - 10-minute interval grouping
   - Future-only filtering

5. **`app/_layout.tsx`** - App root with initialization
   - 500ms delay for native module initialization
   - Notification re-scheduling on app start

## 🔄 Git Workflow

### Branch Naming

- Feature: `feature/bird-comparison`
- Fix: `fix/timeline-colors`
- Docs: `docs/readme-update`

### Commit Messages

- Use clear, descriptive messages
- Start with action verb: "Add", "Fix", "Update", "Remove"
- Examples:
  - ✅ `Add Zaunkönig bird with image`
  - ✅ `Fix notification scheduling for devices without timezone`
  - ❌ `stuff`
  - ❌ `changes`

### Pull Request Process

1. Create feature branch from `main`
2. Make your changes with commits
3. Test thoroughly (see Testing section)
4. Submit PR with clear description of changes
5. Ensure TypeScript passes: `npx tsc --noEmit`

## 🐛 Common Issues

### Notifications not appearing in testing

- You must use a development build, not Expo Go
- Check device notification settings
- Look at Android notification channels

### Timeline colors wrong

- Verify sunrise time in `libs/sun.ts`
- Check bird offsets in `data/birdTimeline.ts`
- Remember: offset is relative to sunrise, not absolute time

### Images not loading

- Ensure filename exactly matches in data
- Check it's in `assets/images/`
- Verify `require()` path in `libs/timeline.ts`

### App won't start

- Run `npm install` again
- Clear Expo cache: `npx expo start --clear`
- Check error output for missing modules

## 📖 Documentation

If you add a feature, please update:

1. This file (CONTRIBUTING.md) if it affects development
2. Main `README.md` if it affects users
3. Code comments for complex logic

## 🎯 Project Goals

Balkonkonzert aims to:

- Provide accurate bird singing time data
- Create beautiful, intuitive mobile UI
- Work reliably on both Android and iOS
- Respect user privacy (no cloud sync, local only)
- Be fun and educational about local bird species

## ❓ Questions?

- Check existing GitHub issues
- Review code comments in complex files
- Look at test data in `data/birdTimeline.ts`

## License

Your contributions will be under the same license as the project.

---

**Happy coding! We'd love to see what you build.** 🐦✨
