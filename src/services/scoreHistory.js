import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { getDb, isFirebaseConfigured } from './firebase';

const STORAGE_KEY = 'card_arena_game_history_v1';

function normalizeRecord(raw, id) {
  return {
    id: id || raw.id || `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    winner: raw.winner || 'Unknown',
    date: raw.date || new Date().toISOString(),
    players: Array.isArray(raw.players) ? raw.players : [],
    source: raw.source || 'local',
  };
}

async function readLocalHistory() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((item) => normalizeRecord(item, item.id)) : [];
  } catch {
    return [];
  }
}

async function writeLocalHistory(records) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records.slice(0, 50)));
}

export async function saveGameResult(result) {
  const record = {
    winner: result.winner,
    players: result.players || [],
    date: new Date().toISOString(),
  };

  let saved = null;
  const db = getDb();
  if (db && isFirebaseConfigured()) {
    try {
      const docRef = await addDoc(collection(db, 'gameHistory'), {
        ...record,
        createdAt: serverTimestamp(),
      });
      saved = normalizeRecord({ ...record, source: 'firestore' }, docRef.id);
    } catch (error) {
      console.warn('Firestore save failed, saving locally.', error?.message || error);
    }
  }

  if (!saved) {
    saved = normalizeRecord({ ...record, source: 'local' });
  }

  const local = await readLocalHistory();
  local.unshift(saved);
  await writeLocalHistory(local);
  return saved;
}

export async function loadGameHistory() {
  const db = getDb();
  if (db && isFirebaseConfigured()) {
    try {
      const q = query(collection(db, 'gameHistory'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const cloud = snap.docs.map((docSnap) => {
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
      if (cloud.length) {
        await writeLocalHistory(cloud);
        return cloud;
      }
    } catch (error) {
      console.warn('Firestore load failed, using local history.', error?.message || error);
    }
  }

  return readLocalHistory();
}

export function getHistoryMode() {
  return isFirebaseConfigured() ? 'firestore' : 'local-async-storage';
}
