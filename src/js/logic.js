'use strict';
// ---------------------------------------------------------------------------
// logic.js - game rules. No drawing in here.
// ---------------------------------------------------------------------------
let G = null;

const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function newPlayer(id, ch) {
  return {
    id, ch, name: 'Player ' + (id + 1),
    cash: CFG.startCash, bank: 0, loan: 0, loanDue: 0, defaults: 0, shares: STOCKS.map(() => 0),
    goal: {w: 50, h: 50, e: 50, c: 50},
    hap: 0, items: {}, pawned: [],
    food: 0, ateOut: false, foodHap: false, drinkHap: false, freshHap: false, lotHap: false, tickets: 0, tix: {}, hungry: false, sick: 0,
    clothes: {casual: 6, dress: 0, business: 0},
    degrees: [], credits: 0, courses: {}, progress: {},
    job: null, exp: 0, dep: 0, refused: {},
    home: 'lowcost', rentAmt: CFG.startRent, rentDue: CFG.startRentDue, grace: false,
    loc: 'lowcost', time: CFG.timePerWeek, won: false, wonWeek: 0
  };
}

function newGame(humans, jonesOn, diff) {
  G = {
    week: 1, turn: 0, eco: 1.0, trend: 0,
    players: humans.map((ch, i) => newPlayer(i, ch)),
    jones: null, mult: {}, stocks: STOCKS.map(s => ({n: s.n, p: s.p, last: s.p, f: 1})), mkt: 1,
    pawnStock: [], rentMult: {lowcost: 1.3, security: 1.0}, news: null, over: false
  };
  if (jonesOn) G.jones = newJones(diff);
  refreshPrices();
  G.news = makeNews();
  return G;
}

// ---- derived stats ---------------------------------------------------------
function curJob(p) {
  if (!p.job) return null;
  const e = EMP[p.job.emp];
  const j = e.jobs[p.job.idx];
  return {emp: p.job.emp, title: j[0], wage: p.job.wage || j[1], base: j[1], idx: p.job.idx};
}
// The wage listed at the Employment Office follows the economy; you keep the wage you were hired at until you ask for a raise.
function jobWage(emp, idx) { return Math.max(1, Math.round(EMP[emp].jobs[idx][1] * G.eco)); }
// Experience and dependability stop growing at a ceiling that rises with the job's own requirements.
function jobCap(emp, idx) { const r = jobReq(emp, idx); return Math.max(r.exp, r.dep) + CFG.expRoom; }
function itemValue(p) {
  let v = 0;
  Object.keys(p.items).forEach(k => v += p.items[k].paid * 0.5);
  return v;
}
function stockSell(i) { return STOCKS[i].sell ? STOCKS[i].sell : G.stocks[i].p; }
function stockValue(p) { return p.shares.reduce((a, n, i) => a + n * stockSell(i), 0); }
function netWorth(p) { return p.cash + p.bank - p.loan + stockValue(p) + itemValue(p); }
// Wealth goal counts only cash, bank and stocks (the wiki's hidden "Liquid Assets"): items and loans are ignored.
function wealthAssets(p) { return p.cash + p.bank + stockValue(p); }
function pts(p) {
  const job = curJob(p);
  return {
    w: clamp(Math.floor(wealthAssets(p) / 100), 0, 100),
    h: clamp(Math.round(p.hap), 0, 100),
    e: clamp(Math.round(EDU_BASE + p.degrees.length * EDU_PER_DEGREE), 0, 100),
    c: job ? clamp(Math.floor(1.25 * p.dep), 0, 100) : 0   // the wiki: Career is 1.25 x Dependability while employed, 0 without a job
  };
}
function goalsMet(p) {
  const v = pts(p), g = p.goal;
  return v.w >= g.w && v.h >= g.h && v.e >= g.e && v.c >= g.c;
}
function bestClothes(p) {
  let b = -1;
  CLOTH.forEach((c, i) => { if (p.clothes[c.k] > 0) b = i; });
  return b;
}
function foodCap(p) { return p.items.fridge ? (p.items.freezer ? 12 : 6) : 0; }   // no refrigerator: all fresh food spoils; a freezer only helps alongside a refrigerator

// ---- prices ---------------------------------------------------------------
function refreshPrices() {
  Object.keys(STORES).forEach(s => {
    STORES[s].stock.forEach(it => { G.mult[s + it[0]] = rnd(0.92, 1.12); });
    (STORES[s].events || []).forEach(it => { G.mult[s + it[0]] = rnd(0.9, 1.15); });
  });
  CLOTH.forEach(c => { G.mult['qt' + c.k] = rnd(0.92, 1.12); G.mult['zmart' + c.k] = rnd(0.92, 1.12); });
  STORES.zmart.junk.forEach(j => { G.mult['zmart' + j[0]] = rnd(0.92, 1.12); });
  FOOD.forEach((f, i) => { G.mult['food' + i] = rnd(0.94, 1.08); });
  BURGERS.forEach((b, i) => { G.mult['burger' + i] = rnd(0.9, 1.15); });
  ['lowcost', 'security'].forEach(k => { G.mult['rent' + k] = rnd(0.95, 1.08); });
  G.mult.fee = rnd(0.95, 1.1);
}
// Wiki: at the start of each player's turn 6 of the 18 things Penny's sells are put on sale, and stay until the next player's turn.
function rollZmart() {
  const z = STORES.zmart;
  const all = z.stock.map(i => 'i:' + i[0]).concat(Object.keys(ZCLOTH).map(k => 'c:' + k), z.events.map(e => 't:' + e[0]), z.junk.map(j => 'j:' + j[0]));
  for (let i = all.length - 1; i > 0; i--) { const j = ri(0, i); [all[i], all[j]] = [all[j], all[i]]; }
  G.zstock = all.slice(0, CFG.zmartPick);
}
function price(key, base) { return Math.max(1, Math.round(base * G.eco * (G.mult[key] || 1))); }
function rentQuote(k) { return Math.round((k === 'security' ? CFG.securityRent : 380) * G.eco * (G.mult['rent' + k] || 1)); }
function courseFee() { return Math.round(CFG.enrollBase * G.eco); }

