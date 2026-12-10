'use strict';
// ---------------------------------------------------------------------------
// places.js - the inside of every building
// ---------------------------------------------------------------------------
const PLACE = {};

SCR.loc = () => {
  S.noClock = false;
  drawBoard();
  buildingHotspots();   // registered first, so the panel's own buttons win
  PLACE[S.id](P_(), S.id);
};

function doneBtn(label, fn) { BTN(PX + PW - 48, PY + PH - 14, 46, 12, label || 'DONE', fn || leaveLoc); }
function workBtn(id) {
  const p = P_(), j = curJob(p);
  if (j && j.emp === id) BTN(PX + PW - 98, PY + PH - 14, 48, 12, 'WORK', () => { const r = doWork(p); if (r.ok) Snd.work(); afterAction(r); });
}
function dots(label, right, cols) {
  const n = Math.max(2, cols - label.length - right.length);
  return label + '.'.repeat(n) + right;
}
function confirmBuy(text, fn) { say(text, [{label: 'YES', fn}, {label: 'NO'}]); }
function buyThen(cost, text, fn) {
  if (cost >= 250) confirmBuy('Buy ' + text + ' for $' + cost + '?', fn); else fn();
}

// Generic store: rows = [{label, price(str), fn, off}]
function store(id, title, bg, tbg, tfg, rows, o) {
  o = o || {};
  panel(bg);
  const many = rows.length > 6;
  const bh = many ? 20 : 26;
  banner(PX, PY, 112, bh, tbg, title, tfg, title.length * 12 <= 108 ? 2 : 1);
  const fw = many ? 62 : 70, fh = many ? 38 : 50;
  face(PX + PW - fw, PY, fw, fh, FACES[id]);
  if (!many && o.icon) { R(PX + 3, PY + bh + 3, 40, 24, 'rgba(255,255,255,0.35)'); icon(o.icon, PX + 3, PY + bh, 40, 30); }
  if (!many && o.note) wrap(o.note, 10).slice(0, 3).forEach((l, i) => T(l, PX + 48, PY + bh + 3 + i * 9, K.dblu));
  const y0 = many ? PY + 40 : PY + 58;
  rows.forEach((r, i) => ROW(PX + 2, y0 + i * 8 + (many ? 0 : 1), PW - 4, 9, dots(r.label, r.price || '', 29), r.fn, {off: r.off}));
  workBtn(id);
  doneBtn();
}

// ---- Penny's Discount ------------------------------------------------------
PLACE.zmart = p => {
  const def = STORES.zmart, rows = [];
  if (!G.zstock) rollZmart();
  const on = k => G.zstock.includes(k);
  def.stock.forEach(it => {
    if (!on('i:' + it[0])) return;
    const c = price('zmart' + it[0], it[1]);
    rows.push({label: ITEMS[it[0]].n, price: '$' + c, fn: () => buyThen(c, ITEMS[it[0]].n, () => {
      const r = buyItem(p, 'zmart', it[0], it[1]); if (r.ok) Snd.buy(); afterAction(r); })});
  });
  CLOTH.forEach(cl => {
    if (!on('c:' + cl.k)) return;
    const c = price('zmart' + cl.k, ZCLOTH[cl.k]);
    rows.push({label: cl.n, price: '$' + c, fn: () => buyThen(c, cl.n, () => { const r = buyClothes(p, cl, 'zmart'); if (r.ok) Snd.buy(); afterAction(r); })});
  });
  def.events.forEach(ev => {
    if (!on('t:' + ev[0])) return;
    const c = price('zmart' + ev[0], ev[2]);
    rows.push({label: ev[1], price: '$' + c, fn: () => {
      if (p.cash < c) return afterAction({ok: false, msg: "You can't afford that."});
      p.cash -= c; p.tix = p.tix || {}; p.tix[ev[0]] = (p.tix[ev[0]] || 0) + 1;   // kept until a weekend uses them
      p.ticketHap = p.ticketHap || {};
      const bonus = p.ticketHap[ev[0]] ? 0 : ev[3]; p.ticketHap[ev[0]] = true; p.hap += bonus;   // first ticket of each kind a turn
      Snd.buy(); afterAction({ok: true, msg: 'You will use it this weekend.' + (bonus ? ' (+' + bonus + ' happiness)' : '')});
    }});
  });
  def.junk.forEach(j => {
    if (!on('j:' + j[0])) return;
    const c = price('zmart' + j[0], j[2]);
    rows.push({label: j[1], price: '$' + c, fn: () => buyThen(c, j[1], () => {
      if (p.cash < c) return afterAction({ok: false, msg: "You can't afford that."});
      p.cash -= c; loseHap(p, j[3]); Snd.buy();   // junk: it only lowers happiness
      afterAction({ok: true, msg: 'You bought ' + j[1] + '. What a waste. (-' + j[3] + ' happiness)'});
    })});
  });
  store('zmart', "PENNY'S", '#7cd8b0', '#c83c3c', K.wht, rows, {icon: 'tv'});
};

