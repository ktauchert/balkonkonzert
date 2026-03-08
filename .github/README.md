# 📚 Balkonkonzert Documentation

Welcome! Choose your path below based on what you want to do.

## 🎯 Quick Navigation

### 👋 New to This Project?

Start with the **[Installation Guide](INSTALL.md)** for step-by-step setup instructions for Windows, Mac, or Linux.

### 💬 Want to Contribute?

Read the **[Contributing Guide](CONTRIBUTING.md)** for code standards, branch workflows, and how to add features.

### 🏗️ Need System Understanding?

The **[Architecture Guide](ARCHITECTURE.md)** explains the overall design, data flow, and important decisions.

### 👨‍💻 Ready to Code?

The **[Development Guide](DEVELOPMENT.md)** has technical details, color systems, algorithms, and performance info.

---

## 📖 Documentation Files

### 1. 🚀 [INSTALL.md](INSTALL.md) - Installation & Setup

**What's inside:**

- System requirements for Windows, Mac, Linux
- Node.js and Tools installation step-by-step
- Cloning the repository
- npm dependency installation
- Two paths: Quick testing vs Full development build
- Device and emulator setup
- Troubleshooting common issues

**Read this if you need to:**

- Get the app running locally
- Set up Android emulator or iOS simulator
- Install on a physical device
- Fix "command not found" errors

**Reading time:** 15-20 minutes

---

### 2. 🤝 [CONTRIBUTING.md](CONTRIBUTING.md) - Contributing Guide

**What's inside:**

- Prerequisites for development
- Git workflow (branching, commits, PRs)
- Code style and naming conventions
- Where to add new features (birds, screens, colors)
- Manual testing checklist
- Common issues and solutions
- Project goals and philosophy

**Read this if you want to:**

- Contribute code improvements
- Add new bird species
- Fix bugs
- Understand development standards
- Submit a pull request

**Audience:** Contributors, developers
**Reading time:** 10 minutes

---

### 3. 🏗️ [ARCHITECTURE.md](ARCHITECTURE.md) - System Architecture

**What's inside:**

- High-level project vision
- Five system layers (Data, Logic, State, UI, Integration)
- Component interactions and responsibilities
- Data flow diagrams
- Color system algorithms
- Sunrise calculation details
- Notification architecture
- Performance considerations
- Scalability strategies

**Read this if you want to:**

- Understand how the app works
- Learn component responsibilities
- Understand color interpolation algorithm
- See data flow visually
- Know design decisions and why
- Plan future features

**Audience:** Architects, senior developers, curious learners
**Reading time:** 20-25 minutes

---

### 4. 💻 [DEVELOPMENT.md](DEVELOPMENT.md) - Development Guide

**What's inside:**

- Code architecture details
- Timeline data transformation
- Sunrise calculation implementation
- UI components and styling
- AsyncStorage persistence patterns
- Notification system algorithms
- Image handling and fallbacks
- State management patterns
- Code comments and documentation guidelines
- Advanced testing strategies
- Performance optimization ideas
- External dependency analysis
- Version management

**Read this if you:**

- Need to modify core logic
- Want to understand specific algorithms
- Are debugging complex issues
- Need to optimize performance
- Want code examples and patterns
- Are planning major changes

**Audience:** Backend developers, performance engineers, architects
**Reading time:** 30-40 minutes

---

## 🗺️ Path Selection

### Path 1: "I just want to run the app locally"

**Files to read in order:**

1. [INSTALL.md](INSTALL.md) - System setup

**Time needed:** ~20 minutes

### Path 2: "I want to add a feature"

**Files to read in order:**

1. [INSTALL.md](INSTALL.md) - Set up dev environment
2. [CONTRIBUTING.md](CONTRIBUTING.md) - Code standards
3. [ARCHITECTURE.md](ARCHITECTURE.md) - Understand data flow
4. [DEVELOPMENT.md](DEVELOPMENT.md) - For specific implementation details

**Time needed:** ~80 minutes first time, then 30 min for subsequent features

### Path 3: "I want to deeply understand the system"

**Files to read in order:**

1. [ARCHITECTURE.md](ARCHITECTURE.md) - System overview
2. [DEVELOPMENT.md](DEVELOPMENT.md) - Technical deep dive
3. [INSTALL.md](INSTALL.md) - Hands-on learning
4. Read source code in this order:
   - `data/birdTimeline.ts` (data structure)
   - `libs/sun.ts` (sunrise calculation)
   - `libs/timeline.ts` (main algorithm)
   - `libs/notifications.ts` (notification scheduling)
   - `app/(tabs)/timeline.tsx` (UI rendering)

**Time needed:** ~2 hours

### Path 4: "I found a bug, how do I help?"

**Files to read in order:**

1. [Contributing Guide](CONTRIBUTING.md) - Read "Common Issues" section
2. [DEVELOPMENT.md](DEVELOPMENT.md) - Technical details for specific issue
3. [ARCHITECTURE.md](ARCHITECTURE.md) - Understand component interaction

**Time needed:** 30-60 minutes depending on bug complexity

---

## 🔗 Links to Main Project

- **Main README:** [../README.md](../README.md) - Project overview and features
- **Project Root:** [../](../) - Source code

---

## 🆘 Still Need Help?

### Check Here First

1. **[CONTRIBUTING.md](CONTRIBUTING.md#-common-issues)** - Common Issues section
2. **[DEVELOPMENT.md](DEVELOPMENT.md#-testing-strategies)** - Testing & Debugging
3. **[INSTALL.md](INSTALL.md#-troubleshooting)** - Installation Troubleshooting

### Still Stuck?

- Review code comments in source files
- Check the main [README.md](../README.md) for overview
- Look at existing GitHub issues
- Check Expo documentation: https://docs.expo.dev

---

## 📊 Documentation Statistics

| Document        | Length        | Read Time   | Audience           |
| --------------- | ------------- | ----------- | ------------------ |
| INSTALL.md      | 4,000 words   | 15-20 min   | Everyone           |
| CONTRIBUTING.md | 3,000 words   | 10 min      | Contributors       |
| ARCHITECTURE.md | 4,500 words   | 20-25 min   | Architects         |
| DEVELOPMENT.md  | 5,000 words   | 30-40 min   | Deep learners      |
| **Total**       | 16,500+ words | 1.5-2 hours | Full understanding |

---

## ✅ Documentation Checklist

If you're the maintainer, ensure:

- [ ] Keep INSTALL.md synced with new dependencies
- [ ] Update CONTRIBUTING.md when changing code standards
- [ ] Update ARCHITECTURE.md if system design changes
- [ ] Update DEVELOPMENT.md with new algorithms or patterns
- [ ] Keep all code examples current
- [ ] Update links if file names change
- [ ] Run TypeScript check regularly: `npx tsc --noEmit`

---

**Happy learning! 🐦📚**

Last updated: 2026-03-07
