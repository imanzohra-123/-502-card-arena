// Firebase web config for 502 Card Arena (bonus: Firestore score history).
// Priority: process.env values (if set) → values below.
// Create a free project at https://console.firebase.google.com/
// then paste Project settings → Your apps → SDK setup keys here.

const fromEnv = {
  apiKey: process.env.FIREBASE_API_KEY || '',
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.FIREBASE_APP_ID || '',
};

export const firebaseConfig = {
  apiKey: fromEnv.apiKey || '',
  authDomain: fromEnv.authDomain || '',
  projectId: fromEnv.projectId || '',
  storageBucket: fromEnv.storageBucket || '',
  messagingSenderId: fromEnv.messagingSenderId || '',
  appId: fromEnv.appId || '',
};
