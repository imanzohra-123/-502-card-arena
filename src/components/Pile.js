import { Pressable, StyleSheet, Text, View } from 'react-native';
import PlayingCard from './PlayingCard';
import { colors, spacing } from '../constants/theme';

export default function Pile({
  label,
  card,
  faceDown = false,
  countLabel,
  onPress,
}) {
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.wrap, pressed && onPress && styles.pressed]}
    >
      <PlayingCard card={card} faceDown={faceDown} size="lg" />
      <Text style={styles.label}>{label}</Text>
      {countLabel ? <Text style={styles.count}>{countLabel}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.9,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  count: {
    color: colors.goldBright,
    fontSize: 11,
    fontWeight: '600',
  },
});
