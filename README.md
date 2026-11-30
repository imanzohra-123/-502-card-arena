# 502 Card Arena

A React Native (Expo) mobile card game based on the **502** shedding game documented at [SuitSaga Arena](https://502-game.vercel.app/).

**This phase:** project scaffold + rules research only. Gameplay screens and logic are **not** implemented yet.

Full rules from the reference site are in [`RULES.md`](./RULES.md).

---

## What was inspected

From https://502-game.vercel.app/ (rules, FAQ, house rules):

- 2–6 players, 7 cards each, match suit or value (or draw one).
- Specials: **2** (stacking +2 draws), **A♠** (draw 5, passable by any Ace), **8** (skip, chainable), **Jack** (wild + name suit), **7♥** (instant round win).
- Score leftover cards; eliminate at **502+**; last player under 502 wins.
- Round winner cannot be eliminated in the round they won.

See `RULES.md` for scoring tables and listed uncertainties.

---

## Proposed folder structure

```text
502-card-arena/
├── App.js                 # Root app + navigation container (later)
├── index.js               # Expo entry
├── app.json               # Expo app config
├── package.json
├── RULES.md               # Documented 502 rules from the reference site
├── README.md
├── assets/                # Icons and splash images
└── src/
    ├── screens/           # Home, Game, ScoreHistory
    ├── components/        # Card, hand, scoreboard UI pieces
    ├── game/              # Deck, turn rules, scoring (pure JS)
    ├── services/          # Firebase Firestore score history
    ├── constants/         # Colors, card point values
    └── utils/             # Small helpers
```

**Why this layout**

- Flat `src/` folders — easy to explain in a viva.
- Game rules stay in `src/game/` (no UI), screens stay in `src/screens/`.
- Firebase only in `src/services/` so the rest of the app stays simple.
- **React Navigation** (not Expo Router) so everything stays plain JavaScript.

Folders under `src/` exist now (empty placeholders). Screens and game code come in the next phase.

---

## Tech stack (initialized)

| Package | Role |
| --- | --- |
| Expo SDK ~58 + React Native | Mobile app runtime |
| JavaScript (no TypeScript) | Assignment requirement |
| `@react-navigation/native` + native-stack | Home / Game / History screens |
| `react-native-screens` + `safe-area-context` | Required by React Navigation |
| `firebase` (v10) | Firestore score history (wired later) |

No game logic libraries. No TypeScript. No Expo Router.

---

## How to run

### Requirements

- Node.js 18+ (Node 22 works with this project)
- npm
- [Expo Go](https://expo.dev/go) on a phone, **or** an Android emulator / iOS simulator

### Install and start

```bash
npm install
npm start
```

Then:

- Scan the QR code with **Expo Go** (Android) or the Camera app (iOS), or
- Press `a` for Android emulator, `i` for iOS simulator, `w` for web (if web deps are added later)

Other scripts:

```bash
npm run android
npm run ios
npm run web
```

### Firebase (later phase)

You will add a Firebase web config (API key, project id, etc.) when score history is implemented. Until then the app runs without Firebase credentials.

---

## Next phase (not done yet)

1. Home screen (player count, start game, open history)
2. Game screen with full 502 rules + restart/replay
3. Score history screen + Firestore save/load
4. Original UI/UX polish

Do not implement those until this research/scaffold phase is accepted.