function updateEconomy() {
  // monthly economy shift
  if ((G.week - 1) % 4 === 0 && G.week > 1) {
    const d = rnd(-0.1, 0.14);
    G.eco = clamp(G.eco * (1 + d), 0.8, 1.45);
    G.trend = d;
    if (d > 0.05 && G.week >= CFG.eventsFromWeek) G.boomWeek = G.week;   // an economic boom
  }
  refreshPrices();
  // Stocks trend toward the economic index but fluctuate around it: a market trend follows the economy, each stock follows the market.
  const boom = G.boomWeek === G.week ? 0.08 : 0;
  G.mkt = clamp((G.mkt || 1) + (G.eco - (G.mkt || 1)) * 0.2 + rnd(-0.1, 0.1) + boom, STOCK_LO, STOCK_HI);
  G.stocks.forEach((s, i) => {
    s.last = s.p;
    if (STOCKS[i].fixed) return;
    s.f = clamp((s.f || 1) + (G.mkt - (s.f || 1)) * 0.25 + rnd(-0.14, 0.14), STOCK_LO, STOCK_HI);
    s.p = Math.max(1, Math.round(STOCKS[i].p * s.f));
  });
  marketCrash();
}
// ---- news -----------------------------------------------------------------
function pickHeadline() {   // random, never the same as last week's
  const pool = HEADLINES.filter(h => h !== G.lastHead);
  return pick(pool);
}
// Headline for a serious economic event this week (boom or crash), else null. Such a week also gives every player a free newspaper.
function econEventHead() {
  if (G.crashWeek === G.week) return NEWS_CRASH[G.crashLvl || 0];
  if (G.boomWeek === G.week) return NEWS_BOOM;
  return null;
}
// What the paper says for the player this turn: Wild Willy's work (reset each turn) beats the week's headline.
function paperHead() { return G.willyHead || G.news.head; }
function makeNews() {
  const lines = [];
  let head;
  const ev = econEventHead();   // a serious economic event supersedes the random headline (wiki: Newspaper)
  if (ev) head = ev;
  else head = pickHeadline();   // the wiki: stock tips never appear in the paper (a bug in the original)
  G.lastHead = head;
  lines.push('Economy index: ' + Math.round(G.eco * 100) + '.');
  if (G.jones) {
    const j = G.jones, tot = j.goal.w + j.goal.h + j.goal.e + j.goal.c;
    const done = Math.min(100, Math.round((j.prog.w + j.prog.h + j.prog.e + j.prog.c) / tot * 100));
    lines.push(THEME.rival + ' is ' + done + '% of the way to his goals.');
  }
  return {head, lines};
}

// ---- Smith (the AI rival) ---------------------------------------------------
function newJones(diff) {
  return {goal: jonesGoals(diff), prog: {w: 2, h: 0, e: 0, c: 0}, diff: diff || 'fair', loc: 'lowcost', won: false, wonWeek: 0, skill: rnd(0.86, 1.14)};   // skill: each game he is a little better or worse
}
// Per the wiki: his total is the human's total +40 (take it easy), +0 (play fair) or -40 (go for broke), spread semi-randomly over the
// four goals (each 10-100, steps of 5), with his Wealth goal kept within 10 of the human's.
function jonesGoals(diff) {
  const hs = G.players.length ? G.players : [{goal: {w: CFG.goalDefault, h: CFG.goalDefault, e: CFG.goalDefault, c: CFG.goalDefault}}];
  const avg = k => hs.reduce((a, q) => a + q.goal[k], 0) / hs.length;
  const snap = v => clamp(Math.round(v / 5) * 5, 10, 100);
  const total = clamp(Math.round((avg('w') + avg('h') + avg('e') + avg('c') + {easy: 40, fair: 0, broke: -40}[diff || 'fair']) / 5) * 5, 40, 400);
  const w = clamp(snap(avg('w') + 5 * ri(-2, 2)), Math.max(10, total - 300), Math.min(100, total - 30));   // leave the other three a legal share
  const rest = ['h', 'e', 'c'], g = {w};
  let left = total - w;                                  // points still to hand out among Happiness, Education, Career
  rest.forEach((k, i) => {
    const n = rest.length - i - 1;                       // goals still to come after this one
    const lo = Math.max(10, left - 100 * n), hi = Math.min(100, left - 10 * n);
    g[k] = n === 0 ? clamp(snap(left), 10, 100) : clamp(snap(left / (n + 1) + 5 * ri(-4, 4)), lo, hi);
    left -= g[k];
  });
  return g;
}
function jonesWeek() {
  const j = G.jones;
  if (!j || j.won) return;
  const rate = 5.6 * (j.skill || 1);   // the same pace at every difficulty; the difficulty is in his goal points
  const ks = ['w', 'h', 'e', 'c'];
  let need = 0;
  ks.forEach(k => { if (j.prog[k] < j.goal[k]) need += j.goal[k]; });
  ks.forEach(k => {
    if (j.prog[k] >= j.goal[k]) return;
    j.prog[k] = Math.min(j.goal[k], j.prog[k] + rate * (j.goal[k] / need) * rnd(0.6, 1.4));
  });
  if (Math.random() < 0.06) j.prog.w = Math.max(0, j.prog.w - ri(2, 5)); // a bad week
  j.loc = pick(RING);
  if (ks.every(k => j.prog[k] >= j.goal[k] - 0.01)) { j.won = true; j.wonWeek = G.week; }
}

// ---- actions (return {ok,msg}) ----------------------------------------------
function pay(p, amt) { if (p.cash < amt) return false; p.cash -= amt; return true; }

