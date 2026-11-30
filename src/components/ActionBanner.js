import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../constants/theme';

export default function ActionBanner({ message, tone = 'info' }) {
  if (!message) return null;

  return (
    <View
      style={[
        styles.banner,
        tone === 'danger' && styles.danger,
        tone === 'gold' && styles.gold,
        tone === 'success' && styles.success,
      ]}
    >
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.emeraldSoft,
    borderColor: colors.emerald,
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  danger: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
  },
  gold: {
    backgroundColor: colors.goldSoft,
    borderColor: colors.gold,
  },
  success: {
    backgroundColor: colors.emeraldSoft,
    borderColor: colors.emerald,
  },
  text: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});
