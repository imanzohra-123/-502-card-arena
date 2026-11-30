process.env.FIREBASE_API_KEY = 'demo-key';
process.env.FIREBASE_AUTH_DOMAIN = 'demo.firebaseapp.com';
process.env.FIREBASE_PROJECT_ID = 'demo-502-card-arena';
process.env.FIREBASE_STORAGE_BUCKET = 'demo-502-card-arena.appspot.com';
process.env.FIREBASE_MESSAGING_SENDER_ID = '1234567890';
process.env.FIREBASE_APP_ID = '1:1234567890:web:abcdef';
process.env.USE_FIREBASE_EMULATOR = '1';
process.env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:8085';

async function main() {
  const { initializeApp, getApps, deleteApp } = await import('firebase/app');
  const { getFirestore, connectFirestoreEmulator, addDoc, collection, getDocs, serverTimestamp } =
    await import('firebase/firestore');

  const config = {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    projectId: process.env.FIREBASE_PROJECT_ID,
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.FIREBASE_APP_ID,
  };

  const app = getApps().length ? getApps()[0] : initializeApp(config);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, '127.0.0.1', 8085);

  const docRef = await addDoc(collection(db, 'gameHistory'), {
    winner: 'You',
    players: [
      { name: 'You', score: 95 },
      { name: 'Sara', score: 510 },
    ],
    date: new Date().toISOString(),
    createdAt: serverTimestamp(),
  });

  const snap = await getDocs(collection(db, 'gameHistory'));
  if (snap.empty) throw new Error('Firestore emulator returned no docs');
  console.log('Firestore emulator write/read passed. Doc id:', docRef.id, 'count:', snap.size);
  await deleteApp(app);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
