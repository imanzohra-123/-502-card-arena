import { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import ActionBanner from '../components/ActionBanner';
import Pile from '../components/Pile';
import PlayerSeat from '../components/PlayerSeat';
import PlayingCard from '../components/PlayingCard';
import PrimaryButton from '../components/PrimaryButton';
import ScoreBoard from '../components/ScoreBoard';
import Screen from '../components/Screen';
import { getSpecialLabel } from '../constants/cards';
import {
  MOCK_DISCARD_TOP,
  MOCK_HAND,
  MOCK_OPPONENT_COUNTS,
  MOCK_PLAYERS,
} from '../constants/mockData';
import { colors, radii, spacing } from '../constants/theme';

export default function GameScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const [selectedId, setSelectedId] = useState(null);
  const [hand] = useState(MOCK_HAND);
  const [discardTop] = useState(MOCK_DISCARD_TOP);
  const [actionMessage, setActionMessage] = useState(
    'Your turn — match suit or value, or draw.'
  );
  const [actionTone, setActionTone] = useState('info');

  const opponents = useMemo(
    () => MOCK_PLAYERS.filter((player) => !player.isHuman),
    []
  );
  const you = MOCK_PLAYERS.find((player) => player.isHuman);
  const selectedCard = hand.find((card) => card.id === selectedId);
  const compactSeats = width < 380;

  const onSelectCard = (card) => {
    setSelectedId((current) => (current === card.id ? null : card.id));
    const special = getSpecialLabel(card);
    if (special) {
      setActionTone('gold');
      setActionMessage(`Selected ${card.rank}${card.suit} — ${special}`);
    } else {
      setActionTone('info');
      setActionMessage(`Selected ${card.rank}${card.suit}`);
    }
  };

  const onDraw = () => {
    setSelectedId(null);
    setActionTone('info');
    setActionMessage('Drew 1 card from the draw pile (UI preview).');
  };

  const onPlaySelected = () => {
    if (!selectedCard) {
      setActionTone('danger');
      setActionMessage('Select a card from your hand first.');
      return;
    }
    const special = getSpecialLabel(selectedCard);
    if (special) {
      setActionTone('gold');
      setActionMessage(`Played ${selectedCard.rank}${selectedCard.suit}: ${special}`);
    } else {
      setActionTone('success');
      setActionMessage(`Played ${selectedCard.rank}${selectedCard.suit}`);
    }
  };

  const finishPreview = () => {
    navigation.replace('Result', {
      winner: 'You',
      players: MOCK_PLAYERS.map((player) => ({
        name: player.name,
        score: player.score,
      })),
    });
  };

  return (
    <Screen>
      <View style={styles.topBar}>
        <Text style={styles.roundLabel}>Round preview</Text>
        <Text style={styles.turnLabel}>Turn: You</Text>
      </View>

      <View style={styles.scores}>
        <ScoreBoard players={MOCK_PLAYERS} activePlayerId="you" />
      </View>

      <View style={styles.opponents}>
        {opponents.map((player) => (
          <PlayerSeat
            key={player.id}
            name={player.name}
            cardCount={MOCK_OPPONENT_COUNTS[player.id] || 4}
            score={player.score}
            compact={compactSeats}
          />
        ))}
      </View>

      <View style={styles.table}>
        <Pile
          label="Draw"
          faceDown
          countLabel="24 left"
          onPress={onDraw}
        />
        <Pile label="Discard" card={discardTop} countLabel="Top card" />
      </View>

      <View style={styles.bannerWrap}>
        <ActionBanner message={actionMessage} tone={actionTone} />
      </View>

      <View style={styles.handHeader}>
        <Text style={styles.handTitle}>{you?.name || 'You'}</Text>
        <Text style={styles.handMeta}>{hand.length} cards in hand</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.hand}
      >
        {hand.map((card) => (
          <View key={card.id} style={styles.handCard}>
            <PlayingCard
              card={card}
              selected={selectedId === card.id}
              showSpecialHint
              onPress={() => onSelectCard(card)}
            />
          </View>
        ))}
      </ScrollView>

      <View style={styles.controls}>
        <PrimaryButton
          label="Play Card"
          onPress={onPlaySelected}
          style={styles.controlBtn}
        />
        <PrimaryButton
          label="Draw"
          variant="ghost"
          onPress={onDraw}
          style={styles.controlBtn}
        />
        <PrimaryButton
          label="End Preview"
          variant="gold"
          onPress={finishPreview}
          style={styles.controlBtn}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roundLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  turnLabel: {
    color: colors.goldBright,
    fontSize: 13,
    fontWeight: '800',
  },
  scores: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  opponents: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    justifyContent: 'center',
  },
  table: {
    marginTop: spacing.lg,
    marginHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderRadius: radii.xl,
    backgroundColor: colors.bgGreen,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
  },
  bannerWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  handHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  handTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  handMeta: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  hand: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  handCard: {
    marginRight: spacing.xs,
  },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  controlBtn: {
    flexGrow: 1,
    minWidth: 100,
  },
});
