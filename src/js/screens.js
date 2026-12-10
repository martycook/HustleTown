'use strict';
// ---------------------------------------------------------------------------
// screens.js - menus, board, dialogs, turn flow
// ---------------------------------------------------------------------------
let S = {scr: 'title'};     // current screen
let D = null;               // modal dialog
let ANIM = null;            // token walk animation
let DIPLOMA = null;         // diploma-unfurling animation {k, name, t}
let TOAST = null;           // short message line
let SETUP = {n: 1, chars: [], cur: 0, jones: true, diff: 'fair'};
const SCR = {};

const P_ = () => G.players[G.turn];
const dbl = (s, n) => s;

function toast(text, good) { TOAST = {text, t: 150, good: good !== false}; }
function say(text, buttons, o) {
  D = Object.assign({kind: 'bubble', text, buttons: buttons || [{label: 'OK'}]}, o || {});
}
function closeDlg(fn) { D = null; if (fn) fn(); }

function drawDialog() {
  HOT = [];
  if (D.kind === 'card') {
    // full panel card with checker background (weekend / news style)
    panel(K.tan);
    checker(PX, PY + 22, PW, PH - 22, '#dcc494', '#88d098', 32);
    banner(PX + 3, PY + 3, PW - 6, 18, '#2c7c4c', D.title || '', K.yel);
    const lines = wrap(D.text, 28);
    lines.forEach((l, i) => T(l, PX + PW / 2, PY + 30 + i * 11, K.blk, {align: 'c'}));
    let bx = PX + PW - 48 - (D.buttons.length - 1) * 48;
    D.buttons.forEach((b, i) => BTN(PX + PW - 48 - (D.buttons.length - 1 - i) * 50, PY + PH - 14, 46, 12, b.label, () => closeDlg(b.fn)));
    return;
  }
  if (D.kind === 'news') {
    panel(K.lblu);
    R(PX + 6, PY + 4, PW - 12, PH - 8, K.wht);
    R(PX + 6, PY + PH - 8, PW - 12, 2, K.g2);
    T(THEME.paper, PX + PW / 2, PY + 8, K.g3, {align: 'c', sc: 2});
    R(PX + 10, PY + 26, PW - 20, 1, K.g3);
    let y = PY + 31;
    y += wrap(D.head, 26).map((l, i) => T(l, PX + PW / 2, y + i * 10, K.blk, {align: 'c'})).length * 10 + 4;
    D.lines.forEach(l => { y += TW(l, PX + 12, y, 28, K.g3) * 10; });
    BTN(PX + PW - 52, PY + PH - 17, 46, 12, 'DONE', () => closeDlg(D.fn));
    return;
  }
  // bubble
  const n = 25, lines = wrap(D.text, n);
  const h = lines.length * 10 + 30, w = 164;
  const x = PX + Math.floor((PW - w) / 2), y = PY + Math.max(4, Math.floor((PH - h) / 2));
  R(x - 1, y - 1, w + 2, h + 2, K.blk);
  R(x, y, w, h, '#9ce8c8'); R(x + 2, y + 2, w - 4, h - 4, K.cream);
  lines.forEach((l, i) => T(l, x + 8, y + 8 + i * 10, K.blk));
  const bw = D.buttons.length > 2 ? 48 : 52;
  D.buttons.forEach((b, i) => {
    const bx = x + w - 6 - (D.buttons.length - i) * (bw + 3) + 3;
    BTN(bx, y + h - 17, bw, 12, b.label, () => closeDlg(b.fn), {c: b.c});
  });
}

// ---------------------------------------------------------------------------
// main loop
// ---------------------------------------------------------------------------
function frame() {
  if (typeof demoTick === 'function') demoTick();
  render();
  requestAnimationFrame(frame);
}
function render() {
  HOT = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H + BAR);
  ctx.setTransform(1, 0, 0, 1, 0, BAR);       // playfield origin; the menu bar sits at y < 0
  const f = SCR[S.scr];
  try { f && f(); } catch (e) { document.getElementById('err').textContent = e.stack; }
  if (DIPLOMA) drawDiploma();
  else if (ANIM) { drawWalk(); stepAnim(); }
  if (D) drawDialog();
  if (ANIM || DIPLOMA) HOT = [];
  if (TOAST && !D) {
    TOAST.t--;
    if (TOAST.t <= 0) TOAST = null;
    else {
      const ls = wrap(TOAST.text, 29).slice(0, 3), h = 4 + ls.length * 9, y = PY + PH - 15 - h;
      R(PX, y, PW, h + 2, K.blk); R(PX + 1, y + 1, PW - 2, h, TOAST.good ? K.lgrn : '#f8b0a8');
      ls.forEach((l, i) => T(l, PX + 4, y + 4 + i * 9, K.blk));
    }
  }
  drawMenuBar();
  const hv = HOT.some(h => over(h.x, h.y, h.w, h.h));
  cv.style.cursor = hv ? 'pointer' : 'default';
}

