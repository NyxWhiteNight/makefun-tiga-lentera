# Tiga Lentera

![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/NyxWhiteNight/makefun-tiga-lentera/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/NyxWhiteNight/makefun-tiga-lentera/reward.svg)

A card game for the [make.fun](https://make.fun) "Make the best card game" bounty.

Light the three lanterns. First keeper to 10 points wins the night market.

- Match a lantern's colour and meet or beat its number to light it.
- Gold lantern scores 3, red and teal score 1.
- Discard an exact match of the top card to steal a bonus turn.

Play: serve `game/` with any static server and open `index.html` in desktop Chrome.
Click a card, or use arrow keys and Enter. No network, no build step.

Source layout: `game/src/cards.js` (deck), `state.js` (rules), `ai.js` (rival keeper),
`render.js` (DOM cards and lanterns), `main.js` (turn loop), `table.css` (night-market table).
