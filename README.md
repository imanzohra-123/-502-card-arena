# 502 Card Arena

React Native (Expo) mobile port of **502** from [SuitSaga Arena](https://502-game.vercel.app/).

- Rules: [`RULES.md`](./RULES.md)
- Viva guide: [`VIVA.md`](./VIVA.md)
- Submission pack: [`submission/`](./submission/)

## Run

```bash
npm install
npm start
```

Open with Expo Go, or `npm run web`.

```bash
npm run test:game
npm run test:history
npm run test:firestore   # needs: npx firebase-tools emulators:exec --only firestore --project demo-502-card-arena "npm run test:firestore"
```

## Firebase (bonus)

1. Create a Firebase project + Web app.
2. Enable Cloud Firestore.
3. Paste keys into `src/services/firebaseConfig.js`.
4. Play a full match → **Game History** shows past results.

Without keys, history still saves on-device via AsyncStorage.

To reach Firebase, the app needs 6 values. Add them in the secure form. If you don't have them, ask your team admin. I can publish now with sample data and switch to real data once they're added.

## Animations (demo)

`package.json` includes **`react-native-animatable`** — used for Home, Result, cards, and banners.

## GitHub

Push this project to your GitHub account and submit the URL on GCR. If the Cursor **Create repo** pill is available, use it.
