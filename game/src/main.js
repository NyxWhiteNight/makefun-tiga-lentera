// Main loop: title screen, turns against the rival keeper, keyboard and mouse play.
import { newMatch, newRound, playCard } from './state.js';
import { chooseRivalCard } from './ai.js';
import { render, showEnd } from './render.js';

let match = newMatch();
let state = newRound(match);
let selected = 0;
let busy = false;

const draw = () => render(state, selected, (i) => play(i));

function afterMove() {
  draw();
  if (state.match.winner) {
    setTimeout(() => showEnd(state), 700);
    return;
  }
  if (state.roundOver) {
    setTimeout(() => {
      state = newRound(match);
      selected = 0;
      busy = false;
      draw();
    }, 1600);
    return;
  }
  if (state.turn === 'rival') {
    busy = true;
    setTimeout(() => {
      playCard(state, 'rival', chooseRivalCard(state));
      busy = false;
      afterMove();
    }, 850);
  }
}

function play(index) {
  if (busy || state.turn !== 'you' || state.roundOver) return;
  selected = index;
  if (playCard(state, 'you', index)) afterMove();
}

function start() {
  match = newMatch();
  state = newRound(match);
  selected = 0;
  busy = false;
  document.getElementById('title-screen').classList.add('hidden');
  document.getElementById('end-screen').classList.add('hidden');
  draw();
}

document.getElementById('start-button').addEventListener('click', start);
document.getElementById('again-button').addEventListener('click', start);
document.addEventListener('keydown', (event) => {
  const count = state.hands.you.length;
  if (event.key === 'ArrowRight') selected = (selected + 1) % count;
  else if (event.key === 'ArrowLeft') selected = (selected + count - 1) % count;
  else if (event.key === 'Enter' || event.key === ' ') play(selected);
  else return;
  event.preventDefault();
  draw();
});

// Screenshot/demo hook: ?demo=title|table|bonus|win|loss renders a staged real state.
const demo = new URLSearchParams(location.search).get('demo');
if (demo) {
  document.getElementById('title-screen').classList.add('hidden');
  if (demo === 'title') document.getElementById('title-screen').classList.remove('hidden');
  if (demo === 'table' || demo === 'bonus') {
    match.scores = { you: 6, rival: 4 };
    state.lanterns[0].litBy = 'you';
    state.message = demo === 'bonus' ? 'Exact match — bonus turn!' : 'Your turn — light the gold lantern!';
    if (demo === 'bonus') state.lastEvent = { kind: 'bonus' };
  }
  if (demo === 'win' || demo === 'loss') {
    match.scores = demo === 'win' ? { you: 10, rival: 6 } : { you: 5, rival: 10 };
    match.winner = demo === 'win' ? 'you' : 'rival';
    state.lanterns.forEach((l, i) => { l.litBy = i === 1 ? 'rival' : 'you'; });
    showEnd(state);
  }
}
draw();
