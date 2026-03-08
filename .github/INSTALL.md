# Installation & Setup Guide

Step-by-step instructions to get Balkonkonzert running on your machine.

## 📋 System Requirements

### Minimum Requirements

- **Windows 10+**, **macOS 10.14+**, or **Linux** (Ubuntu 18.04+)
- **Node.js 18.x** or **20.x LTS**
- **npm 9+** (comes with Node.js)
- **4GB RAM** minimum
- **2GB free disk space**

### Recommended

- **Node.js 20 LTS**
- **npm 10+**
- **8GB RAM** for smooth emulator experience
- **SSD** for faster builds

## 🖥️ Step 1: Install Prerequisites

### Windows

#### Node.js

1. Visit [nodejs.org](https://nodejs.org/)
2. Download **LTS** version (20.x)
3. Run installer, accept defaults
4. Verify installation:
   ```powershell
   node --version  # Should show v20.x.x
   npm --version   # Should show 10.x.x
   ```

#### Git

1. Download from [git-scm.com](https://git-scm.com/)
2. Install with default settings
3. Verify:
   ```powershell
   git --version
   ```

#### Android Studio (optional, for Android development)

1. Download from [developer.android.com](https://developer.android.com/studio)
2. Run installer
3. During setup, install Android SDK and emulator
4. Create an AVD (Android Virtual Device)

### macOS

#### Node.js & Git

```bash
# Using Homebrew (recommended)
brew install node git

# Or use Homebrew installer from nodejs.org
# Download and install from nodejs.org as above

# Verify
node --version
npm --version
git --version
```

#### Xcode (for iOS development)

```bash
# Install Command Line Tools
xcode-select --install

# Or install full Xcode from App Store
```

#### Android Studio

Same as Windows above (optional).

### Linux (Ubuntu/Debian)

```bash
# Update package manager
sudo apt update
sudo apt upgrade

# Install Node.js (20 LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install Git
sudo apt install -y git

# Verify
node --version
npm --version
git --version
```

## 🚀 Step 2: Clone the Repository

```bash
# Navigate to your development folder
cd ~/development

# Clone the project
git clone https://github.com/<your-username>/balkonkonzert.git
cd balkonkonzert

# Verify you're in the right place
ls -la  # Should see package.json, README.md, app/, etc.
```

## 📦 Step 3: Install Dependencies

```bash
# Install all npm packages
npm install

# This will take 2-5 minutes depending on internet speed
# Watch for any warning messages (usually safe to ignore)
```

### Verify Installation

```bash
# Check if key packages installed correctly
npm list react-native-paper
npm list expo-router
npm list react-native-timeline-flatlist

# All should show ✓ OK
```

## 👤 Step 4: Setup Expo Account (Optional)

For notifications and development builds, you'll need an Expo account:

```bash
# Install EAS CLI globally
npm install -g eas-cli

# Login to Expo
eas login

# You'll be prompted to create an account if you don't have one
# Follow the browser prompts
```

## 🎯 Step 5: Choose Your Setup Path

### Path A: Quick Testing (Expo Go - No Notifications)

```bash
# Start development server
npx expo start

# In terminal output, you'll see:
#
#   To run the app with Expo Go:
#   ► Scan the QR code above with Expo Go (Android) or Camera app (iOS)
#   › Press 'a' to open Android emulator
#   › Press 'i' to open iOS simulator (requires macOS)
#   › Press 'w' to open web preview
#   › Press 'j' to open Expo Go
#
# Choose one of the above options
```

**When to use this:**

- Quick testing without full setup
- Learning the codebase
- iOS development on non-Mac
- Limited development time

**Limitations:**

- ❌ Notifications don't work
- ❌ No hot reload in Expo Go
- ⚠️ Some features may not work on old phones

### Path B: Full Development Build (With Notifications - Recommended)

#### Prerequisites

- EAS account (from Step 4)
- Android Studio installed (for local emulator) **OR** Android device via USB
- **OR** Mac + Xcode for iOS

#### Setup

```bash
# 1. Configure EAS for your project
eas build:configure

# You'll be asked:
# - iOS: Yes/No (choose No if not on Mac)
# - Android: Yes/No (choose Yes)
# Confirm default settings

# 2. Build APK for Android
eas build --profile development --platform android

# This will:
# - Build in EAS cloud (takes 10-15 minutes)
# - Show progress in terminal
# - Provide APK download link when complete

# 3. When build completes:
# - On Windows/Linux: Download APK file, transfer to Android device
# - On macOS: Same as above
# - Install on device: adb install <app-name>.apk

# 4. Start dev client server
npx expo start --dev-client

# 5. Press 'a' to connect to Android device/emulator
```

**Benefits:**

- ✅ Full notifications support
- ✅ Hot reload during development
- ✅ All features available
- ✅ Closer to production experience

## ☑️ Step 6: Verify Installation

### Quick Health Check

```bash
# Check TypeScript (should show no errors)
npx tsc --noEmit

# If this completes without errors, you're good!
```

### Run the App

```bash
# Start dev server
npx expo start

# Then choose:
# - Android: Press 'a' (or connect via USB)
# - iOS: Press 'i' (requires Mac)
# - Web: Press 'w'

# When app loads, you should see:
# - Three tabs: "Jetzt", "Timeline", "Settings"
# - Timeline shows birds with times and colors
# - No errors in console
```

## 🐛 Troubleshooting

### "npm: command not found"

**Solution:** Node.js not installed properly

```bash
# Reinstall Node.js from nodejs.org
# Restart terminal/git bash after install
```

### "expo: command not found"

**Solution:**

```bash
# Install expo globally
npm install -g expo-cli

# Or use npx (comes with npm)
npx expo start
```

### "Cannot find module '@react-native-paper/core'"

**Solution:**

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Android emulator won't start

**Solution:**

1. Open Android Studio
2. Tools → Device Manager
3. Click Play button on the device
4. Wait for it to boot fully (~1 minute)
5. Try `npx expo start` again

### Build fails with "EAS CLI not configured"

**Solution:**

```bash
eas login
eas build:configure
```

### App crashes on startup

**Potential causes:**

- Incomplete `npm install` - retry with `npm install --legacy-peer-deps`
- Expo version mismatch - try `npx expo start --clear`
- Node version too old - upgrade to Node 18+ with `nvm` (if on Mac/Linux)

## 📱 Device Setup

### Android Phone via USB

1. **Enable Developer Mode**
   - Settings → About Phone
   - Tap "Build Number" 7 times
   - Settings → Developer Options → Enable USB Debugging

2. **Connect via USB**
   - Plug in phone
   - Authorize USB debugging when prompted

3. **Verify Connection**

   ```bash
   adb devices  # Should list your phone
   ```

4. **Run App**
   ```bash
   npx expo start
   # Press 'a' to deploy to connected device
   ```

### iOS Device (Mac Required)

1. **Enable Developer Mode**
   - Settings → Privacy & Security → Developer Mode (toggle on)

2. **Trust Developer Certificate**
   - Plug in device
   - Tap "Trust" when developer certificate prompt appears

3. **Run App**
   ```bash
   npx expo start
   # Press 'i' to deploy to phone
   ```

## 🆘 Need Help?

### Documentation

- **Main README**: `README.md` - Project overview
- **Development Guide**: `.github/DEVELOPMENT.md` - Technical deep dive
- **Contributing**: `.github/CONTRIBUTING.md` - Code standards

### Resources

- [Expo Documentation](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [GitHub Issues](https://github.com/your-repo/issues)

---

## ✅ Installation Complete!

You should now be able to:

- [ ] Run `npx expo start` successfully
- [ ] See the app launch in emulator or on device
- [ ] Navigate between three tabs
- [ ] See bird timeline with times and colors

**Next Steps:**

1. Open `app/(tabs)/timeline.tsx` and explore the code
2. Read `.github/DEVELOPMENT.md` for architecture overview
3. Make small changes and use hot reload to see them live
4. Check `data/birdTimeline.ts` to understand the bird data format

Happy developing! 🐦✨