// ---- Volt City Appliances ---------------------------------------------------
PLACE.socket = p => {
  const rows = STORES.socket.stock.map(it => {
    const c = price('socket' + it[0], it[1]);
    return {label: ITEMS[it[0]].n, price: '$' + c, fn: () => buyThen(c, ITEMS[it[0]].n, () => {
      const r = buyItem(p, 'socket', it[0], it[1]); if (r.ok) Snd.buy(); afterAction(r); })};
  });
  store('socket', 'VOLT CITY', '#b4ccf4', '#4c68c8', K.yel, rows, {});
};

// ---- Titan Burgers ---------------------------------------------------------
PLACE.monolith = p => {
  const rows = BURGERS.map((b, i) => {
    const c = price('burger' + i, b[1]);
    return {label: b[0], price: '$' + c, fn: () => {
      if (p.cash < c) return afterAction({ok: false, msg: "You can't afford that."});
      p.cash -= c;   // eating takes no time
      let bonus = 0;
      if (b[3] === 'food') { p.ateOut = true; if (!p.foodHap && b[2]) { p.foodHap = true; bonus = b[2]; } }   // one food bonus a turn
      else if (!p.drinkHap) { p.drinkHap = true; bonus = b[2]; }   // only the first soft drink a turn gives happiness
      p.hap += bonus;
      Snd.buy();
      afterAction({ok: true, msg: b[3] === 'food' ? 'Yum! Full for the week!' + (bonus ? ' (+' + bonus + ' happiness)' : '') : (bonus ? 'Refreshing! (+' + bonus + ' happiness)' : 'Glug glug.')});
    }};
  });
  store('monolith', 'TITAN', '#f8f0a0', '#2c3cc8', K.org, rows, {icon: 'burger'});
};

// ---- Snazzy Threads -------------------------------------------------------
PLACE.qt = p => {
  const rows = CLOTH.slice().reverse().map(c => {
    const cost = price('qt' + c.k, c.base);
    return {label: c.n, price: '$' + cost, fn: () => buyThen(cost, c.n, () => { const r = buyClothes(p, c); if (r.ok) Snd.buy(); afterAction(r); })};
  });
  const own = CLOTH.filter(c => p.clothes[c.k] > 0).map(c => c.k + ' ' + p.clothes[c.k] + 'w').join(' ') || 'nothing nice';
  store('qt', 'SNAZZY', '#a8c0e8', '#38a860', K.wht, rows, {icon: 'clothes', note: 'Own: ' + own});
};

// ---- Black's Market -------------------------------------------------------
PLACE.market = p => {
  const rows = FOOD.map((f, i) => {
    const c = price('food' + i, f[1]);
    return {label: 'Food For ' + f[0] + ' Week' + (f[0] > 1 ? 's' : ''), price: '$' + c, fn: () => {
      const r = buyFood(p, f[0], c); if (r.ok) Snd.buy(); afterAction(r); }};
  });
  rows.push({label: '10 Lottery Tickets', price: '$10', fn: () => {
    if (p.cash < 10) return afterAction({ok: false, msg: "You can't afford that."});
    p.cash -= 10; p.tickets = (p.tickets || 0) + 1;   // drawn at the start of your next turn
    let bonus = 0;
    if (!p.lotHap) { p.lotHap = true; bonus = 2; p.hap += 2; }   // first pack a turn
    Snd.buy(); toast('Tickets bought. The draw is next week.' + (bonus ? ' (+2 happiness)' : ''), true);
  }});
  rows.push({label: 'Newspaper', price: '$1', fn: () => {
    if (p.time < 1) return afterAction({ok: false, msg: 'No time left to read it.'});
    if (p.cash < 1) return afterAction({ok: false, msg: "You can't afford that."});
    p.cash -= 1; p.time -= 1; Snd.coin();   // reading takes an hour
    D = {kind: 'news', head: paperHead(), lines: G.news.lines};
  }});
  store('market', "BLACK'S", '#e0d0ec', '#38384c', K.red, rows, {icon: 'food'});
};


