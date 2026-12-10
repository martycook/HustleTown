# Handoff: "The Fast Lane" (Jones in the Fast Lane recreation)

A DOS-style pixel-art browser recreation. Vanilla JS and canvas, no build step, no dependencies.
Open `index.html` in a browser. Logical screen 320x240 plus a 10px menu bar, scaled up. All art is drawn in code; audio is WebAudio chiptune.

Renamed brands (see `THEME`, `LOCS`, `EMP_LABEL` in `js/data.js`): Smith is the AI rival, Slippery Pete the pickpocket, Daily News the paper.

## Game summary
- 1-4 hot-seat human players plus an optional AI rival (Smith). Each player has 60 time units a week.
- Four goals per player, each 10-100 (total 40-400, default 50 each): net worth (w), happiness (h), education (e, 12.5 per degree), career (c, wage*100/26).
- Smith's progress is rate-based (`jonesWeek` in `logic.js`), not simulated. Difficulty rates: easy 4.3, fair 6.2, broke 8.2, times a per-game `skill` of 0.86-1.14.
- Weekend: flavour event, interest, food and spoilage, sickness, clothes wear, appliance breakage, pickpocket/burglary, layoff, pawn deadlines, rent and eviction.

## Files (`game/js`, loaded in this order by index.html)
| File | Role |
|---|---|
| `data.js` | All tunables (`CFG`), names, prices, jobs, degrees, weekend text. Edit here first. |
| `gfx.js` | Canvas helpers: `R`, `T` (text), `box`, `wrap`, hotspots `hot/BTN/ROW`, `BAR` offset, pointer mapping. |
| `audio.js` | WebAudio sounds (`Snd.*`) and music, volume support. |
| `art.js` | Building exteriors (`drawBld`), faces, icons (`icon`), apartment interior (`drawApt`). |
| `logic.js` | Rules only: no drawing or sound. Player/game state, buying, work, study, weekend steps, Smith, rent rules. |
| `places.js` | Inside of each building (`PLACE.<id>`), generic `store()`, bank/broker/pawn UI. |
| `screens.js` | Menu bar, setup flow, game board, options/stats/goals/winning screens, dialogs, toasts, walk and diploma animations, `frame()`. |
| `demo.js` | The "Watch Demo" bot. Esc ends it. |
| `main.js` | Start-up and `#hash` hooks. |

## Key concepts
- Immediate mode: `render()` clears `HOT`, runs `SCR[S.scr]()`, then dialog `D`, animations, toast, and the menu bar. Hotspots are registered each frame; the last one registered wins.
- Globals: `G` (game), `S` (current screen), `D` (dialog), `SETUP`, `MENU`, `DEMO`, `ANIM`, `DIPLOMA`, `TOAST`. `G.setup` is true during setup (Stats and Goals menus hidden; Game and Options always shown).
- Screens that return to where you were use `openScreen`/`closeScreen` with `S.prev`.
- Action results are `{ok, msg}` objects; UI calls `afterAction(r)`.
- Weekend processing is a list of small `weekend*` functions in `logic.js`, run in order by `processWeekend`. Add a new event as a new function plus one line.

## Setup flow (confirmed with the user)
How many players -> per player: avatar then goals (loop) -> challenge (vs Smith?) -> difficulty -> Smith's goals. Menus: Game (restart), Options (music and sound volume popup), Stats, Goals. No key hints on menus.

## Testing (headless Chrome)
Open `index.html#<name>`:
`selftest` (Smith finish weeks per difficulty), `playtest` (8 full bot games, must print "ALL GAMES COMPLETED, NO PROBLEMS"), `audittest` (text overflow check, "NO OVERFLOWS"), `sicktest` (sickness rates), `strongtest?runs=N&g=goal` (planning-bot benchmark for how fast a good human wins), `menutest`, `setuptest`, `demotest`.
`#debug=<place|goals|stats|winning|game|options|menu|board|sick|weekend|dialog|win|charsel|howmany|challenge|difficulty|help>` jumps to a screen with sample state.
Tests write results to `<pre id="playout">`; read with `chrome --headless=new --dump-dom ... --virtual-time-budget=...`. Screenshots: `--screenshot=...` with `--window-size=960,750`.
`uitest.js` is stale (not repaired).

## Balance reference
- A strong planning bot reaches 50/50/50/50 around week 29 median (best 23-24, most 23-35).
- Smith (fair): week 29-41, median ~35. Easy: 43-61, median ~50. Go-for-broke: 23-30, median ~26.
- Sickness: ~50% when food spoils, ~3% otherwise (halved at happiness 30+). Doctor $40-90 x economy, 8-12 time lost.

## Decisions to keep
- No text may escape its panel (wrap and the audit test). Titles are already in location tiles, so no hover title.
- Eating and enrolling cost no time. Course counts are shown only after enrolling.
- Player panel clears last week's messages at week change; no "Player N"/"Time left" text on it.
- Employment Office sign says just "EMPLOYMENT" (a two-line sign squashed the building); the panel inside says "EMPLOYMENT OFFICE".
- Food counts ("N of N weeks") appear only on the Stats screen.

## Known gaps and ideas
- Done: 20 random weekly headlines (`HEADLINES`, never the same twice in a row, `pickHeadline`), a final "Weekend Recap" card (`weekendRecap`, cash/net worth/happiness/interest/sick/rent; `#debug=recap`), and doctor/clinic flavour lines (`DOCTOR_LINES`, `CLINIC_LINES`). The weekend card holds about 8 short lines, so keep new text brief.
- Bank, broker and pawn rules now live in `logic.js` (`bankDeposit`, `applyLoan`, `buyShare`, `pawnItem`, `redeemItem`, `buyPawned`, ...), with their numbers in `CFG`; `places.js` only displays the results.
- `strongtest` bot sometimes never finishes (stuck at 3 degrees, e=46 vs goal 50, with `preeng`/`bus` available, cash plentiful). Likely a bot logic flaw (it didn't study at week 100); not confirmed as a game dead end.
- `uitest.js` stale. No module system (plain globals) by choice.
- `shots/logic.pdf` in the scratchpad was never read.