// ---------------------------------------------------------------------------
// token walking
// ---------------------------------------------------------------------------
const WALK_FRAMES = 36;   // frames (at 60/sec) per street step: raise to slow the walk
function walkTo(id, cb) {
  TOAST = null;
  const p = P_();
  const a = RING.indexOf(p.loc), b = RING.indexOf(id), n = RING.length;
  if (a === b) { cb(); return; }
  const fwd = (b - a + n) % n, back = (a - b + n) % n;
  const dir = fwd <= back ? 1 : -1, steps = Math.min(fwd, back);
  const cost = steps * CFG.stepCost;
  if (cost > p.time) {
    Snd.no();
    say('You do not have enough time to get there this week!', [{label: 'OK'}]);
    return;
  }
  const path = [];
  for (let i = 1; i <= steps; i++) path.push(RING[(a + dir * i + n) % n]);
  ANIM = {path, i: 0, t: 0, from: p.loc, cb};
}
function stepAnim() {
  const p = P_(), A = ANIM;
  A.t++;
  if (A.t >= WALK_FRAMES) {
    A.t = 0;
    A.from = A.path[A.i]; p.loc = A.from; p.time -= CFG.stepCost; Snd.step();
    A.i++;
    if (A.i >= A.path.length) { const cb = A.cb; ANIM = null; cb(); return; }
  }
}
// A diploma unfurls in the centre panel when a degree is earned.
function startDiploma(k, name) { DIPLOMA = {k, name, t: 0}; TOAST = null; Snd.degree(); }
function drawDiploma() {
  const d = DIPLOMA, p = P_();
  d.t++;
  panel('#27408c');
  for (let i = 0; i < 14; i++) star(PX + 10 + (i * 53) % (PW - 20), PY + 8 + (i * 37) % (PH - 16), i % 2 ? K.yel : '#6c88e0', 1);
  const cx = PX + PW / 2, cy = PY + 66, full = 150, hh = 52;
  const f = Math.min(1, d.t / 55), e = 1 - Math.pow(1 - f, 3);        // ease-out unfurl
  const w = Math.round(16 + (full - 16) * e);
  const x = cx - w / 2, y = cy - hh / 2;
  R(x, y, w, hh, K.cream); R(x, y, w, 2, K.wht); R(x, y + hh - 2, w, 2, K.tan);       // the paper
  if (f > 0.6) {                                                                        // writing fades in as it opens
    T('DIPLOMA', cx, y + 6, K.dblu, {align: 'c', sc: 2});
    T(d.name, cx, y + 26, K.blk, {align: 'c'});
    T('with honors', cx, y + 37, K.g3, {align: 'c'});
  }
  [x, x + w].forEach(ex => {                                                            // the two rolls at the ends
    R(ex - 6, y - 4, 12, hh + 8, K.tan); R(ex - 6, y - 4, 3, hh + 8, K.wht); R(ex + 3, y - 4, 3, hh + 8, K.brn);
    R(ex - 6, y - 4, 12, 2, K.dbrn); R(ex - 6, y + hh + 2, 12, 2, K.dbrn);
  });
  if (f > 0.8) { const sx = x + w - 22, sy = y + hh - 14; disc(sx, sy, 7, K.dred); disc(sx, sy, 5, K.red); R(sx - 5, sy + 6, 3, 8, K.red); R(sx + 2, sy + 6, 3, 8, K.dred); }   // seal
  if (f >= 1) T('Congratulations!', cx, PY + PH - 22, K.yel, {align: 'c', sh: K.blk});
  if (d.t > 140) {
    const k = d.k; DIPLOMA = null;
    finishDegree(p, k);
    if (p.time < 1) endWeek();
  }
}

// While the token moves, the centre panel shows the player walking.
function drawWalk() {
  const p = P_(), A = ANIM;
  const tick = A.i * WALK_FRAMES + A.t;
  panel(K.lblu);
  R(PX, PY + 104, PW, PH - 104, '#78c878');
  R(PX, PY + 104, PW, 2, K.dgrn);
  R(PX, PY + 112, PW, 14, K.g3);
  ctx.save(); ctx.beginPath(); ctx.rect(PX, PY, PW, PH); ctx.clip();
  for (let i = -1; i < 8; i++) R(PX + i * 30 - Math.floor(tick) % 30, PY + 119, 16, 2, K.yel);   // road scrolls past
  ctx.restore();
  const cols = CHARS[p.ch].tok;
  box(PX + 4, PY + 4, 20, 20, cols); T(String(p.id + 1), PX + 14, PY + 8, K.wht, {align: 'c', sc: 2, sh: K.blk});
  const dest = LOCS[A.path[A.path.length - 1]].name;
  let cap = 'Walking to ' + dest + '...';
  if (cap.length * 6 > PW - 8) cap = dest + '...';          // long names: drop the lead-in so it stays inside the panel
  T(cap, PX + PW / 2, PY + PH - 12, K.wht, {align: 'c', sh: K.dgrn});
  const ph = (Math.floor(tick / 12) % 2) + 1;
  figure(PX + PW / 2, PY + 14 + (ph === 1 ? 1 : 0), p.ch, 2, ph);
}
function tokenXY(p) {
  if (ANIM && p === P_()) {
    const from = tokenPos(ANIM.from), to = tokenPos(ANIM.path[ANIM.i]);
    const f = ANIM.t / WALK_FRAMES;
    return [from[0] + (to[0] - from[0]) * f, from[1] + (to[1] - from[1]) * f - Math.sin(f * Math.PI) * 3];
  }
  return tokenPos(p.loc, G.players.filter(q => q.loc === p.loc).indexOf(p));
}
function drawBoard() {
  drawTown();
  const p = G && G.players ? G.players[G.turn] : null;
  drawClock(S.noClock ? null : p);
  drawCalc(p ? p.cash : 0);
  if (G && G.players && !S.noClock) {
    G.players.forEach(q => { if (!q.won) { const xy = tokenXY(q); drawToken(xy[0], xy[1], CHARS[q.ch].tok); } });
    if (G.jones && !G.jones.won) { const xy = tokenPos(G.jones.loc, G.players.filter(q => !q.won && q.loc === G.jones.loc).length); drawToken(xy[0], xy[1], K.g1); }
  }
}