// The front of an apartment building that is for rent (not your home).
function aptDoor(sec) {
  ctx.save(); ctx.beginPath(); ctx.rect(PX, PY, PW, PH); ctx.clip();   // keep everything inside the panel
  const wallC = sec ? '#8c98a8' : '#8c6c5c';
  R(PX, PY, PW, PH, wallC);
  for (let j = 0; j < PH; j += 6) for (let i = (j / 6 & 1) * 6; i < PW; i += 12) R(PX + i, PY + j, 11, 5, shade(wallC, sec ? 1.06 : 1.12));   // stone / brick
  // ground
  R(PX, PY + PH - 12, PW, 12, '#b0a890'); R(PX, PY + PH - 12, PW, 1, K.g3);
  // windows either side
  [[PX + 8, PY + 12], [PX + 8, PY + 52]].forEach(w => { box(w[0], w[1], 22, 28, K.dbrn); R(w[0] + 2, w[1] + 2, 18, 24, K.cyan); R(w[0] + 10, w[1] + 2, 2, 24, K.dbrn); R(w[0] + 2, w[1] + 13, 18, 2, K.dbrn); });
  // awning over the entrance
  const ax = PX + 66, aw = 100;
  R(ax, PY + 8, aw, 20, sec ? '#e898b8' : '#4c3a30'); R(ax, PY + 8, aw, 2, sec ? K.lpink : K.g3);
  for (let i = 0; i < aw; i += 10) { R(ax + i, PY + 28, 10, 4, (i / 10 & 1) ? (sec ? '#e898b8' : '#4c3a30') : (sec ? '#c06888' : '#33261f')); }
  T(sec ? 'LS' : 'LOW-COST', ax + aw / 2, PY + (sec ? 11 : 15), K.wht, {align: 'c', sc: sec ? 2 : 1, sh: sec ? '#903c60' : null});
  // glass double doors in a frame
  const dx = PX + 76, dy = PY + 34, dw = 80, dh = PH - 12 - 34;
  R(dx - 3, dy - 1, dw + 6, dh + 1, K.dbrn);
  R(dx, dy + 2, dw, dh - 2, sec ? '#a8d8e8' : '#8c6038');
  if (sec) {
    R(dx + 38, dy + 2, 4, dh - 2, K.dbrn);                                                     // centre post
    for (let k = 0; k < 2; k++) { const px = dx + 4 + k * 42; R(px + 4, dy + 8, 3, 30, K.wht); R(px + 12, dy + 8, 2, 20, K.wht); }   // glass glints
    R(dx + 33, dy + 44, 3, 12, K.gold); R(dx + 44, dy + 44, 3, 12, K.gold);                    // door handles
  } else {
    R(dx + 38, dy + 2, 4, dh - 2, K.dbrn);
    box(dx + 8, dy + 8, 24, 20, K.blk); R(dx + 10, dy + 10, 20, 16, '#304048');               // small dirty windows
    box(dx + 48, dy + 8, 24, 20, K.blk); R(dx + 50, dy + 10, 20, 16, '#304048');
    R(dx + 33, dy + 46, 3, 8, K.g1); R(dx + 44, dy + 46, 3, 8, K.g1);
  }
  // steps
  R(dx - 6, PY + PH - 12, dw + 12, 4, '#d8d0b8'); R(dx - 10, PY + PH - 8, dw + 20, 4, '#b8b09c');
  // plant
  R(PX + 164, PY + PH - 30, 12, 12, K.brn); R(PX + 163, PY + PH - 31, 14, 3, K.dbrn);
  disc(PX + 170, PY + PH - 40, 7, K.dgrn); disc(PX + 167, PY + PH - 43, 4, K.grn); disc(PX + 174, PY + PH - 38, 3, K.grn);
  // the "for rent" sign on a stand
  const sx = PX + 4, sy = PY + 86;
  R(sx + 8, sy + 36, 3, 14, K.dbrn); R(sx + 49, sy + 36, 3, 14, K.dbrn);
  box(sx, sy, 60, 38, K.cream, K.blk); R(sx + 2, sy + 2, 56, 2, K.red);
  T('APARTMENT', sx + 30, sy + 7, K.dblu, {align: 'c'});
  T('FOR', sx + 30, sy + 16, K.dblu, {align: 'c'});
  T('RENT', sx + 30, sy + 24, K.red, {align: 'c'});
  ctx.restore();
}

