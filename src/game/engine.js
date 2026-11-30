import { SUITS } from '../constants/cards';
import { createDeck, drawStarter, shuffle } from './deck';
import {
  buildPenaltyFromCard,
  canPlayCard,
  describeInvalidPlay,
  getSpecialLabel,
  handPoints,
  isAceOfSpades,
  isEight,
  isJack,
  isSevenHearts,
  isTwo,
  stackPenalty,
} from './rules';

const BOT_NAMES = ['Omar', 'Sara', 'Zain', 'Hina', 'Ali'];
const ELIMINATION = 502;

function cloneState(state) {
  return {
    ...state,
    players: state.players.map((player) => ({
      ...player,
      hand: [...player.hand],
    })),
    drawPile: [...state.drawPile],
    discardPile: [...state.discardPile],
    pending: state.pending ? { ...state.pending } : null,
    lastAction: state.lastAction ? { ...state.lastAction } : null,
  };
}

function activePlayers(state) {
  return state.players.filter((player) => !player.eliminated);
}

function nextActiveIndex(state, fromIndex = state.currentPlayerIndex) {
  const total = state.players.length;
  let index = fromIndex;
  for (let step = 0; step < total; step += 1) {
    index = (index + 1) % total;
    if (!state.players[index].eliminated) return index;
  }
  return fromIndex;
}

function ensureDrawPile(state) {
  if (state.drawPile.length > 0) return state;
  if (state.discardPile.length <= 1) return state;

  const top = state.discardPile[state.discardPile.length - 1];
  const rest = state.discardPile.slice(0, -1);
  return {
    ...state,
    drawPile: shuffle(rest),
    discardPile: [top],
  };
}

function takeCards(state, playerIndex, count) {
  let next = cloneState(state);
  const drawn = [];
  for (let i = 0; i < count; i += 1) {
    next = ensureDrawPile(next);
    if (next.drawPile.length === 0) break;
    drawn.push(next.drawPile.shift());
  }
  next.players[playerIndex].hand = [
    ...next.players[playerIndex].hand,
    ...drawn,
  ];
  return { state: next, drawn };
}

function setMessage(state, message, tone = 'info', lastAction = null) {
  return {
    ...state,
    message,
    messageTone: tone,
    lastAction: lastAction || state.lastAction,
  };
}

function finishRound(state, winnerIndex, reason) {
  const next = cloneState(state);
  const winner = next.players[winnerIndex];
  const emptied = winner.hand.length === 0 && !isSevenHearts(next.lastPlayedCard);

  next.players.forEach((player, index) => {
    if (player.eliminated) return;
    if (index === winnerIndex && emptied) {
      return;
    }
    player.score += handPoints(player.hand);
  });

  next.players.forEach((player, index) => {
    if (player.eliminated) return;
    if (index === winnerIndex) return;
    if (player.score >= ELIMINATION) {
      player.eliminated = true;
    }
  });

  const remaining = activePlayers(next);
  next.phase = 'roundOver';
  next.roundWinnerId = winner.id;
  next.pending = null;
  next.namedSuit = null;
  next.messageTone = 'gold';
  next.message =
    reason ||
    `${winner.name} wins the round. Scores updated.`;

  if (remaining.length <= 1) {
    let gameWinner = remaining[0];
    if (!gameWinner) {
      const sorted = [...next.players].sort((a, b) => a.score - b.score);
      gameWinner = sorted[0];
    }
    next.phase = 'gameOver';
    next.gameWinnerId = gameWinner.id;
    next.message = `${gameWinner.name} wins the game!`;
    next.messageTone = 'success';
  }

  return next;
}

function applyPenaltyAndAdvance(state) {
  let next = cloneState(state);
  const playerIndex = next.currentPlayerIndex;
  const player = next.players[playerIndex];
  const pending = next.pending;

  if (!pending) return next;

  if (pending.type === 'skip') {
    next.pending = null;
    next = setMessage(
      next,
      `${player.name} is skipped.`,
      'info',
      { type: 'skip', playerId: player.id }
    );
    next.currentPlayerIndex = nextActiveIndex(next);
    return next;
  }

  const result = takeCards(next, playerIndex, pending.amount);
  next = result.state;
  next.pending = null;
  next = setMessage(
    next,
    `${player.name} draws ${result.drawn.length} card(s).`,
    'danger',
    { type: 'penaltyDraw', playerId: player.id, count: result.drawn.length }
  );
  next.currentPlayerIndex = nextActiveIndex(next);
  return next;
}

