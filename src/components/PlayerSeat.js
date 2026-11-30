import { StyleSheet, Text, View } from 'react-native';
import PlayingCard from './PlayingCard';
import { colors, radii, spacing } from '../constants/theme';

export default function PlayerSeat({
  name,
  cardCount,
  score,
  isActive = false,
  compact = false,
}) {
  const backs = Array.from({ length: Math.min(cardCount, 5) });

  return (
    <View style={[styles.seat, isActive && styles.active, compact && styles.compact]}>
      <View style={styles.meta}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.detail}>
          {cardCount} cards · {score} pts
        </Text>
      </View>
      <View style={styles.cards}>
        {backs.map((_, index) => (
          <View
            key={`${name}-back-${index}`}
            style={[styles.stackItem, { left: index * (compact ? 10 : 12) }]}
          >
            <PlayingCard faceDown size={compact ? 'sm' : 'md'} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  seat: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    minWidth: 110,
  },
  compact: {
    minWidth: 96,
    padding: spacing.xs + 2,
  },
  active: {
    borderColor: colors.gold,
    backgroundColor: colors.goldSoft,
  },
  meta: {
    marginBottom: spacing.xs,
  },
  name: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  detail: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  cards: {
    height: 68,
    position: 'relative',
  },
  stackItem: {
    position: 'absolute',
    top: 0,
  },
});
