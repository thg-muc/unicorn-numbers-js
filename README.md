# Unicorn Numbers

A Progressive Web App (PWA) educational game for children to learn number recognition (0-9). Built with JavaScript, HTML, and CSS, optimized for tablets and smartphones with full offline support.

Play by identifying the correct number from the choices presented and earn magical unicorn rewards! 🦄

## 🎮 How it works

- A game has **4 numbers with 4 questions each**, and never the numbers from the previous game. Every number is introduced with narration and a hand-drawn picture that has the shape of the digit, e.g. a swan for 2.
- **Questions 1 and 2** are easy: the number and two clearly different letters. The picture is still visible in the first one, only its dotted digit in the second.
- **Questions 3 and 4** are hard: look-alikes such as 1 and I for the 7, then two similar numbers. The picture is hidden and only comes back after a wrong answer.
- Tapping the picture or the speaker repeats the narration.
- Every correct answer earns a **star**. With at least **10 stars** at the end of a game, a unicorn can be picked. With fewer, the stars are kept for the next game. The first unicorn is free.
- **My unicorns** on the home screen shows all unicorns collected so far.
- Once all 15 unicorns are collected, the **Unicorn Queen** appears. After that, a button on the home screen lets you start the collection again.

## ✨ Key Features

- 📱 **Installable PWA** - Add to home screen on iOS and Android
- 🌐 **Works Offline** - Play anywhere, even without internet
- 🦄 **Unicorn Collection** - Unlock 15 different magical unicorns
- 🗣️ **Bilingual Audio** - English and German narration
- 🎨 **Beautiful Design** - Glassmorphic UI with magical animations
- ✏️ **Hand-drawn Number Pictures** - Every object follows the shape of its digit
- 📊 **Progress Tracking** - Stars and unicorns are saved on the device

## 📸 Screenshots

![Unicorn Numbers Intro Screen](assets/screenshots/unicorn_numbers_intro.jpg)
![Number Selection Gameplay](assets/screenshots/unicorn_numbers_selection.jpg)

_Experience magical number learning with beautiful animations and unicorn rewards!_

## Quick Start

Requires Node.js 22.22 or newer.

```bash
npm install
npm run dev      # or ./start.sh
```

The game opens at `http://localhost:3030`.

## Development

| Command                 | Purpose                                                 |
| ----------------------- | ------------------------------------------------------- |
| `npm run build`         | Compile `styles/input.css` to `styles.css` (Tailwind)   |
| `npm test`              | Unit tests                                              |
| `npm run test:coverage` | Unit tests with coverage, fails below 90%               |
| `npm run test:e2e`      | Browser tests in all target modes (needs Google Chrome) |
| `npm run lint`          | Check formatting                                        |

There is no bundler: the browser loads the modules in `js/` directly. See [AGENTS.md](AGENTS.md) for architecture and conventions.

## 📱 Installing as a Mobile App

### iOS (iPhone/iPad)

1. Open the game in Safari
2. Tap the Share button (□↗)
3. Scroll down and tap "Add to Home Screen"
4. Tap "Add" to install

### Android

1. Open the game in Chrome
2. Tap the menu (⋮) in the top-right corner
3. Select "Add to Home screen" or "Install app"
4. Tap "Install" to confirm

### Desktop (Chrome/Edge)

1. Open the game in Chrome or Edge
2. Look for the install icon (⊕) in the address bar
3. Click "Install" when prompted

Once installed, the app will work offline and behave like a native mobile app with its own icon on your home screen!
