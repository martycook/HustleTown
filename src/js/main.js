'use strict';
// ---------------------------------------------------------------------------
// main.js - start-up (plus a debug hook:  index.html#debug=socket)
// ---------------------------------------------------------------------------
(function () {
  const h = location.hash.replace('#', '');
  if (h.startsWith('debug=')) {
    const what = h.slice(6);
    newGame([0, 1], true, 'fair');
    const p = G.players[0];
    p.cash = 3000; p.bank = 500; p.degrees = ['trade', 'jr']; p.exp = 12; p.clothes.dress = 10;
    p.items.stereo = {q: 2, paid: 436}; p.hap = 12;
    p.job = {emp: 'monolith', idx: 0}; p.food = 1;
    G.turn = 0; p.time = 44; p.loc = 'market';
    if (what === 'goals') S = {scr: 'goals', who: 0};
    else if (what === 'stats') S = {scr: 'stats', who: 0, prev: {scr: 'board'}};
    else if (what === 'winning') S = {scr: 'winning', prev: {scr: 'board'}};
    else if (what === 'game') S = {scr: 'game', prev: {scr: 'board'}};
    else if (what === 'options') S = {scr: 'options', prev: {scr: 'board'}};
    else if (what === 'about') S = {scr: 'about', prev: {scr: 'board'}};
    else if (what === 'menu') { S = {scr: 'board'}; MENU = 'game'; }
    else if (what === 'board') S = {scr: 'board'};
    else if (what === 'sick') { S = {scr: 'board'}; p.items = {}; p.food = 3; p.hap = 5; const sv = CFG.sickSpoiled; CFG.sickSpoiled = 1; endWeek(); CFG.sickSpoiled = sv; closeDlg(D.buttons[0].fn); }
    else if (what === 'weekend') { S = {scr: 'board'}; endWeek(); }
    else if (what === 'recap') { S = {scr: 'board'}; p.bank = 500; p.sick = 12; p.rentDue = G.week; const pg = processWeekend(p); showPages([pg[pg.length - 1]], () => {}); }
    else if (what === 'dialog') { S = {scr: 'board'}; say('Hello! This is a test dialog with a fairly long message to wrap.', [{label: 'YES'}, {label: 'NO'}]); }
    else if (what === 'win') showWinner('Player 1 wins in Week 12!', 0, false);
    else if (what === 'charsel') { SETUP = {n: 2, chars: [1], cur: 1, jones: true}; S = {scr: 'charsel'}; }
    else if (what === 'howmany') S = {scr: 'howmany'};
    else if (what === 'challenge') S = {scr: 'challenge'};
    else if (what === 'difficulty') S = {scr: 'difficulty'};
    else if (what === 'help') S = {scr: 'help', page: 0};
    else if (what.startsWith('sub:')) { const [id, sub] = what.slice(4).split(','); S = {scr: 'loc', id: id, sub: sub || null}; p.loc = id; }
    else { S = {scr: 'loc', id: what, sub: null}; p.loc = what; }
  }
  // #name loads the test script of that name (selftest.js, playtest.js, ...)
  const TESTS = ['selftest', 'walktest', 'toasttest', 'menutest', 'setuptest', 'audittest', 'playtest', 'strongtest', 'sicktest', 'hitest'];
  if (TESTS.includes(h)) { const sc = document.createElement('script'); sc.src = h + '.js'; document.body.appendChild(sc); }
  if (h === 'demotest') { startDemo(); setInterval(() => { demoTick(); render(); }, 16); }
  requestAnimationFrame(frame);
})();
