'use strict';
// ---------------------------------------------------------------------------
// art.js - all pixel art is drawn in code (no image files needed)
// ---------------------------------------------------------------------------
const PX = 69, PY = 56, PW = 183, PH = 140;   // centre panel

const BST = {
  security:{bg:'#a87848', wall:'#585868', roof:'#c04858', kind:'apt'},
  rent:    {bg:'#8898f0', wall:'#f4c868', roof:'#c88038', kind:'shop'},
  lowcost: {bg:'#c8b0e0', wall:'#74503c', roof:'#30243a', kind:'apt'},
  pawn:    {bg:'#78dcb8', wall:'#c85c4c', roof:'#802c34', kind:'shop'},
  zmart:   {bg:'#b0dc80', wall:'#eef4fa', roof:'#4068d8', kind:'shop'},
  monolith:{bg:'#f49058', wall:'#eef4f4', roof:'#90c4ec', kind:'shop'},
  qt:      {bg:'#dca068', wall:'#f4a8a8', roof:'#2c405c', kind:'shop'},
  socket:  {bg:'#a8c8f4', wall:'#a0b8ec', roof:'#7090dc', kind:'tall'},
  hitech:  {bg:'#f4e498', wall:'#b09474', roof:'#5c3c24', kind:'castle'},
  employ:  {bg:'#50acbc', wall:'#f49c4c', roof:'#d84040', kind:'shop'},
  factory: {bg:'#9494dc', wall:'#6c4c30', roof:'#302838', kind:'factory'},
  bank:    {bg:'#60cc6c', wall:'#ccd0d4', roof:'#808490', kind:'silo'},
  market:  {bg:'#ec7c94', wall:'#eef4fa', roof:'#506cbc', kind:'shop'}
};

function tree(x, y) {
  R(x + 3, y + 9, 2, 4, K.dbrn);
  disc(x + 4, y + 4, 5, K.dgrn);
  disc(x + 3, y + 3, 3, K.grn);
}