export function createGame(botCount = 3) {
  const players = [
    {
      id: 'you',
      name: 'You',
      isHuman: true,
      score: 0,
      hand: [],
      eliminated: false,
    },
  ];

  for (let i = 0; i < botCount; i += 1) {
    players.push({
      id: `bot${i + 1}`,
      name: BOT_NAMES[i] || `Bot ${i + 1}`,
      isHuman: false,
      score: 0,
      hand: [],
      eliminated: false,
    });
  }

  const state = {
    players,
    drawPile: [],
    discardPile: [],
    currentPlayerIndex: 0,
    namedSuit: null,
    pending: null,
    phase: 'playing',
    round: 0,
    roundWinnerId: null,
    gameWinnerId: null,
    message: '',
    messageTone: 'info',
    lastAction: null,
    lastPlayedCard: null,
    awaitingSuitCardId: null,
  };

  return startRound(state);
}

export function startRound(state) {
  const next = cloneState(state);
  next.round += 1;
  next.phase = 'playing';
  next.pending = null;
  next.namedSuit = null;
  next.roundWinnerId = null;
  next.lastPlayedCard = null;
  next.awaitingSuitCardId = null;
  next.lastAction = null;

  let deck = shuffle(createDeck());
  next.players.forEach((player) => {
    player.hand = [];
  });
  const alive = activePlayers(next);

  for (let deal = 0; deal < 7; deal += 1) {
    alive.forEach((player) => {
      const full = next.players.find((entry) => entry.id === player.id);
      full.hand.push(deck.shift());
    });
  }

  const started = drawStarter(deck);
  next.drawPile = started.drawPile;
  next.discardPile = started.starter ? [started.starter] : [];

  if (next.round === 1) {
    next.currentPlayerIndex = next.players.findIndex(
      (player) => player.isHuman && !player.eliminated
    );
    if (next.currentPlayerIndex < 0) next.currentPlayerIndex = 0;
  } else {
    let lowest = Infinity;
    let starterIndex = next.currentPlayerIndex;
    next.players.forEach((player, index) => {
      if (player.eliminated) return;
      if (player.score < lowest) {
        lowest = player.score;
        starterIndex = index;
      }
    });
    next.currentPlayerIndex = starterIndex;
  }

  const current = next.players[next.currentPlayerIndex];
  return setMessage(
    next,
    `Round ${next.round}. ${current.name}'s turn.`,
    'info'
  );
}

export function getCurrentPlayer(state) {
  return state.players[state.currentPlayerIndex];
}

export function playCard(state, cardId, namedSuit = null) {
  if (state.phase === 'awaitingSuit') {
    return setMessage(state, 'Choose a suit for the Jack first.', 'danger');
  }
  if (state.phase !== 'playing') {
    return setMessage(state, 'The round is not in play.', 'danger');
  }

  const player = getCurrentPlayer(state);
  const cardIndex = player.hand.findIndex((card) => card.id === cardId);
  if (cardIndex < 0) {
    return setMessage(state, 'That card is not in your hand.', 'danger');
  }

  const card = player.hand[cardIndex];
  if (!canPlayCard(card, state)) {
    return setMessage(state, describeInvalidPlay(card, state), 'danger');
  }

  if (isJack(card) && !namedSuit && !state.pending) {
    const next = cloneState(state);
    next.phase = 'awaitingSuit';
    next.awaitingSuitCardId = card.id;
    return setMessage(next, 'Jack played — choose a suit.', 'gold');
  }

  return commitPlayedCard(state, cardId, namedSuit);
}

export function chooseSuit(state, suit) {
  if (state.phase !== 'awaitingSuit' || !state.awaitingSuitCardId) {
    return setMessage(state, 'No Jack is waiting for a suit.', 'danger');
  }
  if (!SUITS.includes(suit)) {
    return setMessage(state, 'Pick a valid suit.', 'danger');
  }
  return commitPlayedCard(state, state.awaitingSuitCardId, suit);
}

