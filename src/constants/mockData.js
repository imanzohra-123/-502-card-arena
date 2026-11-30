import { makeCard } from './cards';

export const MOCK_PLAYERS = [
  { id: 'you', name: 'You', isHuman: true, score: 85, eliminated: false },
  { id: 'bot1', name: 'Omar', isHuman: false, score: 140, eliminated: false },
  { id: 'bot2', name: 'Sara', isHuman: false, score: 210, eliminated: false },
  { id: 'bot3', name: 'Zain', isHuman: false, score: 95, eliminated: false },
];

export const MOCK_HAND = [
  makeCard('9', '♣'),
  makeCard('2', '♥'),
  makeCard('J', '♦'),
  makeCard('8', '♠'),
  makeCard('A', '♠'),
  makeCard('7', '♥'),
  makeCard('4', '♦'),
];

export const MOCK_DISCARD_TOP = makeCard('9', '♦');

export const MOCK_OPPONENT_COUNTS = {
  bot1: 5,
  bot2: 6,
  bot3: 4,
};

export const MOCK_HISTORY = [
  {
    id: 'g1',
    date: '2026-11-28T18:40:00.000Z',
    winner: 'You',
    players: [
      { name: 'You', score: 120 },
      { name: 'Omar', score: 520 },
      { name: 'Sara', score: 510 },
    ],
  },
  {
    id: 'g2',
    date: '2026-11-26T21:15:00.000Z',
    winner: 'Sara',
    players: [
      { name: 'You', score: 540 },
      { name: 'Omar', score: 310 },
      { name: 'Sara', score: 95 },
      { name: 'Zain', score: 505 },
    ],
  },
  {
    id: 'g3',
    date: '2026-11-22T16:05:00.000Z',
    winner: 'Omar',
    players: [
      { name: 'You', score: 502 },
      { name: 'Omar', score: 180 },
    ],
  },
];

export const QUICK_INSTRUCTIONS = [
  'Match the discard pile by suit or value, or draw one card.',
  '2s force draws, 8s skip, Jacks name a suit, A♠ draws 5.',
  '7♥ ends the round instantly. Reach 502 points and you are out.',
];