function drawBld(id) {
  const L = LOCS[id], S = BST[id], r = L.r;
  const [rx, ry, rw, rh] = r;
  R(rx, ry, rw, rh, S.bg);
  // street strip
  R(rx, ry + rh - 8, rw, 3, shade(S.bg, 1.35));
  R(rx, ry + rh - 5, rw, 5, shade(S.bg, 0.82));
  // trees
  tree(rx + 2, ry + rh - 24);
  if (rw > 64) tree(rx + rw - 11, ry + rh - 28);
  // sign
  const lines = L.sign.length;
  const textW = Math.max(...L.sign.map(s => s.length)) * 6 - 1;
  const sw = Math.max(Math.min(rw - 6, textW + 7), Math.min(rw, textW + 2));   // always wide enough for the longest line
  const sx = rx + Math.floor((rw - sw) / 2), sy = ry + 2, sh = lines * 8 + 3;
  box(sx, sy, sw, sh, K.blk, K.blk);
  L.sign.forEach((s, i) => T(s, rx + rw / 2, sy + 2 + i * 8, i ? K.yel : K.wht, {align: 'c'}));
  // body
  const baseY = ry + rh - 8;
  const topY = sy + sh + 3 + (S.kind === 'silo' ? 6 : 0);          // the bank's dome needs room under its sign
  let bw = Math.min(rw - 12, 52), bh = baseY - topY - 4;
  bw -= bw & 1;                                                       // even width: the door and windows share an exact centre line
  if (S.kind === 'silo') { bw = 28; }
  const bx = rx + Math.floor((rw - bw) / 2);
  const by = baseY - bh;
  // roof
  if (S.kind === 'castle') {
    R(bx - 4, by - 3, 12, bh + 3, shade(S.wall, 0.9));                 // towers stay clear of the sign
    R(bx + bw - 8, by - 3, 12, bh + 3, shade(S.wall, 0.9));
    R(bx - 6, by - 6, 16, 4, S.roof); R(bx + bw - 10, by - 6, 16, 4, S.roof);
  }
  if (S.kind === 'factory') {
    R(bx + 6, by - 10, 8, 12, shade(S.wall, 0.8)); R(bx + 6, by - 10, 8, 2, K.blk);
    R(bx + bw - 14, by - 6, 6, 8, shade(S.wall, 0.8));
  }
  R(bx, by, bw, bh, K.blk);
  R(bx + 1, by + 1, bw - 2, bh - 2, S.wall);
  if (S.kind !== 'silo') {
    R(bx - 2, by - 4, bw + 4, 5, K.blk); R(bx - 1, by - 3, bw + 2, 3, S.roof);
  } else {
    R(bx - 1, by - 4, bw + 2, 5, K.blk); R(bx, by - 3, bw, 3, S.roof);
    R(bx + 2, by + 1, 3, bh - 2, shade(S.wall, 1.4));
    // columns
    for (let i = 0; i < 4; i++) R(bx + 4 + i * 6, by + 6, 2, bh - 8, K.g2);
  }
  // windows: laid out symmetrically either side of the door (which sits on the centre line), never over it
  const cxi = bx + Math.floor(bw / 2);
  if (S.kind !== 'silo') {
    const off = id === 'monolith' ? 8 : 6, pitch = 11;   // Titan's arch frame needs a little more room                                      // first window 2px clear of the door, then every 11px
    const m = Math.max(1, Math.floor((Math.floor(bw / 2) - off - 3 + (pitch - 6)) / pitch));
    const rows = bh > 36 ? 3 : (bh > 20 ? 2 : 1);
    const top = S.kind === 'shop' ? Math.max(4, bh - 14) : 4;      // shopfront windows sit under the awning stripes
    const xs = [];
    for (let k = m - 1; k >= 0; k--) xs.push(cxi - off - 6 - k * pitch);   // left side, outermost first
    for (let k = 0; k < m; k++) xs.push(cxi + off + k * pitch);             // right side
    for (let j = 0; j < rows; j++) xs.forEach((wx, i) => {
      const wy = by + top + j * 11;
      if (wy + 6 > baseY - 9 && j > 0) return;
      if (id === 'socket' && wy < by + 22 && wx + 6 > cxi - 10 && wx < cxi + 10) return;   // the lightning badge
      R(wx, wy, 6, 6, K.blk); R(wx + 1, wy + 1, 4, 4, id === 'lowcost' && ((i + j) & 1) ? K.g3 : K.cyan);
    });
  }
  // door
  const dw = 8, dx = cxi - 4;
  R(dx, baseY - 11, dw, 11, K.blk); R(dx + 1, baseY - 10, dw - 2, 10, S.kind === 'shop' ? K.dbrn : K.brn);
  if (S.kind === 'shop') { // awning stripes
    for (let i = 0; i < bw; i += 4) R(bx + i, Math.max(by + 1, by + bh - 18), 4, 3, (i / 4 & 1) ? K.wht : S.roof);   // short buildings: keep the awning under the sign
  }
  // special marks
  if (id === 'socket') {   // lightning-bolt badge
    const gx = bx + Math.floor(bw / 2) - 9, gy = by + 3;
    R(gx, gy, 18, 18, K.blk); R(gx + 1, gy + 1, 16, 16, K.dblu);
    const B = ['..###', '.###.', '###..', '.####', '..##.', '.##..', '##...'];
    B.forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === '#') R(gx + 4 + i * 2, gy + 2 + j * 2, 2, 2, K.yel); });
  }
  if (id === 'monolith') {   // golden-arch frame around the door (the door itself stays fully visible)
    R(cxi - 5, by + 4, 10, 1, K.yel); R(cxi - 6, by + 5, 12, 1, K.yel);                     // rounded top
    R(cxi - 6, by + 5, 2, baseY - by - 5, K.yel); R(cxi + 4, by + 5, 2, baseY - by - 5, K.yel);   // posts, 2px each side of the door
  }
  if (id === 'bank') {   // a low dome on the roof, a big $ on the front
    const cx = bx + Math.floor(bw / 2);
    R(cx - 6, by - 7, 12, 3, K.blk); R(cx - 5, by - 6, 10, 2, K.g1); R(cx - 4, by - 9, 8, 3, K.blk); R(cx - 3, by - 8, 6, 2, K.g1); R(cx - 1, by - 10, 2, 2, K.g3);
    T('$', cx, by + 6, K.g3, {align: 'c'});
  }
  if (id === 'pawn') { disc(bx + bw / 2 - 8, by + 5, 2, K.yel); disc(bx + bw / 2, by + 5, 2, K.yel); disc(bx + bw / 2 + 8, by + 5, 2, K.yel); }
}

