import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from './firebase';

const MEMORY_KEY = 'score-history-memory';

function getMemoryStore() {
  if (!globalThis[MEMORY_KEY]) {
    globalThis[MEMORY_KEY] = [];
  }
  return globalThis[MEMORY_KEY];
}

function normalizeRecord(raw, id) {
  return {
    id: id || raw.id || `local-${Date.now()}`,
    winner: raw.winner || 'Unknown',
    date: raw.date || new Date().toISOString(),
    players: Array.isArray(raw.players) ? raw.players : [],
    source: raw.source || 'local',
  };
}

export async function saveGameResult(result) {
  const record = {
    winner: result.winner,
    players: result.players || [],
    date: new Date().toISOString(),
  };

  const db = getDb();
  if (db && isFirebaseConfigured()) {
    try {
      const docRef = await addDoc(collection(db, 'gameHistory'), {
        ...record,
        createdAt: serverTimestamp(),
      });
      return normalizeRecord({ ...record, source: 'firestore' }, docRef.id);
    } catch (error) {
      console.warn('Firestore save failed, using local history.', error?.message || error);
    }
  }

  const local = normalizeRecord({ ...record, source: 'local' });
  getMemoryStore().unshift(local);
  return local;
}

export async function loadGameHistory() {
  const db = getDb();
  if (db && isFirebaseConfigured()) {
    try {
      const q = query(collection(db, 'gameHistory'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      return snap.docs.map((docSnap) => {
        const data = docSnap.data();
        return normalizeRecord(
          {
            winner: data.winner,
            players: data.players,
            date:
              data.date ||
              (data.createdAt?.toDate
                ? data.createdAt.toDate().toISOString()
                : new Date().toISOString()),
            source: 'firestore',
          },
          docSnap.id
        );
      });
    } catch (error) {
      console.warn('Firestore load failed, using local history.', error?.message || error);
    }
  }

  return [...getMemoryStore()];
}

export function getHistoryMode() {
  return isFirebaseConfigured() ? 'firestore' : 'local-fallback';
}
