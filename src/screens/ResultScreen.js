import { ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import PrimaryButton from '../components/PrimaryButton';
import Screen from '../components/Screen';
import { colors, radii, spacing } from '../constants/theme';

export default function ResultScreen({ navigation, route }) {
  const winner = route.params?.winner || 'You';
  const players = route.params?.players || [];

  const sorted = [...players].sort((a, b) => a.score - b.score);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <Animatable.View animation="zoomIn" duration={650} style={styles.hero}>
          <Text style={styles.kicker}>Match complete</Text>
          <Text style={styles.winner}>{winner} wins</Text>
          <Text style={styles.subtitle}>
            Last player under 502 points takes the arena.
          </Text>
        </Animatable.View>

        <Animatable.View animation="fadeInUp" delay={120} duration={550} style={styles.panel}>
          <Text style={styles.panelTitle}>Final scores</Text>
          {sorted.map((player, index) => (
            <View
              key={`${player.name}-${index}`}
              style={[
                styles.row,
                player.name === winner && styles.winnerRow,
              ]}
            >
              <View style={styles.rankBubble}>
                <Text style={styles.rankText}>{index + 1}</Text>
              </View>
              <Text style={styles.playerName}>{player.name}</Text>
              <Text style={styles.playerScore}>{player.score}</Text>
            </View>
          ))}
        </Animatable.View>

        <Animatable.View animation="fadeInUp" delay={220} duration={550} style={styles.actions}>
          <PrimaryButton
            label="Play Again"
            onPress={() =>
              navigation.replace('Game', { gameKey: Date.now() })
            }
          />
          <PrimaryButton
            label="Back to Home"
            variant="ghost"
            onPress={() => navigation.navigate('Home')}
          />
        </Animatable.View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  kicker: {
    color: colors.emerald,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  winner: {
    color: colors.goldBright,
    fontSize: 34,
    fontWeight: '900',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.sm,
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  panelTitle: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  winnerRow: {
    backgroundColor: colors.goldSoft,
    marginHorizontal: -spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    borderBottomWidth: 0,
  },
  rankBubble: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.bgGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  rankText: {
    color: colors.goldBright,
    fontWeight: '800',
    fontSize: 12,
  },
  playerName: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  playerScore: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  actions: {
    gap: spacing.md,
  },
});