// ---- Apartments -----------------------------------------------------------
PLACE.lowcost = PLACE.security = (p, id) => {
  const sec = id === 'security';
  if (p.home === id) {
    drawApt(sec, p);
    banner(PX, PY, PW, 22, sec ? K.dblu : K.pur, sec ? 'LE SECURITY APTS' : 'LOW-COST APARTMENT', sec ? K.cyan : K.lgrn, sec ? 2 : 1);
    BTN(PX + 2, PY + PH - 14, 46, 12, 'RELAX', () => { const r = doRelax(p); if (r.ok) Snd.relax(); afterAction(r); });
    doneBtn();
  } else {
    aptDoor(sec);
    doneBtn();
  }
};

// ---- Rent Office ---------------------------------------------------------
// The outside of the Rent Office, shown when it is closed to you.
function rentClosed() {
  ctx.save(); ctx.beginPath(); ctx.rect(PX, PY, PW, PH); ctx.clip();
  R(PX, PY, PW, PH, '#a8a090');
  for (let j = 0; j < PH; j += 6) for (let i = (j / 6 & 1) * 6; i < PW; i += 12) R(PX + i, PY + j, 11, 5, '#b4ac9c');
  R(PX, PY + PH - 12, PW, 12, '#b0a890'); R(PX, PY + PH - 12, PW, 1, K.g3);
  banner(PX + 30, PY + 6, PW - 60, 24, K.gold, 'RENT OFFICE', K.dred, 2);
  const dx = PX + 76, dy = PY + 40, dw = 80, dh = PH - 12 - 40;
  R(dx - 3, dy - 1, dw + 6, dh + 1, K.dbrn); R(dx, dy + 2, dw, dh - 2, '#6c4c30'); R(dx + 38, dy + 2, 4, dh - 2, K.dbrn);
  R(dx + 33, dy + 46, 3, 8, K.g1); R(dx + 44, dy + 46, 3, 8, K.g1);
  [[PX + 8, PY + 44], [PX + 8, PY + 84]].forEach(w => { box(w[0], w[1], 22, 28, K.dbrn); R(w[0] + 2, w[1] + 2, 18, 24, '#506068'); });   // shuttered windows
  R(dx - 6, PY + PH - 12, dw + 12, 4, '#d8d0b8');
  box(dx + 18, dy + 14, 44, 24, K.cream, K.blk);
  T('CLOSED', dx + 40, dy + 17, K.red, {align: 'c'});
  T('Last week', dx + 40, dy + 26, K.dblu, {align: 'c'});
  T('of month', dx + 40, dy + 32, K.dblu, {align: 'c'});
  ctx.restore();
}

PLACE.rent = p => {
  if (!rentOfficeOpen(p)) { rentClosed(); doneBtn(); return; }
  panel('#98e0a0');
  banner(PX, PY, 112, 24, K.gold, 'RENT OFFICE', K.dred, 2);
  face(PX + PW - 70, PY, 70, 54, FACES.rent);
  T('Lease: $' + p.rentAmt + '/mo', PX + 4, PY + 30, K.dblu);
  T('Due: week ' + p.rentDue, PX + 4, PY + 40, p.rentDue - G.week <= 0 ? K.dred : K.dblu);
  if (!rentServices(p)) {   // open only because you work here
    TW('Rent services are only open in the last week of the month.', PX + 4, PY + 62, 28, K.dblu);
  } else {
    const rows = [];
    rows.push(['Pay Rent', '$' + p.rentAmt, () => { const r = payRent(p); if (r.ok) Snd.buy(); afterAction(r); }]);
    if (p.rentDue <= G.week) rows.push(['Ask For Extension', '', () => afterAction(askExtension(p))]);
    ['lowcost', 'security'].forEach(k => {
      const q = switchCost(p, k), name = k === 'security' ? 'Le Security Apartments' : 'Low-Cost';
      rows.push(['Rent ' + name, '$' + q, () => {
        if (p.home === k) return afterAction({ok: false, msg: 'You already live there.'});
        confirmBuy('Move to ' + (k === 'security' ? 'Le Security Apartments' : 'the Low-Cost apartment') + ' for $' + q + '? Rent you prepaid here is lost.', () => {
          const r = switchApartment(p, k); if (r.ok) Snd.buy(); afterAction(r);
        });
      }]);
    });
    rows.forEach((r, i) => ROW(PX + 2, PY + 58 + i * 12, PW - 4, 11, r[0], r[2], {right: r[1]}));
  }
  workBtn('rent');
  doneBtn();
};

