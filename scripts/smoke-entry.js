import { createDeck, shuffle, drawStarter, isNeutralStarter } from '../src/game/deck';
import { canPlayCard, handPoints } from '../src/game/rules';
import {
  applyBotMove,
  chooseBotMove,
  chooseSuit,
  continueAfterRound,
  createGame,
  drawCard,
  getCurrentPlayer,
  getDiscardTop,
  playCard,
} from '../src/game/engine';
import { getCardPoints, makeCard } from '../src/constants/cards';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function forceTop(state, card) {
  return {
    ...state,
    discardPile: [...state.discardPile.slice(0, -1), card],
    namedSuit: null,
    pending: null,
  };
}

function giveHuman(state, cards) {
  const next = {
    ...state,
    players: state.players.map((player) =>
      player.isHuman ? { ...player, hand: cards.map((c) => ({ ...c })) } : player
    ),
  };
  next.currentPlayerIndex = next.players.findIndex((p) => p.isHuman);
  next.phase = 'playing';
  return next;
}

console.log('Running 502 engine smoke tests...');

assert(createDeck().length === 52, 'deck has 52 cards');
assert(getCardPoints(makeCard('A', '♠')) === 100, 'A♠ is 100');
assert(getCardPoints(makeCard('7', '♥')) === 100, '7♥ is 100');
assert(getCardPoints(makeCard('J', '♦')) === 30, 'Jack is 30');
assert(
  handPoints([makeCard('A', '♠'), makeCard('J', '♦'), makeCard('4', '♣')]) === 135,
  'example hand scores 135'
);

const started = drawStarter(shuffle(createDeck()));
assert(started.starter, 'starter exists');
assert(isNeutralStarter(started.starter), 'starter is neutral');

let game = createGame(1);
assert(game.players.length === 2, 'human + 1 bot');
assert(getCurrentPlayer(game).isHuman, 'human starts round 1');
assert(getCurrentPlayer(game).hand.length === 7, '7 cards dealt');
assert(game.discardPile.length === 1, 'discard has starter');

let top = getDiscardTop(game);
game = giveHuman(game, [
  makeCard('3', top.suit),
  makeCard('Q', top.suit === '♣' ? '♦' : '♣'),
]);
game = forceTop(game, top);

const matchBySuit = game.players[0].hand[0];
assert(canPlayCard(matchBySuit, game), 'matching suit is legal');

const bad = game.players[0].hand[1];
assert(!canPlayCard(bad, game), 'non-matching card illegal');
const denied = playCard(game, bad.id);
assert(denied.messageTone === 'danger', 'invalid play shows danger message');
assert(denied.discardPile.length === game.discardPile.length, 'invalid play keeps discard');

game = playCard(game, matchBySuit.id);
assert(getDiscardTop(game).id === matchBySuit.id, 'valid play updates discard');

game = createGame(1);
const before = getCurrentPlayer(game).hand.length;
game = drawCard(game);
assert(
  game.players.find((p) => p.isHuman).hand.length === before + 1,
  'draw adds one card'
);
assert(!getCurrentPlayer(game).isHuman, 'turn passes after draw');

game = createGame(1);
game = giveHuman(game, [makeCard('J', '♠'), makeCard('4', '♦')]);
game = forceTop(game, makeCard('9', '♣'));
game = playCard(game, 'J♠');
assert(game.phase === 'awaitingSuit', 'Jack waits for suit');
game = chooseSuit(game, '♥');
assert(game.namedSuit === '♥', 'named suit stored');
assert(getDiscardTop(game).rank === 'J', 'Jack on discard');

game = createGame(1);
game = giveHuman(game, [makeCard('2', '♣'), makeCard('5', '♦')]);
game = forceTop(game, makeCard('5', '♣'));
game = playCard(game, '2♣');
assert(game.pending?.type === 'draw2', '2 creates draw2 pending');
assert(game.pending.amount === 2, 'draw2 amount is 2');

game = createGame(1);
game = giveHuman(game, [makeCard('7', '♥'), makeCard('3', '♠')]);
game = forceTop(game, makeCard('9', '♦'));
game = playCard(game, '7♥');
assert(game.phase === 'roundOver' || game.phase === 'gameOver', '7♥ ends round');

game = createGame(1);
let guard = 0;
while (game.phase !== 'gameOver' && guard < 500) {
  if (game.phase === 'roundOver') {
    game = continueAfterRound(game);
    guard += 1;
    continue;
  }
  const current = getCurrentPlayer(game);
  if (current.isHuman) {
    const playable = current.hand.find((card) => canPlayCard(card, game));
    if (playable) {
      game = playCard(game, playable.id);
      if (game.phase === 'awaitingSuit') game = chooseSuit(game, '♠');
    } else {
      game = drawCard(game);
    }
  } else {
    game = applyBotMove(game, chooseBotMove(game));
  }
  guard += 1;
}

assert(game.phase === 'gameOver', `full match should end (phase=${game.phase}, steps=${guard})`);
console.log(`Full match reached gameOver in ${guard} steps.`);
console.log('All smoke checks passed.');