// ---------------------------------------------------------------------------
// title / setup screens
// ---------------------------------------------------------------------------
SCR.title = () => {
  S.noClock = true;
  drawBoard(); panel(K.cream);
  T(THEME.title, PX + PW / 2, PY + 10, K.dblu, {align: 'c', sc: 2, sh: K.lblu});
  T('Keep up with the neighbors!', PX + PW / 2, PY + 29, K.g3, {align: 'c'});
  BTN(PX + 6, PY + 44, 171, 20, 'PLAY GAME', () => { SETUP = {n: 1, chars: [], cur: 0, jones: true, diff: 'fair'}; S = {scr: 'howmany'}; }, {sc: 2});
  let by = PY + 70;                                   // Continue only appears when there is a saved game; Demo moves up when it is absent
  if (hasSave()) { BTN(PX + 6, by, 171, 20, 'CONTINUE GAME', restoreGame, {sc: 2}); by += 26; }
  BTN(PX + 6, by, 171, 20, 'WATCH DEMO', startDemo, {sc: 2});
};

const HELP = [
  'Be the first to reach ALL FOUR of your goals: Wealth, Happiness, Education and Career. Spend your 240 goal points however you like.',
  'Each week you have 60 time units. Walking costs time. Click a building to go there. Working a shift costs 6 units; a class costs 5.',
  'Find a job at the Employment Office. You need the right clothes, enough degrees from the College and enough shifts of experience.',
  'Pay rent at the Rent Office in the last week of every month! Buy food at Brown\'s Market, or you go hungry. Appliances make you happy.',
  'Money in the bank is safe from ' + THEME.thief + '. Cheap appliances can break. ' + THEME.rival + ' is racing you!'
];
SCR.help = () => {
  S.noClock = true;
  drawBoard(); panel(K.cream);
  banner(PX + 3, PY + 3, PW - 6, 16, K.dblu, 'HOW TO PLAY', K.yel);
  TW(HELP[S.page], PX + 8, PY + 28, 28, K.blk);
  T((S.page + 1) + ' / ' + HELP.length, PX + 8, PY + PH - 12, K.g3);
  BTN(PX + PW - 100, PY + PH - 16, 46, 12, S.page > 0 ? 'BACK' : 'MENU', () => { if (S.page > 0) S.page--; else S = {scr: 'title'}; });
  BTN(PX + PW - 50, PY + PH - 16, 46, 12, S.page < HELP.length - 1 ? 'NEXT' : 'DONE', () => { if (S.page < HELP.length - 1) S.page++; else S = {scr: 'title'}; });
};

SCR.howmany = () => {
  S.noClock = true;
  drawBoard(); panel(K.cream);
  T('How Many', PX + PW / 2, PY + 8, K.blk, {align: 'c', sc: 2});
  T('Players?', PX + PW / 2, PY + 28, K.blk, {align: 'c', sc: 2});
  for (let i = 0; i < 4; i++) {
    const x = PX + 8 + i * 43, y = PY + 60, col = CHARS[i].tok;
    const hv = over(x, y, 36, 40);
    box(x, y, 36, 40, hv ? shade(col, 1.3) : col);
    T(String(i + 1), x + 18, y + 9, K.wht, {align: 'c', sc: 3, sh: K.blk});
    hot(x, y, 36, 40, () => { SETUP.n = i + 1; SETUP.chars = []; SETUP.cur = 0; startGame(); });
  }
  T('(plus the computer rival)', PX + PW / 2, PY + 112, K.g3, {align: 'c'});
};

SCR.charsel = () => {
  S.noClock = true;
  drawBoard(); panel(K.lblu);
  box(PX, PY, PW, 18, K.dblu);
  T('PLAYER ' + (SETUP.cur + 1) + ' SELECT YOUR CHARACTER', PX + PW / 2, PY + 6, K.wht, {align: 'c'});
  const bgs = ['#b8d0f4', '#f8f0a0', '#d8c8e0', '#a8f0d8'];
  for (let i = 0; i < 4; i++) {
    const x = PX + i * 46, taken = SETUP.chars.includes(i);
    R(x, PY + 18, 45, 104, bgs[i]);
    figure(x + 22, PY + 24, i, 2);
    disc(x + 38, PY + 110, 4, K.blk); disc(x + 38, PY + 110, 3, CHARS[i].tok);
    if (taken) { R(x, PY + 18, 45, 104, 'rgba(60,60,80,0.55)'); }
    BTN(x + 2, PY + 124, 41, 14, taken ? 'TAKEN' : 'SELECT', () => {
      SETUP.chars.push(i);
      G.players.push(newPlayer(SETUP.cur, i));      // this player now sets their goals before the next one picks an avatar
      goalsFor(SETUP.cur); SETUP.cur++;
    }, {off: taken});
  }
};

