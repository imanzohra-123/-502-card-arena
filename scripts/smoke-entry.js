import { createDeck, shuffle, drawStarter, isNeutralStarter } from '../src/game/deck';
import { canPlayCard, handPoints, canAnswerPenalty } from '../src/game/rules';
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
  serializeResults,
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
    phase: 'playing',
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
  next.pending = null;
  next.namedSuit = null;
  return next;
}

function givePlayer(state, index, cards) {
  const next = {
    ...state,
    players: state.players.map((player, i) =>
      i === index ? { ...player, hand: cards.map((c) => ({ ...c })) } : player
    ),
  };
  return next;
}

console.log('Running 502 engine smoke tests...');

// --- Deck / scoring ---
assert(createDeck().length === 52, 'deck has 52 cards');
assert(getCardPoints(makeCard('A', '♠')) === 100, 'A♠ is 100');
assert(getCardPoints(makeCard('7', '♥')) === 100, '7♥ is 100');
assert(getCardPoints(makeCard('2', '♥')) === 30, '2 is 30');
assert(getCardPoints(makeCard('8', '♣')) === 30, '8 is 30');
assert(getCardPoints(makeCard('J', '♦')) === 30, 'Jack is 30');
assert(getCardPoints(makeCard('A', '♥')) === 20, 'other Ace is 20');
assert(getCardPoints(makeCard('10', '♠')) === 10, '10 is 10');
assert(getCardPoints(makeCard('Q', '♠')) === 10, 'Q is 10');
assert(getCardPoints(makeCard('K', '♠')) === 10, 'K is 10');
assert(getCardPoints(makeCard('5', '♠')) === 5, '5 is 5');
assert(
  handPoints([makeCard('A', '♠'), makeCard('J', '♦'), makeCard('4', '♣')]) === 135,
  'example hand scores 135'
);

const started = drawStarter(shuffle(createDeck()));
assert(started.starter, 'starter exists');
assert(isNeutralStarter(started.starter), 'starter is neutral');

// --- Deal / distribution ---
let game = createGame(3);
assert(game.players.length === 4, '1 human + 3 bots');
game.players.forEach((player) => {
  assert(player.hand.length === 7, `${player.name} received 7 cards`);
});
assert(game.discardPile.length === 1, 'one starter on discard');
assert(getCurrentPlayer(game).isHuman, 'human starts round 1');

// --- Valid / invalid moves ---
let top = getDiscardTop(game);
game = giveHuman(game, [
  makeCard('3', top.suit),
  makeCard('Q', top.suit === '♣' ? '♦' : '♣'),
]);
game = forceTop(game, top);
const matchBySuit = game.players[0].hand[0];
const bad = game.players[0].hand[1];
assert(canPlayCard(matchBySuit, game), 'matching suit is legal');
assert(!canPlayCard(bad, game), 'non-matching card illegal');
const denied = playCard(game, bad.id);
assert(denied.messageTone === 'danger', 'invalid play shows danger message');
assert(denied.discardPile.length === game.discardPile.length, 'invalid keeps discard');
game = playCard(game, matchBySuit.id);
assert(getDiscardTop(game).id === matchBySuit.id, 'valid play updates discard');
assert(!getCurrentPlayer(game).isHuman, 'turn switches after valid play');

// --- Draw ---
game = createGame(1);
const before = getCurrentPlayer(game).hand.length;
game = drawCard(game);
assert(
  game.players.find((p) => p.isHuman).hand.length === before + 1,
  'draw adds one card'
);
assert(!getCurrentPlayer(game).isHuman, 'turn passes after draw');

// --- Jack + suit ---
game = createGame(1);
game = giveHuman(game, [makeCard('J', '♠'), makeCard('4', '♦')]);
game = forceTop(game, makeCard('9', '♣'));
game = playCard(game, 'J♠');
assert(game.phase === 'awaitingSuit', 'Jack waits for suit');
game = chooseSuit(game, '♥');
assert(game.namedSuit === '♥', 'named suit stored');
assert(getDiscardTop(game).rank === 'J', 'Jack on discard');

// --- 2 stacks ---
game = createGame(1);
game = giveHuman(game, [makeCard('2', '♣'), makeCard('5', '♦')]);
game = forceTop(game, makeCard('5', '♣'));
game = playCard(game, '2♣');
assert(game.pending?.type === 'draw2' && game.pending.amount === 2, '2 pending draw2');
const botIndex = game.currentPlayerIndex;
game = givePlayer(game, botIndex, [makeCard('2', '♥'), makeCard('9', '♦')]);
assert(canAnswerPenalty(makeCard('2', '♥'), game.pending), '2 answers draw2');
game = playCard(game, '2♥');
assert(game.pending?.amount === 4, '2s stack to 4');

// --- A♠ draw 5, pass with other Ace ---
game = createGame(1);
game = giveHuman(game, [makeCard('A', '♠'), makeCard('3', '♦')]);
game = forceTop(game, makeCard('3', '♠'));
game = playCard(game, 'A♠');
assert(game.pending?.type === 'draw5' && game.pending.amount === 5, 'A♠ pending 5');
game = givePlayer(game, game.currentPlayerIndex, [makeCard('A', '♥'), makeCard('4', '♣')]);
game = playCard(game, 'A♥');
assert(game.pending?.type === 'draw5' && game.pending.amount === 5, 'Ace pass keeps 5');

// --- 8 skip ---
game = createGame(1);
game = giveHuman(game, [makeCard('8', '♦'), makeCard('4', '♣')]);
game = forceTop(game, makeCard('4', '♦'));
const afterEightTarget = game.players.findIndex((p) => !p.isHuman);
game = playCard(game, '8♦');
assert(game.pending?.type === 'skip', '8 creates skip');
game = givePlayer(game, game.currentPlayerIndex, [makeCard('9', '♠')]);
const skippedName = getCurrentPlayer(game).name;
game = drawCard(game);
assert(game.message.includes('skipped') || game.message.includes(skippedName), 'skip applied');

// --- 7♥ ends round ---
game = createGame(1);
game = giveHuman(game, [makeCard('7', '♥'), makeCard('3', '♠'), makeCard('4', '♠')]);
game = forceTop(game, makeCard('9', '♦'));
const scoreBefore = game.players[0].score;
game = playCard(game, '7♥');
assert(game.phase === 'roundOver' || game.phase === 'gameOver', '7♥ ends round');
assert(game.players[0].score > scoreBefore, '7♥ winner still scores remaining cards');

// --- Empty-hand win scores 0 for winner ---
game = createGame(1);
game = giveHuman(game, [makeCard('9', '♣')]);
game = forceTop(game, makeCard('9', '♦'));
game = playCard(game, '9♣');
assert(game.phase === 'roundOver' || game.phase === 'gameOver', 'last card ends round');
if (game.roundWinnerId === 'you') {
  // winner emptied hand: their added points this round should be 0 relative to prior 0
  assert(game.players[0].score === 0, 'empty-hand winner scores 0');
}

// --- Play again / reset ---
const fresh = createGame(3);
assert(fresh.round === 1, 'new game starts at round 1');
assert(fresh.players.every((p) => p.score === 0), 'Play Again style reset clears scores');
assert(fresh.phase === 'playing', 'new game is playing');

// --- Full match to game over ---
game = createGame(1);
let guard = 0;
while (game.phase !== 'gameOver' && guard < 600) {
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
const results = serializeResults(game);
assert(results.winner, 'serializeResults has winner');
assert(results.players.length >= 2, 'serializeResults has players');
console.log(`Full match reached gameOver in ${guard} steps. Winner: ${results.winner}`);
console.log('All smoke checks passed.');
