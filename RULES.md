# 502 Card Game — Rules Summary

Source inspected: [SuitSaga Arena](https://502-game.vercel.app/)  
Primary rules page: https://502-game.vercel.app/rules  
Also checked: FAQ and House Rules pages (6 November 2026 update).

This document records **only** what the reference site states. Uncertain items are listed separately.

---

## Game overview

- Fast **shedding** card game for **2 to 6** players.
- Goal each round: get rid of all your cards first (or win instantly with 7♥).
- Cards left in hand become **penalty points**.
- Anyone whose total reaches **502 or more** is **eliminated**.
- The **last player still under 502** wins the game.

---

## Setup

1. One standard **52-card deck**, no jokers.
2. Deal **7 cards** to every player still in the game.
3. Turn the next card face up to start the **discard pile**. Remaining cards are the **draw pile**.
4. If the starter card is a **2**, a **Jack**, **any Ace**, or the **7 of Hearts**, put it under the deck and turn another card. The round must start on a **neutral** card.
5. First player:
   - Round 1: first player to join / start (online tables).
   - Later rounds: the player with the **fewest points** last round (normally the round winner).
6. Play always moves in **one fixed direction**. There is **no reverse** card.

---

## A normal turn

Do **exactly one** of:

1. **Play** one card that matches the top discard by **suit or value**  
   (e.g. on 9♣ you may play any Club or any 9), **or**
2. **Draw** one card from the draw pile — turn ends immediately; you **cannot** play the drawn card until your next turn.

You **may** draw even if you hold a playable card.

---

## Special cards

| Card | Effect | Can it be answered? |
| --- | --- | --- |
| **Jack** (any suit) | Wild. Playable on any card. You **name a suit**; next player must follow that suit (or play Jack / 7♥ / draw). | Next may play another Jack, 7♥, or draw. |
| **7♥** | Wild. Ends the round **immediately**; you win the round even with cards left. Cards still in your hand **still score**. | No — round over. |
| **2** (any suit) | Next player must **draw 2**. | Yes: another 2. Penalty grows: 2 → 4 → 6 → 8… First who cannot/will not add a 2 draws the total. |
| **A♠** | Next player must **draw 5**. | Yes: **any other Ace** passes the 5 on. Penalty stays **5** (does not grow). |
| **8** (any suit) | Next player is **skipped**. | Yes: that player may play an 8 to pass the skip onward. Otherwise they lose the turn and **do not draw**. |

### Other Aces

A♥, A♦, A♣ have **no** special effect alone. Their only power is passing on a pending **A♠** penalty.

### Penalties come first

If a 2-penalty, Ace-penalty, or skip is waiting for you, normal play is paused. You may **only** answer with the matching type (2 / Ace / 8) or accept the penalty. A **Jack** or **7♥** **cannot** cancel a pending penalty.

---

## Ending a round

The round ends when a player:

- plays their **last card**, or
- plays the **7 of Hearts** at any time.

If your final card is a **2** or **A♠**, the next player must still draw the penalty before scoring, and they get **no chance to answer** it.

If the draw pile runs out: shuffle all discard cards **except the top card** into a new draw pile.

---

## Scoring (cards left in hand)

| Card | Points each |
| --- | --- |
| 7♥ and A♠ | **100** |
| 2, 8, Jack (any suit) | **30** |
| Ace of Hearts, Diamonds, or Clubs | **20** |
| 10, Queen, King | **10** |
| 3, 4, 5, 6, 9 and the other 7s | **5** |

- Empty-hand winner scores **0**.
- **7♥** winner still counts remaining cards.

Example from the site: A♠ + J♦ + 4♣ = 100 + 30 + 5 = **135**.

---

## Elimination and winning the game

- Scores **carry over** between rounds.
- After each round, anyone at **502 or more** is eliminated (several can leave in one round).
- The **round winner is never eliminated in that round**, even if a 7♥ finish pushed them past 502. They are checked again after the **next** round.
- Continue until **one** player remains under 502 — that player wins.
- **Tie-break:** if every remaining player crosses 502 in the same round, the one with the **lowest total** wins.

---

## Planned mobile scope (502 Card Arena)

For the Expo assignment we will implement **local play** (human + computer opponents), not live multiplayer rooms. Rules above still apply; player count will be chosen in-app (2–6 including bots).

---

## Uncertain / not fully specified by the site

These are **not invented** for implementation until clarified or chosen as explicit house options:

1. **First-player on round 1 in a solo/offline app** — site says “first to join the table”; offline has no join order. Needs a clear offline rule (e.g. random or fixed “You” starts).
2. **Bot / AI behavior** — site offers Play vs AI but does not publish decision algorithms.
3. **Exact seating / turn direction** — “same direction” is stated; clockwise vs counterclockwise is not named.
4. **Misplay / illegal card handling** — described as a face-to-face tip on House Rules, not as enforced online behavior detail.
5. **Dealer rotation** — House Rules tip for real tables; online rules page does not require a dealer role for play logic.
6. **Whether Jack after a named suit must still “match” only the named suit** — site says next must play that suit, a Jack, or 7♥ (or draw). Confirmed for the named-suit case; no extra edge cases beyond that are listed.
7. **House-rule variants** (Jack naming a value, wilds blocking penalties, stacking Aces, play-after-draw, 7♥ scores 0, 5-card deal, different elimination limits, two decks) are **optional table variants**, **not** the standard SuitSaga Arena rules. Standard online rules are what we will follow unless we document a deliberate change.

---

## Explicitly out of scope for standard rules (variants only)

From the House Rules page — SuitSaga Arena online tables do **not** use these by default:

- Jack naming a **value** as well as a suit  
- Jack / 7♥ cancelling penalties  
- Aces stacking (+5 each)  
- Playing a card on the same turn after drawing  
- 7♥ winner scoring 0  
- Dealing 5 cards at large tables  
- Elimination limits other than 502  
- Two-deck play  