SCR.challenge = () => {
  S.noClock = true;
  drawBoard(); panel('#3880a8');
  smith(PX + 36, PY + 30, 2);
  TW('Would you like to challenge ' + THEME.rival + '?', PX + 74, PY + 22, 16, K.yel, {lh: 11});
  BTN(PX + 84, PY + 70, 90, 16, 'yes', () => { SETUP.jones = true; S = {scr: 'difficulty'}; }, {c: K.red, fg: K.blk, sc: 1});
  BTN(PX + 84, PY + 94, 90, 16, 'no', () => { SETUP.jones = false; beginPlay(); }, {c: K.red, fg: K.blk});
};
SCR.difficulty = () => {
  S.noClock = true;
  drawBoard(); panel('#3880a8');
  smith(PX + 36, PY + 30, 2);
  T('Would you like', PX + 74, PY + 16, K.yel); T(THEME.rival + ' to:', PX + 74, PY + 27, K.yel);
  [['take it easy?', 'easy'], ['play fair?', 'fair'], ['go for broke?', 'broke']].forEach((b, i) =>
    BTN(PX + 68, PY + 48 + i * 24, 108, 18, b[0], () => { SETUP.diff = b[1]; G.jones = newJones(b[1]); beginPlay(); }, {c: K.red, fg: K.blk}));
};

// Setup order: for each player (avatar -> goals), then challenge the rival? -> difficulty (sets the rival's goals) -> play
function startGame() {
  newGame([], false);                          // players join the game one at a time
  G.setup = true;                              // setup in progress: the menu bar shows only Game and Options
  S = {scr: 'charsel'};
}
function beginPlay() { delete G.setup; G.turn = 0; startTurn(); }

// ---- goals ----------------------------------------------------------------
const GOAL_KEYS = ['w', 'h', 'e', 'c'];
const GOAL_NAMES = ['Wealth', 'Happiness', 'Education', 'Career'];
function goalsFor(i) { S = {scr: 'goals', who: i}; }
function drawGoalIcon(k, x, y) {
  if (k === 0) { R(x - 10, y + 6, 20, 10, '#58a858'); R(x - 10, y + 6, 20, 1, K.blk); R(x - 4, y + 8, 8, 6, '#a8e0a8'); T('$', x, y + 8, K.dgrn, {align: 'c'}); }
  if (k === 1) { disc(x, y + 10, 8, K.blk); disc(x, y + 10, 7, K.gold); R(x - 4, y + 7, 2, 3, K.blk); R(x + 2, y + 7, 2, 3, K.blk); R(x - 4, y + 13, 8, 1, K.blk); R(x - 5, y + 12, 1, 1, K.blk); R(x + 4, y + 12, 1, 1, K.blk); }
  if (k === 2) {   // a rolled diploma: paper, curled ends, red ribbon with a bow
    R(x - 11, y + 4, 22, 14, K.blk); R(x - 10, y + 5, 20, 12, K.wht);                       // outlined paper
    R(x - 7, y + 7, 14, 2, K.blu); R(x - 7, y + 11, 8, 1, K.g2); R(x - 7, y + 14, 6, 1, K.g2);   // title and lines of text
    [x - 14, x + 8].forEach(ex => { R(ex, y + 2, 6, 18, K.blk); R(ex + 1, y + 3, 4, 16, K.tan); R(ex + 1, y + 3, 1, 16, K.cream); R(ex + 4, y + 3, 1, 16, K.brn); R(ex + 2, y + 9, 2, 3, K.blk); });   // the two rolls
    disc(x + 3, y + 13, 4, K.dred); disc(x + 3, y + 13, 3, K.red); R(x + 1, y + 16, 2, 4, K.red); R(x + 4, y + 16, 2, 3, K.dred);   // red seal with tails
  }
  if (k === 3) { box(x - 10, y + 5, 20, 12, K.brn, K.blk); R(x - 3, y + 3, 6, 3, K.blk); R(x - 1, y + 10, 2, 3, K.gold); }
}
// Draws four vertical meters. cur = points, goal = goal values, editable if interactive
function drawMeters(cur, goal, interactive, o) {
  o = o || {};
  const top = PY + 44, bot = PY + 100, hh = bot - top;
  for (let k = 0; k < 4; k++) {
    const x = PX + 28 + k * 41, key = GOAL_KEYS[k];
    // bracket ticks
    for (let t = 0; t <= 10; t++) R(x - 16, bot - t * hh / 10, t % 5 === 0 ? 6 : 3, 1, K.blk);
    // track
    R(x - 2, top, 4, hh, K.blk);
    // fill
    const f = clamp(cur[key], 0, 100) * hh / 100;
    R(x - 1, bot - f, 2, f, o.fill || K.grn);
    // goal star
    const gy = bot - goal[key] * hh / 100;
    star(x - 5, gy - 5, K.red, 2);
    T(o.curNums ? Math.round(cur[key]) + '/' + goal[key] : String(goal[key]), x, top - 10, K.blk, {align: 'c'});
    drawGoalIcon(k, x, bot + 2);
    if (interactive) {
      hot(x - 12, top - 4, 24, hh + 10, null, () => {
        let v = Math.round((bot - MY) * 100 / hh / 5) * 5;
        v = clamp(v, 10, 100);
        goal[key] = v;                                  // each goal is 10-100, so the total runs from 40 to 400
      });
    }
  }
}
SCR.goals = () => {
  S.noClock = false;
  drawBoard(); panel('#6c88e0');
  const isJones = S.who >= G.players.length;           // the rival's goals are set last
  const p = isJones ? G.jones : G.players[S.who];
  box(PX, PY, PW, 18, K.lblu);
  T(isJones ? THEME.rival.toUpperCase() + ' GOALS' : 'PLAYER ' + (p.id + 1) + ' GOALS', PX + PW / 2, PY + 6, K.dblu, {align: 'c'});
  const total = GOAL_KEYS.reduce((a, k) => a + p.goal[k], 0);
  T('Goal Points = ' + total + ' (40-400)', PX + PW / 2, PY + 22, K.blk, {align: 'c'});
  drawMeters({w: 0, h: 0, e: 0, c: 0}, p.goal, true);
  BTN(PX + 4, PY + PH - 16, 14, 12, '?', () => say('Drag each star to set a goal. Wealth: cash, bank savings and stocks, one point per $100 (items do not count). Happiness, Education and Career are points. Your total can be anywhere from 40 to 400 goal points: more points is a longer game. Reach all four to win!', [{label: 'OK'}]));
  BTN(PX + PW - 50, PY + PH - 16, 46, 12, 'DONE', () => {
    if (S.who < SETUP.n - 1) S = {scr: 'charsel'};                 // next human picks an avatar, then sets goals
    else if (S.who === SETUP.n - 1) S = {scr: 'challenge'};        // all humans done: ask about the rival
    else beginPlay();                                              // rival's goals were the last step
  });
};