function drawClock(p) {
  const x = 130, y = 196, w = 61, h = 44;
  R(x, y, w, h, '#58b878');
  tree(x + 4, y + 4); R(x + 42, y + 2, 7, 12, K.tan); R(x + 46, y + 6, 8, 8, K.tan);
  R(x + 8, y + 17, 45, 27, K.g3); R(x + 6, y + 19, 49, 25, K.g2); R(x + 8, y + 19, 45, 25, K.g3);
  const cx = x + 30, cy = y + 16;
  disc(cx, cy, 11, K.blk); disc(cx, cy, 10, K.cream);
  // elapsed time wedge
  if (p) {
    const frac = 1 - Math.max(0, p.time) / CFG.timePerWeek;
    ctx.fillStyle = K.red;
    const n = Math.round(frac * 40);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / 40) * Math.PI * 2;
      for (let rr = 1; rr <= 9; rr++) ctx.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), 1, 1);
    }
  }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; R(cx + Math.cos(a) * 8.5, cy + Math.sin(a) * 8.5, 1, 1, K.blk); }
  T('Week #' + (G ? G.week : 1), x + 30, y + 31, K.wht, {align: 'c'});
}

function drawCalc(cash) {
  const x = 253, y = 206, w = 66, h = 34;
  R(x, y, w, h, K.dred); R(x + 1, y + 1, w - 2, h - 2, '#e8c8c8'); R(x + 2, y + 2, w - 4, h - 3, K.g3);
  R(x + 5, y + 5, 6, 6, K.red);
  T('$', x + 15, y + 6, K.wht);
  R(x + 22, y + 4, 40, 10, K.g1); R(x + 22, y + 4, 40, 1, K.blk);
  T(String(cash == null ? 0 : cash), x + 60, y + 6, K.blk, {align: 'r'});
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) R(x + 5 + i * 10, y + 17 + j * 5, 8, 4, K.g2);
}

function drawToken(x, y, col) {
  disc(x, y, 4, K.blk); disc(x, y, 3, col); R(x - 2, y - 2, 2, 1, K.wht);
}
function tokenPos(id, slot) {
  const r = LOCS[id].r;
  if (id === 'socket') return [r[0] + r[2] / 2 + (slot || 0) * 6 - 3, r[1] + 44];
  return [r[0] + r[2] / 2 + (slot || 0) * 6 - 3, r[1] + r[3] - 5];
}

function drawTown() {
  R(0, 0, W, H, K.cream);
  RING.forEach(drawBld);
  R(0, 0, 1, H, K.brn); R(W - 1, 0, 1, H, K.blu);
}

// ---- panel helpers --------------------------------------------------------
function panel(bg) { R(PX - 1, PY - 1, PW + 2, PH + 2, K.blk); R(PX, PY, PW, PH, bg); }
function banner(x, y, w, h, bg, text, fg, sc) {
  box(x, y, w, h, bg);
  sc = sc || 1;
  if (tw(text, sc) > w - 4) sc = 1;
  T(text, x + w / 2, y + Math.floor((h - 7 * sc) / 2), fg || K.wht, {align: 'c', sc: sc, sh: sc > 1 ? K.blk : null});
}