function buyItem(p, store, k, base) {
  const q = STORES[store].q, cost = price(store + k, base);
  const have = p.items[k];
  if (!pay(p, cost)) return {ok: false, msg: "You can't afford that."};
  const gained = have ? 0 : BUYHAP[store][k];   // only a first purchase makes you happier
  p.hap += gained;
  const nq = have ? Math.max(have.q, q) : q;   // extra copies add to your assets; the better one's quality stays
  p.items[k] = {q: nq, paid: cost + (have ? have.paid : 0), last: cost, brk: nq >= 2 ? CFG.breakSocket : CFG.breakUsed};
  return {ok: true, msg: 'You bought ' + (/^[AEIOU]/i.test(ITEMS[k].n) ? 'an ' : 'a ') + ITEMS[k].n + '!' + (gained ? ' (+' + gained + ' happiness)' : '')};
}
function buyClothes(p, c, shop) {
  const z = shop === 'zmart', cost = z ? price('zmart' + c.k, ZCLOTH[c.k]) : price('qt' + c.k, c.base);
  if (!pay(p, cost)) return {ok: false, msg: "You can't afford that."};
  const hap = z ? 0 : c.hap;   // only Snazzy gives happiness, on every purchase
  p.clothes[c.k] += z ? ZDUR : c.dur;   // weeks add up with each purchase
  let m = 'You bought ' + c.n.toLowerCase() + '.';
  if (hap) { p.hap += hap; m += ' (+' + hap + ' happiness)'; }   // every purchase at Snazzy counts
  return {ok: true, msg: m};
}
function buyFood(p, weeks, cost) {
  if (!pay(p, cost)) return {ok: false, msg: "You can't afford that."};
  p.food += weeks;
  let bonus = 0;
  if (!p.freshHap) { p.freshHap = true; bonus = weeks; p.hap += bonus; }   // +1 happiness per week bought, first purchase a turn
  return {ok: true, msg: 'You now have ' + p.food + ' week(s) of food.' + (p.food > foodCap(p) ? ' Some will spoil!' : '') + (bonus ? ' (+' + bonus + ' happiness)' : '')};
}
function spendTime(p, t) {
  if (p.time < t) return false;
  p.time -= t; return true;
}
function doWork(p) {
  const job = curJob(p);
  if (!job) return {ok: false, msg: 'You have no job.'};
  const req = jobReq(job.emp, job.idx);
  if (tooUnreliable(p)) { p.job = null; loseHap(p, CFG.fireHapLoss); return {ok: false, msg: 'You were fired from your job as ' + job.title + ' for not being dependable enough!'}; }
  if (bestClothes(p) < req.cloth) return {ok: false, msg: 'You need ' + CLOTH_NAMES[req.cloth] + ' clothes to work here!'};
  if (p.time < 1) return {ok: false, msg: 'No time left to work.'};
  // A full shift is 6 units; with less time left you work a shorter shift, paid by the hour.
  const hrs = Math.min(CFG.shiftTime, p.time);
  p.time -= hrs;
  // A full shift pays 8 times the hourly wage; a shorter one pays in proportion.
  const earn = Math.round(job.wage * 8 * hrs / CFG.shiftTime);
  p.cash += earn;
  const shifts = hrs / CFG.shiftTime, cap = jobCap(job.emp, job.idx);
  p.exp = Math.max(p.exp, Math.min(cap, p.exp + shifts));
  p.dep = Math.max(p.dep, Math.min(cap, p.dep + shifts));
  p.weekShifts = (p.weekShifts || 0) + shifts;
  return {ok: true, msg: (hrs < CFG.shiftTime ? 'You worked ' + hrs + ' hrs' : 'You worked a shift') + ' and earned $' + earn + '.'};
}
// Dependability that has sunk too far below what the job asks for gets you fired; degrees make the boss more forgiving.
function tooUnreliable(p) {
  const job = curJob(p);
  return !!job && p.dep < jobReq(job.emp, job.idx).dep - CFG.depSlack - p.degrees.length;
}
// Wiki (Employment Office): asking for a raise takes 4 hours and needs only dependability above the job's requirement, which rises 5 with every raise (reset on a new job).
function askRaise(p) {
  const job = curJob(p);
  if (!job) return {ok: false, msg: 'You have no job.'};
  if (p.time < 1) return {ok: false, msg: 'The Employment Office is closing. No time left.'};
  p.time = Math.max(0, p.time - CFG.employTime);
  const now = jobWage(job.emp, job.idx);
  if (now <= job.wage) return {ok: false, msg: 'No raise: the listed wage is no higher than what you earn.'};
  if (p.dep <= jobReq(job.emp, job.idx).dep + 5 * (p.job.raises || 0)) return {ok: false, msg: 'Your boss says you are not dependable enough for a raise.'};
  p.job.wage = now; p.job.raises = (p.job.raises || 0) + 1; p.hap += 3;
  return {ok: true, msg: 'You got a raise! You now earn $' + now + '/hr. (+3 happiness)'};
}
// Every refusal (except "you already have it") costs a little happiness; getting hired earns some.
function applyJob(p, emp, idx) {
  const r = tryJob(p, emp, idx);
  if (!r.ok && !/already|closing/.test(r.msg)) loseHap(p, 1);
  return r;
}
// The wiki: the application takes 4 hours; a hire needs the stats and then a luck roll of 30 + (10 + dep + exp + 8 x degrees) / 3 out of 100.
// A refusal on luck alone ("No openings") closes that job for the turn. In the first 4 weeks a dependability shortfall also reads "No openings".
// Only the Cook's job at the burger joint is always approved.
function tryJob(p, emp, idx) {
  const j = EMP[emp].jobs[idx], req = jobReq(emp, idx);
  const cur = curJob(p);
  if (cur && cur.emp === emp && p.job.idx === idx) return {ok: false, msg: 'You already have that job.'};
  if (p.time < 1) return {ok: false, msg: 'The Employment Office is closing. No time left.'};
  const key = emp + idx;
  if (p.refused[key]) { p.time = Math.max(0, p.time - CFG.employTime); return {ok: false, msg: 'No openings.'}; }
  p.time = Math.max(0, p.time - CFG.employTime);
  const free = emp === 'monolith' && idx === 0;
  if (!free) {
    const lack = [];
    if (!hasDegrees(p, req.degs)) lack.push('education');
    if (p.exp < req.exp) lack.push('experience');
    if (p.dep < req.dep) { if (G.week > 4) lack.push('dependability'); else if (!lack.length) return {ok: false, msg: 'No openings.'}; }
    if (lack.length) return {ok: false, msg: 'Not enough ' + lack.join(' and ')};
    const luck = 30 + (10 + p.dep + p.exp + 8 * p.degrees.length) / 3;
    if (ri(1, 100) > luck) { p.refused[key] = true; return {ok: false, msg: 'No openings.'}; }
  }
  const wage = jobWage(emp, idx);
  p.job = {emp, idx, wage, raises: 0};
  p.hap += 3;
  return {ok: true, msg: 'Congratulations! You are hired as ' + j[0] + ' for $' + wage + '/hr. (+3 happiness)'};
}
function doRelax(p) {
  if (p.time < 1) return {ok: false, msg: 'No time left.'};
  const hrs = Math.min(CFG.relaxTime, p.time);
  p.time -= hrs;
  const g = p.relaxHap ? 0 : 2; p.relaxHap = true; p.hap += g;   // only the first relaxation each turn adds happiness
  p.relax = Math.min(CFG.relaxMax, (p.relax == null ? CFG.relaxStart : p.relax) + CFG.relaxGain);
  return {ok: true, msg: 'You relax at home.' + (g ? ' (+' + g + ' happiness)' : '')};
}
function hasDegrees(p, degs) { return degs.every(k => p.degrees.includes(k)); }
function availableDegrees(p) {
  return DEGREES.map((d, i) => ({d, i})).filter(x => !p.degrees.includes(x.d.k) && (!x.d.pre || p.degrees.includes(x.d.pre)));
}
// Enrollment: buy an enrollment credit (generic), then spend it on any available course.
// Studying needs the course to be enrolled. A credit is used up when assigned to a course.
function enrollFee(p) { return courseFee(); }
function enrolledCount(p) { return Object.keys(p.courses).length; }
// You may only hold as many unused credits as there are courses still waiting for one.
function canBuyEnrollment(p) { return p.credits + enrolledCount(p) < availableDegrees(p).length; }
function enrollCourse(p, k) {
  const d = DEGREES.find(x => x.k === k);
  if (p.courses[k]) return {ok: false, msg: 'Already enrolled in that course.'};
  if (p.credits < 1) return {ok: false, msg: 'Buy an enrollment first!'};
  if (enrolledCount(p) >= CFG.maxCourses) return {ok: false, msg: 'You can only take ' + CFG.maxCourses + ' courses at once.'};
  if (p.time < 1) return {ok: false, msg: 'No time left to start a course.'};
  p.credits--; p.courses[k] = true;
  return {ok: true, msg: 'Enrolled in ' + d.n + '!'};
}
function doStudy(p, k) {
  const d = DEGREES.find(x => x.k === k);
  if (!p.courses[k]) return {ok: false, msg: 'Not enrolled in that course.'};
  if (p.time < 1) return {ok: false, msg: 'No time left.'};
  p.time = Math.max(0, p.time - CFG.shiftTimeStudy);   // a whole lesson, even with under 6 hours left
  p.progress[k] = (p.progress[k] || 0) + 1;
  const need = classesNeeded(p);
  if (p.progress[k] >= need) {
    p.progress[k] = need;
    return {ok: true, degree: d.n, k, msg: 'Congratulations! You earned your ' + d.n + ' degree!'};   // caller plays the diploma, then calls finishDegree
  }
  return {ok: true, msg: d.n + ': ' + classesLeft(p, k) + ' to go'};
}
// Classes a degree takes: a computer cuts it by one, and so does owning the whole library (encyclopedia, dictionary and atlas).
// Checked as you study, so buying or losing the items counts at once.
function hasLibrary(p) { return LIBRARY.every(k => p.items[k]); }
function classesNeeded(p) {
  return CFG.classesPerDegree - (p.items.computer ? CFG.computerClassCut : 0) - (hasLibrary(p) ? CFG.libraryClassCut : 0);
}
function classesLeft(p, k) { return Math.max(0, classesNeeded(p) - Math.floor(p.progress[k] || 0)); }
function finishDegree(p, k) { p.hap += CFG.gradHap; p.degrees.push(k); delete p.progress[k]; delete p.courses[k]; }

