import { useCallback, useEffect } from 'react';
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
import SuitPicker from '../components/SuitPicker';
import { getCurrentPlayer, getDiscardTop } from '../game/engine';
import useGameController from '../game/useGameController';
import { saveGameResult } from '../services/scoreHistory';
import { colors, radii, spacing } from '../constants/theme';

export default function GameScreen({ navigation, route }) {
  const { width } = useWindowDimensions();
  const gameKey = route.params?.gameKey || 'default';

  const onGameOver = useCallback(
    async (results) => {
      try {
        await saveGameResult(results);
      } catch (error) {
        console.warn('Could not save score history', error);
      }
      navigation.replace('Result', results);
    },
    [navigation]
  );

  const {
    game,
    selectedId,
    setSelectedId,
    attemptPlay,
    attemptDraw,
    selectSuit,
    resetGame,
  } = useGameController({ botCount: 1, onGameOver });

  useEffect(() => {
    resetGame();
  }, [gameKey, resetGame]);

  const current = getCurrentPlayer(game);
  const you = game.players.find((player) => player.isHuman);
  const opponents = game.players.filter((player) => !player.isHuman);
  const discardTop = getDiscardTop(game);
  const isYourTurn = current?.isHuman && game.phase === 'playing';
  const compactSeats = width < 380;
  const selectedCard = you?.hand.find((card) => card.id === selectedId);

  const onSelectCard = (card) => {
    if (!isYourTurn) {
      return;
    }
    setSelectedId((currentId) => (currentId === card.id ? null : card.id));
  };

  const onPlaySelected = () => {
    if (!isYourTurn) return;
    if (!selectedCard) {
      setSelectedId(null);
      attemptPlay('');
      return;
    }
    attemptPlay(selectedCard.id);
  };

  const onTapCard = (card) => {
    if (!isYourTurn) return;
    if (selectedId === card.id) {
      attemptPlay(card.id);
      return;
    }
    onSelectCard(card);
  };

  let turnLabel = '…';
  if (game.phase === 'awaitingSuit') turnLabel = 'Choose a suit';
  else if (game.phase === 'roundOver') turnLabel = 'Round over';
  else if (game.phase === 'gameOver') turnLabel = 'Game over';
  else if (current) turnLabel = `Turn: ${current.name}`;

  const pendingLabel = game.pending
    ? game.pending.type === 'skip'
      ? 'Skip pending'
      : `Draw ${game.pending.amount} pending`
    : game.namedSuit
      ? `Suit: ${game.namedSuit}`
      : `Round ${game.round}`;

  return (
    <Screen>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Text style={styles.roundLabel}>{pendingLabel}</Text>
          <Text style={styles.turnLabel}>{turnLabel}</Text>
        </View>

        <View style={styles.scores}>
          <ScoreBoard
            players={game.players}
            activePlayerId={current?.id}
          />
        </View>

        <View style={styles.opponents}>
          {opponents.map((player) => (
            <PlayerSeat
              key={player.id}
              name={player.name}
              cardCount={player.hand.length}
              score={player.score}
              isActive={current?.id === player.id}
              compact={compactSeats}
            />
          ))}
        </View>

        <View style={styles.table}>
          <Pile
            label="Draw"
            faceDown
            countLabel={`${game.drawPile.length} left`}
            onPress={isYourTurn ? attemptDraw : undefined}
          />
          <Pile
            label="Discard"
            card={discardTop}
            countLabel={
              game.namedSuit ? `Named ${game.namedSuit}` : 'Top card'
            }
          />
        </View>

        <View style={styles.bannerWrap}>
          <ActionBanner message={game.message} tone={game.messageTone} />
        </View>

        <View style={styles.handHeader}>
          <Text style={styles.handTitle}>{you?.name || 'You'}</Text>
          <Text style={styles.handMeta}>
            {you?.hand.length || 0} cards in hand
          </Text>
        </View>

        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hand}
        >
          {(you?.hand || []).map((card) => (
            <View key={card.id} style={styles.handCard}>
              <PlayingCard
                card={card}
                selected={selectedId === card.id}
                showSpecialHint
                disabled={!isYourTurn}
                onPress={() => onTapCard(card)}
              />
            </View>
          ))}
        </ScrollView>

        <View style={styles.controls}>
          <PrimaryButton
            label="Play Card"
            onPress={onPlaySelected}
            disabled={!isYourTurn}
            style={styles.controlBtn}
          />
          <PrimaryButton
            label={game.pending ? 'Take Penalty' : 'Draw'}
            variant="ghost"
            onPress={attemptDraw}
            disabled={!isYourTurn}
            style={styles.controlBtn}
          />
          <PrimaryButton
            label="Home"
            variant="gold"
            onPress={() => navigation.navigate('Home')}
            style={styles.controlBtn}
          />
        </View>
      </ScrollView>

      <SuitPicker
        visible={game.phase === 'awaitingSuit'}
        onSelect={selectSuit}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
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