// ---- status ---------------------------------------------------------------
// ---- statistics: what a player has accomplished (not their goals) --------
function openScreen(scr) {
  MENU = null;
  S = Object.assign({scr, prev: S.prev || S}, scr === 'stats' ? {who: S.scr === 'stats' ? S.who : G.turn} : {});
}
function closeScreen() {
  if (S.final) { afterWinner(); return; }
  S = S.prev || {scr: 'board'};
}
function goodsValue(p) { return Object.keys(p.items).reduce((a, k) => a + (p.items[k].paid || 0), 0); }
function degreeText(p) {
  if (!p.degrees.length) return 'none';
  const t = p.degrees.length + ': ' + p.degrees.map(k => DEGREES.find(d => d.k === k).n).join(', ');
  return t.length > 19 ? t.slice(0, 16) + '...' : t;     // always one line
}
SCR.stats = () => {
  S.noClock = false;
  drawBoard(); panel('#6c88e0');
  const p = G.players[S.who] || P_();
  box(PX, PY, PW, 18, K.lblu);
  T(p.name.toUpperCase() + ' STATISTICS', PX + PW / 2, PY + 6, K.dblu, {align: 'c'});
  const job = curJob(p);
  const L = [
    ['Job', job ? job.title + ' $' + job.wage + '/hr' : 'Unemployed'],
    ['Cash', '$' + p.cash], ['Savings', '$' + p.bank], ['Loan balance', '$' + p.loan],
    ['Rent due', 'week ' + p.rentDue + ' ($' + p.rentAmt + ')'],
    ['Stocks', '$' + stockValue(p)], ['Total goods', '$' + goodsValue(p)],
    ['Net worth', '$' + Math.round(netWorth(p))],
    ['Experience', String(Math.floor(p.exp))], ['Dependability', String(Math.floor(p.dep))],
    ['Food', p.food + ' of ' + foodCap(p) + ' weeks'],
    ['Degrees', degreeText(p)],
    ['Clothes', ['casual', 'dress', 'business'].filter(k => p.clothes[k] > 0).join(', ') || 'none'],
    ['Tickets', Object.keys(p.tix || {}).map(k => k + ' x' + p.tix[k]).join(', ') || 'none']
  ];
  L.forEach((l, i) => { T(l[0], PX + 8, PY + 22 + i * 8, K.blk); T(l[1], PX + PW - 8, PY + 22 + i * 8, K.dblu, {align: 'r'}); });
  if (G.players.length > 1) G.players.forEach((q, i) =>
    BTN(PX + 4 + i * 20, PY + PH - 16, 18, 12, String(i + 1), () => { S.who = i; }, {c: i === S.who ? K.yel : K.teal, fg: K.blk}));
  BTN(PX + PW - 50, PY + PH - 16, 46, 12, 'DONE', closeScreen);
};

// ---- who's winning: progress toward all four goals, one bar per player ----
function goalPct(prog, goal) {
  let have = 0, need = 0;
  GOAL_KEYS.forEach(k => { have += Math.min(prog[k], goal[k]); need += goal[k]; });
  return need ? Math.round(have * 100 / need) : 0;
}
SCR.winning = () => {
  S.noClock = false;
  drawBoard(); panel('#6c88e0');
  box(PX, PY, PW, 18, K.lblu);
  T("WHO'S WINNING", PX + PW / 2, PY + 6, K.dblu, {align: 'c', sc: 1});
  const bars = G.players.map((p, i) => ({pct: goalPct(pts(p), p.goal), col: CHARS[p.ch].tok, label: String(i + 1)}));
  if (G.jones) bars.push({pct: goalPct(G.jones.prog, G.jones.goal), col: K.g1, label: THEME.rival[0]});
  const best = Math.max.apply(null, bars.map(b => b.pct)), top = PY + 36, bot = PY + 104, hh = bot - top;
  bars.forEach((b, i) => {
    const x = PX + Math.round(PW * (i + 1) / (bars.length + 1));
    T(b.pct + '%', x, top - 12, K.blk, {align: 'c'});
    R(x - 7, top - 1, 14, hh + 2, K.blk); R(x - 6, top, 12, hh, '#8aa0e8');
    const f = Math.round(b.pct * hh / 100);
    R(x - 6, bot - f, 12, f, b.col); if (f > 1) R(x - 6, bot - f, 12, 1, shade(b.col, 1.4));
    if (b.pct > 0 && b.pct === best) star(x + 11, top - 14, K.yel, 2);
    R(x - 8, bot + 4, 16, 13, K.blk); R(x - 7, bot + 5, 14, 11, b.col);
    T(b.label, x, bot + 7, K.blk, {align: 'c'});
  });
  BTN(PX + PW - 50, PY + PH - 16, 46, 12, 'DONE', closeScreen);
};