// ---- people ---------------------------------------------------------------
function face(x, y, w, h, P) {
  box(x, y, w, h, P.bg || K.blu);
  const cx = x + w / 2;
  const sh = P.shirt || K.wht, sk = P.skin || K.skin, hr = P.hair || K.dbrn;
  R(x + w * 0.12, y + h * 0.80, w * 0.76, h * 0.2 - 1, sh);
  R(cx - w * 0.08, y + h * 0.62, w * 0.16, h * 0.2, shade(sk, 0.85));
  // head
  const hw = w * 0.42, hh = h * 0.5, hx = cx - hw / 2, hy = y + h * 0.18;
  R(hx, hy + 2, hw, hh - 4, sk); R(hx + 2, hy, hw - 4, hh, sk);
  // hair
  R(hx - 1, hy - 2, hw + 2, h * 0.1 + 2, hr); R(hx - 1, hy, 3, h * 0.2, hr); R(hx + hw - 2, hy, 3, h * 0.2, hr);
  if (P.bald) R(hx + 2, hy - 1, hw - 4, 3, sk);
  if (P.cap) { R(hx - 2, hy - 3, hw + 4, 5, P.cap); R(hx - 3, hy + 1, hw + 6, 2, P.cap); }
  if (P.grad) { R(hx - 2, hy - 4, hw + 4, 3, K.dblu); R(hx - 5, hy - 5, hw + 10, 2, K.dblu); }
  // eyes
  const ey = hy + hh * 0.42;
  R(hx + hw * 0.22, ey, 2, 2, K.blk); R(hx + hw * 0.68, ey, 2, 2, K.blk);
  if (P.glasses) { R(hx + hw * 0.12, ey - 2, hw * 0.3, 5, K.blk); R(hx + hw * 0.12 + 1, ey - 1, hw * 0.3 - 2, 3, sk); R(hx + hw * 0.58, ey - 2, hw * 0.3, 5, K.blk); R(hx + hw * 0.58 + 1, ey - 1, hw * 0.3 - 2, 3, sk); R(hx + hw * 0.22, ey, 2, 2, K.blk); R(hx + hw * 0.68, ey, 2, 2, K.blk); }
  if (P.stache) R(hx + hw * 0.2, hy + hh * 0.66, hw * 0.6, 2, hr);
  if (P.beard) R(hx + 1, hy + hh * 0.7, hw - 2, hh * 0.3, '#9a9a94');
  R(hx + hw * 0.3, hy + hh * 0.82, hw * 0.4, 1, K.dred);
  if (P.tie) R(cx - 1, y + h * 0.82, 3, h * 0.18 - 1, P.tie);
}
const FACES = {
  employ:  {bg:'#2848c8', skin:'#d09870', hair:'#181818', stache:true, shirt:'#f4f4f4', tie:'#181818'},
  monolith:{bg:'#6c78d8', skin:'#f0c090', hair:'#181818', cap:'#f4f4f4', shirt:'#f0e0d0'},
  bank:    {bg:'#2038b8', skin:'#f4bc94', hair:'#a85828', glasses:true, shirt:'#d8d0c0'},
  market:  {bg:'#2038c8', skin:'#f4bc94', hair:'#c89048', shirt:'#4c5c88'},
  zmart:   {bg:'#2038c8', skin:'#f0b890', hair:'#6c4020', shirt:'#d8c070'},
  qt:      {bg:'#2038c8', skin:'#b87c54', hair:'#181818', shirt:'#d8a860', tie:'#306890'},
  socket:  {bg:'#2038c8', skin:'#f4bc94', hair:'#4c3420', glasses:true, shirt:'#f4f4f4', tie:'#181830'},
  rent:    {bg:'#2038c8', skin:'#e8b088', hair:'#4c2c18', glasses:true, shirt:'#f0f0f0'},
  pawn:    {bg:'#2038c8', skin:'#f0b890', hair:'#a05020', beard:true, cap:'#d8b030', shirt:'#d8c8a0'},
  hitech:  {bg:'#208048', skin:'#f0b890', hair:'#8c8c88', glasses:true, beard:true, grad:true, shirt:'#2c3c88'},
  factory: {bg:'#18a060', skin:'#f4bc94', hair:'#b87c30', shirt:'#2848c8'}
};

