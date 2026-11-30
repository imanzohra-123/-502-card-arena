import { initializeApp, getApps } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { firebaseConfig as fileConfig } from './firebaseConfig';

function resolveConfig() {
  return {
    apiKey: process.env.FIREBASE_API_KEY || fileConfig.apiKey || '',
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || fileConfig.authDomain || '',
    projectId: process.env.FIREBASE_PROJECT_ID || fileConfig.projectId || '',
    storageBucket:
      process.env.FIREBASE_STORAGE_BUCKET || fileConfig.storageBucket || '',
    messagingSenderId:
      process.env.FIREBASE_MESSAGING_SENDER_ID ||
      fileConfig.messagingSenderId ||
      '',
    appId: process.env.FIREBASE_APP_ID || fileConfig.appId || '',
  };
}

export function isFirebaseConfigured() {
  const config = resolveConfig();
  return Boolean(config.apiKey && config.projectId && config.appId);
}

let db = null;
let emulatorConnected = false;

export function getDb() {
  if (!isFirebaseConfigured()) return null;
  if (db) return db;

  const config = resolveConfig();
  const app = getApps().length ? getApps()[0] : initializeApp(config);
  db = getFirestore(app);

  if (
    !emulatorConnected &&
    (process.env.FIRESTORE_EMULATOR_HOST ||
      process.env.USE_FIREBASE_EMULATOR === '1')
  ) {
    const hostPort = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8085';
    const [host, port] = hostPort.split(':');
    connectFirestoreEmulator(db, host, Number(port || 8085));
    emulatorConnected = true;
  }

  return db;
}