// ---- game: restart ----------------------------------------------------------
SCR.game = () => {
  S.noClock = !G;
  drawBoard(); panel('#6c88e0');
  box(PX, PY, PW, 18, K.lblu);
  T('GAME', PX + PW / 2, PY + 6, K.dblu, {align: 'c'});
  BTN(PX + 16, PY + 40, PW - 32, 22, 'RESTART GAME', () =>
    say('Restart the game? The current game will be lost.', [{label: 'Yes', fn: restartGame}, {label: 'No'}]), {sc: 2, c: K.red, fg: K.blk});
  BTN(PX + PW - 50, PY + PH - 16, 46, 12, 'DONE', closeScreen);
};

// ---- about: title, version and copyright ---------------------------------------
SCR.about = () => {
  S.noClock = !G;
  drawBoard(); panel('#6c88e0');
  box(PX, PY, PW, 18, K.lblu);
  T('ABOUT', PX + PW / 2, PY + 6, K.dblu, {align: 'c'});
  const cx = PX + PW / 2;
  T(THEME.title, cx, PY + 40, K.blk, {align: 'c', sc: 2, sh: K.wht});
  T('Version ' + THEME.version, cx, PY + 64, K.dblu, {align: 'c'});
  const cr = THEME.copyright.match(/^(.*?\d{4})\s+(.*)$/) || [0, THEME.copyright];   // 'Copyright (c) 2026' / 'Martin Cook'
  T(cr[1], cx, PY + 84, K.blk, {align: 'c'});
  if (cr[2]) T(cr[2], cx, PY + 95, K.blk, {align: 'c'});
  BTN(PX + PW - 50, PY + PH - 16, 46, 12, 'DONE', closeScreen);
};

// ---- options: music and sound-effect volume ------------------------------
// One preview blip a moment after the slider stops moving (a blip per step while dragging sounded like noise).
let SFX_PREVIEW = null;
function previewSfx() { clearTimeout(SFX_PREVIEW); SFX_PREVIEW = setTimeout(() => Snd.preview(), 180); }
SCR.options = () => {
  S.noClock = !G;
  drawBoard(); panel('#6c88e0');
  box(PX, PY, PW, 18, K.lblu);
  T('OPTIONS', PX + PW / 2, PY + 6, K.dblu, {align: 'c'});
  const sliders = [['Music Volume', () => Snd.musicVol, v => Snd.setMusicVol(v)], ['Sound Effects Volume', () => Snd.sfxVol, v => { const o = Snd.sfxVol; Snd.setSfxVol(v); if (Math.round(o * 20) !== Math.round(v * 20)) previewSfx(); }]];
  const x0 = PX + 16, w = PW - 32;
  sliders.forEach((sl, i) => {
    const y = PY + 34 + i * 40, v = sl[1]();
    T(sl[0], x0, y, K.blk); T(Math.round(v * 100) + '%', x0 + w, y, K.dblu, {align: 'r'});
    R(x0 - 1, y + 13, w + 2, 8, K.blk); R(x0, y + 14, w, 6, '#8aa0e8'); R(x0, y + 14, Math.round(w * v), 6, K.grn);
    const kx = x0 + Math.round(w * v);
    R(kx - 4, y + 10, 9, 14, K.blk); R(kx - 3, y + 11, 7, 12, K.cream); R(kx - 3, y + 11, 7, 2, K.wht);
    hot(x0 - 6, y + 6, w + 12, 22, null, () => sl[2](clamp(Math.round((MX - x0) / w * 20) / 20, 0, 1)));
  });
  BTN(PX + PW - 50, PY + PH - 16, 46, 12, 'DONE', closeScreen);
};

