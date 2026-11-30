import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SUITS, SUIT_NAMES, isRedSuit } from '../constants/cards';
import { colors, radii, spacing } from '../constants/theme';

export default function SuitPicker({ visible, onSelect }) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>Choose a suit</Text>
          <Text style={styles.subtitle}>Your Jack names the next required suit.</Text>
          <View style={styles.grid}>
            {SUITS.map((suit) => (
              <Pressable
                key={suit}
                onPress={() => onSelect(suit)}
                style={({ pressed }) => [styles.suitBtn, pressed && styles.pressed]}
              >
                <Text
                  style={[
                    styles.suitSymbol,
                    { color: isRedSuit(suit) ? colors.suitRed : colors.text },
                  ]}
                >
                  {suit}
                </Text>
                <Text style={styles.suitName}>{SUIT_NAMES[suit]}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  sheet: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.gold,
    padding: spacing.xl,
  },
  title: {
    color: colors.goldBright,
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  suitBtn: {
    width: '45%',
    minWidth: 120,
    backgroundColor: colors.bgGreen,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  suitSymbol: {
    fontSize: 34,
    fontWeight: '800',
  },
  suitName: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
});
