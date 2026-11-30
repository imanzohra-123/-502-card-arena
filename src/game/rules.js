import { getCardPoints, getSpecialLabel } from '../constants/cards';

export { getCardPoints, getSpecialLabel };

export function handPoints(hand) {
  return hand.reduce((total, card) => total + getCardPoints(card), 0);
}

export function isSevenHearts(card) {
  return card?.rank === '7' && card?.suit === '♥';
}

export function isAceOfSpades(card) {
  return card?.rank === 'A' && card?.suit === '♠';
}

export function isJack(card) {
  return card?.rank === 'J';
}

export function isTwo(card) {
  return card?.rank === '2';
}

export function isEight(card) {
  return card?.rank === '8';
}

export function isAce(card) {
  return card?.rank === 'A';
}

export function getRequiredMatch(state) {
  const top = state.discardPile[state.discardPile.length - 1];
  if (!top) return { suit: null, rank: null };
  return {
    suit: state.namedSuit || top.suit,
    rank: state.namedSuit ? null : top.rank,
  };
}

export function canPlayOnTop(card, state) {
  if (!card) return false;
  if (isJack(card) || isSevenHearts(card)) return true;

  const required = getRequiredMatch(state);
  if (required.suit && card.suit === required.suit) return true;
  if (required.rank && card.rank === required.rank) return true;
  return false;
}

export function canAnswerPenalty(card, pending) {
  if (!card || !pending) return false;
  if (pending.type === 'draw2') return isTwo(card);
  if (pending.type === 'draw5') return isAce(card);
  if (pending.type === 'skip') return isEight(card);
  return false;
}

export function canPlayCard(card, state) {
  if (!card || state.phase !== 'playing') return false;
  if (state.pending) return canAnswerPenalty(card, state.pending);
  return canPlayOnTop(card, state);
}

export function describeInvalidPlay(card, state) {
  if (!card) return 'Select a card first.';
  if (state.pending?.type === 'draw2') {
    return 'A draw-2 penalty is pending. Play a 2 or draw the cards.';
  }
  if (state.pending?.type === 'draw5') {
    return 'Ace of Spades penalty is pending. Play any Ace or draw 5.';
  }
  if (state.pending?.type === 'skip') {
    return 'You are being skipped. Play an 8 or accept the skip.';
  }
  const required = getRequiredMatch(state);
  if (required.suit && !required.rank) {
    return `Must play ${required.suit}, a Jack, or 7♥ (or draw).`;
  }
  return `Must match ${required.rank}${required.suit} by suit or value (or draw).`;
}

export function buildPenaltyFromCard(card) {
  if (isTwo(card)) return { type: 'draw2', amount: 2 };
  if (isAceOfSpades(card)) return { type: 'draw5', amount: 5 };
  if (isEight(card)) return { type: 'skip', amount: 0 };
  return null;
}

export function stackPenalty(pending, card) {
  if (!pending) return buildPenaltyFromCard(card);
  if (pending.type === 'draw2' && isTwo(card)) {
    return { type: 'draw2', amount: pending.amount + 2 };
  }
  if (pending.type === 'draw5' && isAce(card)) {
    return { type: 'draw5', amount: 5 };
  }
  if (pending.type === 'skip' && isEight(card)) {
    return { type: 'skip', amount: 0 };
  }
  return pending;
}