// full-length player figure, (x,y) = top-centre, s = pixel scale
function figure(x, y, ci, s, ph) {
  ph = ph || 0;   // 0 = standing, 1/2 = walking poses
  const c = CHARS[ci];
  x = Math.round(x - 10 * s);
  const U = (ux, uy, uw, uh, col) => R(x + ux * s, y + uy * s, uw * s, uh * s, col);
  // legs / pants
  const l1 = ph === 1 ? 13 : 17, l2 = ph === 2 ? 13 : 17;   // the raised leg is shorter
  const lx1 = ph === 1 ? 2 : 4, lx2 = ph === 2 ? 14 : 11;
  U(lx1, 28, 5, l1, c.pants); U(lx2, 28, 5, l2, c.pants); U(4, 26, 12, 4, c.pants);
  if (ci === 1 || ci === 3) { U(lx1, 33, 5, l1 - 5, c.skin); U(lx2, 33, 5, l2 - 5, c.skin); }
  U(lx1 - 1, 28 + l1, 6, 3, K.dbrn); U(lx2, 28 + l2, 6, 3, K.dbrn);
  // torso, arms
  const a1 = ph === 2 ? -2 : (ph === 1 ? 2 : 0), a2 = -a1;   // arms swing opposite the legs
  U(3, 13, 14, 14, c.shirt); U(1, 13 + a1, 3, 12, c.shirt); U(16, 13 + a2, 3, 12, c.shirt);
  U(1, 25 + a1, 3, 3, c.skin); U(16, 25 + a2, 3, 3, c.skin);
  if (ci === 3) for (let i = 0; i < 6; i++) U(4 + (i % 3) * 4, 15 + Math.floor(i / 3) * 6, 2, 2, K.pink);
  if (ci === 0) U(8, 16, 4, 2, K.red);
  // neck + head
  U(8, 11, 4, 3, c.skin);
  U(5, 2, 10, 10, c.skin); U(6, 1, 8, 1, c.skin);
  U(4, 0, 12, 3, c.hair);
  if (c.long) { U(4, 2, 2, 12, c.hair); U(14, 2, 2, 12, c.hair); }
  else { U(4, 2, 1, 4, c.hair); U(15, 2, 1, 4, c.hair); }
  if (c.shades) U(6, 5, 8, 2, K.blk); else { U(7, 5, 2, 2, K.blk); U(11, 5, 2, 2, K.blk); }
  if (c.stache) U(7, 9, 6, 1, c.hair);
  U(8, 10, 4, 1, K.dred);
}
function smith(x, y, s) {
  x = Math.round(x - 10 * s);
  const U = (ux, uy, uw, uh, col) => R(x + ux * s, y + uy * s, uw * s, uh * s, col);
  U(4, 44, 5, 10, '#dcc8a0'); U(11, 44, 5, 10, '#dcc8a0'); U(3, 38, 14, 8, '#dcc8a0');
  U(3, 53, 6, 2, K.dbrn); U(11, 53, 6, 2, K.dbrn);
  U(3, 28, 14, 12, '#7860b8'); U(1, 28, 3, 11, '#7860b8'); U(16, 28, 3, 11, '#7860b8');
  for (let i = 0; i < 8; i++) U(4 + (i % 4) * 3, 30 + Math.floor(i / 4) * 5, 1, 2, K.yel);
  U(1, 39, 3, 2, K.skin); U(16, 39, 3, 2, K.skin);
  U(8, 12, 4, 17, K.skin); U(8, 20, 4, 1, K.blk);
  U(6, 27, 8, 3, K.red); U(9, 27, 2, 3, K.dred);
  U(4, 4, 11, 10, K.skin); U(14, 8, 3, 4, K.skin);
  U(3, 0, 12, 4, '#e8582c'); U(2, 2, 2, 5, '#e8582c'); U(14, 2, 2, 3, '#e8582c');
  U(5, 6, 4, 4, K.wht); U(10, 6, 4, 4, K.wht); U(6, 7, 2, 2, K.blk); U(11, 7, 2, 2, K.blk);
  U(5, 5, 9, 1, K.blk);
}