// ---- Bank -----------------------------------------------------------------
PLACE.bank = p => {
  panel('#9aa8b4');
  face(PX, PY, 62, 50, FACES.bank);
  banner(PX + 62, PY, PW - 62, 26, K.gold, 'BANK', K.wht, 2);
  R(PX, PY + 50, 62, 66, K.lblu); icon('pig', PX + 5, PY + 62, 52, 40);
  if (S.sub === 'broker') return broker(p);
  T('Savings $' + p.bank, PX + 66, PY + 30, K.dblu);
  T('Loan $' + p.loan + (p.loan > 0 ? ' due wk ' + p.loanDue : ''), PX + 66, PY + 39, K.dred);
  const x = PX + 64, w = PW - 66;
  const row = (i, label, fn) => ROW(x, PY + 50 + i * 13, w, 12, label, fn);
  row(0, 'Deposit $' + CFG.bankStep, () => afterAction(bankDeposit(p)));
  row(1, 'Withdraw $' + CFG.bankStep, () => afterAction(bankWithdraw(p)));
  row(2, 'Loan Payment $' + (CFG.loanPay + CFG.loanFee), () => afterAction(loanPayment(p)));
  row(3, loanOffer(p) > 0 ? 'Apply: $' + loanOffer(p) : 'Apply For Loan', () => afterAction(applyLoan(p)));
  row(4, 'See The Broker', () => { if (p.time < 1) afterAction({ok: false, msg: 'No time left.'}); else { p.time = Math.max(0, p.time - CFG.brokerTime); S.sub = 'broker'; } });
  workBtn('bank');
  doneBtn();
};
function broker(p) {
  R(PX + 64, PY + 28, PW - 66, 88, K.cream);
  T('STOCK BROKER', PX + 66 + (PW - 66) / 2, PY + 31, K.dblu, {align: 'c'});
  G.stocks.forEach((s, i) => {
    const y = PY + 40 + i * 12;
    T(s.n + ' $' + s.p + (STOCKS[i].fixed ? '' : s.p >= s.last ? ' +' : ' -'), PX + 66, y, STOCKS[i].fixed || s.p >= s.last ? K.dgrn : K.dred);
    T('own ' + p.shares[i], PX + 66, y + 6, K.g3);
    BTN(PX + 128, y - 1, 24, 10, 'BUY', () => afterAction(buyShare(p, i)));
    BTN(PX + 154, y - 1, 26, 10, 'SELL', () => afterAction(sellShare(p, i)));
  });
  BTN(PX + PW - 98, PY + PH - 14, 48, 12, 'BACK', () => { S.sub = null; });
  doneBtn();
}

