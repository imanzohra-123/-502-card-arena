import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { getSpecialLabel, isRedSuit } from '../constants/cards';
import { colors, radii } from '../constants/theme';

export default function PlayingCard({
  card,
  faceDown = false,
  selected = false,
  disabled = false,
  size = 'md',
  onPress,
  showSpecialHint = false,
}) {
  const dims = SIZE_MAP[size] || SIZE_MAP.md;
  const special = card && showSpecialHint ? getSpecialLabel(card) : null;

  if (faceDown || !card) {
    return (
      <Animatable.View
        animation="fadeIn"
        duration={400}
        style={[styles.card, dims, styles.back, selected && styles.selected]}
      >
        <View style={styles.backPattern}>
          <Text style={styles.backMark}>502</Text>
        </View>
      </Animatable.View>
    );
  }

  const suitColor = isRedSuit(card.suit) ? colors.suitRed : colors.suitBlack;

  return (
    <Animatable.View
      animation={selected ? 'pulse' : 'fadeInUp'}
      duration={selected ? 600 : 450}
      iterationCount={selected ? 'infinite' : 1}
    >
    <Pressable
      disabled={disabled || !onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        dims,
        selected && styles.selected,
        pressed && onPress && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.cornerRank, { color: suitColor }]}>{card.rank}</Text>
      <Text style={[styles.cornerSuit, { color: suitColor }]}>{card.suit}</Text>
      <Text style={[styles.centerSuit, { color: suitColor, fontSize: dims.center }]}>
        {card.suit}
      </Text>
      <Text style={[styles.cornerRankBottom, { color: suitColor }]}>{card.rank}</Text>
      <Text style={[styles.cornerSuitBottom, { color: suitColor }]}>{card.suit}</Text>
      {special ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{special}</Text>
        </View>
      ) : null}
    </Pressable>
    </Animatable.View>
  );
}

const SIZE_MAP = {
  sm: { width: 44, height: 64, center: 18 },
  md: { width: 62, height: 90, center: 28 },
  lg: { width: 78, height: 112, center: 36 },
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardFace,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: '#d7ddd8',
    padding: 5,
    overflow: 'hidden',
    shadowColor: colors.shadow,
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  back: {
    backgroundColor: colors.cardBack,
    borderColor: colors.emeraldDark,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
  },
  backPattern: {
    flex: 1,
    width: '100%',
    margin: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0a3a30',
  },
  backMark: {
    color: colors.goldBright,
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 1,
  },
  cornerRank: {
    position: 'absolute',
    top: 4,
    left: 5,
    fontSize: 12,
    fontWeight: '800',
  },
  cornerSuit: {
    position: 'absolute',
    top: 16,
    left: 5,
    fontSize: 11,
    fontWeight: '700',
  },
  cornerRankBottom: {
    position: 'absolute',
    bottom: 4,
    right: 5,
    fontSize: 12,
    fontWeight: '800',
    transform: [{ rotate: '180deg' }],
  },
  cornerSuitBottom: {
    position: 'absolute',
    bottom: 16,
    right: 5,
    fontSize: 11,
    fontWeight: '700',
    transform: [{ rotate: '180deg' }],
  },
  centerSuit: {
    position: 'absolute',
    alignSelf: 'center',
    top: '36%',
    fontWeight: '700',
  },
  selected: {
    borderColor: colors.gold,
    borderWidth: 2,
    transform: [{ translateY: -10 }],
  },
  pressed: {
    opacity: 0.92,
  },
  disabled: {
    opacity: 0.55,
  },
  badge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    backgroundColor: colors.goldSoft,
    borderRadius: 4,
    paddingVertical: 1,
  },
  badgeText: {
    color: colors.bgDeep,
    fontSize: 7,
    fontWeight: '800',
    textAlign: 'center',
  },
});
