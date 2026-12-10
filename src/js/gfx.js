'use strict';
// ---------------------------------------------------------------------------
// gfx.js - 320x240 pixel canvas, bitmap font, buttons and mouse input
// ---------------------------------------------------------------------------
const W = 320, H = 240, BAR = 10;     // BAR = the menu strip above the playfield
const cv = document.getElementById('c');
cv.height = H + BAR;
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;

const K = {
  blk:'#14141c', wht:'#fffff0', cream:'#f6f0dc', g1:'#d0d0d0', g2:'#9090a0', g3:'#505060',
  red:'#e04040', dred:'#902030', org:'#f08838', yel:'#f8dc50', gold:'#d8a840',
  brn:'#946038', dbrn:'#5c3c20', grn:'#50c050', dgrn:'#2c7c3c', lgrn:'#98e4a8',
  teal:'#40ccc4', dteal:'#206c70', cyan:'#a0ecf4', blu:'#4068d8', dblu:'#202c80', lblu:'#b0d0f4',
  pur:'#8858b8', pink:'#f090c0', lpink:'#f8c8dc', skin:'#f4bc94', skin2:'#c88460', tan:'#dcc494'
};

// 5x7 bitmap font, ASCII 32..126, 5 column bytes per glyph (bit0 = top row)
const FONT = [
0,0,0,0,0, 0,0,0x5F,0,0, 0,7,0,7,0, 0x14,0x7F,0x14,0x7F,0x14, 0x24,0x2A,0x7F,0x2A,0x12, 0x23,0x13,0x08,0x64,0x62, 0x36,0x49,0x56,0x20,0x50, 0,5,3,0,0,
0,0x1C,0x22,0x41,0, 0,0x41,0x22,0x1C,0, 0x2A,0x1C,0x7F,0x1C,0x2A, 0x08,0x08,0x3E,0x08,0x08, 0,0x50,0x30,0,0, 0x08,0x08,0x08,0x08,0x08, 0,0,0x60,0x60,0, 0x20,0x10,0x08,0x04,0x02,
0x3E,0x51,0x49,0x45,0x3E, 0,0x42,0x7F,0x40,0, 0x72,0x49,0x49,0x49,0x46, 0x21,0x41,0x49,0x4D,0x33, 0x18,0x14,0x12,0x7F,0x10, 0x27,0x45,0x45,0x45,0x39, 0x3C,0x4A,0x49,0x49,0x31, 0x41,0x21,0x11,0x09,0x07,
0x36,0x49,0x49,0x49,0x36, 0x46,0x49,0x49,0x29,0x1E, 0,0,0x14,0,0, 0,0x40,0x34,0,0, 0,0x08,0x14,0x22,0x41, 0x14,0x14,0x14,0x14,0x14, 0,0x41,0x22,0x14,0x08, 0x02,0x01,0x59,0x09,0x06,
0x3E,0x41,0x5D,0x59,0x4E, 0x7C,0x12,0x11,0x12,0x7C, 0x7F,0x49,0x49,0x49,0x36, 0x3E,0x41,0x41,0x41,0x22, 0x7F,0x41,0x41,0x41,0x3E, 0x7F,0x49,0x49,0x49,0x41, 0x7F,0x09,0x09,0x09,0x01, 0x3E,0x41,0x41,0x51,0x73,
0x7F,0x08,0x08,0x08,0x7F, 0,0x41,0x7F,0x41,0, 0x20,0x40,0x41,0x3F,0x01, 0x7F,0x08,0x14,0x22,0x41, 0x7F,0x40,0x40,0x40,0x40, 0x7F,0x02,0x1C,0x02,0x7F, 0x7F,0x04,0x08,0x10,0x7F, 0x3E,0x41,0x41,0x41,0x3E,
0x7F,0x09,0x09,0x09,0x06, 0x3E,0x41,0x51,0x21,0x5E, 0x7F,0x09,0x19,0x29,0x46, 0x26,0x49,0x49,0x49,0x32, 0x03,0x01,0x7F,0x01,0x03, 0x3F,0x40,0x40,0x40,0x3F, 0x1F,0x20,0x40,0x20,0x1F, 0x3F,0x40,0x38,0x40,0x3F,
0x63,0x14,0x08,0x14,0x63, 0x03,0x04,0x78,0x04,0x03, 0x61,0x59,0x49,0x4D,0x43, 0,0x7F,0x41,0x41,0, 0x02,0x04,0x08,0x10,0x20, 0,0x41,0x41,0x7F,0, 0x04,0x02,0x01,0x02,0x04, 0x40,0x40,0x40,0x40,0x40,
0,0x03,0x07,0x08,0, 0x20,0x54,0x54,0x78,0x40, 0x7F,0x28,0x44,0x44,0x38, 0x38,0x44,0x44,0x44,0x28, 0x38,0x44,0x44,0x28,0x7F, 0x38,0x54,0x54,0x54,0x18, 0,0x08,0x7E,0x09,0x02, 0x18,0xA4,0xA4,0x9C,0x78,
0x7F,0x08,0x04,0x04,0x78, 0,0x44,0x7D,0x40,0, 0x20,0x40,0x40,0x3D,0, 0x7F,0x10,0x28,0x44,0, 0,0x41,0x7F,0x40,0, 0x7C,0x04,0x78,0x04,0x78, 0x7C,0x08,0x04,0x04,0x78, 0x38,0x44,0x44,0x44,0x38,
0xFC,0x18,0x24,0x24,0x18, 0x18,0x24,0x24,0x18,0xFC, 0x7C,0x08,0x04,0x04,0x08, 0x48,0x54,0x54,0x54,0x24, 0x04,0x04,0x3F,0x44,0x24, 0x3C,0x40,0x40,0x20,0x7C, 0x1C,0x20,0x40,0x20,0x1C, 0x3C,0x40,0x30,0x40,0x3C,
0x44,0x28,0x10,0x28,0x44, 0x4C,0x90,0x90,0x90,0x7C, 0x44,0x64,0x54,0x4C,0x44, 0,0x08,0x36,0x41,0, 0,0,0x77,0,0, 0,0x41,0x36,0x08,0, 0x02,0x01,0x02,0x04,0x02
];

