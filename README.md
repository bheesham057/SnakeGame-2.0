# 🐍 SnakeMania — Neon Arcade

![SnakeMania Main Preview](assets/main_view.png)

**PLAY. SURVIVE. BEAT YOUR BEST.**

A Next-Level Snake Gaming Experience.

Six Game Modes • Neon Themes • Original Music • Offline Ready

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-Offline_Ready-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)

![Game Modes](https://img.shields.io/badge/GAME_MODES-6-00D9FF?style=flat-square)
![Dependencies](https://img.shields.io/badge/DEPENDENCIES-ZERO-success?style=flat-square)
![Responsive](https://img.shields.io/badge/RESPONSIVE-YES-blue?style=flat-square)
![Offline](https://img.shields.io/badge/OFFLINE-SUPPORTED-8A2BE2?style=flat-square)

---

## 🎮 About The Game

**SnakeMania — Neon Arcade** brings the legendary Snake game into a modern arcade experience.

Designed with a futuristic neon aesthetic, smooth gameplay, interactive features, and immersive audio, SnakeMania offers much more than traditional snake gameplay.

Explore six different game modes, unlock achievements, complete daily challenges, collect coins, customize your snake, and beat your personal records.

Built entirely with Vanilla HTML, CSS, and JavaScript — no frameworks, no build process, and no external runtime dependencies.

---

## 📸 Project Showcase

### 🌌 Full Website Preview

Explore the complete SnakeMania interface and its neon arcade design.

![SnakeMania Complete Website Screenshot](assets/SnakeMania%20%E2%80%94%20Neon%20Arcade.png)

---

## 🕹️ Six Exciting Game Modes

| Mode | Description |
|---|---|
| 🟢 Classic | Experience the original Snake gameplay. |
| ♾️ Endless | Keep playing and beat your highest score. |
| 💀 Survival | Navigate obstacles and survive. |
| ⏱️ Time Attack | Collect snacks against the clock. |
| 🤖 AI Snake | Experience the AI Snake game mode. |
| 👥 Two Player | Challenge another player locally. |

## ✨ Features

### 🎯 Gameplay
- Six unique playable modes.
- Keyboard and touchscreen controls.
- Pause, resume, restart, and replay.
- Fullscreen gameplay.
- Increasing snake speed.
- Regular, bonus, and coin snacks.
- Survival obstacles.
- Local two-player competition.

### 🎨 Customization
- Five customizable snake colors.
- Three board environments.
- Midnight Dark, Clean Light, and Neon themes.
- Responsive gaming interface.
- Graphics-quality settings.
- Reduced-motion support.

### 🏆 Player Progression
- Local player profiles.
- Daily challenges.
- Collectible coins.
- Six achievements.
- Personal best records.
- Top-ten leaderboard.

### 🎵 Arcade Audio
- Five original background music loops.
- Locally stored WAV audio.
- Independent music and sound-effect volume controls.
- Synthesized sound effects using Web Audio API.
- Offline audio caching.

### ⚡ Performance & Offline Support
- Progressive Web App support.
- Service-worker caching.
- Offline support.
- LocalStorage-based progress.
- No external runtime dependencies.
- Replay capture limited to 12,000 movement steps.

---

## 🎮 Controls

| Action | Player 1 | Player 2 |
|---|---|---|
| Up | ↑ Arrow | W |
| Down | ↓ Arrow | S |
| Left | ← Arrow | A |
| Right | → Arrow | D |

**Additional Controls**

- `Space` — Pause / Resume.
- `Escape` — Pause / Resume.
- Touch Direction Pad — Mobile movement.
- Fullscreen Button — Toggle fullscreen.
- Replay Button — Replay the latest completed run.

**Two-Player Mode:** Both players share the same board and compete to collect snacks. Player 1 uses arrow keys, while Player 2 uses WASD.

---

## 🎨 Visual Experience

SnakeMania features a futuristic arcade-inspired interface with:

- Neon-inspired visual design.
- Three dynamic color themes.
- Multiple board environments.
- Customizable snake colors.
- Smooth gameplay interactions.
- Responsive desktop and mobile layouts.

---

## 🔊 Audio Credits

The original arcade background music compositions are stored locally in `assets/audio/`.

- `last-life.wav`
- `midnight-circuit.wav`
- `neon-afterglow.wav`
- `pixel-drift.wav`

Sound effects are generated locally using the Web Audio API.

The existing files in the `music/` directory are retained but are not used by the arcade soundtrack.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling, animations and responsive layouts |
| JavaScript ES6+ | Game engine and interactions |
| Web Audio API | Audio and sound effects |
| LocalStorage | Player data and settings |
| Service Worker | Offline caching |
| PWA | Installable web experience |

---

## 📂 Project Structure

```text
SnakeGame-2.0/
│
├── assets/
│   ├── audio/
│   │   ├── last-life.wav
│   │   ├── midnight-circuit.wav
│   │   ├── neon-afterglow.wav
│   │   └── pixel-drift.wav
│   │
│   ├── SnakeMania — Neon Arcade.png
│   ├── main_view.png
│   └── icon.svg
│
├── css/
│   └── style.css
│
├── img/
│   └── bg copy.jpg
│
├── js/
│   └── index.js
│
├── music/
│   ├── food.pm3
│   ├── gameover.mp
│   ├── move.mp
│   └── music.mp
│
├── Resources.txt
├── README.md
├── index.html
├── manifest.webmanifest
└── sw.js
```

---

## ⚡ Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/bheesham057/SnakeGame-2.0.git
```

### 2. Navigate to the Project

```bash
cd SnakeGame-2.0
```

### 3. Start a Local Server

Using Python:

```bash
python3 -m http.server 8000
```

### 4. Launch the Game

Open your browser and visit:

```text
http://localhost:8000
```

**Note:** The game can also be opened directly through `index.html`. However, service-worker functionality and PWA installation require localhost or HTTPS.

---

## 📱 Browser Compatibility

Designed for modern browsers:

- Google Chrome
- Mozilla Firefox
- Microsoft Edge
- Safari

Supports desktop, laptop, tablet, and mobile devices.

---

## 💾 Save System & Replay Management

Player profiles, coins, achievements, leaderboard entries, and settings are stored locally using browser LocalStorage.

Replay capture has a maximum limit of 12,000 movement steps to prevent excessive memory and storage usage during long Endless sessions.

Longer runs preserve the previously recorded replay.

---

## 🔮 Future Possibilities

- Online multiplayer functionality.
- Global leaderboard.
- Cloud-based player profiles.
- Additional game modes.
- More arcade environments.
- Expanded achievement system.

---

## 👨‍💻 Developer

**Designed & Developed by**

### [bheesham057](https://github.com/bheesham057)

![Developer](https://img.shields.io/badge/DEV%20BY-BHEESHAM057-7C3AED?style=for-the-badge&logo=github&logoColor=white)

Frontend Developer | JavaScript Enthusiast

[GitHub Profile](https://github.com/bheesham057)

---

<p align="center">

🐍 **PLAY. SURVIVE. BEAT YOUR BEST.** 🐍

Made with ❤️ and JavaScript.

**© 2026 SnakeMania — Neon Arcade**

</p>
