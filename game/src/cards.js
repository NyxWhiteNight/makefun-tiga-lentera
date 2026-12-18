// Card definitions: four lantern colours, numbers 1-9, one 36-card deck.
export const COLOURS = [
  { id: 'red', name: 'Ember Red', glyph: '◆', css: '#e8452c', soft: '#ffd9d2' },
  { id: 'teal', name: 'River Teal', glyph: '●', css: '#0e9594', soft: '#cdeeed' },
  { id: 'blue', name: 'Night Blue', glyph: '▲', css: '#2f5fd0', soft: '#d3e0fb' },
  { id: 'gold', name: 'Festival Gold', glyph: '★', css: '#e8a812', soft: '#fdeecb' },
];

export const colourOf = (id) => COLOURS.find((c) => c.id === id);

export function buildDeck(random = Math.random) {
  const deck = [];
  for (const colour of COLOURS) {
    for (let value = 1; value <= 9; value++) {
      deck.push({ id: `${colour.id}-${value}`, colour: colour.id, value });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// A card lights a lantern when the colour matches and the number meets or beats it.
export const lightsLantern = (card, lantern) =>
  !lantern.litBy && card.colour === lantern.colour && card.value >= lantern.value;

export const lanternPoints = (lantern) => (lantern.colour === 'gold' ? 3 : 1);
