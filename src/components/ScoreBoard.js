import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../constants/theme';

export default function ScoreBoard({ players, activePlayerId }) {
  return (
    <View style={styles.row}>
      {players.map((player) => {
        const active = player.id === activePlayerId;
        return (
          <View
            key={player.id}
            style={[
              styles.chip,
              active && styles.active,
              player.eliminated && styles.eliminated,
            ]}
          >
            <Text style={styles.name} numberOfLines={1}>
              {player.name}
            </Text>
            <Text style={styles.score}>{player.score}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    minWidth: 72,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  active: {
    borderColor: colors.gold,
    backgroundColor: colors.goldSoft,
  },
  eliminated: {
    opacity: 0.45,
  },
  name: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
  score: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
});
