import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import PrimaryButton from '../components/PrimaryButton';
import Screen from '../components/Screen';
import { getHistoryMode, loadGameHistory } from '../services/scoreHistory';
import { colors, radii, spacing } from '../constants/theme';

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString('en-PK', {
      timeZone: 'Asia/Karachi',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function HistoryCard({ item }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.winner}>Winner: {item.winner}</Text>
        <Text style={styles.date}>{formatDate(item.date)}</Text>
      </View>
      <View style={styles.scores}>
        {item.players.map((player) => (
          <View key={`${item.id}-${player.name}`} style={styles.scoreRow}>
            <Text
              style={[
                styles.player,
                player.name === item.winner && styles.winnerPlayer,
              ]}
            >
              {player.name}
            </Text>
            <Text style={styles.score}>{player.score}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function HistoryScreen({ navigation }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mode = getHistoryMode();

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      setError('');
      loadGameHistory()
        .then((items) => {
          if (active) setRecords(items);
        })
        .catch((err) => {
          if (active) setError(err?.message || 'Failed to load history');
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Game History</Text>
        <Text style={styles.subtitle}>
          {mode === 'firestore'
            ? 'Loaded from Firebase Firestore.'
            : 'Saved on this device (add Firebase keys in firebaseConfig.js for cloud History).'}
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.emerald} size="large" />
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>
                {error ? 'Could not load history' : 'No games yet'}
              </Text>
              <Text style={styles.emptyText}>
                {error ||
                  'Finished matches will appear here with winner, date, and scores.'}
              </Text>
            </View>
          }
          renderItem={({ item }) => <HistoryCard item={item} />}
        />
      )}

      <View style={styles.footer}>
        <PrimaryButton
          label="Back to Home"
          variant="ghost"
          onPress={() => navigation.navigate('Home')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
  },
  subtitle: {
    marginTop: spacing.xs,
    color: colors.textMuted,
    fontSize: 13,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardHeader: {
    marginBottom: spacing.md,
  },
  winner: {
    color: colors.goldBright,
    fontSize: 16,
    fontWeight: '800',
  },
  date: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  scores: {
    gap: spacing.xs,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  player: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  winnerPlayer: {
    color: colors.emerald,
    fontWeight: '800',
  },
  score: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  empty: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: spacing.sm,
  },
  emptyText: {
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
  },
});
