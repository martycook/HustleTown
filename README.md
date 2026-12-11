# Hustle Town

<p align="center">
  <a href="https://martycook.github.io/HustleTown/"><img src="assets/play-button.svg" alt="Play Hustle Town now in your browser" width="400"></a>
</p>

<p align="center">Works in a desktop browser. Nothing to install.</p>

A DOS-style, pixel-art browser recreation of the classic "keep up with the neighbors" life-sim board game.
Plain HTML5 canvas and vanilla JS. No build step, no dependencies, no image or audio files: all art is drawn in code and all audio is WebAudio chiptune.

![Title screen](docs/screenshots/title.png)

## Run it

[Play it online](https://martycook.github.io/HustleTown/), or open `src/index.html` in a browser (Chrome, Edge or Firefox). That's it.

## How to play

- 1-4 human players (hot-seat) race an optional computer rival, Smith, to reach all four goals: **wealth, happiness, education and career**.
- Each player has 60 time units a week. Work, study, shop, bank and eat, then end the week.
- Each weekend brings an outing or random event (tickets force one) plus interest, food spoilage, sickness, clothes wear, appliance breakage, burglars, pawn deadlines, loan payments and rent. Market crashes and booms can strike from week 8.
- Goals are 10-100 each (default 50) and can be set per player.
- Music: `M` toggles, sound effects: `S` toggles. The game auto-saves at the start of each round; "Restore Game" on the title screen reloads it.

| The board | A shop |
|---|---|
| ![Game board](docs/screenshots/board.png) | ![Brown's Market](docs/screenshots/market.png) |

| Choosing a character | Setting goals |
|---|---|
| ![Character select](docs/screenshots/charsel.png) | ![Goals](docs/screenshots/goals.png) |

| The bank | Weekend events |
|---|---|
| ![Bank](docs/screenshots/bank.png) | ![Weekend](docs/screenshots/weekend.png) |

![Stats](docs/screenshots/stats.png)

## Source layout

| file | what |
|---|---|
| `src/js/data.js` | names, prices, jobs, degrees, tuning numbers (`THEME`, `CFG`). **Edit here to re-skin or rebalance.** |
| `src/js/gfx.js` | 320x240 canvas, bitmap font, buttons, mouse input |
| `src/js/art.js` | all pixel art drawn in code (buildings, people, icons) |
| `src/js/audio.js` | WebAudio chiptune music and sound effects |
| `src/js/logic.js` | game rules (no drawing or sound) |
| `src/js/places.js` | the inside of each building |
| `src/js/screens.js` | menus, board, setup flow, turn flow |
| `src/js/demo.js` | the title-screen "Watch Demo" bot (Esc ends it) |
| `src/js/main.js` | start-up and `#hash` hooks |

See [`src/HANDOFF.md`](src/HANDOFF.md) for design notes, decisions and known gaps.

## Dev helpers

Append a hash to the URL, e.g. `src/index.html#playtest`.

- `#debug=<screen>` jumps to a screen with sample state (`board`, `bank`, `market`, `goals`, `stats`, `weekend`, `win`, ...).
- `#selftest` simulates games with a bot and prints Smith's finish weeks per difficulty.
- `#playtest` plays 8 complete games through the real UI flow; it must print `ALL GAMES COMPLETED, NO PROBLEMS`.
- `#audittest` draws every screen and lists text that escapes its panel; it must print `NO OVERFLOWS`. Run it after adding text.
- `#strongtest` has a planning bot reach the goals alone, to gauge how fast a good human can win (about week 23-35).
- `#sicktest`, `#menutest`, `#setuptest`, `#demotest` cover smaller areas.

Screenshots in `docs/screenshots` were captured with headless Chrome:
`chrome --headless=new --window-size=960,750 --virtual-time-budget=3000 --screenshot=out.png "src/index.html#debug=board"`

## Disclaimer

This is an unofficial fan project and an independent reimplementation of the 1991 game *Jones in the Fast Lane*, written from publicly documented game behaviour. It is not affiliated with or endorsed by its creators or publishers. No original code, fonts or assets were used to create it: all code, art, audio, names and text are original.

## License

[MIT](LICENSE)