// ---- weekend --------------------------------------------------------------
// ---- The weekend: one small step per concern, run in order by processWeekend ----
const loseHap = (p, n) => { p.hap = Math.max(0, p.hap - n); };
const addPage = (pages, title, text, sound) => pages.push({title, text, sound});

// Wiki: tickets force a weekend (baseball, then theatre, then concert; only that kind is used up). With none, each durable owned has a
// 20% chance of its own cheap weekend unless the previous player's weekend was that one. Otherwise one of 42 random weekends, never the
// same one twice running. Cheap $5-20, medium $15-55, expensive $50-100 (medium before week 8). Cash is never taken below $0.
function weekendFlavour(p, pages) {
  let title = 'Oh What a Weekend!', text, tier = 'c', last = G.lastWeekend;
  const kind = ['baseball', 'theatre', 'concert'].find(k => p.tix && p.tix[k] > 0);
  if (kind) {
    delete p.tix[kind]; title = TIX_OUTING[kind][0]; text = TIX_OUTING[kind][1]; tier = 'm'; G.lastWeekend = null;
  } else {
    const dk = Object.keys(ITEMS).find(k => p.items[k] && last !== 'd:' + k && Math.random() < 0.2);
    if (dk) { text = WEEKEND_DURABLE[dk]; G.lastWeekend = 'd:' + dk; }
    else {
      let i; do { i = Math.floor(Math.random() * WEEKENDS.length); } while (last === 'r:' + i);
      const ev = WEEKENDS[i]; text = ev.t; tier = ev.p === 'x' && G.week < 8 ? 'm' : ev.p; G.lastWeekend = 'r:' + i;
      if (i === 41) { const h = ri(2, 4); p.hap += h; text += ' (+' + h + ' happiness)'; }
    }
  }
  const cost = Math.min(ri(WEEKEND_PRICE[tier][0], WEEKEND_PRICE[tier][1]), Math.max(0, p.cash));
  p.cash -= cost;
  addPage(pages, title, text + (cost ? '\n\nYou spent $' + cost + '.' : ''), 'week');
}
// A loan payment is due in the last week of each month (see loanPayment). Missing it by the end of that turn is a default,
// and the player stays in default until they have made one payment for every month missed. The warning comes at the start of the turn (loanNotice).
function weekendLoan(p, pages) {
  if (p.loan <= 0 || G.week < p.loanDue) return;
  p.defaults = (p.defaults || 0) + 1; p.loanMissed = (p.loanMissed || 0) + 1; p.loanDue = nextRentDue(p.loanDue);
  loseHap(p, CFG.loanHapLoss);
  addPage(pages, 'Loan Default', 'You missed your loan payment. The Bank will be less willing to lend to you, and you lose ' + CFG.loanHapLoss + ' happiness.', 'sad');
}
function loanNotice(p) {
  if (p.loan <= 0 || G.week < p.loanDue) return [];
  if ((p.loanMissed || 0) > 0) return [{title: 'Loan Delinquent', text: 'You are behind on your loan payments. Make a payment at the Bank this turn or you will default again.', sound: 'sad'}];
  return [{title: 'Loan Payable', text: 'Your loan payment is due. Make at least one payment at the Bank this turn, or you will default.', sound: 'click'}];
}
// Eats one week of food. Returns true when some food spoiled (more than the fridge holds).
function weekendFood(p, pages) {
  const spoiled = p.food > foodCap(p);
  p.food = Math.min(p.food, foodCap(p));
  p.hungry = false;
  if (p.food > 0) p.food--;
  else if (!p.ateOut) {
    p.hungry = true; loseHap(p, CFG.hungerHapLoss);
    addPage(pages, 'Hungry!', 'You had nothing to eat this week. You will lose 20 hours next week.', 'sad');
  }
  p.ateOut = false; p.foodHap = false; p.drinkHap = false; p.freshHap = false; p.lotHap = false; p.relaxHap = false; p.ticketHap = {};
  if (spoiled) loseHap(p, CFG.spoilHapLoss[p.items.fridge ? 0 : 1]);
  return spoiled;
}
// Spoiled food is only reported here; the Doctor visit itself is rolled at the start of the next turn (see doctorVisit).
function weekendSickness(p, pages, spoiled) {
  if (!spoiled) return;
  p.spoilNoFridge = !p.items.fridge;
  addPage(pages, 'Spoiled!', (p.items.fridge ? 'Some of your food went bad before you could eat it.' : 'All of your fresh food went bad. You need a refrigerator to keep it.'), 'no');
}
// Doctor Visit, at the start of a turn with cash in hand. Each cause is rolled separately (starving 25%, food spoiled with no
// refrigerator 50%, Relaxation at its minimum 20%); one success is enough, and only one visit per turn. It costs 10 hours and 4 happiness.
function doctorVisit(p) {
  const starved = p.hungry, spoiled = p.spoilNoFridge;
  p.spoilNoFridge = false;
  if (p.cash < 1) return [];
  const rolls = [[starved, CFG.docStarve], [spoiled, CFG.docSpoiled], [p.relax <= CFG.relaxMin, CFG.docRelax]];
  let go = false;
  rolls.forEach(r => { if (r[0] && Math.random() < r[1]) go = true; });
  if (!go) return [];
  const c = p.cash;
  const bill = c >= 500 ? ri(30, 200) : c >= 50 ? ri(30, 50) : c > 30 ? ri(30, c) : c;
  p.cash -= bill;
  p.time = Math.max(0, p.time - CFG.doctorTime);
  loseHap(p, CFG.sickHapLoss);
  const why = starved && (!spoiled || Math.random() < 0.5) ? 'Going hungry made you ill.' : spoiled ? 'Spoiled food made you sick.' : 'Too little relaxation caught up with you.';
  return [{title: 'Doctor Visit', text: why + ' ' + pick(DOCTOR_LINES) + '\n\nBill: $' + bill + '. You lose ' + CFG.doctorTime + ' hours and ' + CFG.sickHapLoss + ' happiness.', sound: 'sad'}];
}
function weekendWear(p, pages) {
  CLOTH.forEach(c => {
    if (p.clothes[c.k] > 0 && --p.clothes[c.k] === 0) addPage(pages, 'Worn Out', 'Your ' + c.n.toLowerCase() + ' have worn out!', 'no');
    else if (p.clothes[c.k] === 1) addPage(pages, 'Clothes Notice', 'Your ' + c.n.toLowerCase() + ' have only 1 week left. Buy new ones soon.', 'no');
  });
}
// Durables Wild Willy cannot steal.
const BURGLAR_PROOF = ['fridge', 'freezer', 'stove', 'hottub', 'encyc', 'dict', 'atlas'];
function weekendCrime(p, pages) {
  const risk = p.home === 'security' ? CFG.thiefSecure : CFG.thiefLowCost;
  if (p.cash >= CFG.thiefMinCash && Math.random() < risk) {
    const lost = Math.round(p.cash * rnd(0.4, 1));
    p.cash -= lost;
    addPage(pages, THEME.paper, THEME.thief + ' lifted your wallet! You lost $' + lost + '.\n(Money in the bank is safe.)', 'steal');
  }
}
// Wild Willy burgles the Low-Cost Housing at the start of a turn: chance 1/(relaxation+1), then each durable type has a 25% chance of going.
function apartmentRobbery(p) {
  const pages = [];
  if (p.home !== 'lowcost') return pages;
  const own = Object.keys(p.items).filter(i => !BURGLAR_PROOF.includes(i));
  if (!own.length || Math.random() >= 1 / ((p.relax == null ? CFG.relaxStart : p.relax) + 1)) return pages;
  const stolen = own.filter(() => Math.random() < CFG.burglaryItemChance);
  if (!stolen.length) return pages;
  stolen.forEach(k => delete p.items[k]);
  G.willyHead = THEME.thief.toUpperCase() + ' RIPS OFF ANOTHER APARTMENT';
  loseHap(p, CFG.burglaryHapLoss);
  pages.push({title: 'Burglary!', text: THEME.thief + ' broke into your apartment and took your ' + stolen.map(k => ITEMS[k].n).join(', ') + '! (-' + CFG.burglaryHapLoss + ' happiness)', sound: 'steal'});
  return pages;
}
// Dependability fades every week; let it sink too far and you are fired.
function weekendJob(p, pages) {
  p.dep = Math.max(0, p.dep - CFG.depDecay);
  if (tooUnreliable(p)) {
    addPage(pages, 'Fired!', 'You were fired from your job as ' + curJob(p).title + ' because you were not dependable enough.', 'sad');
    loseHap(p, CFG.fireHapLoss);
    p.job = null;
  }
}
// Employee of the Month: a busy week at work sometimes earns a bonus.
function weekendPerformance(p, pages) {
  const job = curJob(p);
  if (!job || (p.weekShifts || 0) < CFG.monthShifts || Math.random() >= CFG.monthChance) return;
  const bonus = Math.round(job.wage * ri(10, 20));
  p.cash += bonus; p.hap += 2;
  addPage(pages, 'Employee of the Month!', 'Your boss noticed how hard you have worked as ' + job.title + '. You got a $' + bonus + ' bonus and your picture on the wall.', 'win');
}
// A random event now and then: windfalls, bills, good and bad luck.
function weekendEvent(p, pages) {
  if (Math.random() >= CFG.eventChance) return;
  const ev = pick(EVENTS);
  let text = ev.t;
  if (ev.cash) {
    const amt = Math.round(ri(Math.abs(ev.cash[0]), Math.abs(ev.cash[1])) * G.eco);
    if (ev.cash[0] > 0) { p.cash += amt; text += '\n\nYou received $' + amt + '.'; }
    else { const paid = Math.min(amt, p.cash); p.cash -= paid; text += '\n\nIt cost you $' + paid + '.'; }
  }
  if (ev.h) { p.hap = Math.max(0, p.hap + ev.h); }
  if (ev.lose) { p.timeLoss = (p.timeLoss || 0) + ev.lose; text += '\n\nYou lose ' + ev.lose + ' time units next week.'; }
  addPage(pages, ev.title, text, (ev.cash && ev.cash[0] > 0) || (ev.h > 0) ? 'coin' : 'no');
}
function weekendPawn(p, pages) {
  p.pawned = p.pawned.filter(x => {
    if (G.week < x.deadline) return true;
    G.pawnStock.push({k: x.k, q: x.q, price: Math.round(x.paid * CFG.pawnResale), paid: x.paid});
    addPage(pages, 'Pawn Shop', 'You did not redeem your ' + ITEMS[x.k].n + '. The pawn broker sold it.', 'no');
    return false;
  });
}
function weekendRent(p, pages) {
  if (G.week >= p.rentDue) {
    if (!p.grace) {   // the landlord gives one more week, and the Rent Office opens for it
      p.grace = true; p.rentDue = G.week + 1; p.extWeek = G.week + 1;
      addPage(pages, 'Rent Due!', 'The landlord says your rent is overdue. Pay it at the Rent Office by next week or you will be evicted!', 'no');
    } else {
      Object.keys(p.items).forEach(k => delete p.items[k]);
      p.food = 0; loseHap(p, CFG.evictionHapLoss);
      p.home = 'lowcost'; p.rentAmt = rentQuote('lowcost'); p.rentDue = nextRentDue(G.week) + CFG.rentPeriod; p.grace = false; p.extWeek = null;
      addPage(pages, 'Evicted!', 'You were evicted and your belongings were sold! A charity found you a Low-Cost apartment, first month free.', 'sad');
    }
  } else if (G.week >= p.rentDue - 1) {
    addPage(pages, 'Reminder', 'Your rent is due next week, when the Rent Office opens to everyone.', 'click');
  }
}
// Lottery (wiki): one draw for all tickets held (10 per pack). Roll 0-500; win if roll < tickets.
// Prize: roll <= tickets/20 -> $5000, <= tickets/5 -> $500, else $200. A loss is not reported.
function weekendLottery(p, pages) {
  if (!p.tickets) return;
  const n = p.tickets * 10; p.tickets = 0;
  const roll = Math.floor(Math.random() * 501);
  if (roll >= n) return;
  const win = roll <= n / 20 ? 5000 : roll <= n / 5 ? 500 : 200;
  p.cash += win;
  addPage(pages, 'Lottery', 'You won $' + win + ' in the lottery!', 'win');
}
function processWeekend(p) {
  const pages = [];
  p.loc = p.home;
  weekendLottery(p, pages);
  weekendFlavour(p, pages);
  weekendLoan(p, pages);
  weekendSickness(p, pages, weekendFood(p, pages));
  weekendWear(p, pages);
  weekendCrime(p, pages);
  weekendJob(p, pages);
  weekendPerformance(p, pages);
  weekendEvent(p, pages);
  weekendPawn(p, pages);
  weekendRent(p, pages);
  if (!p.items.hottub) loseHap(p, 1);   // a hot tub keeps you relaxed
  return pages;
}

