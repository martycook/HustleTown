# Handoff: "The Fast Lane" (Jones in the Fast Lane recreation)

A DOS-style pixel-art browser recreation. Vanilla JS and canvas, no build step, no dependencies.
Open `index.html` in a browser. Logical screen 320x240 plus a 10px menu bar, scaled up. All art is drawn in code; audio is WebAudio chiptune.

Renamed brands (see `THEME`, `LOCS`, `EMP_LABEL` in `js/data.js`): Smith is the AI rival, Slippery Pete the pickpocket, Daily News the paper.

## Game summary
- 1-4 hot-seat human players plus an optional AI rival (Smith). Each player has 60 time units a week.
- Four goals per player, each 10-100 (total 40-400, default 50 each): wealth (w: cash + bank + stocks, $100 per point; items and loans ignored), happiness (h), education (e, 1 + 9 per degree, so all 11 degrees make 100), career (c, wage*100/25).
- Smith's progress is rate-based (`jonesWeek` in `logic.js`), not simulated. Pace is 5.6 a week times a per-game `skill` of 0.86-1.14 at every difficulty. Difficulty is his goal points (`jonesGoals`): the humans' total +40 / +0 / -40, Wealth kept within ~10 of the humans' Wealth, chosen by the game (no rival goals screen).
- Weekend (`weekendFlavour`, wiki): tickets in inventory force an outing (baseball, then theatre, then concert; only that kind is used up, $15-55). With none, each durable owned has a 20% chance of its own weekend (never twice running), else one of 42 random `WEEKENDS` (never the same twice running) priced cheap $5-20 / medium $15-55 / expensive $50-100 (`WEEKEND_PRICE`; expensive becomes medium before week 8), cash never goes below $0, and there is no happiness except from weekend #42. Other weekend steps: flavour event, interest, food and spoilage, sickness, clothes wear, appliance breakage, pickpocket/burglary, layoff, pawn deadlines, rent and eviction.
- Apartments: Le Security Apartments base rent $475 (`CFG.securityRent`, scaled by the economy) and the pickpocket never hits you there (`thiefSecure: 0`); only Low-Cost can be burgled.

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
`selftest` (Smith finish weeks per difficulty), `playtest` (8 full bot games, must print "ALL GAMES COMPLETED, NO PROBLEMS"), `audittest` (text overflow check, "NO OVERFLOWS"), `sicktest` (sickness rates), `strongtest?runs=N&g=goal` (planning-bot benchmark for how fast a good human wins; prints UNFINISHED/STUCK if any setting fails to finish, which should not happen), `menutest`, `setuptest`, `demotest`.
`#debug=<place|goals|stats|winning|game|options|menu|board|sick|weekend|dialog|win|charsel|howmany|challenge|difficulty|help>` jumps to a screen with sample state.
Tests write results to `<pre id="playout">`; read with `chrome --headless=new --dump-dom ... --virtual-time-budget=...`. Screenshots: `--screenshot=...` with `--window-size=960,750`.

## Balance reference
(Measured before the later wiki passes: Weekend, Employment Office, Week, Socket City. Re-run `strongtest` and `selftest` before trusting these numbers.)
- A strong planning bot reaches 50/50/50/50 around week 30 median (best 25-26, most 25-45); the 50 education goal now needs 5-6 degrees.
- Smith (fair): week 32-45, median ~37. Easy: 46-65, median ~56. Go-for-broke: 24-34, median ~30.
- Sickness: ~50% when food spoils, ~3% otherwise (halved at happiness 30+). Doctor $40-90 x economy, 8-12 time lost.