const _gc = {};
function glyph(ch, col, sc) {
  const key = ch + col + sc;
  let g = _gc[key];
  if (g) return g;
  const c = document.createElement('canvas');
  c.width = 6 * sc; c.height = 9 * sc;
  const x = c.getContext('2d');
  x.fillStyle = col;
  const code = ch.charCodeAt(0) - 32;
  if (code >= 0 && code < 95) {
    for (let i = 0; i < 5; i++) {
      const b = FONT[code * 5 + i];
      for (let j = 0; j < 8; j++) if ((b >> j) & 1) x.fillRect(i * sc, j * sc, sc, sc);
    }
  }
  return (_gc[key] = c);
}
function tw(s, sc) { sc = sc || 1; return s.length * 6 * sc - sc; }

// Draw text. o: {sc, align:'c'|'r', sh:shadowColour}
function T(s, x, y, col, o) {
  o = o || {};
  s = String(s);
  const sc = o.sc || 1;
  col = col || K.blk;
  if (o.align === 'c') x -= Math.floor(tw(s, sc) / 2);
  else if (o.align === 'r') x -= tw(s, sc);
  x = Math.round(x); y = Math.round(y);
  if (o.sh) { for (let i = 0; i < s.length; i++) ctx.drawImage(glyph(s[i], o.sh, sc), x + i * 6 * sc + sc, y + sc); }
  for (let i = 0; i < s.length; i++) { if (s[i] !== ' ') ctx.drawImage(glyph(s[i], col, sc), x + i * 6 * sc, y); }
}
// Word wrap to a number of characters
function wrap(s, n) {
  const out = [];
  String(s).split('\n').forEach(par => {
    let line = '';
    par.split(' ').forEach(w => {
      while (w.length > n && n > 2) {            // a single word wider than the box is broken with a hyphen
        if (line.length) { out.push(line); line = ''; }
        out.push(w.slice(0, n - 1) + '-'); w = w.slice(n - 1);
      }
      if (!line.length) line = w;
      else if ((line + ' ' + w).length <= n) line += ' ' + w;
      else { out.push(line); line = w; }
    });
    out.push(line);
  });
  return out;
}
// Draw wrapped text, returns number of lines
function TW(s, x, y, n, col, o) {
  o = o || {};
  const lh = o.lh || 10;
  const lines = wrap(s, n);
  lines.forEach((l, i) => T(l, x, y + i * lh, col, o));
  return lines.length;
}

