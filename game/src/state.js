// Game state and rules: deal, play a card, light lanterns, score rounds to 10.
import { buildDeck, lightsLantern, lanternPoints } from './cards.js';

export const WINNING_SCORE = 10;
export const HAND_SIZE = 7;

export function newMatch() {
  return { scores: { you: 0, rival: 0 }, round: 0, winner: null };
}

export function newRound(match, random = Math.random) {
  const deck = buildDeck(random);
  const lanternColours = ['red', 'gold', 'teal'];
  const state = {
    match,
    deck,
    hands: { you: deck.splice(0, HAND_SIZE), rival: deck.splice(0, HAND_SIZE) },
    lanterns: lanternColours.map((colour) => ({
      colour,
      value: 3 + Math.floor(random() * 6), // target 3-8
      litBy: null,
    })),
    discard: [deck.pop()],
    turn: 'you',
    message: 'Your turn — light a lantern!',
    lastEvent: null,
    roundOver: false,
  };
  match.round++;
  return state;
}

function draw(state, who) {
  if (state.deck.length === 0 && state.discard.length > 1) {
    const top = state.discard.pop();
    state.deck = state.discard.splice(0).reverse();
    state.discard = [top];
  }
  const card = state.deck.pop();
  if (card) state.hands[who].push(card);
}

// Play hand[who][index]. Returns an event describing what happened for animation.
export function playCard(state, who, index) {
  const hand = state.hands[who];
  const card = hand[index];
  if (!card || state.roundOver || state.turn !== who) return null;
  hand.splice(index, 1);

  const lantern = state.lanterns.find((l) => lightsLantern(card, l));
  let event;
  if (lantern) {
    lantern.litBy = who;
    const points = lanternPoints(lantern);
    state.match.scores[who] += points;
    event = { kind: 'lit', who, card, lantern, points };
    state.message = who === 'you'
      ? `You lit the ${lantern.colour} lantern! +${points}`
      : `Rival lit the ${lantern.colour} lantern. +${points}`;
  } else {
    const top = state.discard[state.discard.length - 1];
    const exact = top && top.colour === card.colour && top.value === card.value;
    state.discard.push(card);
    event = { kind: exact ? 'bonus' : 'discard', who, card };
    state.message = exact
      ? (who === 'you' ? 'Exact match — bonus turn!' : 'Rival matched exactly — bonus turn!')
      : (who === 'you' ? 'Discarded. Rival plays…' : 'Rival discarded. Your turn!');
    if (exact) {
      draw(state, who);
      state.lastEvent = event;
      return event; // same player goes again
    }
  }

  draw(state, who);

  if (state.match.scores[who] >= WINNING_SCORE) {
    state.match.winner = who;
    state.roundOver = true;
    event.kind = 'match-won';
  } else if (state.lanterns.every((l) => l.litBy)) {
    state.roundOver = true;
    event.kind = 'round-over';
    state.message = 'All three lanterns lit — new round!';
  } else {
    state.turn = who === 'you' ? 'rival' : 'you';
  }
  state.lastEvent = event;
  return event;
}

export const playableIndexes = (state, who) =>
  state.hands[who]
    .map((card, i) => (state.lanterns.some((l) => lightsLantern(card, l)) ? i : -1))
    .filter((i) => i >= 0);