function icon(kind, x, y, w, h) {
  const cx = x + w / 2, cy = y + h / 2;
  switch (kind) {
    case 'fridge': box(cx - 9, y + 1, 18, h - 2, K.wht); R(cx - 8, y + 14, 16, 1, K.g2); R(cx + 5, y + 5, 1, 6, K.g2); R(cx + 5, y + 18, 1, 6, K.g2); break;
    case 'stove': box(cx - 11, y + 4, 22, h - 5, K.wht); for (let i = 0; i < 4; i++) R(cx - 8 + (i % 2) * 10, y + 7 + (i >> 1) * 5, 6, 3, K.g3); box(cx - 8, y + 20, 16, 8, K.g3, K.g2); break;
    case 'tv': box(cx - 12, y + 6, 24, h - 12, K.brn); box(cx - 9, y + 9, 15, h - 18, '#304048', K.blk); R(cx - 5, y + 2, 1, 5, K.blk); R(cx + 3, y + 2, 1, 5, K.blk); disc(cx + 9, y + 14, 1, K.org); break;
    case 'vcr': box(cx - 13, y + 12, 26, 10, K.g3); R(cx - 9, y + 15, 12, 2, K.blk); R(cx + 7, y + 15, 3, 3, K.red); break;
    case 'stereo': box(cx - 14, y + 8, 28, 16, K.g3); disc(cx - 8, y + 16, 5, K.blk); disc(cx + 8, y + 16, 5, K.blk); disc(cx - 8, y + 16, 2, K.g2); disc(cx + 8, y + 16, 2, K.g2); R(cx - 2, y + 13, 4, 5, K.cyan); break;
    case 'micro': box(cx - 13, y + 8, 26, 16, K.wht); box(cx - 10, y + 11, 15, 10, '#304048', K.g2); R(cx + 8, y + 12, 3, 8, K.g2); break;
    case 'tub': box(cx - 14, y + 10, 28, 14, K.cyan); R(cx - 12, y + 12, 24, 3, K.blu); for (let i = 0; i < 4; i++) R(cx - 8 + i * 5, y + 5, 2, 3, K.cyan); break;
    case 'computer': box(cx - 10, y + 3, 20, 16, K.tan); box(cx - 8, y + 5, 16, 11, '#304048', K.g2); T('>_', cx - 5, y + 8, K.grn); box(cx - 12, y + 21, 24, 6, K.tan); break;
    case 'books': R(cx - 12, y + 4, 24, 6, K.red); R(cx - 12, y + 10, 24, 6, K.blu); R(cx - 12, y + 16, 24, 6, K.grn); R(cx - 12, y + 7, 24, 1, K.wht); R(cx - 12, y + 13, 24, 1, K.wht); R(cx - 12, y + 19, 24, 1, K.wht); break;
    case 'burger': {   // a hamburger: domed sesame bun, lettuce, tomato, cheese, patty, bottom bun
      const bx = cx - 13, by = y + 1;
      const bun = '#e8a040', bunD = '#b87820';
      R(bx + 3, by, 20, 1, K.blk); R(bx + 1, by + 1, 24, 1, K.blk); R(bx, by + 2, 26, 7, K.blk);               // bun outline
      R(bx + 3, by + 1, 20, 1, bun); R(bx + 1, by + 2, 24, 6, bun); R(bx + 1, by + 7, 24, 1, bunD);
      [[6, 3], [12, 2], [18, 3], [9, 5], [15, 5], [21, 5]].forEach(q => R(bx + q[0], by + q[1], 2, 1, K.cream));   // seeds
      R(bx, by + 9, 26, 15, K.blk);                                                                              // filling outline
      for (let i = 0; i < 26; i += 2) R(bx + i, by + 9 + (i / 2 & 1), 2, 3, K.grn);                              // wavy lettuce
      R(bx + 1, by + 12, 24, 3, K.red);                                                                          // tomato
      R(bx + 1, by + 15, 24, 2, K.yel); R(bx + 17, by + 17, 4, 2, K.yel);                                        // cheese, drooping
      R(bx + 1, by + 17, 24, 4, K.dbrn);                                                                         // patty
      R(bx + 1, by + 21, 24, 3, bun); R(bx + 1, by + 23, 24, 1, bunD);                                           // bottom bun
      R(bx + 2, by + 24, 22, 1, K.blk);
      break;
    }
    case 'food': {   // a grocery bag with a baguette, greens and an apple, plus a milk carton and a can
      const O = (x, y, w, h, c) => { R(x - 1, y - 1, w + 2, h + 2, K.blk); R(x, y, w, h, c); };
      const bx = cx - 18, by = y + 11;
      O(bx + 2, y + 2, 3, 11, '#e0b060'); R(bx + 3, y + 3, 1, 9, '#f4d890'); R(bx + 3, y + 6, 2, 1, '#b88838');                                           // baguette
      disc(bx + 10, y + 8, 4, K.blk); disc(bx + 10, y + 8, 3, K.grn); R(bx + 9, y + 6, 2, 1, K.lgrn);                                                      // lettuce
      disc(bx + 16, y + 10, 3, K.blk); disc(bx + 16, y + 10, 2, K.red); R(bx + 16, y + 6, 1, 2, K.dbrn);                                                    // apple
      O(bx, by, 20, 14, '#c89860');                                                                                                                      // the bag
      R(bx, by, 20, 2, '#e4b878'); R(bx + 6, by + 2, 1, 12, '#a87c48'); R(bx + 13, by + 2, 1, 12, '#a87c48');                                            // top fold, creases
      R(bx + 5, by + 6, 10, 5, K.cream); R(bx + 7, by + 7, 6, 1, K.red); R(bx + 7, by + 9, 4, 1, K.g2);                                                  // label
      O(cx + 5, y + 9, 8, 16, K.wht); R(cx + 5, y + 14, 8, 5, K.lblu); R(cx + 6, y + 5, 6, 4, K.wht);                                                    // milk carton
      R(cx + 6, y + 4, 4, 1, K.blk); R(cx + 5, y + 5, 1, 4, K.blk); R(cx + 12, y + 5, 1, 4, K.blk);
      O(cx + 16, y + 15, 6, 10, K.red); R(cx + 16, y + 17, 6, 3, K.wht);                                                                                  // can
      break;
    }
    case 'clothes': {   // an outlined T-shirt beside a pair of pants
      const blob = (rs, ox, oy, fill) => {
        rs.forEach(r => R(ox + r[0] - 1, oy + r[1] - 1, r[2] + 2, r[3] + 2, K.blk));
        rs.forEach(r => R(ox + r[0], oy + r[1], r[2], r[3], fill));
      };
      const sx = x + 2, sy = y + 5;
      blob([[3, 1, 10, 13], [0, 1, 4, 5], [12, 1, 4, 5]], sx, sy, K.pink);
      R(sx + 6, sy + 1, 4, 2, '#d4e0f4'); R(sx + 5, sy + 1, 1, 1, K.blk); R(sx + 10, sy + 1, 1, 1, K.blk);   // neckline
      R(sx + 4, sy + 8, 8, 1, K.wht); R(sx + 4, sy + 10, 8, 1, K.wht);                                       // stripes
      const px = x + 24, py = y + 4;
      blob([[0, 0, 12, 5], [0, 5, 5, 16], [7, 5, 5, 16]], px, py, K.blu);
      R(px, py + 1, 12, 1, K.yel); R(px + 5, py + 5, 2, 16, '#d4e0f4');                                       // belt, gap
      R(px + 1, py + 8, 1, 6, K.dblu); R(px + 10, py + 8, 1, 6, K.dblu);
      break;
    }
    case 'pig': disc(cx, cy + 2, 11, '#f4a0b8'); R(cx + 8, cy - 2, 6, 5, '#f4a0b8'); R(cx - 6, cy + 10, 3, 4, '#f4a0b8'); R(cx + 4, cy + 10, 3, 4, '#f4a0b8'); R(cx - 2, cy - 11, 4, 2, K.g3); T('$', cx - 2, cy - 3, K.pur); break;
    case 'ticket': box(cx - 12, cy - 6, 24, 12, K.yel); T('TIX', cx, cy - 3, K.dred, {align: 'c'}); break;
    case 'house': R(cx - 10, cy - 2, 20, 12, K.tan); R(cx - 12, cy - 8, 24, 6, K.red); R(cx - 2, cy + 3, 5, 7, K.brn); break;
  }
}

