# 502 Card Arena

React Native (Expo) mobile card game based on **502** rules from [SuitSaga Arena](https://502-game.vercel.app/).

Verified rules: [`RULES.md`](./RULES.md)  
Viva guide: [`VIVA.md`](./VIVA.md)

## Run

```bash
npm install
npm start
```

Optional automated checks:

```bash
npm run test:game
npm run test:history
```

## Firebase (score history)

1. Create a Firebase project and a web app.
2. Enable **Cloud Firestore**.
3. Paste config into `src/services/firebaseConfig.js`.
4. Without keys, the app uses a **local in-memory fallback** so History still works for the current session.

## How UI talks to logic

Home / Play Again → `GameScreen` → `useGameController` → `engine.js` (`playCard`, `drawCard`, `chooseSuit`) → on `gameOver` saves via `scoreHistory.js` → `ResultScreen`.
