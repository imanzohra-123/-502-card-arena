import { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyBotMove,
  chooseBotMove,
  chooseSuit,
  continueAfterRound,
  createGame,
  drawCard,
  getCurrentPlayer,
  playCard,
  serializeResults,
} from './engine';

const BOT_DELAY_MS = 700;
const ROUND_PAUSE_MS = 1400;

export default function useGameController({ botCount = 3, onGameOver } = {}) {
  const [game, setGame] = useState(() => createGame(botCount));
  const [selectedId, setSelectedId] = useState(null);
  const onGameOverRef = useRef(onGameOver);
  const busyRef = useRef(false);

  useEffect(() => {
    onGameOverRef.current = onGameOver;
  }, [onGameOver]);

  const resetGame = useCallback(() => {
    busyRef.current = false;
    setSelectedId(null);
    setGame(createGame(botCount));
  }, [botCount]);

  const runBots = useCallback((startingState) => {
    let state = startingState;
    const steps = [];

    while (
      state.phase === 'playing' &&
      !getCurrentPlayer(state).isHuman
    ) {
      const move = chooseBotMove(state);
      state = applyBotMove(state, move);
      steps.push(state);

      if (state.phase === 'roundOver' || state.phase === 'gameOver') break;
      if (steps.length > 40) break;
    }

    return { state, steps };
  }, []);

  useEffect(() => {
    if (game.phase === 'gameOver') {
      const timer = setTimeout(() => {
        onGameOverRef.current?.(serializeResults(game));
      }, 900);
      return () => clearTimeout(timer);
    }

    if (game.phase === 'roundOver') {
      const timer = setTimeout(() => {
        setGame((current) => {
          if (current.phase !== 'roundOver') return current;
          const next = continueAfterRound(current);
          const { state } = runBots(next);
          return state;
        });
      }, ROUND_PAUSE_MS);
      return () => clearTimeout(timer);
    }

    const current = getCurrentPlayer(game);
    if (game.phase === 'playing' && current && !current.isHuman) {
      const timer = setTimeout(() => {
        setGame((latest) => {
          if (latest.phase !== 'playing') return latest;
          const active = getCurrentPlayer(latest);
          if (!active || active.isHuman) return latest;
          const moved = applyBotMove(latest, chooseBotMove(latest));
          const { state } = runBots(moved);
          return state;
        });
      }, BOT_DELAY_MS);
      return () => clearTimeout(timer);
    }

    return undefined;
  }, [game, runBots]);

  const attemptPlay = useCallback((cardId) => {
    setGame((current) => {
      if (current.phase !== 'playing' && current.phase !== 'awaitingSuit') {
        return current;
      }
      const active = getCurrentPlayer(current);
      if (!active?.isHuman) {
        return {
          ...current,
          message: 'Wait for your turn.',
          messageTone: 'danger',
        };
      }
      if (!cardId) {
        return {
          ...current,
          message: 'Select a card from your hand first.',
          messageTone: 'danger',
        };
      }

      const next = playCard(current, cardId);
      if (next.phase === 'awaitingSuit') {
        setSelectedId(cardId);
        return next;
      }
      if (
        next.messageTone === 'danger' &&
        next.discardPile.length === current.discardPile.length
      ) {
        return next;
      }

      setSelectedId(null);
      if (next.phase !== 'playing') return next;
      const { state } = runBots(next);
      return state;
    });
  }, [runBots]);

  const attemptDraw = useCallback(() => {
    setGame((current) => {
      if (current.phase !== 'playing') return current;
      const active = getCurrentPlayer(current);
      if (!active?.isHuman) {
        return {
          ...current,
          message: "Wait for your turn.",
          messageTone: 'danger',
        };
      }
      const next = drawCard(current);
      setSelectedId(null);
      if (next.phase !== 'playing') return next;
      const { state } = runBots(next);
      return state;
    });
  }, [runBots]);

  const selectSuit = useCallback((suit) => {
    setGame((current) => {
      if (current.phase !== 'awaitingSuit') return current;
      const next = chooseSuit(current, suit);
      setSelectedId(null);
      if (next.phase !== 'playing') return next;
      const { state } = runBots(next);
      return state;
    });
  }, [runBots]);

  return {
    game,
    selectedId,
    setSelectedId,
    attemptPlay,
    attemptDraw,
    selectSuit,
    resetGame,
  };
}