// ---- Pawn shop ------------------------------------------------------------
PLACE.pawn = p => {
  panel('#4c9c80');
  face(PX, PY, 62, 50, FACES.pawn);
  banner(PX + 62, PY, PW - 62, 26, K.dblu, 'PAWNSHOP', K.lblu, 2);
  const x = PX + 66, w = PW - 70;
  if (!S.sub) {
    [['PAWN', 'pawn'], ['REDEEM', 'redeem'], ['BUY', 'buy']].forEach((b, i) => {
      const y = PY + 34 + i * 26;
      BTN(x, y, w, 20, b[0], () => { S.sub = b[1]; }, {c: '#58b090', fg: K.blk, sc: 2});
    });
    doneBtn('EXIT');
    return;
  }
  const list = [];
  const base = {}; STORES.socket.stock.forEach(s => base[s[0]] = s[1]);
  if (S.sub === 'pawn') {
    T('Pawn what? (' + Math.round(CFG.pawnOffer * 100) + '%)', x, PY + 30, K.wht);
    Object.keys(p.items).forEach(k => {
      list.push([ITEMS[k].n, '$' + pawnOffer(p.items[k]), () => afterAction(pawnItem(p, k))]);
    });
    if (!list.length) TW('You have nothing to pawn.', x, PY + 44, 18, K.wht, {lh: 9});
  } else if (S.sub === 'redeem') {
    T('Redeem (' + CFG.pawnWeeks + ' weeks)', x, PY + 30, K.wht);
    p.pawned.forEach((q, i) => list.push([ITEMS[q.k].n + ' w' + q.deadline, '$' + q.cost, () => afterAction(redeemItem(p, i))]));
    if (!list.length) TW('Nothing pawned.', x, PY + 44, 18, K.wht, {lh: 9});
  } else if (S.sub === 'buy') {
    T('Used goods:', x, PY + 30, K.wht);
    G.pawnStock.forEach((q, i) => list.push([ITEMS[q.k].n, '$' + q.price, () => { const r = buyPawned(p, i); if (r.ok) Snd.buy(); afterAction(r); }]));
    if (!list.length) TW('Nothing in stock.', x, PY + 44, 18, K.wht, {lh: 9});
  }
  list.slice(0, 7).forEach((l, i) => ROW(x - 2, PY + 40 + i * 10, w + 2, 10, l[0], l[2], {right: l[1], fg: K.wht, hv: 'rgba(0,0,0,0.25)'}));
  BTN(PX + PW - 98, PY + PH - 14, 48, 12, 'BACK', () => { S.sub = null; });
  doneBtn('EXIT');
};

// ---- Hi-Tech University ---------------------------------------------------
PLACE.hitech = p => {
  panel('#c8dcf4');
  face(PX, PY, 62, 50, FACES.hitech);
  banner(PX + 62, PY, PW - 62, 26, K.dblu, 'HI-TECH U', K.yel, 2);
  const avail = availableDegrees(p);
  const x = PX + 64, w = PW - 66;
  const canEnroll = canBuyEnrollment(p);
  if (canEnroll) { T('Enrollment', PX + 4, PY + 56, K.dblu); T('fee: $' + enrollFee(p), PX + 4, PY + 65, K.dred); }
  avail.slice(0, 6).forEach((a, i) => {
    const y = PY + 30 + i * 13, k = a.d.k, en = !!p.courses[k];
    const col = i % 2 ? K.grn : K.blu, hv = over(x, y, w, 11);
    R(x - 1, y - 1, w + 2, 13, hv ? K.yel : K.blk); R(x, y, w, 11, en ? col : shade(col, 0.6)); R(x, y, w, 1, shade(col, 1.4));
    T(a.d.n, x + 4, y + 2, en ? K.wht : K.g1);
    if (en) T(String(classesLeft(p, k)), x + w - 4, y + 2, K.yel, {align: 'r'});   // classes still to go (only once enrolled)
    hot(x, y, w, 11, () => {
      if (!en) {   // choosing a new course spends an enrollment and takes the first lesson
        const e = enrollCourse(p, k); if (!e.ok) return afterAction(e);
        Snd.buy();
      }
      const r = doStudy(p, k);
      if (r.degree) startDiploma(k, a.d.n);
      else { if (r.ok) Snd.study(); afterAction(r); }
    });
  });
  if (canEnroll) BTN(PX + PW - 98, PY + PH - 14, 48, 12, 'ENROLL', () => {
    const fee = enrollFee(p);
    say('An enrollment costs $' + fee + '. Buy one?', [{label: 'Yes', fn: () => {
      if (!pay(p, fee)) return afterAction({ok: false, msg: "You can't afford that."});
      p.credits++; Snd.buy(); afterAction({ok: true, msg: 'Now click a course to enroll.'});
    }}, {label: 'No'}]);
  });
  doneBtn();
  const j = curJob(p);
  if (j && j.emp === 'hitech') BTN(PX + 2, PY + PH - 14, 48, 12, 'WORK', () => { const r = doWork(p); if (r.ok) Snd.work(); afterAction(r); });
};