function beginTurn(p) {
  p.time = Math.max(10, CFG.timePerWeek - (p.hungry ? CFG.hungerPenalty : 0) - (p.sick || 0) - (p.timeLoss || 0));
  p.sick = 0; p.timeLoss = 0; p.weekShifts = 0; p.refused = {}; p.dep = p.dep || 0;
  p.loc = p.home;
  if (!p.items.hottub) p.relax = Math.max(CFG.relaxMin, (p.relax == null ? CFG.relaxStart : p.relax) - CFG.relaxDecay);   // a hot tub stops the decay
  if (G.crashWeek !== G.week || !p.bank) return 0;
  const lost = p.bank; p.bank = 0;
  return lost;
}
// At the start of a turn, with more than $500 in cash, each appliance may break: you pay for the repair and lose a little happiness.
// Returns the pages to show. Appliances in the pawn shop are not in p.items, so they cannot break.
function applianceRepairs(p) {
  const pages = [];
  if (p.cash <= CFG.breakMinCash) return pages;
  Object.keys(p.items).forEach(k => {
    const it = p.items[k];
    if (Math.random() >= (it.brk || (it.q >= 2 ? CFG.breakSocket : CFG.breakUsed))) return;
    const cost = Math.min(p.cash, Math.round((it.last || it.paid) * rnd(CFG.repairShare[0], CFG.repairShare[1])));
    p.cash -= cost; loseHap(p, CFG.repairHapLoss);
    pages.push({title: 'Repairs', text: 'Your ' + ITEMS[k].n + ' broke down. The repair cost $' + cost + ' (-' + CFG.repairHapLoss + ' happiness).', sound: 'no'});
  });
  return pages;
}
// A stove or a microwave (not both) adds a little happiness at the start of each turn.
function cookingHap(p) { if (p.items.stove || p.items.micro) p.hap += CFG.cookHap; }
// A computer sometimes earns a little extra at the start of a turn. Returns the amount, or 0.
function computerIncome(p) {
  if (!p.items.computer || Math.random() >= CFG.computerIncomeChance) return 0;
  const amt = ri(CFG.computerIncome[0], CFG.computerIncome[1]);
  p.cash += amt; p.hap += CFG.computerIncomeHap;
  return amt;
}

