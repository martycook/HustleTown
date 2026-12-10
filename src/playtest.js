// Plays complete games through the real screens: setup menus, turn flow, weekends, Smith, winner/results.
// Open index.html#playtest  (results are written into the page).
(function () {
  const out = []; const log = s => out.push(s);
  let problems = 0;
  const bad = (g, s) => { problems++; log('  !! game ' + g + ': ' + s); };
  const key = () => G.week + ':' + G.turn;
  const hitAt = pred => { render(); for (let i = HOT.length - 1; i >= 0; i--) if (pred(HOT[i])) return HOT[i]; return null; };
  const click = (pred, what) => { const h = hitAt(pred); if (!h) throw new Error('no hotspot: ' + what + ' on ' + S.scr); (h.fn || (() => {}))(); };
  const done = () => click(h => h.w === 46 && h.y > PY + 110 && h.x > PX + PW / 2, 'DONE');
  function fastWalk() { let n = 0; while (ANIM && n++ < 5000) stepAnim(); if (DIPLOMA) { DIPLOMA.t = 999; render(); } }
  function settle(g) {                                   // let walking, diplomas and dialogs finish
    let n = 0;
    while ((D || ANIM || DIPLOMA) && n++ < 400) {
      fastWalk();
      if (D) { render(); const bs = D.buttons; const pick = bs && bs.length === 3 && /remaining/.test(D.text) ? bs[settle.choice] : (bs ? bs[0] : null); closeDlg(pick ? pick.fn : D.fn); }
    }
    if (n >= 400) bad(g, 'stuck in dialogs/animation');
    render();
    const e = document.getElementById('err'); if (e && e.textContent) { bad(g, 'render error: ' + e.textContent.split('\n')[0]); e.textContent = ''; }
  }
  function check(g, p) {
    ['cash', 'bank', 'loan', 'hap', 'time', 'food', 'exp'].forEach(k => { if (!isFinite(p[k])) bad(g, p.name + ' ' + k + ' = ' + p[k]); });
    if (p.cash < 0) bad(g, p.name + ' negative cash ' + p.cash);
    if (p.time < 0 || p.time > CFG.timePerWeek + 20) bad(g, p.name + ' time ' + p.time);
    if (p.food < 0) bad(g, p.name + ' food ' + p.food);
  }

  // ---- setup through the real menus -------------------------------------------------
  function setup(cfg, g) {
    SETUP = {n: 1, chars: [], cur: 0, jones: true, diff: 'fair'}; S = {scr: 'howmany'};
    click(h => h.x === PX + 8 + 43 * (cfg.n - 1), 'player count');
    if (S.scr !== 'charsel') bad(g, 'expected charsel, got ' + S.scr);
    for (let i = 0; i < cfg.n; i++) {
      click(h => h.w === 41 && h.y >= PY + 120, 'SELECT avatar');
      if (S.scr !== 'goals' || S.who !== i) bad(g, 'after avatar ' + (i + 1) + ' expected goals for ' + i + ', got ' + S.scr + ' ' + S.who);
      setGoals(cfg.goals[i % cfg.goals.length]);
      done();
    }
    if (S.scr !== 'challenge') bad(g, 'expected challenge, got ' + S.scr);
    if (cfg.jones) {
      click(h => h.w === 90 && h.y === PY + 70, 'challenge yes');
      click(h => h.w === 108 && h.y === PY + 48 + ['easy', 'fair', 'broke'].indexOf(cfg.diff) * 24, 'difficulty');
      if (S.scr !== 'goals' || S.who !== cfg.n) bad(g, 'expected rival goals, got ' + S.scr);
      setGoals(cfg.jgoals || [50, 50, 50, 50]);
      done();
    } else click(h => h.w === 90 && h.y === PY + 94, 'challenge no');
    if (S.scr !== 'board') bad(g, 'expected board after setup, got ' + S.scr);
    if (G.players.length !== cfg.n) bad(g, 'player count ' + G.players.length);
    if (cfg.jones && !G.jones) bad(g, 'no rival created'); if (!cfg.jones && G.jones) bad(g, 'rival created though declined');
    settle(g);
  }
  function setGoals(vals) {
    render();
    const sl = HOT.filter(h => h.drag);
    if (sl.length !== 4) throw new Error('expected 4 sliders, found ' + sl.length);
    const bot = PY + 100, hh = 56;
    sl.forEach((h, i) => { MY = bot - vals[i] * hh / 100; MX = h.x + 12; h.drag(); });
    render();
  }

  // ---- the bot's week --------------------------------------------------------------
  function walkCost(from, to) { const n = RING.length, a = RING.indexOf(from), b = RING.indexOf(to); return Math.min((b - a + n) % n, (a - b + n) % n) * CFG.stepCost; }
  function turn(g, p, stats) {
    const k0 = key(), alive = () => key() === k0 && !D && S.scr !== 'winner';
    const go = id => { if (!alive() || walkCost(p.loc, id) > p.time) return false; visit(id); fastWalk(); render(); return alive(); };
    const act = r => { afterAction(r); stats.actions++; settle(g); return alive(); };
    // rent
    if (p.rentDue - G.week <= 1 && p.cash >= p.rentAmt + 60 && go('rent')) { p.rentDue - G.week < 4 && pay(p, p.rentAmt) && (p.rentDue += 4, p.grace = false, act({ok: true, msg: 'Rent paid.'})); }
    // food
    if (alive() && p.food < foodCap(p) && p.cash > 80 && go('market')) act(buyFood(p, 1, price('food0', 58)));
    // pick the best job we qualify for AND can dress for, buying the clothes first
    const need = (e, i) => jobReq(e, i).cloth;
    const clothCost = lvl => lvl < 0 ? 0 : price('clothes' + lvl, CLOTH[lvl].base);
    if (alive() && (p.jobCheck = (p.jobCheck || 0) + 1) % 2 === 1) {
      let best = null;
      EMP_ORDER.forEach(e => EMP[e].jobs.forEach((j, i) => {
        const req = jobReq(e, i); if (!hasDegrees(p, req.degs) || p.exp < req.exp || p.dep < req.dep) return;
        if (req.cloth > bestClothes(p) && p.cash < clothCost(req.cloth) + 80) return;      // can't dress for it yet
        if (!best || j[1] > best.w) best = {e, i, w: j[1], cl: req.cloth};
      }));
      const cur = curJob(p);
      if (best && (!cur || best.w > cur.wage)) {
        if (best.cl > bestClothes(p) && go('qt')) act(buyClothes(p, CLOTH[best.cl]));
        if (alive() && go('employ')) { S = {scr: 'loc', id: 'employ', sub: best.e}; render(); act(applyJob(p, best.e, best.i)); }
      }
    }
    // keep the clothes for the current job from wearing out
    { const j = curJob(p); if (alive() && j) { const cl = need(j.emp, j.idx); if (cl > bestClothes(p) && p.cash >= clothCost(cl) && go('qt')) act(buyClothes(p, CLOTH[cl]));
        else if (cl > bestClothes(p) && alive() && go('employ')) { S = {scr: 'loc', id: 'employ', sub: 'monolith'}; render(); act(applyJob(p, 'monolith', 0)); } } }   // can't afford the clothes: fall back to an entry-level job
    // study
    const sess = Math.min(6, p.degrees.length < DEGREES.length ? 6 : 0);
    if (alive() && sess && p.cash > 200 && go('hitech')) {
      for (let i = 0; i < sess + 1 && alive() && p.time >= 5; i++) {
        let c = Object.keys(p.courses)[0];
        if (!c) { if (p.credits < 1 && canBuyEnrollment(p)) { const fee = enrollFee(p); if (!pay(p, fee)) break; p.credits++; } const av = availableDegrees(p); if (!av.length) break; act(enrollCourse(p, av[0].d.k)); continue; }
        const r = doStudy(p, c); stats.actions++;
        if (r.degree) { startDiploma(c, DEGREES.find(d => d.k === c).n); stats.degrees++; settle(g); } else { afterAction(r); settle(g); }
      }
    }
    // appliances for happiness (wealth counts what we own, so this costs little)
    if (alive() && p.cash > 1200) { const want = STORES.socket.stock.map(x => x[0]).find(k => !p.items[k] || p.items[k].q < 2); const base = want && STORES.socket.stock.find(x => x[0] === want)[1];
      if (want && p.cash > price('socket' + want, base) + 300 && go('socket')) act(buyItem(p, 'socket', want, base)); }
    // work as long as we can, otherwise relax
    const j = curJob(p);
    if (alive() && j && j.emp !== 'rent' && go(j.emp)) {
      let n = 0; while (alive() && p.time >= CFG.shiftTime && n++ < 12) { const r = doWork(p); if (!r.ok) break; act(r); }
    }
    if (alive() && p.time >= CFG.relaxTime && go(p.home)) { let n = 0; while (alive() && p.time >= CFG.relaxTime && n++ < 10) act(doRelax(p)); }
    if (alive()) { endWeek(); settle(g); }
  }

  // ---- one game ----------------------------------------------------------------------
  function play(cfg, g) {
    const t0 = Date.now(); const stats = {actions: 0, degrees: 0}; settle.choice = cfg.afterWin == null ? 2 : cfg.afterWin;   // 0 Continue, 2 Quit
    setup(cfg, g);
    let guard = 0, winners = [], lastWeek = 0, saves = 0;
    while (S.scr !== 'title' && guard++ < 6000) {
      settle(g);
      if (S.scr === 'winner') {
        winners.push((S.jones ? THEME.rival : 'P' + (S.ch + 1)) + ' wk' + G.week);
        click(h => h.w === 46 && h.y > PY + 110, 'winner DONE'); settle(g);
        if (S.scr === 'winning') { done(); settle(g); }       // results screen -> remaining players question / game over
        continue;
      }
      if (S.scr === 'winning' && S.final) { done(); settle(g); continue; }
      if (S.scr !== 'board') { bad(g, 'unexpected screen ' + S.scr); break; }
      if (G.week > (cfg.maxWeek || 140)) { log('  (stopped at week ' + G.week + ' - not finished)'); S = {scr: 'title'}; break; }
      const p = P_();
      if (G.week !== lastWeek) {
        lastWeek = G.week;
        if (G.week % 7 === 0) {                              // smoke the menus, save and restore
          openScreen('stats'); render(); closeScreen(); openScreen('winning'); render(); closeScreen();
          if (S.scr !== 'board') bad(g, 'menu screens did not return to the board');
          saveGame(); const snap = JSON.stringify(G); loadGame(); if (JSON.stringify(G) !== snap) bad(g, 'save/restore changed the game'); saves++;
          S = {scr: 'board'};
        }
      }
      check(g, p);
      if (/trace/.test(location.search) && g === 1) log('  wk' + G.week + ' ' + p.name + ' cash ' + p.cash + ' food ' + p.food + ' rentDue ' + p.rentDue + ' job ' + ((curJob(p) || {}).title || '-') + ' hap ' + p.hap + ' exp ' + p.exp + ' loc ' + p.loc);
      try { turn(g, p, stats); } catch (e) { bad(g, 'turn error: ' + e.stack.split('\n').slice(0, 3).join(' | ')); break; }
    }
    if (S.scr !== 'title') bad(g, 'did not end on the title screen (' + S.scr + ')');
    G && G.players && G.players.forEach(q => { check(g, q); log('    ' + q.name + ' final ' + JSON.stringify(pts(q)) + ' goals ' + JSON.stringify(q.goal) + ' cash ' + q.cash + ' bank ' + q.bank + ' job ' + ((curJob(q) || {}).title || '-') + ' degrees ' + q.degrees.length + (q.won ? ' WON wk' + q.wonWeek : '')); });
    log('game ' + g + ': ' + cfg.n + ' player(s), rival ' + (cfg.jones ? cfg.diff : 'off') + ', goals ' + JSON.stringify(cfg.goals.slice(0, cfg.n).map(a => a.reduce((x, y) => x + y, 0))) +
        ' -> winners: ' + (winners.join(', ') || 'none') + '; ended week ' + (G ? G.week : '?') + '; ' + stats.actions + ' actions, ' + stats.degrees + ' degrees, ' + saves + ' save checks, ' + (Date.now() - t0) + ' ms');
  }

  const GAMES = [
    {n: 1, jones: true, diff: 'broke', goals: [[50, 50, 50, 50]]},
    {n: 1, jones: true, diff: 'fair', goals: [[10, 10, 10, 10]], jgoals: [10, 10, 10, 10]},
    {n: 2, jones: true, diff: 'fair', goals: [[30, 40, 30, 40], [60, 60, 60, 60]]},
    {n: 3, jones: false, diff: 'fair', goals: [[20, 20, 20, 20], [40, 40, 40, 40], [100, 20, 20, 20]]},
    {n: 4, jones: true, diff: 'easy', goals: [[50, 50, 50, 50], [30, 30, 30, 30], [20, 60, 40, 40], [70, 20, 20, 20]]},
    {n: 2, jones: true, diff: 'easy', goals: [[100, 100, 100, 100], [50, 50, 50, 50]]},
    {n: 1, jones: true, diff: 'broke', goals: [[100, 100, 100, 100]], jgoals: [100, 100, 100, 100]},
    {n: 3, jones: true, diff: 'broke', goals: [[40, 40, 40, 40]]}
  ];
  try {
    const lim = +(location.search.match(/n=(\d+)/) || [0, GAMES.length])[1];
    GAMES.slice(0, lim).forEach((cfg, i) => { try { play(cfg, i + 1); } catch (e) { bad(i + 1, 'crashed: ' + e.stack.split('\n').slice(0, 3).join(' | ')); } });
  } catch (e) { out.push('ERR ' + e.stack); }
  log(problems ? problems + ' PROBLEM(S) FOUND' : 'ALL GAMES COMPLETED, NO PROBLEMS');
  const d = document.createElement('pre'); d.id = 'playout'; d.style.cssText = 'position:fixed;left:0;top:0;color:#0f0;background:#000;font:11px monospace;z-index:99;margin:0;white-space:pre-wrap'; d.textContent = out.join('\n'); document.body.appendChild(d);
})();
