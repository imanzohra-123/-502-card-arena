import AsyncStorage from '@react-native-async-storage/async-storage';
import { getHistoryMode, loadGameHistory, saveGameResult } from '../src/services/scoreHistory';

async function main() {
  await AsyncStorage.clear();
  console.log('History mode:', getHistoryMode());
  const saved = await saveGameResult({
    winner: 'You',
    players: [
      { name: 'You', score: 120 },
      { name: 'Omar', score: 520 },
    ],
  });
  if (!saved?.id) throw new Error('saveGameResult did not return a record');
  const list = await loadGameHistory();
  if (!list.length) throw new Error('loadGameHistory returned empty after save');
  if (list[0].winner !== 'You') throw new Error('saved winner mismatch');
  console.log('Persistent history save/load passed. Records:', list.length, 'source:', list[0].source);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
