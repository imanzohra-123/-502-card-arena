import { makeCard, RANKS, SUITS } from '../constants/cards';

export function createDeck() {
  const deck = [];
  SUITS.forEach((suit) => {
    RANKS.forEach((rank) => {
      deck.push(makeCard(rank, suit));
    });
  });
  return deck;
}

export function shuffle(cards) {
  const next = [...cards];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = next[i];
    next[i] = next[j];
    next[j] = temp;
  }
  return next;
}

export function isNeutralStarter(card) {
  if (!card) return false;
  if (card.rank === '2' || card.rank === 'J' || card.rank === 'A') return false;
  if (card.rank === '7' && card.suit === '♥') return false;
  return true;
}

export function drawStarter(deck) {
  const pile = [...deck];
  const buried = [];
  let starter = null;

  while (pile.length > 0) {
    const card = pile.shift();
    if (isNeutralStarter(card)) {
      starter = card;
      break;
    }
    buried.push(card);
  }

  return {
    drawPile: [...pile, ...buried],
    starter,
  };
}