## Decisions to keep
- No text may escape its panel (wrap and the audit test). Titles are already in location tiles, so no hover title.
- Appliances follow the wiki: wiki prices; Penny's puts 6 of its 18 items (appliances, books, clothes, 3 tickets, 3 junk) on sale at random at the start of every player's turn (`rollZmart`); every appliance can break at turn start (only with >$500 cash; 1/51 Volt City, 1/36 Penny's/used; redeeming keeps the original chance); repair costs 1/20-1/4 of the last price paid and -1 happiness, no loss of the item. Stove/microwave: +1 happiness each turn (not both). Freezer only helps with a refrigerator. Hot tub stops the weekly -1 happiness. Burglars skip computer, fridge, freezer, stove. Happiness follows the wiki's Happiness Goal page: purchases only if you do not own the item (`BUYHAP` by store), once-per-turn bonuses for relax (+2), tickets, food, drinks, lottery packs; +3 job and raise, +5 loan and degree, +1 extension; losses for refusals, denied loans, pawning, spoiling, hunger -2, doctor -4, crashes by severity, burglary -4, Willy at the Bank and Black's Market. Economic booms and market crashes happen only from week 8 (`CFG.eventsFromWeek`; a boom sets `G.boomWeek`, lifts stocks and gives a boom headline). Not in the game: bus driving. Penny's junk (Dog Food -1, 8-Track -1, Capote -2 happiness) and Penny's clothes (+1 if you own none) follow the wiki; Penny's jobs pay 5/7/8 and need 10/20/30 shifts and casual/dress/suit. Kept from before: the weekend flavour text, Employee of the Month +2, and the weekly -1 without a hot tub.
- Black's Market follows the wiki: Fresh Food $55/100/190 with +1 happiness per week bought (first purchase a turn), fridge holds 6 weeks (+freezer 12; with no fridge all fresh food spoils, -2 happiness), lottery packs (10 tickets) are drawn once at the next turn start: roll 0-500 < tickets wins, $200/$500/$5000 by roll vs tickets/5 and /20, losses unreported (+2 happiness first pack a turn), newspaper costs an hour, Janitor/Checker/Butcher/Assistant Manager/Manager jobs.
- Titan Burgers follows the wiki: prices, Cook/Clerk/Assistant Manager/Manager jobs, one food and one drink happiness bonus per turn (reset at week end).
- Eating and enrolling cost no time, but picking a new course needs 1+ hour and takes its first lesson. Hi-Tech U follows the wiki: $50 fee x economy, 6-hour lessons (a full lesson even with less time left), 4 courses at once, +5 happiness on graduating.
- Jobs follow the wiki: a 6-hour shift pays 8 x wage (shorter shifts pro rata). Hired wage = base x economy (`jobWage`) and is kept in `p.job.wage` until you press ASK RAISE at the Employment Office. A raise (wiki) costs `CFG.employTime` (4) hours, needs the listed wage to be higher and your dependability above the job's requirement + 5 for every raise already won (`p.job.raises`, reset on a new job); there is no random chance. Experience (`p.exp`) and Dependability (`p.dep`) grow 1 per shift up to the job's cap (`jobCap` = the larger of the two requirements + `CFG.expRoom`); dep drops 1 a week; each job has the wiki's own exp, dep, degrees and uniform in its 4th `EMP` item (List of Jobs; only the Titan Burgers Cook is open to anyone and always approved, so bots/demo fall back to it), and you are fired (weekend or on trying to work) when dep is `depSlack` + degree count below it. Applying (`tryJob`) costs 4 hours (needs at least 1 left): missing education/experience/dependability is refused with the reason, otherwise a luck roll of 30 + (10 + dep + exp + 8 x degrees)/3 out of 100 decides; a luck refusal says 'No openings' and closes that job until the next turn (`p.refused`). In weeks 1-4 a dependability shortfall also reads just 'No openings'. A market crash costs each worker the job with a random severity chance, else a 10-25% wage cut (`p.crashNote` is shown at their next turn). The old random weekly layoff and automatic raises were removed (not in the wiki). Bots must call `askRaise` or crash wage cuts never heal. Not copied: rent-debt garnishment.
- Player panel clears last week's messages at week change; no "Player N"/"Time left" text on it.
- Employment Office sign says just "EMPLOYMENT" (a two-line sign squashed the building); the panel inside says "EMPLOYMENT OFFICE".
- Food counts ("N of N weeks") appear only on the Stats screen.

## Wiki checklist
`docs/wiki.txt` lists the wiki pages the user has supplied; each has been compared with the code, mostly in a commit named "Follow the wiki's <page>" (QT Clothing and Fast Food already matched, so they only got a checklist line). The page text itself is not stored in the repo, so ask the user to paste a page again to re-check it. Pages with no commit of their own (Low Cost Housing, Durable Items, Education Goal, Rental Office, University) were probably covered inside other commits but not confirmed.

## Known gaps and ideas
- Done: the wiki's random headlines (`HEADLINES`, never the same twice in a row, `pickHeadline`), boom/crash headlines (`NEWS_BOOM`, `NEWS_CRASH`) that give every player a free paper, and Willy headlines (`G.willyHead`, reset each turn), and doctor/clinic flavour lines (`DOCTOR_LINES`, `CLINIC_LINES`). The weekend card holds about 8 short lines, so keep new text brief.
- Done: weekend random events (`EVENTS`, `weekendEvent`, `CFG.eventChance`), Employee of the Month bonus (`weekendPerformance`), and a "Continue Game" title button. Restoring a save deletes it (`restoreGame` clears it after `startTurn`); the game autosaves again at the start of each later week.
- Degrees follow the Jones in the Fast Lane wiki: 11 degrees (`DEGREES`; only Jr. College and Trade School open at the start; chains jr>bus, jr>acad>grad>postdoc>research>publish, trade>etech, trade>preeng>eng). Jobs name the specific degrees they need as a third element in `EMP` (`jobReq(emp, idx).degs`, `hasDegrees`); most jobs need none and the top ones need two.
- Study shortcuts: a degree takes 10 classes, minus 1 for owning a computer and minus 1 for owning the whole library (encyclopedia, dictionary and atlas from Penny's); `classesNeeded` in `logic.js`, amounts in `CFG`.
- Bank, broker and pawn rules now live in `logic.js` (`bankDeposit`, `applyLoan`, `buyShare`, `pawnItem`, `redeemItem`, `buyPawned`, ...), with their numbers in `CFG`; `places.js` only displays the results.
- Rent Office follows the wiki (`rentOfficeOpen`, `rentServices`, `payRent`, `askExtension`, `switchApartment` in `logic.js`): it opens to everyone only in the last week of the month (`G.week % CFG.rentPeriod === 0`), the week of a Rent Extension (`p.extWeek`), or every week for its employees (who get no services then). Closed shows `rentClosed()` (exterior only). Rent can be paid repeatedly to buy more months. An extension is one request a turn, 90% falling 20 points per earlier request (`CFG.extChance/extDrop/extMin`). An overdue bill gives the usual one grace week (the office opens for it), then eviction. Switching costs a month at the new place plus any rent owed. Jobs are Groundskeeper $7 and Apartment Manager $9 (Jr. College), set by the optional 4th `EMP` job item. Not copied: rent debt, garnishment (and paying it off).
- No module system (plain globals, plain `<script>` tags, no build step). Goal: the game launches by opening `index.html` in any browser with no web server. ES modules and `fetch` of local files are blocked on `file://`, so do not introduce them.
- Loans follow the wiki: Liquidity = wage + (cash+savings+stocks)\/1000; Risk = 5 + defaults + debt\/100 + 1 while in debt; approved if Liquidity > Risk and not in default, size $100 x (Liquidity - Risk), added to any existing debt (`loanOffer`, shown on the Apply button). Payment $50 = $45 debt + $5 fee (whole debt if under $50, no fee). `loanNotice` warns at turn start; a miss at the weekend is a default (`p.defaults`, `p.loanMissed`), cleared by one payment per missed month.
- Stocks follow the wiki: six stocks (T-Bills fixed $100 / sell $97, Gold, Silver, Pork Bellies, Blue Chip, Penny; `STOCKS`), prices 50-250% of base, driven by a market trend that follows the economy (`G.mkt`, `s.f`). Seeing the broker costs `CFG.brokerTime` (2) hours; buying/selling is free. A crash spares T-Bills. No stock tips or prices in the newspaper (the wiki says that feature is bugged).