function R(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function disc(cx, cy, r, c) {
  ctx.fillStyle = c;
  for (let dy = -r; dy <= r; dy++) {
    const dx = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.6));
    ctx.fillRect(Math.round(cx - dx), Math.round(cy + dy), dx * 2 + 1, 1);
  }
}
function box(x, y, w, h, fill, line) { R(x, y, w, h, line || K.blk); R(x + 1, y + 1, w - 2, h - 2, fill); }
function checker(x, y, w, h, a, b, s) {
  for (let j = 0; j < h; j += s) for (let i = 0; i < w; i += s) R(x + i, y + j, Math.min(s, w - i), Math.min(s, h - j), ((i / s + j / s) & 1) ? b : a);
}
function star(x, y, c, s) {
  s = s || 2;
  const P = ['..#..', '.###.', '#####', '.###.', '.#.#.'];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (P[j][i] === '#') R(x + i * s, y + j * s, s, s, c);
}
function shade(hex, f) { // f>1 lighter, <1 darker
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const m = f > 1 ? (v => Math.min(255, v + (255 - v) * (f - 1))) : (v => v * f);
  r = Math.round(m(r)); g = Math.round(m(g)); b = Math.round(m(b));
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

// ---- input ----------------------------------------------------------------
let MX = -1, MY = -1, HOT = [], DRAGFN = null;
function over(x, y, w, h) { return MX >= x && MX < x + w && MY >= y && MY < y + h; }
function hot(x, y, w, h, fn, drag) { HOT.push({x, y, w, h, fn, drag}); }

// Beveled button
function BTN(x, y, w, h, label, fn, o) {
  o = o || {};
  const base = o.c || K.teal, off = o.off;
  const hv = !off && over(x, y, w, h);
  R(x, y, w, h, K.blk);
  R(x + 1, y + 1, w - 2, h - 2, off ? K.g2 : (hv ? shade(base, 1.35) : base));
  R(x + 1, y + 1, w - 2, 1, shade(off ? K.g2 : base, 1.5));
  R(x + 1, y + h - 2, w - 2, 1, shade(off ? K.g2 : base, 0.65));
  const sc = o.sc || 1;
  T(label, x + w / 2, y + Math.floor((h - 7 * sc) / 2) + (hv ? 1 : 0), off ? K.g3 : (o.fg || K.dteal), {align: 'c', sc: sc});
  if (!off && fn) hot(x, y, w, h, fn);
}
// A clickable text row (hover highlight)
function ROW(x, y, w, h, label, fn, o) {
  o = o || {};
  const hv = !o.off && fn && over(x, y, w, h);
  if (hv) R(x, y, w, h, o.hv || 'rgba(255,255,255,0.45)');
  T(label, x + 3, y + Math.floor((h - 7) / 2), o.off ? K.g2 : (o.fg || K.blk));
  if (o.right) T(o.right, x + w - 3, y + Math.floor((h - 7) / 2), o.off ? K.g2 : (o.fg || K.blk), {align: 'r'});
  if (!o.off && fn) hot(x, y, w, h, fn);
}

function canvasPos(e) {
  const r = cv.getBoundingClientRect();
  MX = (e.clientX - r.left) * W / r.width;
  MY = (e.clientY - r.top) * (H + BAR) / r.height - BAR;   // playfield coordinates; the menu bar is y < 0
}
cv.addEventListener('pointermove', e => { canvasPos(e); if (DRAGFN) DRAGFN(); });
cv.addEventListener('pointerleave', () => { MX = MY = -1; });
cv.addEventListener('pointerdown', e => {
  canvasPos(e);
  if (typeof Snd !== 'undefined') Snd.init();
  for (let i = HOT.length - 1; i >= 0; i--) {
    const h = HOT[i];
    if (over(h.x, h.y, h.w, h.h)) {
      if (h.drag) { DRAGFN = h.drag; DRAGFN(); }
      else { if (typeof Snd !== 'undefined') Snd.click(); h.fn(); }
      break;
    }
  }
});
window.addEventListener('pointerup', () => { DRAGFN = null; });

function fit() {
  const s = Math.min(window.innerWidth / W, window.innerHeight / (H + BAR));
  const k = s >= 2 ? Math.floor(s) : s;
  cv.style.width = Math.floor(W * k) + 'px';
  cv.style.height = Math.floor((H + BAR) * k) + 'px';
}
window.addEventListener('resize', fit);
fit();