// save / restore
function saveGame() {
  try { localStorage.setItem('fastlane_save', JSON.stringify(G)); } catch (e) {}
}
function hasSave() {
  try { const g = JSON.parse(localStorage.getItem('fastlane_save')); return !!(g && g.players && g.players.length); } catch (e) { return false; }
}
function clearSave() { try { localStorage.removeItem('fastlane_save'); } catch (e) {} }
function loadGame() {
  try { G = JSON.parse(localStorage.getItem('fastlane_save')); return !!G; } catch (e) { return false; }
}

// Rent rules (the Rent Office screen only displays these results).
// The Rent Office is open in the last week of each month (to everyone), the week of a Rent Extension,
// and every week to someone who works there. Its services are only for the first two cases.
function lastWeekOfMonth() { return G.week % CFG.rentPeriod === 0; }
function rentServices(p) { return lastWeekOfMonth() || p.extWeek === G.week; }
function rentOfficeOpen(p) { return rentServices(p) || (!!p.job && p.job.emp === 'rent'); }
// The month-end week that rent is due after paying a bill due in week d.
function nextRentDue(d) { return d % CFG.rentPeriod === 0 ? d + CFG.rentPeriod : Math.ceil(d / CFG.rentPeriod) * CFG.rentPeriod; }
const NO_SERVICE = {ok: false, msg: 'The Rent Office only does business in the last week of the month.'};
function payRent(p) {   // paying again buys another month
  if (!rentServices(p)) return NO_SERVICE;
  if (!pay(p, p.rentAmt)) return {ok: false, msg: "You can't afford that."};
  p.rentDue = nextRentDue(p.rentDue); p.grace = false;
  return {ok: true, msg: 'Rent paid through week ' + (p.rentDue - 1) + '.'};
}
function extChance(p) { return Math.max(CFG.extMin, CFG.extChance - CFG.extDrop * (p.extAsked || 0)); }
function askExtension(p) {   // one request a turn; each earlier request makes the next less likely
  if (!rentServices(p)) return NO_SERVICE;
  if (p.rentDue > G.week) return {ok: false, msg: 'Your rent is not due yet.'};
  if (p.extTurn === G.week) return {ok: false, msg: 'No! Ask me next week.'};
  p.extTurn = G.week;
  const ok = Math.random() < extChance(p);
  p.extAsked = (p.extAsked || 0) + 1;
  if (!ok) { loseHap(p, 1); return {ok: false, msg: 'No! Pay your rent.'}; }
  p.grace = true; p.rentDue = G.week + 1; p.extWeek = G.week + 1; p.hap += 1;
  return {ok: true, msg: 'OK. One more week. Come back next week. (+1 happiness)'};
}
// Moving costs a month at the new place, plus any rent you still owe on the old one.
function switchCost(p, k) { return rentQuote(k) + (p.rentDue <= G.week ? p.rentAmt : 0); }
function switchApartment(p, k) {
  if (!rentServices(p)) return NO_SERVICE;
  if (p.home === k) return {ok: false, msg: 'You already live there.'};
  if (!pay(p, switchCost(p, k))) return {ok: false, msg: "You can't afford that."};
  p.home = k; p.rentAmt = rentQuote(k); p.rentDue = nextRentDue(G.week); p.grace = false;   // rent paid in advance at the old place is lost
  return {ok: true, msg: 'Welcome to your new home!'};
}

