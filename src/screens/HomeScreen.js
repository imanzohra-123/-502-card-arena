import { ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import AppLogo from '../components/AppLogo';
import PrimaryButton from '../components/PrimaryButton';
import Screen from '../components/Screen';
import { QUICK_INSTRUCTIONS } from '../constants/mockData';
import { colors, radii, spacing } from '../constants/theme';

export default function HomeScreen({ navigation }) {
  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Animatable.View animation="fadeInDown" duration={700} style={styles.hero}>
          <AppLogo />
        </Animatable.View>

        <Animatable.View animation="fadeInUp" delay={150} duration={650} style={styles.actions}>
          <PrimaryButton
            label="Play Game"
            onPress={() =>
              navigation.navigate('Game', { gameKey: Date.now() })
            }
          />
          <PrimaryButton
            label="Game History"
            variant="ghost"
            onPress={() => navigation.navigate('History')}
          />
        </Animatable.View>

        <Animatable.View animation="fadeInUp" delay={280} duration={650} style={styles.panel}>
          <Text style={styles.panelTitle}>How to play</Text>
          {QUICK_INSTRUCTIONS.map((line, index) => (
            <Animatable.View
              key={line}
              animation="fadeInRight"
              delay={350 + index * 80}
              style={styles.instructionRow}
            >
              <View style={styles.dot} />
              <Text style={styles.instruction}>{line}</Text>
            </Animatable.View>
          ))}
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
    marginBottom: spacing.xxl,
  },
  actions: {
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  panelTitle: {
    color: colors.goldBright,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.emerald,
    marginTop: 6,
  },
  instruction: {
    flex: 1,
    color: colors.text,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '500',
  },
});
