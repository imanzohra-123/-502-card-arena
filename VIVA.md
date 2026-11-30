# 502 Card Arena — Viva Preparation

## 1. Complete folder structure

```text
502-card-arena/
├── App.js                      # Navigation root
├── index.js                    # Expo entry (registerRootComponent)
├── app.json                    # Expo app name, icons, orientation
├── package.json                # Dependencies and scripts
├── package-lock.json
├── README.md
├── RULES.md                    # Verified 502 rules from reference site
├── VIVA.md                     # This viva guide
├── LICENSE
├── AGENTS.md                   # Expo agent notes
├── .gitignore
├── assets/                     # App icon / splash images
├── scripts/
│   ├── smoke-entry.js          # Automated game-logic tests
│   └── smoke-history.js        # History save/load smoke test
└── src/
    ├── screens/
    │   ├── HomeScreen.js
    │   ├── GameScreen.js
    │   ├── ResultScreen.js
    │   └── HistoryScreen.js
    ├── components/
    │   ├── Screen.js
    │   ├── AppLogo.js
    │   ├── PrimaryButton.js
    │   ├── PlayingCard.js
    │   ├── PlayerSeat.js
    │   ├── Pile.js
    │   ├── ScoreBoard.js
    │   ├── ActionBanner.js
    │   └── SuitPicker.js
    ├── constants/
    │   ├── theme.js
    │   ├── cards.js
    │   └── mockData.js         # Short home-screen instructions only
    ├── game/
    │   ├── deck.js
    │   ├── rules.js
    │   ├── engine.js
    │   └── useGameController.js
    └── services/
        ├── firebaseConfig.js   # Student fills Firebase keys here
        ├── firebase.js         # Initialize app + Firestore
        └── scoreHistory.js     # Save/load game results
```

## 2. Explanation of every source file

| File | Simple explanation |
| --- | --- |
| `index.js` | Starts the Expo app and loads `App`. |
| `App.js` | Sets up React Navigation stack: Home, Game, Result, History. |
| `app.json` | Expo settings: app title “502 Card Arena”, portrait mode, icons. |
| `HomeScreen.js` | Logo, Play Game, Game History, short rules. |
| `GameScreen.js` | Live table UI; calls the game controller to play/draw. |
| `ResultScreen.js` | Shows winner and scores; Play Again / Home. |
| `HistoryScreen.js` | Lists saved games (Firestore or local fallback). |
| `Screen.js` | Safe-area dark background wrapper. |
| `AppLogo.js` | 502 badge and title. |
| `PrimaryButton.js` | Reusable buttons (primary / gold / ghost). |
| `PlayingCard.js` | Draws one card face-up or face-down. |
| `PlayerSeat.js` | Opponent name, score, hidden card backs. |
| `Pile.js` | Draw pile or discard pile. |
| `ScoreBoard.js` | Score chips; highlights whose turn it is. |
| `ActionBanner.js` | Status / error / special-card messages. |
| `SuitPicker.js` | Modal to choose suit after a Jack. |
| `theme.js` | Colors, spacing, radii. |
| `cards.js` | Suits, ranks, `makeCard`, `getCardPoints`, special labels. |
| `mockData.js` | Quick instruction lines for Home. |
| `deck.js` | Create 52-card deck, shuffle, pick neutral starter. |
| `rules.js` | Legal move checks, penalties, hand scoring helpers. |
| `engine.js` | Full match state: deal, play, draw, bots, rounds, game over. |
| `useGameController.js` | React hook bridging UI ↔ engine; runs bot turns. |
| `firebaseConfig.js` | Place for Firebase web config keys. |
| `firebase.js` | Creates Firebase app + Firestore if keys exist. |
| `scoreHistory.js` | `saveGameResult` / `loadGameHistory` (cloud or memory). |

## 3. package.json and dependencies