// Bank rules (the Bank screen only displays these results).
function bankDeposit(p) {
  const a = Math.min(CFG.bankStep, p.cash);
  if (a <= 0) return {ok: false, msg: 'You have no cash.'};
  p.cash -= a; p.bank += a;
  return {ok: true, msg: 'Deposited $' + a + '.'};
}
function bankWithdraw(p) {
  const a = Math.min(CFG.bankStep, p.bank);
  if (a <= 0) return {ok: false, msg: 'Your account is empty.'};
  p.bank -= a; p.cash += a;
  return {ok: true, msg: 'Withdrew $' + a + '.'};
}
function inDefault(p) { return (p.loanMissed || 0) > 0 && p.loan > 0; }
function loanPayment(p) {
  if (p.loan <= 0) return {ok: false, msg: 'You have no loan.'};
  const full = p.loan < CFG.loanPay + CFG.loanFee, a = full ? p.loan : CFG.loanPay, cost = full ? p.loan : a + CFG.loanFee;
  if (p.cash < cost) return {ok: false, msg: "You can't afford that."};
  p.cash -= cost; p.loan -= a;
  if (p.loan <= 0) { p.loanMissed = 0; return {ok: true, msg: 'Loan paid off! Cost $' + cost + '.'}; }
  if (p.loanMissed > 0) p.loanMissed--;               // catching up on a missed month
  else p.loanDue = nextRentDue(p.loanDue);            // otherwise the next payment is a month away
  return {ok: true, msg: 'Paid $' + a + ' of your loan plus a $' + CFG.loanFee + ' fee. Next due week ' + p.loanDue + '.'};
}
// Wiki: Liquidity = wage + liquid assets / 1000 (cash, savings, stocks); Risk = 5 + defaults + debt / 100 + 1 while in debt.
function liquidAssets(p) { return p.cash + p.bank + stockValue(p); }
function loanLiquidity(p) { const j = curJob(p); return (j ? j.wage : 0) + liquidAssets(p) / 1000; }
function loanRisk(p) { return CFG.loanRisk + (p.defaults || 0) + p.loan / 100 + (p.loan > 0 ? 1 : 0); }
function loanOffer(p) {   // what the Bank would lend right now; 0 means it would refuse
  if (inDefault(p)) return 0;
  return Math.max(0, Math.round(CFG.loanUnit * (loanLiquidity(p) - loanRisk(p))));
}
function applyLoan(p) {
  if (p.time < 1) return {ok: false, msg: 'The Bank is closing. No time left.'};
  p.time -= Math.min(CFG.loanTime, p.time);
  const size = loanOffer(p);
  if (size <= 0) { loseHap(p, CFG.loanDeniedHapLoss); return {ok: false, msg: 'Loan denied.'}; }
  if (p.loan <= 0) p.loanDue = nextRentDue(G.week);
  p.loan += size; p.cash += size; p.hap += CFG.loanApprovedHap;
  return {ok: true, msg: 'Loan approved: $' + size + '. Pay it in week ' + p.loanDue + '.'};
}

