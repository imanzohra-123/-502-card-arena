# Submission checklist — 502 Card Arena

## Files ready in this folder

- `screenshots/` — Home, Game, History, Result, invalid move, Jack suit picker
- `gameplay-demo.mp4` — gameplay screen recording

## Before class demo (you must do these)

1. **Create GitHub repository**
   - In Cursor, use **Create repo** for this project, **or** create `502-card-arena` on github.com under your account and push.
   - Submit the GitHub URL on Google Classroom (GCR).

2. **Add Firebase keys (bonus — required for full marks)**
   - Open [Firebase Console](https://console.firebase.google.com/) → create project → add a **Web** app.
   - Enable **Cloud Firestore** (start in test mode for the demo).
   - Paste the config into `src/services/firebaseConfig.js`.
   - Play one full match → open **Game History** and show cloud records.
   - You can also add the same values in Cursor’s secure secrets form when prompted.

3. **Run on your phone**
   ```bash
   npm install
   npm start
   ```
   Scan with Expo Go. Confirm Home → Play → History → Play Again works.

4. **Print the rubric hardcopy**
   - Fill Selected Game: **502**
   - Fill self-assessment honestly using `submission/RUBRIC_SELF_ASSESSMENT.md`
   - Bring printed form to viva (Dec 1 or Dec 3, 2026).

## package.json animation package (for demo question)

Show this dependency:

```text
"react-native-animatable": "^1.4.0"
```

Used on Home, Result, cards, and action banners.
