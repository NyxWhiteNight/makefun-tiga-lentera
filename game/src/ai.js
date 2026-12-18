// Rival keeper AI: greedy lantern lighting, exact-match bonus hunting, safe discards.
import { lightsLantern, lanternPoints } from './cards.js';

export function chooseRivalCard(state) {
  const hand = state.hands.rival;
  const top = state.discard[state.discard.length - 1];

  // 1. Light the most valuable lantern possible, spending the smallest sufficient card.
  let best = null;
  hand.forEach((card, i) => {
    for (const lantern of state.lanterns) {
      if (lightsLantern(card, lantern)) {
        const score = lanternPoints(lantern) * 10 - card.value;
        if (!best || score > best.score) best = { i, score };
      }
    }
  });
  if (best) return best.i;

  // 2. Exact-match discard for a bonus turn.
  const exact = hand.findIndex((c) => top && c.colour === top.colour && c.value === top.value);
  if (exact >= 0) return exact;

  // 3. Discard the least useful card: low value, colour with no unlit lantern first.
  const wanted = new Set(state.lanterns.filter((l) => !l.litBy).map((l) => l.colour));
  let worst = 0;
  hand.forEach((card, i) => {
    const keep = (wanted.has(card.colour) ? 10 : 0) + card.value;
    const worstKeep = (wanted.has(hand[worst].colour) ? 10 : 0) + hand[worst].value;
    if (keep < worstKeep) worst = i;
  });
  return worst;
}
