export const SUITS = ['♠', '♥', '♦', '♣'];
export const SUIT_NAMES = {
  '♠': 'Spades',
  '♥': 'Hearts',
  '♦': 'Diamonds',
  '♣': 'Clubs',
};
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export function isRedSuit(suit) {
  return suit === '♥' || suit === '♦';
}

export function getCardPoints(card) {
  if (!card) return 0;
  if (card.rank === '7' && card.suit === '♥') return 100;
  if (card.rank === 'A' && card.suit === '♠') return 100;
  if (card.rank === '2' || card.rank === '8' || card.rank === 'J') return 30;
  if (card.rank === 'A') return 20;
  if (card.rank === '10' || card.rank === 'Q' || card.rank === 'K') return 10;
  return 5;
}

export function getSpecialLabel(card) {
  if (!card) return null;
  if (card.rank === '7' && card.suit === '♥') return 'Instant win';
  if (card.rank === 'A' && card.suit === '♠') return 'Draw 5';
  if (card.rank === '2') return 'Draw 2';
  if (card.rank === '8') return 'Skip';
  if (card.rank === 'J') return 'Wild suit';
  return null;
}

export function cardId(card) {
  return `${card.rank}${card.suit}`;
}

export function makeCard(rank, suit) {
  return { rank, suit, id: `${rank}${suit}` };
}