| Dependency | Why it is needed |
| --- | --- |
| `expo` | Toolchain that runs the React Native app (Expo Go / Metro). |
| `expo-status-bar` | Status bar light/dark style. |
| `react` / `react-native` | UI library and native components (`View`, `Text`, …). |
| `@react-navigation/native` | Navigation container. |
| `@react-navigation/native-stack` | Stack of screens (Home → Game → Result). |
| `react-native-screens` | Native screen containers (required by React Navigation). |
| `react-native-safe-area-context` | Avoids notches / home indicator overlap. |
| `firebase` | Firestore client for score history (optional keys). |

Scripts:

- `npm start` — start Expo
- `npm run android` / `ios` / `web`
- `npm run test:game` — engine smoke tests
- `npm run test:history` — history save/load smoke test

## 4. React Native and Expo (viva answer)

**React Native** lets you write mobile UIs in JavaScript using components like `View` and `Text` instead of HTML `div`/`p`. The same code can target Android and iOS.

**Expo** is a framework around React Native. It gives:

- a managed workflow (no need to open Android Studio/Xcode for basic apps)
- `expo start` + Expo Go for quick testing on a phone
- Metro bundler to package JavaScript

This project is **JavaScript only** (no TypeScript), using functional components and hooks (`useState`, `useEffect`, custom `useGameController`).

## 5. Firebase integration

1. Put your Firebase web app keys in `src/services/firebaseConfig.js`.
2. `firebase.js` initializes the app and returns a Firestore database only if keys are present.
3. On game over, `GameScreen` calls `saveGameResult()` in `scoreHistory.js`.
4. That function writes a document to collection `gameHistory` when configured.
5. `HistoryScreen` calls `loadGameHistory()` on focus and shows winner, date, scores.
6. **If keys are empty**, results are stored in an in-memory local fallback for the current app session so History still works offline during demos.

**Honest note for viva:** Cloud Firestore was not tested against a live Firebase project in this review because no project keys were provided. Local fallback save/load **was** tested.

## 6. Game logic and scoring

Based on SuitSaga Arena rules (`RULES.md`):

- Deal 7 cards; starter must be neutral (not 2 / Jack / Ace / 7♥).
- Match discard by **suit or rank**, or draw one card (drawing ends the turn).
- **2** → next draws 2 (stacks).
- **A♠** → next draws 5 (pass with any Ace; amount stays 5).
- **8** → skip (can answer with another 8).
- **Jack** → wild; player names a suit.
- **7♥** → round ends immediately; winner still scores cards left in hand.
- Empty-hand winner scores **0** that round.
- Points: 7♥ & A♠ = 100; 2/8/J = 30; other Aces = 20; 10/Q/K = 10; else 5.
- Reach **502+** → eliminated (round winner protected that round).
- Last player under 502 wins the match.

UI never invents rules: it calls `playCard` / `drawCard` / `chooseSuit` in `engine.js`.

## 7. Important viva questions (short answers)

**Q: What is 502?**  
A: A shedding card game; 502 is the elimination score limit.

**Q: Why Expo?**  
A: Faster setup and testing of a React Native app without ejecting to bare native projects.

**Q: Where is game state stored?**  
A: In React state inside `useGameController`, created by `createGame()` in `engine.js`.

**Q: How do invalid moves work?**  
A: `canPlayCard` / `playCard` reject the move and return a danger message; discard pile unchanged.

**Q: How do bots play?**  
A: After the human move, `chooseBotMove` picks a legal card or draw; `applyBotMove` applies it.

**Q: How is History filled?**  
A: `saveGameResult` on game over; History screen loads with `loadGameHistory`.

**Q: Difference between round over and game over?**  
A: Round over = one hand finished and scores added. Game over = only one player left under 502.

**Q: What did you reuse from `cards.js`?**  
A: `makeCard`, suits/ranks, `getCardPoints`, `getSpecialLabel` — scoring and labels stay in one place.

## 8. Exact commands to run

```bash
cd <project-folder>
npm install
npm start
```

Then scan the QR code with Expo Go, or press `a` / `i` for emulators.

Optional checks:

```bash
npm run test:game
npm run test:history
```