// ---- the menu bar above the board: Options and Status -----------------------
let MENU = null;           // null | 'opt' | 'stat'
function menuDefs() {
  const started = !!(G && G.players);                        // game exists (from the moment the player count is chosen)
  const inGame = started && !G.setup;                       // Stats and Goals wait until setup is finished and play begins
  const defs = [
    {id: 'game', title: 'Game', hide: !started, fn: () => { if (S.scr !== 'game') openScreen('game'); }},
    {id: 'opt', title: 'Options', fn: () => { if (S.scr !== 'options') openScreen('options'); }},
    {id: 'stats', title: 'Stats', hide: !inGame, fn: () => { if (S.scr !== 'stats') openScreen('stats'); }},
    {id: 'goals', title: 'Goals', hide: !inGame, fn: () => { if (S.scr !== 'winning') openScreen('winning'); }},
    {id: 'about', title: 'About', fn: () => { if (S.scr !== 'about') openScreen('about'); }}
  ].filter(m => !m.hide);   // Game, Statistics and Goals only appear once a game is under way
  let x = 4;
  defs.forEach(m => { m.x = x; x += TW_(m.title) + 14; });
  return defs;
}
function drawMenuBar() {
  const busy = D || ANIM || DIPLOMA;
  if (busy) MENU = null;
  R(0, -BAR, W, BAR, K.wht); R(0, -1, W, 1, K.blk);
  const defs = menuDefs();
  if (MENU) { HOT = []; hot(0, -BAR, W, H + BAR, () => { MENU = null; }); }
  defs.forEach(m => {
    const w = TW_(m.title) + 8, open = MENU === m.id;
    if (open) R(m.x - 3, -BAR, w, BAR - 1, K.blk);
    T(m.title, m.x + 1, -8, open ? K.wht : (m.dim ? K.g2 : K.blk));
    if (!busy) hot(m.x - 3, -BAR, w, BAR, () => { if (m.fn) { MENU = null; m.fn(); } else MENU = open ? null : m.id; });
    if (open) {
      const iw = Math.max.apply(null, m.items.map(it => it.label.length)) * 6 + 12, ih = 10, x = Math.min(m.x - 3, W - iw - 1);
      R(x - 1, 0, iw + 2, m.items.length * ih + 3, K.blk); R(x, 0, iw, m.items.length * ih + 2, K.wht);
      m.items.forEach((it, i) => {
        const y = 1 + i * ih, hv = !it.off && over(x, y, iw, ih);
        if (hv) R(x, y, iw, ih, K.blk);
        T(it.label, x + 3, y + 1, it.off ? K.g2 : (hv ? K.wht : K.blk));
        if (!it.off) hot(x, y, iw, ih, () => { MENU = null; it.fn(); });
      });
    }
  });
}
function restartGame() {
  MENU = null; D = null; ANIM = null; DIPLOMA = null; TOAST = null; G = null;
  S = {scr: 'title'};
}
function TW_(t) { return t.length * 6 - 1; }
window.addEventListener('keydown', e => { if (e.key === 'Escape' && MENU) MENU = null; });

// ---------------------------------------------------------------------------
// the board (idle)
// ---------------------------------------------------------------------------
SCR.board = () => {
  S.noClock = false;
  drawBoard();
  const p = P_();
  panel(K.lblu);
  const cols = CHARS[p.ch].tok;
  [[PX, PY], [PX + PW - 26, PY], [PX, PY + PH - 26], [PX + PW - 26, PY + PH - 26]].forEach(c => {
    box(c[0], c[1], 26, 26, cols); T(String(p.id + 1), c[0] + 13, c[1] + 4, K.wht, {align: 'c', sc: 3, sh: K.blk});
  });
  figure(PX + PW / 2, PY + 14, p.ch, 2);
  buildingHotspots();
  if (G.week === 1 && p.time === CFG.timePerWeek && !S.tipShown) { S.tipShown = true; }
};

// Every building is clickable from the board and from inside any building.
function buildingHotspots() {
  const here = S.scr === 'loc' ? S.id : null;
  RING.forEach(id => {
    if (id === here) return;
    const r = LOCS[id].r;
    const hv = over(r[0], r[1], r[2], r[3]) && !D && !ANIM;
    if (hv) { ctx.strokeStyle = K.yel; ctx.lineWidth = 1; ctx.strokeRect(r[0] + 0.5, r[1] + 0.5, r[2] - 1, r[3] - 1); }
    hot(r[0], r[1], r[2], r[3], () => visit(id));
  });
}
function visit(id) {
  checkMugging(() => walkTo(id, () => { S = {scr: 'loc', id: id, sub: null}; Snd.click(); }));
}
// Leaving the bank can get you mugged; carries on with next() once the news card is dismissed.
function checkMugging(next) {
  const m = S.scr === 'loc' && (S.id === 'bank' || S.id === 'market') ? bankMugging(P_(), S.id) : null;
  if (!m) { next(); return; }
  Snd.steal();
  // The mugging also earns a free paper, which now carries Willy's headline.
  const paper = () => { D = {kind: 'news', head: paperHead(), lines: G.news.lines, fn: next}; };
  D = {kind: 'card', title: THEME.paper, text: m, buttons: [{label: 'DONE', fn: () => closeDlg(paper)}]};
}
function leaveLoc() {
  const p = P_();
  checkMugging(() => { S = {scr: 'board'}; if (p.time < 2) timeUp(); });
}
function timeUp() { endWeek(); }   // out of time: no announcement, just move on
function afterAction(r) {
  const p = P_();
  if (r.ok) { Snd.coin(); } else Snd.no();
  toast(r.msg, r.ok);
  if (p.time < 1 && r.ok) endWeek();
}