// ---- Employment Office -----------------------------------------------------
PLACE.employ = p => {
  const x = PX;
  if (!S.sub) {
    panel('#88d098');
    banner(PX, PY, PW, 22, '#1c5c3c', 'EMPLOYMENT OFFICE', K.tan, 1);
    T('EMPLOYERS', PX + 66, PY + 27, K.dteal, {align: 'c'});
    face(PX + PW - 62, PY + 24, 62, 52, FACES.employ);
    EMP_ORDER.forEach((k, i) => ROW(PX + 2, PY + 36 + i * 10, 112, 10, EMP_LABEL[k], () => { S.sub = k; }));
    const j = curJob(p);
    TW(j ? 'Your job: ' + j.title + ' at ' + EMP_LABEL[j.emp] : 'You have no job.', PX + PW - 62, PY + 80, 10, K.dblu);
    doneBtn();
    return;
  }
  panel('#dcc494');
  banner(PX, PY, PW, 22, '#1c5c3c', 'EMPLOYMENT OFFICE', K.tan, 1);
  const e = EMP[S.sub];
  T(EMP_LABEL[S.sub] + ' Jobs', PX + PW / 2, PY + 25, K.blk, {align: 'c'});
  e.jobs.forEach((j, i) => {
    const y = PY + 35 + i * 9;
    const cur = p.job && p.job.emp === S.sub && p.job.idx === i;
    ROW(PX + 8, y, PW - 16, 9, j[0] + (cur ? ' *' : ''), () => {
      const r = applyJob(p, S.sub, i);
      if (r.ok) Snd.degree(); else Snd.no();
      say(r.msg, [{label: 'OK', fn: () => { if (p.time < 1) endWeek(); }}]);
    }, {right: '$' + jobWage(S.sub, i) + ' Hr.'});
  });
  T('Click a job to apply.', PX + 8, PY + PH - 23, K.dblu);
  BTN(PX + PW - 98, PY + PH - 14, 48, 12, 'BACK', () => { S.sub = null; });
  if (p.job) BTN(PX + 2, PY + PH - 14, 60, 12, 'ASK RAISE', () => { const r = askRaise(p); if (r.ok) Snd.degree(); else Snd.no(); say(r.msg, [{label: 'OK', fn: () => { if (p.time < 1) endWeek(); }}]); });
  doneBtn();
};

// ---- The Factory ----------------------------------------------------------
PLACE.factory = p => {
  panel('#1c7c58');
  for (let i = 0; i < 12; i++) R(PX + 6 + i * 14, PY + 4, 1, 18, '#58b078');
  box(PX + 8, PY + 6, PW - 40, 26, K.g3, K.blk);
  T('THE FACTORY', PX + 8 + (PW - 40) / 2, PY + 14, K.g1, {align: 'c', sc: 2});
  for (let i = 0; i < 22; i++) R(PX + 12 + i * 6, PY + 32, 2, 3, K.g2);
  face(PX + 10, PY + 50, 64, 60, FACES.factory);
  // an integrated circuit on the board
  const cx = PX + 130, cy = PY + 80;
  for (let i = 0; i < 6; i++) {                                   // traces running off the pins
    R(cx - 40, cy - 17 + i * 7, 14, 1, '#58c898'); R(cx + 26, cy - 17 + i * 7, 14, 1, '#58c898');
  }
  R(cx - 40, cy - 17, 1, 36, '#58c898'); R(cx + 39, cy - 17, 1, 36, '#58c898');
  for (let i = 0; i < 6; i++) {                                   // pins
    R(cx - 27, cy - 18 + i * 7, 5, 3, K.g1); R(cx + 22, cy - 18 + i * 7, 5, 3, K.g1);
  }
  R(cx - 23, cy - 22, 46, 46, K.blk); R(cx - 22, cy - 21, 44, 44, K.g3);   // the package
  R(cx - 22, cy - 21, 44, 2, K.g2);
  disc(cx - 16, cy - 15, 2, K.blk);                               // pin-1 dot
  T('FAC', cx, cy - 6, K.g1, {align: 'c'});
  T('IC-01', cx, cy + 4, K.g1, {align: 'c'});
  workBtn('factory');
  doneBtn();
};