// Wild Willy: leaving the bank with cash on you, from week 4, is risky. Returns the news text, or null.
function bankMugging(p, place) {
  if (G.week < CFG.willyFromWeek || p.cash <= 0 || Math.random() >= (place === 'market' ? CFG.willyMarketChance : CFG.willyChance)) return null;
  const lost = p.cash;
  p.cash = 0; loseHap(p, CFG.willyHapLoss);
  G.willyHead = THEME.thief.toUpperCase() + ' HAS LIFTED ANOTHER WALLET';
  return THEME.thief + ' was waiting outside the ' + (place === 'market' ? "Brown's Market" : 'Bank') + '! You lost $' + lost + ' and ' + CFG.willyHapLoss + ' happiness.';
}

// A market crash (rarer when the economy is strong) wipes out savings and slashes stock prices. Run once a week.
function marketCrash() {
  const chance = CFG.crashBase + Math.max(0, 1 - G.eco) * 10 * CFG.crashWeak;
  if (G.week < CFG.eventsFromWeek || Math.random() >= chance) return false;
  G.crashWeek = G.week;
  const sev = rnd(0.2, 1), lvl = sev < 0.4 ? 0 : sev < 0.7 ? 1 : 2;   // minor, moderate, major
  G.crashLvl = lvl;
  G.players.forEach(p => loseHap(p, CFG.crashHapLoss[lvl] + (stockValue(p) >= 1000 ? CFG.crashStockHapLoss[lvl] : 0)));   // judged by the prices before the crash
  G.mkt = Math.max(STOCK_LO, (G.mkt || 1) * rnd(CFG.crashStocks[0], CFG.crashStocks[1]));
  G.stocks.forEach((s, i) => { if (STOCKS[i].fixed) return; s.last = s.p; s.f = Math.max(STOCK_LO, (s.f || 1) * rnd(CFG.crashStocks[0], CFG.crashStocks[1])); s.p = Math.max(1, Math.round(STOCKS[i].p * s.f)); });   // T-Bills are safe
  // The worse the crash, the likelier each worker loses their job; the rest take a pay cut. Told to them at their next turn.
  G.players.forEach(p => {
    const job = curJob(p);
    if (!job) return;
    if (Math.random() < sev) { p.crashNote = 'The crash cost you your job as ' + job.title + '!'; loseHap(p, CFG.crashJobHapLoss); p.job = null; }
    else { loseHap(p, CFG.crashWageHapLoss); p.job.wage = Math.max(1, Math.round(job.wage * (1 - rnd(CFG.crashWageCut[0], CFG.crashWageCut[1])))); p.crashNote = 'Your pay was cut to $' + p.job.wage + '/hr.'; }
  });
  return true;
}

// Stock broker rules (wiki): seeing the broker takes 2 hours (1 must be left); buying and selling take no time; T-Bills sell for 97.
function buyShare(p, i) {
  const s = G.stocks[i];
  if (p.cash < s.p) return {ok: false, msg: "You can't afford that."};
  p.cash -= s.p; p.shares[i]++;
  return {ok: true, msg: 'Bought 1 share of ' + s.n + '.'};
}
function sellShare(p, i) {
  const s = G.stocks[i];
  if (p.shares[i] <= 0) return {ok: false, msg: 'You own none.'};
  p.cash += stockSell(i); p.shares[i]--;
  return {ok: true, msg: 'Sold 1 share of ' + s.n + '.'};
}

// Pawn shop rules (from the wiki): 40% of the price paid, adjusted for the economy; no second item of a kind while one is in the shop; at most 6 kinds at once.
function pawnOffer(it) { return Math.round(it.paid * CFG.pawnOffer * G.eco); }
function pawnHeld() {   // every kind in the shop now, pawned by anyone or already for sale
  const ks = G.pawnStock.map(x => x.k);
  G.players.forEach(q => q.pawned.forEach(x => ks.push(x.k)));
  return ks;
}
function pawnItem(p, k) {
  const it = p.items[k], held = pawnHeld();
  if (held.includes(k)) return {ok: false, msg: 'The shop already has one of those.'};
  if (new Set(held).size >= CFG.pawnMax) return {ok: false, msg: 'The shop is full.'};
  const off = pawnOffer(it);
  p.cash += off; loseHap(p, 1);
  p.pawned.push({k, q: it.q, paid: it.paid, last: it.last, brk: it.brk, deadline: G.week + CFG.pawnWeeks - 1, cost: Math.round(it.paid * CFG.pawnRedeem)});   // held this week and the next two
  delete p.items[k];
  return {ok: true, msg: 'Pawned for $' + off + '.'};
}
function redeemItem(p, i) {
  const q = p.pawned[i];
  if (!pay(p, q.cost)) return {ok: false, msg: "You can't afford that."};
  p.items[q.k] = {q: q.q, paid: q.paid, last: q.last, brk: q.brk}; p.pawned.splice(i, 1);   // redeeming keeps its original breakage chance
  return {ok: true, msg: 'You got it back!'};
}
function buyPawned(p, i) {
  const q = G.pawnStock[i], have = p.items[q.k];
  if (have && have.q >= q.q) return {ok: false, msg: 'You already have one.'};
  if (!pay(p, q.price)) return {ok: false, msg: "You can't afford that."};
  p.items[q.k] = {q: q.q, paid: q.price, last: q.price, brk: CFG.breakUsed};   // second hand: no happiness, breaks like a Z-Mart one
  G.pawnStock.splice(i, 1);
  return {ok: true, msg: 'You bought used ' + ITEMS[q.k].n + '.'};
}