// ---- apartment interior ----------------------------------------------------
function drawApt(sec, p) {
  const x = PX, y = PY + 22, w = PW, h = PH - 22;
  R(x, y, w, h, sec ? '#8cb4e4' : '#a0d838');
  R(x, y, 28, h, sec ? '#e8e0c8' : '#f0d890');          // side wall
  R(x + w - 30, y, 30, h, sec ? '#e8e0c8' : '#f0d890');
  R(x, y + h - 36, w, 36, sec ? '#a87c50' : '#7c5430'); // floor
  for (let i = 0; i < 10; i++) R(x, y + h - 34 + i * 4, w, 1, sec ? '#8c6440' : '#604020');
  // window
  box(x + 4, y + 6, 20, 30, '#c8e8f8', K.dbrn);
  // painting
  box(x + 58, y + 6, 66, 32, sec ? K.dblu : '#885870', K.dbrn);
  T(sec ? 'SAFE AND' : 'HOME', x + 91, y + 12, K.wht, {align: 'c'});
  T(sec ? 'SOUND' : 'SWEET', x + 91, y + 21, K.wht, {align: 'c'});
  if (!sec) T('HOME', x + 91, y + 30, K.wht, {align: 'c'});
  // armchair (outlined so it reads as a chair)
  const ax = x + 34, ay = y + 52, cc = sec ? '#4878c0' : '#b87c98';
  const blob = (rs, fill) => { rs.forEach(r => R(ax + r[0] - 1, ay + r[1] - 1, r[2] + 2, r[3] + 2, K.blk)); rs.forEach(r => R(ax + r[0], ay + r[1], r[2], r[3], fill)); };
  R(ax + 2, ay + 36, 5, 5, K.blk); R(ax + 3, ay + 36, 3, 4, K.dbrn); R(ax + 39, ay + 36, 5, 5, K.blk); R(ax + 40, ay + 36, 3, 4, K.dbrn);   // feet
  blob([[6, 0, 34, 24]], cc);                                   // back
  blob([[0, 14, 12, 22], [34, 14, 12, 22]], shade(cc, 0.8));    // arms
  blob([[10, 22, 26, 13]], cc);                                 // seat
  R(ax + 9, ay + 3, 28, 17, shade(cc, 1.25));                   // back cushion
  R(ax + 11, ay + 24, 24, 9, shade(cc, 1.25));                  // seat cushion
  R(ax + 2, ay + 15, 8, 2, shade(cc, 1.4)); R(ax + 36, ay + 15, 8, 2, shade(cc, 1.4));   // arm tops
  R(ax + 9, ay + 21, 28, 1, shade(cc, 0.6));
  if (!sec) {   // worn: a stained patch with stitches, and stuffing poking out
    R(ax + 17, ay + 6, 12, 8, K.cream); R(ax + 17, ay + 6, 12, 1, K.tan); R(ax + 17, ay + 13, 12, 1, K.tan);
    for (let i = 0; i < 12; i += 3) { R(ax + 17 + i, ay + 5, 1, 1, K.blk); R(ax + 17 + i, ay + 14, 1, 1, K.blk); }
    R(ax + 2, ay + 18, 3, 2, K.wht); R(ax + 4, ay + 17, 2, 2, K.wht); R(ax + 1, ay + 20, 2, 1, K.wht);
  }
  // coffee table
  const tx = x + 104, ty = y + h - 34;
  R(tx + 3, ty + 4, 3, 12, K.blk); R(tx + 4, ty + 4, 1, 11, K.g1); R(tx + 31, ty + 4, 3, 12, K.blk); R(tx + 32, ty + 4, 1, 11, K.g1);
  R(tx - 1, ty - 1, 40, 7, K.blk); R(tx, ty, 38, 5, K.cream); R(tx, ty, 38, 1, K.wht);
  if (!sec) {   // a hole in the wall: ragged plaster edge, exposed bricks, and cracks
    const hx = x + w - 27, hy = y + 12, pl = '#cdb67a';
    R(hx - 3, hy + 3, 28, 17, pl); R(hx + 2, hy - 3, 18, 29, pl); R(hx - 1, hy - 1, 24, 25, pl);
    R(hx, hy, 22, 22, K.dbrn);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) R(hx + 1 + i * 7 + (j & 1) * 3, hy + 1 + j * 5, 6, 4, '#b8582c');
    R(hx + 18, hy + 17, 4, 5, pl); R(hx, hy, 3, 3, pl);                                        // broken corners
    R(hx - 9, hy + 8, 7, 1, K.dbrn); R(hx - 11, hy + 9, 3, 1, K.dbrn); R(hx - 6, hy + 14, 5, 1, K.dbrn);   // cracks
    R(hx + 24, hy + 4, 4, 1, K.dbrn); R(hx + 25, hy + 12, 3, 1, K.dbrn); R(hx + 10, hy - 6, 1, 4, K.dbrn);
    R(hx + 4, hy + 24, 6, 2, '#b8582c'); R(hx + 12, hy + 25, 4, 2, '#b8582c');                  // rubble on the floor
  }
  // owned possessions across the wall
  if (p) {
    Object.keys(p.items).slice(0, 6).forEach((k, n) => {
      icon(ITEMS[k].icon, x + 6 + n * 29, y + h - 30, 28, 28);
    });
  }
}
