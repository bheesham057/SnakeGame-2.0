# SnakeMania — Neon Arcade

A responsive, offline-ready Snake arcade built with vanilla HTML, CSS, and JavaScript. No build step or external runtime dependencies are required.

## Features

- Six playable modes: Classic, Endless, Survival, Time Attack, AI Snake, and local two-player.
- Keyboard and touch controls, pause/resume, restart, fullscreen, and replay of the most recent run.
- Five snake colors, three board environments, and Dark, Light, and Neon themes.
- Regular snacks, timed bonus snacks, coin snacks, increasing speed, and Survival obstacles.
- Local player profile, daily challenge, coins, six achievements, personal best, and top-ten leaderboard.
- Five original locally stored arcade music loops, music and effects volume controls, and synthesized sound effects.
- Responsive layouts, reduced-motion and graphics-quality settings, and service-worker offline support.
- Local progress and settings stored in the browser's LocalStorage.
- Replay capture is capped at 12,000 movement steps to keep long Endless runs from growing memory and storage without bound; longer runs preserve the previous replay.

## Run locally

1. Download or clone this repository.
2. Serve the project root using any static HTTP server. For example:

   ```sh
   python3 -m http.server 8000
   ```

3. Open `http://localhost:8000` in a modern browser.

The service worker and installable PWA require `localhost` or HTTPS. The game itself can also be opened as a local file, but offline installation is not available in that mode.

## Controls

- **Player 1:** Arrow keys or W A S D. Use the on-screen directional pad on touch devices.
- **Player 2 (2-player mode):** W A S D; Player 1 uses the arrow keys.
- **Pause/resume:** Pause button, Space, or Escape.
- **Replay:** Replay the last completed run from the same mode.
- **Fullscreen:** Fullscreen button in the game panel.

In 2-player mode, Player 1 and Player 2 share the board and race to collect snacks. The run ends when a snake collides.

## Audio credits

The five background loops in `assets/audio/` are original short arcade compositions generated for this project and stored as local WAV files. They require no third-party streaming service and are precached for offline playback. Sound effects are synthesized locally with the Web Audio API. The pre-existing files in `music/` are retained in the repository but are not used by the arcade soundtrack.

## Screenshots

Screenshots are not included yet. Add captures of the home screen and an in-game screen here.

## Developer

Developed by **@bheesham057**.
