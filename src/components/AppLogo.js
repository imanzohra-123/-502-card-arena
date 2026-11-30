import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../constants/theme';

export default function AppLogo({ compact = false }) {
  return (
    <View style={[styles.wrap, compact && styles.compact]}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>502</Text>
      </View>
      {!compact ? (
        <View style={styles.copy}>
          <Text style={styles.title}>Card Arena</Text>
          <Text style={styles.tagline}>Shed fast. Stay under 502.</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  compact: {
    alignItems: 'flex-start',
  },
  badge: {
    width: 92,
    height: 92,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    shadowColor: colors.emerald,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },
  badgeText: {
    color: colors.goldBright,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 1,
  },
  copy: {
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  tagline: {
    marginTop: spacing.xs,
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '500',
  },
});
