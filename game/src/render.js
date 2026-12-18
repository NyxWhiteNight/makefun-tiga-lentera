// Rendering: DOM cards and lanterns, crisp values at screenshot thumbnail size.
import { colourOf } from './cards.js';
import { WINNING_SCORE, playableIndexes } from './state.js';

const $ = (id) => document.getElementById(id);

export function cardElement(card, { small = false, playable = false, selected = false } = {}) {
  const colour = colourOf(card.colour);
  const el = document.createElement('div');
  el.className = 'card' + (small ? ' small' : '') + (playable ? ' playable' : '') + (selected ? ' selected' : '');
  el.style.setProperty('--c', colour.css);
  el.style.setProperty('--soft', colour.soft);
  el.innerHTML =
    `<span class="corner tl">${card.value}<i>${colour.glyph}</i></span>` +
    `<span class="big-glyph">${colour.glyph}</span>` +
    `<span class="big-value">${card.value}</span>` +
    `<span class="corner br">${card.value}<i>${colour.glyph}</i></span>`;
  el.title = `${colour.name} ${card.value}`;
  return el;
}

function lanternElement(lantern) {
  const colour = colourOf(lantern.colour);
  const el = document.createElement('div');
  el.className = 'lantern' + (lantern.litBy ? ` lit lit-${lantern.litBy}` : '');
  el.style.setProperty('--c', colour.css);
  el.style.setProperty('--soft', colour.soft);
  const points = lantern.colour === 'gold' ? '3 pts' : '1 pt';
  el.innerHTML =
    `<div class="lantern-body"><span class="lantern-glyph">${colour.glyph}</span>` +
    `<span class="lantern-value">${lantern.litBy ? '✦' : '≥' + lantern.value}</span></div>` +
    `<div class="lantern-label">${colour.name.split(' ')[1]} · ${points}` +
    (lantern.litBy ? `<br><b>${lantern.litBy === 'you' ? 'Lit by you' : 'Lit by rival'}</b>` : '') +
    `</div>`;
  return el;
}

function renderScore(id, points) {
  const root = $(id);
  root.querySelector('.points').textContent = points;
  const pips = root.querySelector('.pips');
  pips.innerHTML = '';
  for (let i = 0; i < WINNING_SCORE; i++) {
    const pip = document.createElement('span');
    pip.className = 'pip' + (i < points ? ' on' : '');
    pips.append(pip);
  }
}

export function render(state, selectedIndex, onPlay) {
  renderScore('score-you', state.match.scores.you);
  renderScore('score-rival', state.match.scores.rival);
  $('banner').textContent = state.message;
  $('banner').className = state.lastEvent?.kind === 'bonus' ? 'bonus-flash' : '';

  const rival = $('rival-hand');
  rival.innerHTML = '';
  state.hands.rival.forEach((card) => rival.append(cardElement(card, { small: true })));

  const lanterns = $('lanterns');
  lanterns.innerHTML = '';
  state.lanterns.forEach((lantern) => lanterns.append(lanternElement(lantern)));

  const deck = $('deck-pile');
  deck.innerHTML = `<span>${state.deck.length}</span><small>deck</small>`;
  const discard = $('discard-pile');
  discard.innerHTML = '';
  const top = state.discard[state.discard.length - 1];
  if (top) discard.append(cardElement(top, { small: true }));

  const playable = new Set(playableIndexes(state, 'you'));
  const yours = $('your-hand');
  yours.innerHTML = '';
  state.hands.you.forEach((card, i) => {
    const el = cardElement(card, {
      playable: state.turn === 'you' && playable.has(i),
      selected: i === selectedIndex,
    });
    el.addEventListener('click', () => onPlay(i));
    yours.append(el);
  });
}

export function showEnd(state) {
  const won = state.match.winner === 'you';
  $('end-title').textContent = won ? '🏮 You win the night!' : 'The rival wins…';
  $('end-text').textContent = won
    ? `Final score ${state.match.scores.you} – ${state.match.scores.rival}. All three lanterns bow to you.`
    : `Final score ${state.match.scores.you} – ${state.match.scores.rival}. The lanterns went dark this time — light them again.`;
  $('end-screen').classList.toggle('lost', !won);
  $('end-screen').classList.remove('hidden');
}
