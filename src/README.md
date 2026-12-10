# The Fast Lane

A DOS-style, pixel-art recreation of the classic "keep up with the neighbors" life-sim board game.
Plain HTML5 canvas + vanilla JS. No build step, no dependencies, no image/audio files.

**Run it:** open `index.html` in a browser (Chrome/Edge/Firefox).

- 1-4 human players (hot-seat) race one computer rival (Smith) to hit all four goals:
  Wealth, Happiness, Education, Career.
- Music: `M` toggles, sound effects: `S` toggles.
- Auto-saves at the start of each round; "Restore Game" on the title screen reloads it.

## Layout
| file | what |
|---|---|
| `js/data.js`   | names, prices, jobs, degrees, tuning numbers (`THEME`, `CFG`) - **edit here to re-skin or rebalance** |
| `js/gfx.js`    | 320x240 canvas, bitmap font, buttons, mouse input |
| `js/art.js`    | all pixel art drawn in code (buildings, people, icons) |
| `js/audio.js`  | WebAudio chiptune music + sound effects |
| `js/logic.js`  | game rules (no drawing) |
| `js/screens.js`| menus, board, turn flow |
| `js/places.js` | the inside of each building |
| `js/demo.js` | the title-screen "Watch Demo" (a bot plays three weeks; `#demotest` runs it headless) |

## Dev helpers
- `index.html#debug=socket` (or `bank`, `hitech`, `goals`, `status`, `weekend`, `win`, ...) jumps to a screen.
- `index.html#selftest` simulates 30 games with a bot; `#uitest` drives the real UI with synthetic clicks.
- `index.html#audittest` draws every screen, building, sub-screen, walking caption and weekend/news card and lists any text that lands outside the centre panel (it prints NO OVERFLOWS when clean). Run it after adding text.
- `index.html#playtest` plays 8 complete games (1-4 players, rival on/off, goals from 40 to 400) through the real setup screens, turn flow, weekend cards, winner/results and menus, checking for errors and bad numbers. `?n=3` limits it to the first 3 games, `?trace=1` logs game 1 week by week.
- `index.html#strongtest` has a planning bot reach 50/50/50/50 goals alone, to see how fast a competent human can finish (about week 23-35); use it to keep Smith beatable. `#selftest` ends by printing his finish weeks per difficulty.
