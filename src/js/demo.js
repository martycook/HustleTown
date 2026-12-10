'use strict';
// ---------------------------------------------------------------------------
// demo.js - "Watch Demo": a computer player works through the first few weeks
// on the real screens (walking, working, studying, weekends). Click or press a
// key to stop. The demo never touches the saved game.
// ---------------------------------------------------------------------------
let DEMO = null;

const _saveGame = saveGame;
saveGame = function () { if (!DEMO) _saveGame(); };

const _render = render;
render = function () {
  _render();
  if (!DEMO) return;
  HOT = [];
  if ((DEMO.t++ >> 5) & 1) { R(PX + PW - 31, PY + 1, 30, 10, K.blk); T('DEMO', PX + PW - 16, PY + 2, K.yel, {align: 'c'}); }
};

function startDemo() {
  DEMO = {weeks: 3, wait: 60, q: [], key: '', dwait: 0, t: 0, done: false};
  newGame([2], false);
  G.players[0].name = THEME.rival;
  beginPlay();
  toast('Demo: press Esc or click to stop.', true);
}
function stopDemo() {
  DEMO = null; D = null; ANIM = null; DIPLOMA = null; TOAST = null; G = null;
  S = {scr: 'title'};
}
window.addEventListener('pointerdown', e => { if (DEMO) { e.stopImmediatePropagation(); stopDemo(); } }, true);
window.addEventListener('keydown', e => { if (DEMO && !/^[mMsS]$/.test(e.key)) stopDemo(); }, true);

function walkCost(from, to) {
  const n = RING.length, a = RING.indexOf(from), b = RING.indexOf(to);
  return Math.min((b - a + n) % n, (a - b + n) % n) * CFG.stepCost;
}

// What the computer does in one week: food, a job, some study, then work.
function demoPlan(p) {
  const q = [], W = (f, w) => q.push({f, w});
  const go = id => W(() => {
    if (walkCost(p.loc, id) > p.time) { DEMO.q.length = 0; return; }
    walkTo(id, () => { S = {scr: 'loc', id, sub: null}; Snd.click(); });
  }, 40);
  if (p.food < 1) { go('market'); W(() => afterAction(buyFood(p, 1, price('food0', 58))), 50); }
  if (!p.job) {
    go('employ');
    W(() => { S = {scr: 'loc', id: 'employ', sub: 'factory'}; }, 50);
    W(() => afterAction(applyJob(p, 'factory', 0)), 60);
  }
  const study = [0, 4, 7][Math.min(G.week - 1, 2)];
  if (study) {
    go('hitech');
    for (let i = 0; i < study; i++) W(() => {
      let k = Object.keys(p.courses)[0];
      if (!k) {                                   // buy an enrollment and use it on the first course
        if (p.credits < 1) { const fee = enrollFee(p); if (!pay(p, fee)) return; p.credits++; Snd.buy(); }
        afterAction(enrollCourse(p, availableDegrees(p)[0].d.k));
        return;
      }
      if (p.time < CFG.shiftTimeStudy) return;
      const r = doStudy(p, k);
      if (r.degree) startDiploma(k, DEGREES.find(d => d.k === k).n); else afterAction(r);
    }, 40);
  }
  go('factory');
  for (let i = 0; i < 10; i++) W(() => {
    if (p.time < CFG.shiftTime) { DEMO.q.length = 0; return; }
    afterAction(doWork(p));
  }, 40);
  return q;
}

function demoTick() {
  if (!DEMO) return;
  if (S.scr !== 'board' && S.scr !== 'loc') { stopDemo(); return; }
  if (D) {                                        // read it for a moment, then dismiss it
    if (++DEMO.dwait > 150) { DEMO.dwait = 0; closeDlg(D.buttons ? D.buttons[0].fn : D.fn); }
    return;
  }
  DEMO.dwait = 0;
  if (ANIM || DIPLOMA) return;
  if (DEMO.wait > 0) { DEMO.wait--; return; }
  if (G.week > DEMO.weeks) {
    if (!DEMO.done) { DEMO.done = true; say('That is how a week goes. Now you try it!', [{label: 'OK', fn: stopDemo}]); }
    return;
  }
  const p = P_(), key = G.week + ':' + G.turn;
  if (DEMO.key !== key) { DEMO.key = key; DEMO.q = demoPlan(p); }
  const st = DEMO.q.shift();
  if (!st) { endWeek(); DEMO.wait = 40; return; }
  st.f(); DEMO.wait = st.w;
}
