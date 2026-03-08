# ⚡ Quick Start - 5 Minutes

**Just want to see it running? Read this.** (Don't need all the details? Skip [INSTALL.md](INSTALL.md))

## 📦 Step 1: Prerequisites (1 min)

- **Node.js 18+** from [nodejs.org](https://nodejs.org/)
- **Git** from [git-scm.com](https://git-scm.com/)
- A terminal/command prompt
- ~500MB free disk space
- **Firebase project** with Google Auth + Firestore enabled (see [README.md](../README.md#-firebase-setup))

> ⚠️ The `google-services.json` file is gitignored — you need to add it manually after cloning before building the app.

**Verify installation:**

```bash
node --version
npm --version
git --version
```

## 🚀 Step 2: Clone & Install (2 min)

```bash
git clone <repository-url>
cd balkonkonzert
npm install
```

Just wait for this to finish (~2 minutes).

## ▶️ Step 3: Run (1 min)

```bash
npx expo start
```

You'll see options in the terminal:

- Press `a` → Opens Android emulator (if installed)
- Press `i` → Opens iOS simulator (Mac only)
- Press `w` → Opens web preview
- Scan QR code with Expo Go app on your phone

**That's it!** 🎉

---

## 🎯 What You Should See

The app launches with 3 tabs:

1. **"Jetzt"** (Now) - Birds currently singing
2. **"Timeline"** - Full timeline with all birds
3. **"Settings"** - Toggle notifications & info

---

## ❌ If Something Doesn't Work

**Is Node.js installed?**

```bash
node --version
```

If not, download from [nodejs.org](https://nodejs.org/)

**Android emulator not running?**

1. Open Android Studio
2. Click "Device Manager"
3. Click play button on a device
4. Wait ~1 minute for it to boot
5. Run `npx expo start` again

**"expo: command not found"?**

```bash
npx expo start  # use npx instead of expo
```

**Still stuck?**

- Read [INSTALL.md](INSTALL.md) for detailed troubleshooting
- Check Expo docs: https://docs.expo.dev

---

## 📚 Next Steps

1. **Want notifications to work?**  
   → Read [INSTALL.md](INSTALL.md) "Path B: Full Development Build"

2. **Want to modify the code?**  
   → Read [CONTRIBUTING.md](CONTRIBUTING.md)

3. **Want to understand how it works?**  
   → Read [ARCHITECTURE.md](ARCHITECTURE.md)

4. **Need details?**  
   → Read [DEVELOPMENT.md](DEVELOPMENT.md)

---

**Happy coding!** 🐦
