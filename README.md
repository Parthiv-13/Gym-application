# 🔥 ASCEND — Anime Gym App

<div align="center">

![ASCEND Banner](https://img.shields.io/badge/ASCEND-Anime%20Gym%20App-7c3aed?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PHBhdGggZmlsbD0id2hpdGUiIGQ9Ik0xMiAyTDMgN2w5IDUgOS01eiIvPjwvc3ZnPg==)
![PWA Ready](https://img.shields.io/badge/PWA-Ready-10b981?style=for-the-badge)
![Play Store](https://img.shields.io/badge/Play%20Store-TWA%20Ready-3b82f6?style=for-the-badge)
![Motion Tracking](https://img.shields.io/badge/Motion-Auto%20Tracking-ef4444?style=for-the-badge)
![No Dependencies](https://img.shields.io/badge/Dependencies-Zero-f59e0b?style=for-the-badge)

**The most advanced anime-themed gym app. Auto-track reps with your phone sensors. Level up like a Shadow Monarch.**

[▶ Live Demo](#) · [📱 Install as PWA](#installation) · [🤝 Contribute](#contributing)

</div>

---

## ✨ Overview

**ASCEND** is a fully-featured, gamified fitness PWA inspired by *Solo Leveling*, *Dragon Ball Z*, *Bleach*, *Black Clover*, and *Hunter x Hunter*. Built with zero dependencies — pure HTML, CSS, and JavaScript.

> *"I alone level up."* — Sung Jin-Woo

### What Makes ASCEND Unique

| Feature | Description |
|---------|-------------|
| 📱 **Motion Tracking** | Phone accelerometer auto-counts reps, detects exercise type, tracks steps |
| ⚔️ **5 Anime Classes** | Full UI theme changes per class (Shadow Monarch, Saiyan, Soul Reaper, etc.) |
| 🎮 **Gamified Progression** | XP system, 16 levels, 8 rank tiers, power level calculation |
| ⚡ **Auto Quest Updates** | Quests complete automatically based on sensor data — no manual clicking |
| 🏋️ **Workout Logger** | 20 exercises with anime names, live timer, rest timer, PR tracking |
| 💀 **Boss Raid Events** | Community challenge — your reps deal damage to the Iron Monarch |
| 🌐 **Offline PWA** | Full offline support via service worker — works without internet |
| 🛒 **System Shop** | Guild Coins store with auras, titles, quest packs, UI themes |

---

## 📱 Motion Tracking System

ASCEND uses your phone's **DeviceMotion API** (built into all modern smartphones) to automatically track your workout — no wearable required.

### How It Works

```
Phone Accelerometer → ASCEND Motion Engine → Auto Rep Count → Quest Update
```

### Supported Detections

| Detection | Method | Exercises |
|-----------|--------|-----------|
| **Rep Counter** | Oscillation peak detection | Push-ups, squats, curls, rows |
| **Step Counter** | Magnitude peak detection | Running, walking, HIIT |
| **Plank Timer** | Still-hold detection | Plank, L-sit, wall sit |
| **Exercise Type** | Variance analysis | Auto-detects squat/pushup/run/HIIT |

### Motion Widget

When you open the **Train** tab on your phone:
1. Motion sensor activates automatically (Android) or prompts permission (iOS)
2. A **live waveform canvas** shows your motion intensity in real time
3. **REP / STEP / HOLD** counters update automatically as you move
4. Your daily quests (e.g., "50 Push-Ups", "Plank 3 Minutes") auto-complete

### Platform Support

| Platform | Status | Notes |
|----------|--------|-------|
| Android Chrome/Firefox | ✅ Auto | No permission needed |
| iOS Safari 13+ | ✅ Prompt | One-time permission tap |
| Desktop Chrome | ⚠️ Limited | No accelerometer — manual mode |
| Desktop Firefox | ⚠️ Limited | No accelerometer — manual mode |

---

## 🎌 Anime Classes

Choose your class on first launch. Each class transforms the **entire app UI** — colors, rank names, power terms, and skill descriptions.

| Class | Anime | Color | Rank System | Power Type |
|-------|-------|-------|-------------|-----------|
| 🗡️ **Shadow Monarch** | Solo Leveling | Purple | E → Shadow Monarch | Shadow Energy |
| ⚡ **Saiyan Warrior** | Dragon Ball Z | Gold | Weakling → SSJ God | Ki Level |
| 🌊 **Soul Reaper** | Bleach | Blue | Unseated → Soul King | Reiatsu |
| 🍀 **Magic Knight** | Black Clover | Green | Peasant → Wizard King | Mana |
| ✨ **Nen User** | Hunter x Hunter | Yellow | Rookie → Netero | Nen Aura |

---

## 🗂️ Project Structure

```
Gym-application/
├── source/                  📁 Application source files
│   ├── index.html           🏠 App entry point (PWA meta, fonts, links)
│   ├── app.css              🎨 Design system (1,960+ lines, all pages)
│   ├── app.js               ⚙️  Application engine (2,100+ lines, all 9 pages)
│   ├── motion.js            📱 Motion tracking engine (DeviceMotion API)
│   ├── manifest.json        📋 PWA manifest (Play Store TWA config)
│   └── sw.js                🔌 Service Worker (offline + push notifications)
└── README.md                📖 This file
```

### File Descriptions

#### `source/motion.js` — Motion Tracking Engine
- **`MotionTracker`** — Core sensor engine
  - `init(callbacks)` — Start sensors + request iOS permission
  - `startSession(exerciseMode)` — Begin a tracked workout session
  - `detectRep()` — Peak-counting algorithm for oscillating motion
  - `detectStep()` — Step counting via magnitude thresholds
  - `handlePlank()` — Stillness detection timer
  - `autoDetectExercise()` — Variance analysis across X/Y/Z axes
- **`MotionWidget`** — Live UI component
  - Waveform canvas (60fps animation)
  - Real-time rep/step/plank counters
  - Exercise type display + recalibrate button

#### `source/app.js` — Application Engine
- **`Store`** — localStorage persistence layer
- **`XP`** — Leveling, rank, power level calculation
- **`App`** — Page router + state manager
- **`Render*`** — One function per page (Dashboard, Workout, Quests, etc.)
- **`MotionIntegration`** — Bridges sensor data → quest auto-updates

#### `source/app.css` — Design System
- CSS variables for class theming
- 15+ keyframe animations (aura-pulse, rep-pop, boss-shake, level-up-burst)
- All 9 page layouts
- Motion widget styles including waveform canvas area

---

## 🎮 All App Pages

### 1. Dashboard (Command Center)
- Animated power level counter (0 → your number)
- Spinning aura ring around class avatar
- HP / MP / XP bars (class-specific names)
- Boss Raid banner with skull animation
- 7-day streak tracker
- Quick launch workout cards

### 2. Train (Training Chamber)
- **Motion Widget** at top — live sensor waveform
- 20 exercises with anime names across 5 categories
- Filterable by: All · Strength · Cardio · HIIT · Calisthenics · Flex
- Active workout logger: sets / reps / weight + live timer
- Rest Timer overlay with 3 preset durations
- PR tracking with gold medal markers

### 3. Quests (Mission Board)
- **Daily Quests** — 3 random daily from pool of 8 (resets at midnight)
- **Weekly Dungeons** — 4 multi-day challenges
- **Story Arc** — 4-chapter narrative quest line
- **Boss Raid** — The Iron Monarch community event (2M HP)
- Quest progress auto-updates from motion data
- XP + Guild Coins rewards

### 4. Fuel (Nutrition)
- Calorie ring with goal tracking
- 3 macro bars (Protein / Carbs / Fat)  
- 8 anime meal presets (Goku's Training Feast, Shadow Shake, etc.)
- Water tracker (8 cups)
- Full meal log with timestamps

### 5. Records (Analytics)
- Weekly volume bar chart (pure CSS)
- 5 character stats with animated bars
- 70-day GitHub-style training calendar
- Personal Records wall

### 6. Rank (Leaderboard)
- Season banner (Shadow Moon Arc)
- Global leaderboard with Sung Jin-Woo, Goku, Ichigo, Gon, Asta
- Your hunter position
- Shadow Legion guild card

### 7. Profile (Hunter License)
- HxH-style Hunter ID card
- Transformation status per class
- 5 skills (unlocked by level)
- Achievement wall (9 badges)
- Settings (notifications, sounds, haptics)

### 8. Shop (System Shop)
- Guild Coins balance
- 4 categories: Aura Skins · Titles · Quest Packs · UI Themes
- Buy/owned system
- Daily deal with 50% discount

---

## ⚡ XP & Progression

```
Power Level = 1000 + (STR×45) + (SPD×38) + (END×40) + (TEC×35) + (WIL×32) + (XP×0.15) + (Streak×250)

Level Thresholds: 500 → 1,200 → 2,200 → 3,800 → 6,000 → 9,000 → 13,000 → 18,500 → 25,500 → 34,000 → 45,000 → 58,000 → 74,000 → 93,000 → 115,000 XP

Rank Tiers: E (0) → D (5k) → C (12k) → B (28k) → A (55k) → S (100k) → SS (175k) → Monarch (300k)
```

---

## 🚀 Installation

### Open Instantly (Zero Setup)
```bash
# Just open this file in any browser:
source/index.html
```

### Install as PWA (Android/iOS)
1. Open `index.html` in Chrome/Safari
2. Tap **"Add to Home Screen"** in the browser menu
3. ASCEND installs like a native app with full offline support

### Deploy to the Web (Required for Play Store)

**Option A — Vercel (Drag & Drop)**
1. Go to [vercel.com](https://vercel.com) → New Project
2. Drag the `source/` folder
3. Deploy → Get your HTTPS URL

**Option B — Netlify**
1. Go to [netlify.com](https://netlify.com) → New Site
2. Drag the `source/` folder  
3. Deploy → Get your HTTPS URL

---

## 📲 Google Play Store Deployment

ASCEND is architected as a **TWA (Trusted Web Activity)** — runs as a native Android app.

### Method 1: PWABuilder (No-Code, Recommended)
1. Deploy `source/` to Vercel/Netlify (free)
2. Go to [pwabuilder.com](https://pwabuilder.com)
3. Enter your deployment URL
4. Click **"Package for Stores"** → **Android**
5. Download `.aab` file
6. Upload to [Google Play Console](https://play.google.com/console)

### Method 2: Bubblewrap CLI
```bash
# Install Bubblewrap
npm install -g @bubblewrap/cli

# Init TWA project (replace with your deployed URL)
bubblewrap init --manifest=https://your-site.vercel.app/manifest.json

# Build the Android App Bundle
bubblewrap build

# Output: app-release-bundle.aab → upload to Play Console
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Language** | Vanilla JavaScript (ES2020+) |
| **Styling** | Vanilla CSS (1,960+ lines, no framework) |
| **Sensors** | DeviceMotion API · DeviceOrientation API |
| **Storage** | localStorage (client-side, no backend) |
| **PWA** | Service Worker · Web App Manifest |
| **Fonts** | Google Fonts (Orbitron, Rajdhani, Cinzel, Inter) |
| **Deploy** | Static hosting (Vercel/Netlify) + TWA wrapper |

**Zero npm packages.** Zero build tools. Zero server. Runs anywhere.

---

## 🔧 Configuration

### Adjusting Motion Sensitivity
Edit `source/motion.js` — `MotionTracker` internal state:

```javascript
repThreshold: 2.5,      // Min acceleration peak to count a rep (lower = more sensitive)
repMinInterval: 400,     // Min milliseconds between reps (prevents doubles)
stepThreshold: 10.5,     // Acceleration peak to count a step
stepMinInterval: 250,    // Min milliseconds between steps
stillThreshold: 1.2,     // Max deviation before plank breaks
```

### Adding New Exercises
Edit `source/app.js` — `EXERCISES` array:

```javascript
{ 
  id: 'newex', 
  name: 'Your Exercise', 
  animeName: 'Anime Power Name', 
  type: 'strength',          // strength|cardio|hiit|calisthenics|flexibility
  muscle: 'chest', 
  icon: '💪', 
  tags: ['barbell','chest','compound'], 
  powerXp: 100              // XP awarded per completed set
}
```

### Adding New Quests
Edit `source/app.js` — `QUEST_POOL.daily`:

```javascript
{ 
  id: 'q9', 
  title: 'Quest Name', 
  desc: 'Description', 
  icon: '🔥', 
  type: 'daily', 
  target: 50,               // Goal amount
  metric: 'pushups',        // reps|steps|seconds|calories|sets|pushups|meal|water
  xp: 150, 
  coins: 50, 
  color: '#7c3aed' 
}
```

---

## 📊 Data Persistence

All data saves to `localStorage` under the key `ascend_v3`:

```json
{
  "user": { "name": "Sung Jin-Woo", "class": "shadow", "joinDate": 1714000000000 },
  "stats": { "level": 4, "totalXp": 2400, "powerLevel": 9754, "streak": 3 },
  "rank": "E",
  "guildCoins": 300,
  "quests": { "daily": [...], "weekly": [...], "story": [...] },
  "workouts": [...],
  "nutrition": { "calories": 0, "protein": 0, "water": 0, "meals": [] }
}
```

To reset: Profile → Settings → Reset Progress (or clear localStorage in DevTools)

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'feat: add new feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Open a Pull Request

### Ideas for Contributions
- [ ] Barcode scanner for food logging
- [ ] Social guild system with real-time leaderboard
- [ ] Apple Watch / Wear OS integration
- [ ] AI workout program generator
- [ ] Multiplayer boss raid (WebSocket)
- [ ] HealthKit / Google Fit integration
- [ ] Widget support (iOS/Android home screen)

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

<div align="center">

Built with ⚡ by hunters, for hunters.

*"The strong prey on the weak. Level up or be consumed."*

**— ASCEND System**

</div>