// ---------------------------------------------------------------------------
// turn flow
// ---------------------------------------------------------------------------
function startTurn() {
  TOAST = null;
  const p = P_();
  if (p.won) { return nextPlayer(); }
  rollZmart();
  G.willyHead = null;   // a Willy headline only lasts for the turn it happened in
  const wiped = beginTurn(p), note = p.crashNote; p.crashNote = null;
  const made = computerIncome(p);
  cookingHap(p);
  const repairs = loanNotice(p).concat(apartmentRobbery(p), doctorVisit(p), applianceRepairs(p));
  S = {scr: 'board'};
  Snd.week();
  if (wiped || note) D = {kind: 'card', title: 'Market Crash!', text: p.name + '\n\nThe market crashed.' + (wiped ? ' The Bank lost your savings: $' + wiped + ' is gone!' : '') + (note ? ' ' + note : ''), buttons: [{label: 'DONE', fn: () => closeDlg()}]};
  else if (made) D = {kind: 'card', title: 'Computer Pays Off', text: p.name + '\n\nYou made $' + made + ' using your computer! (+' + CFG.computerIncomeHap + ' happiness)', buttons: [{label: 'DONE', fn: () => closeDlg()}]};
  // A free newspaper (no time to read) comes after any other cards when the economy had a serious event or Willy burgled you.
  const shown = D;
  const paper = (econEventHead() || G.willyHead) ? {kind: 'news', head: paperHead(), lines: G.news.lines, fn: () => { D = shown; }} : shown;
  if (repairs.length) showPages(repairs, () => { D = paper; }); else D = paper;
  if (G.turn === 0) saveGame();
}
function endWeek() {
  TOAST = null;
  const p = P_();
  S = {scr: 'board'};
  p.loc = p.home;
  const pages = processWeekend(p);
  showPages(pages, () => {
    if (goalsMet(p) && !p.won) { p.won = true; p.wonWeek = G.week; showWinner(p.name + ' wins in Week ' + G.week + '!', p.ch, false); }
    else nextPlayer();
  });
}
function showPages(pages, done) {
  if (!pages.length) { done(); return; }
  const pg = pages.shift();
  if (pg.sound && Snd[pg.sound]) Snd[pg.sound]();
  D = {kind: 'card', title: pg.title, text: (pg.title === 'Oh What a Weekend!' ? P_().name + '\n\n' : '') + pg.text, buttons: [{label: 'DONE', fn: () => showPages(pages, done)}]};
}
function activePlayers() { return G.players.filter(q => !q.won); }
function nextPlayer() {
  let i = G.turn + 1;
  while (i < G.players.length && G.players[i].won) i++;
  if (i < G.players.length) { G.turn = i; startTurn(); return; }
  // everyone has played: Smith's week, then a new week
  endOfRound();
}
function endOfRound() {
  const finish = () => {
    G.week++;
    updateEconomy();
    G.news = makeNews();
    if (activePlayers().length === 0 && !(G.jones && !G.jones.won)) { gameOver(); return; }
    let i = 0;
    while (i < G.players.length && G.players[i].won) i++;
    if (i >= G.players.length) { // only Smith is left
      jonesWeek(); if (G.jones.won) { showWinner(THEME.rival + ' wins in Week ' + G.week + '!', -1, true); return; }
      endOfRound(); return;
    }
    G.turn = i;
    startTurn();
  };
  if (G.jones && !G.jones.won) {
    jonesWeek();
    S = {scr: 'board'};
    if (G.jones.won) { showWinner(THEME.rival + ' wins in Week ' + G.week + '!', -1, true); return; }
    Snd.step();
  }
  finish();
}
function showWinner(text, ch, isJones) {
  S = {scr: 'winner', text, ch, jones: isJones, t: 0};
  Snd.win();
}
SCR.winner = () => {
  S.noClock = false;
  drawBoard(); panel(K.lblu); S.t++;
  for (let i = 0; i < 10; i++) {
    const a = S.t / 20 + i * 0.63;
    star(PX + PW / 2 + Math.cos(a) * 70 - 5, PY + 62 + Math.sin(a) * 38 - 5, [K.yel, K.red, K.pur, K.org][i % 4], 2);
  }
  T(S.text, PX + PW / 2, PY + 5, K.dblu, {align: 'c'});
  if (S.jones) smith(PX + PW / 2, PY + 16, 2); else figure(PX + PW / 2, PY + 16, S.ch, 2);
  box(PX + 46, PY + 112, 90, 12, K.g1); T('WINNER', PX + PW / 2, PY + 114, K.blk, {align: 'c'});
  BTN(PX + PW - 50, PY + PH - 16, 46, 12, 'DONE', () => { S = {scr: 'winning', final: true}; });
};
function afterWinner() {
  const remaining = G.players.some(q => !q.won) || (G.jones && !G.jones.won);
  if (!remaining) { gameOver(); return; }
  S = {scr: 'board'};
  D = {kind: 'bubble', text: 'What should be done with the remaining player(s)?', buttons: [
    {label: 'Continue', fn: () => { nextAfterWin(); }},
    {label: 'Restart', fn: () => { S = {scr: 'title'}; }},
    {label: 'Quit', fn: () => { S = {scr: 'title'}; }}]};
}
function nextAfterWin() {
  // continue with whoever has not finished
  if (G.players.every(q => q.won)) { // only Smith left, let him finish
    endOfRound(); return;
  }
  if (G.turn < G.players.length - 1) nextPlayer(); else endOfRound();
}
function gameOver() {
  clearSave();                      // a finished game can't be restored
  S = {scr: 'title'};
  say('The game is over. Thanks for playing!', [{label: 'OK'}]);
}
function restoreGame() {
  if (!loadGame()) return;
  G.turn = 0;
  S = {scr: 'board'};
  G.players.forEach(q => { q.time = Math.max(q.time, 0); });
  startTurn();                       // (this autosaves, so clear afterwards)
  clearSave();                       // a restored save is used up; the game autosaves again at the start of later weeks
}