function commitPlayedCard(state, cardId, namedSuit) {
  let next = cloneState(state);
  const playerIndex = next.currentPlayerIndex;
  const player = next.players[playerIndex];
  const cardIndex = player.hand.findIndex((card) => card.id === cardId);
  if (cardIndex < 0) {
    return setMessage(next, 'That card is not in your hand.', 'danger');
  }

  const card = player.hand[cardIndex];
  if (next.phase === 'awaitingSuit') {
    next.phase = 'playing';
    next.awaitingSuitCardId = null;
  } else if (!canPlayCard(card, next)) {
    return setMessage(next, describeInvalidPlay(card, next), 'danger');
  }

  player.hand.splice(cardIndex, 1);
  next.discardPile.push(card);
  next.lastPlayedCard = card;

  const special = getSpecialLabel(card);
  let message = `${player.name} played ${card.rank}${card.suit}.`;
  let tone = 'success';

  if (next.pending) {
    next.pending = stackPenalty(next.pending, card);
    message = `${player.name} answered with ${card.rank}${card.suit}.`;
    tone = 'gold';
  } else if (isJack(card)) {
    next.namedSuit = namedSuit;
    next.pending = null;
    message = `${player.name} played Jack and named ${namedSuit}.`;
    tone = 'gold';
  } else {
    next.namedSuit = null;
    const penalty = buildPenaltyFromCard(card);
    next.pending = penalty;
    if (special) {
      message = `${player.name} played ${card.rank}${card.suit} — ${special}.`;
      tone = 'gold';
    }
  }

  next = setMessage(next, message, tone, {
    type: 'play',
    playerId: player.id,
    cardId: card.id,
    special,
  });

  if (isSevenHearts(card)) {
    return finishRound(next, playerIndex, `${player.name} played 7♥ and wins the round!`);
  }

  if (player.hand.length === 0) {
    if (next.pending && (isTwo(card) || isAceOfSpades(card))) {
      const victimIndex = nextActiveIndex(next, playerIndex);
      const forced = takeCards(next, victimIndex, next.pending.amount);
      next = forced.state;
      next.pending = null;
      next = setMessage(
        next,
        `${next.players[victimIndex].name} draws ${forced.drawn.length} from final penalty.`,
        'danger'
      );
    }
    return finishRound(next, playerIndex, `${player.name} went out!`);
  }

  next.currentPlayerIndex = nextActiveIndex(next, playerIndex);
  return next;
}

export function drawCard(state) {
  if (state.phase !== 'playing') {
    return setMessage(state, 'The round is not in play.', 'danger');
  }

  const player = getCurrentPlayer(state);

  if (state.pending?.type === 'skip') {
    return applyPenaltyAndAdvance(state);
  }

  if (state.pending?.type === 'draw2' || state.pending?.type === 'draw5') {
    return applyPenaltyAndAdvance(state);
  }

  let next = cloneState(state);
  const result = takeCards(next, next.currentPlayerIndex, 1);
  next = result.state;
  next.namedSuit = next.namedSuit;
  next = setMessage(
    next,
    `${player.name} draws a card.`,
    'info',
    { type: 'draw', playerId: player.id }
  );
  next.currentPlayerIndex = nextActiveIndex(next);
  return next;
}

export function continueAfterRound(state) {
  if (state.phase === 'gameOver') return state;
  if (state.phase !== 'roundOver') return state;
  return startRound(state);
}

export function chooseBotMove(state) {
  const player = getCurrentPlayer(state);
  if (!player || player.isHuman || player.eliminated) return null;

  if (state.pending) {
    const answer = player.hand.find((card) => canPlayCard(card, state));
    if (answer) {
      if (isJack(answer)) {
        return { type: 'play', cardId: answer.id, namedSuit: pickSuit(player.hand) };
      }
      return { type: 'play', cardId: answer.id };
    }
    return { type: 'draw' };
  }

  const playable = player.hand.filter((card) => canPlayCard(card, state));
  if (playable.length === 0) return { type: 'draw' };

  const seven = playable.find(isSevenHearts);
  if (seven && player.hand.length <= 3) {
    return { type: 'play', cardId: seven.id };
  }

  const specials = playable.filter(
    (card) => isTwo(card) || isEight(card) || isAceOfSpades(card) || isJack(card)
  );
  const pick = specials[0] || playable[0];
  if (isJack(pick)) {
    return { type: 'play', cardId: pick.id, namedSuit: pickSuit(player.hand) };
  }
  return { type: 'play', cardId: pick.id };
}

function pickSuit(hand) {
  const counts = { '♠': 0, '♥': 0, '♦': 0, '♣': 0 };
  hand.forEach((card) => {
    if (card.rank !== 'J') counts[card.suit] += 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

export function applyBotMove(state, move) {
  if (!move) return state;
  if (move.type === 'draw') return drawCard(state);
  return playCard(state, move.cardId, move.namedSuit || null);
}

export function getDiscardTop(state) {
  return state.discardPile[state.discardPile.length - 1] || null;
}

export function getGameWinner(state) {
  if (!state.gameWinnerId) return null;
  return state.players.find((player) => player.id === state.gameWinnerId) || null;
}

export function serializeResults(state) {
  const winner = getGameWinner(state);
  return {
    winner: winner?.name || 'Unknown',
    players: state.players.map((player) => ({
      name: player.name,
      score: player.score,
      eliminated: player.eliminated,
    })),
  };
}
