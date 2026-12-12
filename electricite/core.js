// ======================================================================
//  L'ÉLECTRICITÉ — LA MASTERCLASS · moteur de rendu (canvas 1920×1080)
//  Tout est une fonction pure du temps : render(t) dessine l'image à t.
// ======================================================================
const W = 1920, H = 1080;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

const C = {
  bg: '#05080f', bg2: '#0a1124', panel: '#0d1428', line: '#1c2747',
  cyan: '#3ee8ff', blue: '#4d8dff', yel: '#ffd23f', orange: '#ff9a3c', red: '#ff4d6d',
  green: '#3dffa0', violet: '#a78bff', white: '#eef2ff', mute: '#8590b0', dim: '#3a4566', copper: '#e08a4b',
};
const COLKEY = { c: C.cyan, y: C.yel, o: C.orange, r: C.red, g: C.green, v: C.violet, b: C.blue, w: C.white, k: C.copper };
const DISP = '"Inter Display", Inter, system-ui, sans-serif';
const BODY = 'Inter, system-ui, sans-serif';
const TAU = Math.PI * 2;

// ---------- maths ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const fract = x => x - Math.floor(x);
const E = {
  lin: x => x,
  out: x => 1 - Math.pow(1 - x, 3),
  in: x => x * x * x,
  io: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  outExpo: x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x),
  ioExpo: x => x <= 0 ? 0 : x >= 1 ? 1 : x < .5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2,
  back: x => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  elastic: x => x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - .75) * (TAU / 3)) + 1,
};
// apparition : 0→1 entre t0 et t0+d, avec easing
const ap = (t, t0, d = .6, e = E.out) => e(prog(t, t0, t0 + d));
// fenêtre : monte à a, redescend à b
const win = (t, a, b, d = .5) => Math.min(ap(t, a, d), 1 - ap(t, b - d, d, E.in));
function rng(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
// interpolation par images-clés [[t, v], ...]
function kf(t, keys, e = E.io) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      return lerp(v0, v1, e(prog(t, t0, t1)));
    }
  }
  return keys[keys.length - 1][1];
}
// intégrale exacte d'une vitesse linéaire par morceaux (déplacements déterministes)
function integ(t, keys) {
  let s = 0;
  if (t <= keys[0][0]) return keys[0][1] * (t - keys[0][0]);
  for (let i = 1; i < keys.length; i++) {
    const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
    if (t <= t1) { const v = lerp(v0, v1, (t - t0) / (t1 - t0)); return s + (v0 + v) / 2 * (t - t0); }
    s += (v0 + v1) / 2 * (t1 - t0);
  }
  const last = keys[keys.length - 1];
  return s + last[1] * (t - last[0]);
}
function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function rgba(h, a) { const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; }
function mixc(h1, h2, p) {
  const a = hexRgb(h1), b = hexRgb(h2);
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], clamp(p))).toString(16).padStart(2, '0')).join('');
}

// ---------- état de dessin ----------
let ENV = 1; // opacité globale de la scène (fondus)
function A(a = 1) { ctx.globalAlpha = clamp(ENV * a); }
function font(size, w = 700, f = DISP) { ctx.font = `${w} ${size}px ${f}`; }
function T(str, x, y, size, o = {}) {
  ctx.save();
  font(size, o.w || 700, o.f || DISP);
  ctx.textAlign = o.align || 'center';
  ctx.textBaseline = o.base || 'alphabetic';
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  A(o.a ?? 1);
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.blur || 24; }
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.lw || 2; ctx.strokeText(str, x, y); }
  else { ctx.fillStyle = o.c || C.white; ctx.fillText(str, x, y); }
  ctx.restore();
}
function textW(str, size, w = 700, f = DISP, ls = 0) {
  ctx.save(); font(size, w, f); if (ls) ctx.letterSpacing = ls + 'px';
  const m = ctx.measureText(str).width; ctx.restore(); return m;
}
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); }
function fillC(x, y, r, col, a = 1) { A(a); ctx.fillStyle = col; circle(x, y, r); ctx.fill(); }
function strokeC(x, y, r, col, lw = 2, a = 1) { A(a); ctx.strokeStyle = col; ctx.lineWidth = lw; circle(x, y, r); ctx.stroke(); }
function line(x1, y1, x2, y2, col, lw = 2, a = 1) {
  A(a); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
// trait lumineux (3 passes, sans shadowBlur)
function glowPath(pathFn, col, lw = 3, a = 1, spread = 1) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col;
  pathFn(); A(a * .07); ctx.lineWidth = lw * 7 * spread; ctx.stroke();
  A(a * .18); ctx.lineWidth = lw * 3 * spread; ctx.stroke();
  A(a); ctx.lineWidth = lw; ctx.stroke();
  ctx.restore();
}
function glowLine(x1, y1, x2, y2, col, lw = 3, a = 1) {
  glowPath(() => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }, col, lw, a);
}
// lueur radiale
function halo(x, y, r, col, a = 1) {
  if (r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, .55)); g.addColorStop(.35, rgba(col, .18)); g.addColorStop(1, rgba(col, 0));
  A(a); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------- sprites (particules lumineuses, rapides) ----------
const SPR = {};
function sprite(col, r) {
  const k = col + r; if (SPR[k]) return SPR[k];
  const s = Math.ceil(r * 5), c = document.createElement('canvas'); c.width = c.height = s * 2;
  const g = c.getContext('2d'), gr = g.createRadialGradient(s, s, 0, s, s, s);
  gr.addColorStop(0, rgba(col, .9)); gr.addColorStop(.18, rgba(col, .45)); gr.addColorStop(.45, rgba(col, .12)); gr.addColorStop(1, rgba(col, 0));
  g.fillStyle = gr; g.fillRect(0, 0, s * 2, s * 2);
  g.fillStyle = col; g.beginPath(); g.arc(s, s, r, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(s - r * .25, s - r * .25, r * .45, 0, TAU); g.fill();
  return (SPR[k] = c);
}
function dot(x, y, r, col, a = 1) { const s = sprite(col, r); A(a); ctx.drawImage(s, x - s.width / 2, y - s.height / 2); }
// électron : point cyan + signe −
function electron(x, y, r = 8, a = 1, sign = true, col = C.cyan) {
  dot(x, y, r, col, a);
  if (sign && r >= 7) { A(a); ctx.strokeStyle = '#06323a'; ctx.lineWidth = Math.max(1.5, r * .22); ctx.beginPath(); ctx.moveTo(x - r * .45, y); ctx.lineTo(x + r * .45, y); ctx.stroke(); }
}
function proton(x, y, r = 16, a = 1) {
  const g = ctx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
  g.addColorStop(0, '#ffb3a1'); g.addColorStop(1, '#e0394f');
  A(a); ctx.fillStyle = g; circle(x, y, r); ctx.fill();
  A(a); ctx.strokeStyle = '#5a0d1c'; ctx.lineWidth = r * .16; ctx.beginPath();
  ctx.moveTo(x - r * .42, y); ctx.lineTo(x + r * .42, y); ctx.moveTo(x, y - r * .42); ctx.lineTo(x, y + r * .42); ctx.stroke();
}
function neutron(x, y, r = 16, a = 1) {
  const g = ctx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
  g.addColorStop(0, '#d5dbef'); g.addColorStop(1, '#5c6788');
  A(a); ctx.fillStyle = g; circle(x, y, r); ctx.fill();
}

// ---------- composants UI ----------
function pill(x, y, text, col, a = 1, size = 24, align = 'center') {
  if (a <= 0) return;
  const w = textW(text, size, 600, BODY) + size * 1.6, h = size * 1.7;
  const x0 = align === 'center' ? x - w / 2 : align === 'left' ? x : x - w;
  A(a * .9); ctx.fillStyle = rgba(col, .12); rrect(x0, y - h / 2, w, h, h / 2); ctx.fill();
  A(a); ctx.strokeStyle = rgba(col, .7); ctx.lineWidth = 1.5; rrect(x0, y - h / 2, w, h, h / 2); ctx.stroke();
  T(text, x0 + w / 2, y + size * .36, size, { w: 600, f: BODY, c: col, a });
}
// étiquette avec trait de rappel
function callout(px, py, lx, ly, title, sub, col, p, align = 'left') {
  if (p <= 0) return;
  const q = E.out(clamp(p * 1.6)), r = E.out(prog(p, .35, 1));
  fillC(px, py, 6, col, q); strokeC(px, py, 13 * q, col, 1.5, q * .6);
  const ex = lerp(px, lx, q), ey = lerp(py, ly, q);
  line(px, py, ex, ey, col, 1.5, .8 * q);
  const dir = align === 'left' ? 1 : -1;
  line(lx, ly, lx + dir * 40 * r, ly, col, 1.5, .8 * r);
  T(title, lx + dir * 52, ly + 9, 30, { w: 700, c: col, a: r, align });
  if (sub) T(sub, lx + dir * 52, ly + 44, 22, { w: 500, f: BODY, c: C.mute, a: r, align });
}
// carte d'unité : symbole, grandeur, unité
function unitCard(cx, cy, p, o) {
  if (p <= 0) return;
  const w = o.w || 640, h = 190, s = E.back(clamp(p));
  ctx.save(); ctx.translate(cx, cy); ctx.scale(lerp(.85, 1, s), lerp(.85, 1, s)); ctx.translate(-cx, -cy);
  const x = cx - w / 2, y = cy - h / 2;
  A(p * .92); ctx.fillStyle = '#0b1226'; rrect(x, y, w, h, 28); ctx.fill();
  A(p); ctx.strokeStyle = rgba(o.col, .55); ctx.lineWidth = 2; rrect(x, y, w, h, 28); ctx.stroke();
  halo(x + 105, cy, 150, o.col, p * .6);
  strokeC(x + 105, cy, 62, o.col, 3, p);
  T(o.sym, x + 105, cy + 34, 92, { w: 900, c: o.col, a: p });
  T(o.name, x + 200, cy - 18, 46, { w: 800, a: p, align: 'left', ls: 2 });
  T(o.unit, x + 200, cy + 32, 28, { w: 500, f: BODY, c: C.mute, a: p, align: 'left' });
  ctx.restore();
}
// texte révélé mot à mot
function wordsIn(str, x, y, size, t, t0, o = {}) {
  const words = str.split(' '), sp = size * .28;
  const ws = words.map(w => textW(w, size, o.w || 800, o.f || DISP, o.ls || 0));
  const total = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  let cx = o.align === 'left' ? x : x - total / 2;
  words.forEach((w, i) => {
    const p = ap(t, t0 + i * (o.stag || .08), o.d || .6);
    if (p > 0) {
      ctx.save(); ctx.translate(0, (1 - p) * size * .45);
      T(w, cx, y, size, { ...o, align: 'left', a: (o.a ?? 1) * p });
      ctx.restore();
    }
    cx += ws[i] + sp;
  });
  return total;
}
// flèche
function arrow(x1, y1, x2, y2, col, lw = 3, a = 1, head = 14) {
  line(x1, y1, x2, y2, col, lw, a);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  A(a); ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(x2 + Math.cos(ang) * 4, y2 + Math.sin(ang) * 4);
  ctx.lineTo(x2 - Math.cos(ang - .45) * head, y2 - Math.sin(ang - .45) * head);
  ctx.lineTo(x2 - Math.cos(ang + .45) * head, y2 - Math.sin(ang + .45) * head);
  ctx.closePath(); ctx.fill();
}
// point le long d'une polyligne (longueur paramétrée, boucle possible)
function polyLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
function polyAt(pts, s) {
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (s <= d) { const p = d ? s / d : 0; return [lerp(pts[i - 1][0], pts[i][0], p), lerp(pts[i - 1][1], pts[i][1], p)]; }
    s -= d;
  }
  return pts[pts.length - 1].slice();
}
function polyPath(pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); }
// tracé partiel (révélation d'un chemin)
function polyPart(pts, p) {
  const L = polyLen(pts) * clamp(p); const out = [pts[0]]; let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + d >= L) { const q = d ? (L - acc) / d : 0; out.push([lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)]); return out; }
    acc += d; out.push(pts[i]);
  }
  return out;
}
// éclair procédural
function bolt(x1, y1, x2, y2, seed, rough = 80, depth = 6) {
  const r = rng(seed); let pts = [[x1, y1], [x2, y2]];
  for (let d = 0; d < depth; d++) {
    const np = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], mx = (ax + bx) / 2, my = (ay + by) / 2;
      const nx = -(by - ay), ny = bx - ax, nl = Math.hypot(nx, ny) || 1, off = (r() - .5) * rough / Math.pow(1.75, d);
      np.push([mx + nx / nl * off, my + ny / nl * off], pts[i]);
    }
    pts = np;
  }
  return pts;
}

// ---------- icônes (traits, boîte 100×100 centrée) ----------
function icon(name, x, y, s, col, a = 1, t = 0, lw = 3.2) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw * 100 / s * (s / 100) * 1.0;
  ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; A(a);
  const P = () => ctx.beginPath(), S = () => ctx.stroke();
  switch (name) {
    case 'bulb':
      P(); ctx.arc(0, -14, 30, Math.PI * .78, Math.PI * .22); ctx.lineTo(13, 16); ctx.lineTo(-13, 16); ctx.closePath(); S();
      P(); ctx.moveTo(-12, 24); ctx.lineTo(12, 24); ctx.moveTo(-9, 32); ctx.lineTo(9, 32); S();
      P(); ctx.moveTo(-8, 14); ctx.lineTo(-8, -8); ctx.lineTo(-4, -16); ctx.lineTo(0, -8); ctx.lineTo(4, -16); ctx.lineTo(8, -8); ctx.lineTo(8, 14); S(); break;
    case 'phone':
      rrect(-24, -44, 48, 88, 9); S(); P(); ctx.moveTo(-7, 34); ctx.lineTo(7, 34); S(); P(); ctx.moveTo(-6, -36); ctx.lineTo(6, -36); S(); break;
    case 'fridge':
      rrect(-27, -46, 54, 92, 7); S(); P(); ctx.moveTo(-27, -10); ctx.lineTo(27, -10); ctx.moveTo(-17, -32); ctx.lineTo(-17, -20); ctx.moveTo(-17, 2); ctx.lineTo(-17, 22); S(); break;
    case 'train':
      rrect(-34, -40, 68, 66, 16); S(); rrect(-24, -30, 48, 22, 5); S();
      fillC(-18, 12, 4, col, a); fillC(18, 12, 4, col, a); A(a);
      P(); ctx.moveTo(-22, 26); ctx.lineTo(-32, 42); ctx.moveTo(22, 26); ctx.lineTo(32, 42); ctx.moveTo(-26, 36); ctx.lineTo(26, 36); S(); break;
    case 'laptop':
      rrect(-36, -32, 72, 48, 5); S(); P(); ctx.moveTo(-46, 24); ctx.lineTo(46, 24); ctx.lineTo(40, 32); ctx.lineTo(-40, 32); ctx.closePath(); S(); break;
    case 'house':
      P(); ctx.moveTo(-44, -2); ctx.lineTo(0, -40); ctx.lineTo(44, -2); S(); P(); ctx.moveTo(-32, -10); ctx.lineTo(-32, 40); ctx.lineTo(32, 40); ctx.lineTo(32, -10); S();
      rrect(-9, 14, 18, 26, 3); S(); break;
    case 'kettle':
      P(); ctx.moveTo(-26, 34); ctx.lineTo(-22, -16); ctx.quadraticCurveTo(-20, -26, -8, -26); ctx.lineTo(10, -26); ctx.quadraticCurveTo(22, -26, 24, -16); ctx.lineTo(28, 34); ctx.closePath(); S();
      P(); ctx.moveTo(24, -10); ctx.quadraticCurveTo(44, -8, 38, 20); S(); P(); ctx.moveTo(-22, -6); ctx.lineTo(-38, -22); S(); P(); ctx.moveTo(-6, -26); ctx.lineTo(-6, -32); ctx.lineTo(8, -32); ctx.lineTo(8, -26); S(); break;
    case 'tv':
      rrect(-46, -34, 92, 58, 5); S(); P(); ctx.moveTo(-16, 38); ctx.lineTo(16, 38); ctx.moveTo(0, 24); ctx.lineTo(0, 38); S(); break;
    case 'oven':
      rrect(-42, -38, 84, 76, 6); S(); rrect(-30, -12, 60, 38, 4); S();
      for (let i = 0; i < 4; i++) { P(); ctx.arc(-24 + i * 16, -26, 4, 0, TAU); S(); } break;
    case 'box':
      rrect(-42, -8, 84, 34, 6); S(); P(); ctx.moveTo(-26, -8); ctx.lineTo(-30, -36); ctx.moveTo(26, -8); ctx.lineTo(30, -36); S();
      fillC(-24, 9, 3.5, col, a); fillC(-12, 9, 3.5, col, a); fillC(0, 9, 3.5, col, a); break;
    case 'plug':
      P(); ctx.arc(0, 0, 40, 0, TAU); S(); P(); ctx.arc(0, 0, 26, 0, TAU); S(); fillC(-11, 0, 5, col, a); fillC(11, 0, 5, col, a); A(a); break;
    case 'battery':
      rrect(-20, -36, 40, 76, 6); S(); P(); ctx.moveTo(-8, -42); ctx.lineTo(8, -42); S();
      P(); ctx.moveTo(0, -20); ctx.lineTo(0, -6); ctx.moveTo(-7, -13); ctx.lineTo(7, -13); ctx.moveTo(-7, 20); ctx.lineTo(7, 20); S(); break;
    case 'heater':
      for (let i = 0; i < 5; i++) { rrect(-40 + i * 16.5, -30, 13, 60, 6); S(); }
      P(); ctx.moveTo(-44, 38); ctx.lineTo(44, 38); S(); break;
    case 'toaster':
      rrect(-40, -22, 80, 56, 14); S(); P(); ctx.moveTo(-20, -22); ctx.lineTo(-20, -40); ctx.lineTo(-4, -40); ctx.lineTo(-4, -22); ctx.moveTo(4, -22); ctx.lineTo(4, -40); ctx.lineTo(20, -40); ctx.lineTo(20, -22); S();
      P(); ctx.moveTo(40, 0); ctx.lineTo(48, 0); S(); break;
    case 'hair':
      rrect(-40, -26, 56, 32, 14); S(); P(); ctx.moveTo(16, -18); ctx.lineTo(42, -22); ctx.lineTo(42, -2); ctx.lineTo(16, -6); S();
      P(); ctx.moveTo(-26, 6); ctx.lineTo(-20, 40); ctx.lineTo(-8, 40); ctx.lineTo(-10, 6); S(); break;
    case 'chip':
      rrect(-26, -26, 52, 52, 6); S(); rrect(-12, -12, 24, 24, 3); S();
      for (let i = -1; i <= 1; i++) { P(); ctx.moveTo(i * 13, -26); ctx.lineTo(i * 13, -38); ctx.moveTo(i * 13, 26); ctx.lineTo(i * 13, 38); ctx.moveTo(-26, i * 13); ctx.lineTo(-38, i * 13); ctx.moveTo(26, i * 13); ctx.lineTo(38, i * 13); S(); } break;
    case 'fan': {
      P(); ctx.arc(0, 0, 42, 0, TAU); S(); fillC(0, 0, 6, col, a); A(a);
      for (let i = 0; i < 3; i++) { const g = t + i * TAU / 3; P(); ctx.ellipse(Math.cos(g) * 20, Math.sin(g) * 20, 17, 8, g, 0, TAU); S(); } break; }
    case 'tower':
      P(); ctx.moveTo(-34, 40); ctx.quadraticCurveTo(-12, 0, -24, -36); ctx.lineTo(24, -36); ctx.quadraticCurveTo(12, 0, 34, 40); ctx.closePath(); S(); break;
    case 'dam':
      P(); ctx.moveTo(-44, 40); ctx.lineTo(-10, -36); ctx.lineTo(6, -36); ctx.lineTo(16, 40); S();
      for (let i = 0; i < 3; i++) { P(); ctx.moveTo(-44 + i * 8, -14 + i * 16); for (let k = 0; k < 3; k++) ctx.quadraticCurveTo(-40 + i * 8 + k * 10 - 5, -18 + i * 16, -40 + i * 8 + k * 10, -14 + i * 16); } break;
    case 'wind': {
      P(); ctx.moveTo(-3, -18); ctx.lineTo(-6, 44); ctx.lineTo(6, 44); ctx.lineTo(3, -18); S(); fillC(0, -20, 5, col, a); A(a);
      for (let i = 0; i < 3; i++) { const g = t + i * TAU / 3; P(); ctx.moveTo(0, -20); ctx.lineTo(Math.cos(g) * 44, -20 + Math.sin(g) * 44); S(); } break; }
    case 'sun':
      P(); ctx.arc(0, 0, 16, 0, TAU); S();
      for (let i = 0; i < 8; i++) { const g = i * TAU / 8 + t * .3; P(); ctx.moveTo(Math.cos(g) * 26, Math.sin(g) * 26); ctx.lineTo(Math.cos(g) * 38, Math.sin(g) * 38); S(); } break;
    case 'solar':
      P(); ctx.moveTo(-40, 14); ctx.lineTo(-24, -26); ctx.lineTo(40, -26); ctx.lineTo(24, 14); ctx.closePath(); S();
      P(); ctx.moveTo(-32, -6); ctx.lineTo(32, -6); ctx.moveTo(-3, -26); ctx.lineTo(-11, 14); ctx.moveTo(19, -26); ctx.lineTo(9, 14); ctx.moveTo(-25, -26); ctx.lineTo(-31, 14); S();
      P(); ctx.moveTo(0, 14); ctx.lineTo(0, 36); ctx.moveTo(-16, 36); ctx.lineTo(16, 36); S(); break;
    case 'drop':
      P(); ctx.moveTo(0, -40); ctx.bezierCurveTo(20, -14, 30, 2, 30, 14); ctx.arc(0, 14, 30, 0, Math.PI); ctx.bezierCurveTo(-30, 2, -20, -14, 0, -40); S(); break;
    case 'heart':
      P(); ctx.moveTo(0, 34); ctx.bezierCurveTo(-46, 4, -36, -36, 0, -16); ctx.bezierCurveTo(36, -36, 46, 4, 0, 34); S(); break;
    case 'switch':
      rrect(-30, -40, 60, 80, 10); S(); rrect(-14, -24, 28, 48, 5); S(); break;
    case 'pylon':
      P(); ctx.moveTo(-22, 44); ctx.lineTo(-6, -40); ctx.lineTo(6, -40); ctx.lineTo(22, 44); ctx.moveTo(-30, -24); ctx.lineTo(30, -24); ctx.moveTo(-22, -6); ctx.lineTo(22, -6);
      ctx.moveTo(-15, 14); ctx.lineTo(15, 14); ctx.moveTo(-15, 14); ctx.lineTo(9, -6); ctx.moveTo(15, 14); ctx.lineTo(-9, -6); S(); break;
    case 'meter':
      rrect(-32, -42, 64, 84, 10); S(); rrect(-20, -28, 40, 18, 3); S(); fillC(0, 14, 6, col, a); break;
    case 'panel':
      rrect(-40, -40, 80, 80, 6); S(); for (let i = 0; i < 4; i++) { rrect(-30 + i * 16, -16, 12, 32, 2); S(); } break;
    case 'factory':
      P(); ctx.moveTo(-44, 40); ctx.lineTo(-44, -4); ctx.lineTo(-22, 8); ctx.lineTo(-22, -4); ctx.lineTo(0, 8); ctx.lineTo(0, -4); ctx.lineTo(22, 8); ctx.lineTo(22, -40); ctx.lineTo(36, -40); ctx.lineTo(36, 40); ctx.closePath(); S(); break;
    case 'warn':
      P(); ctx.moveTo(0, -40); ctx.lineTo(44, 36); ctx.lineTo(-44, 36); ctx.closePath(); S(); P(); ctx.moveTo(4, -16); ctx.lineTo(-8, 6); ctx.lineTo(6, 6); ctx.lineTo(-4, 26); S(); break;
    case 'bolt':
      P(); ctx.moveTo(8, -42); ctx.lineTo(-22, 6); ctx.lineTo(0, 6); ctx.lineTo(-8, 42); ctx.lineTo(22, -8); ctx.lineTo(0, -8); ctx.closePath(); ctx.fill(); break;
  }
  ctx.restore();
}

// ======================================================================
//  TIMELINE
// ======================================================================
const SCENES = [];
let TOTAL = 0;
const CHAPTERS = [];
function scene(o) { SCENES.push(o); }
const NUMW = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze'];
function chapterCard(num, title, sub, col) { scene({ card: true, num, title, sub, col, dur: 3.8, chap: num, chapTitle: title, vo: [[.65, `Chapitre ${NUMW[+num]}. ${title}.`]] }); }

// Déformation temporelle : chaque légende dure au moins le temps de sa voix off.
// sc.vdur = durée « visuelle » d'origine, sc.dur = durée réelle ; sc.warp = [[visuel, réel], ...]
function buildWarp(sc, voice) {
  sc.vdur = sc.dur;
  const pts = [[0, 0]];
  let v = 0, r = 0;
  if (voice && sc.caps) {
    sc.caps.forEach((c, k) => {
      if (c[0] > v) { r += c[0] - v; v = c[0]; pts.push([v, r]); }
      const need = (voice.caps[k] || 0) + .6;
      r += Math.max(c[1] - c[0], need); v = c[1]; pts.push([v, r]);
    });
  }
  r += sc.vdur - v; pts.push([sc.vdur, r]);
  sc.warp = pts; sc.dur = r;
}
function warpV(sc, rt) { // réel → visuel
  const w = sc.warp;
  for (let i = 1; i < w.length; i++) if (rt <= w[i][1]) return lerp(w[i - 1][0], w[i][0], (rt - w[i - 1][1]) / ((w[i][1] - w[i - 1][1]) || 1));
  return sc.vdur;
}
function buildTimeline() {
  let s = 0;
  let cur = null;
  SCENES.forEach((sc, i) => buildWarp(sc, window.VOICE && window.VOICE[i]));
  for (const sc of SCENES) {
    sc.start = s; s += sc.dur;
    if (sc.card) { cur = { num: sc.num, title: sc.chapTitle, col: sc.col, start: sc.start }; CHAPTERS.push(cur); }
    sc.chapter = cur;
  }
  TOTAL = s;
  for (let i = 0; i < CHAPTERS.length; i++) CHAPTERS[i].end = i + 1 < CHAPTERS.length ? CHAPTERS[i + 1].start : TOTAL;
  // le récap et l'outro n'appartiennent à aucun chapitre
  for (const sc of SCENES) if (sc.noChap) sc.chapter = null;
  const recap = SCENES.find(sc => sc.noChap);
  if (recap && CHAPTERS.length) CHAPTERS[CHAPTERS.length - 1].end = recap.start;
}

// ---------- légendes (la « voix off » écrite) ----------
function parseCap(str) {
  const out = []; const re = /\{(\w):([^}]+)\}|[^\s{]+/g; let m;
  while ((m = re.exec(str))) {
    const glue = m.index > 0 && !/\s/.test(str[m.index - 1]);
    out.push({ w: m[1] ? m[2] : m[0], c: m[1] ? COLKEY[m[1]] : null, glue });
  }
  return out;
}
const CAP_SIZE = 40;
function drawCaption(text, lt, dur) {
  const words = parseCap(text);
  const sp = CAP_SIZE * .27, maxW = 1520;
  const ws = words.map(w => textW(w.w, CAP_SIZE, w.c ? 700 : 500, BODY));
  const gap = i => (words[i + 1] && words[i + 1].glue) ? (words[i].c || words[i + 1].c ? 7 : 0) : sp;
  // on ne coupe jamais avant un mot « collé »
  const lines = [[]]; let lw = 0;
  words.forEach((w, i) => {
    if (!w.glue && lw + ws[i] > maxW && lines[lines.length - 1].length) { lines.push([]); lw = 0; }
    lines[lines.length - 1].push(i); lw += ws[i] + gap(i);
  });
  const out = 1 - ap(lt, dur - .35, .35, E.in);
  const lh = CAP_SIZE * 1.32, y0 = 1000 - (lines.length - 1) * lh;
  let k = 0;
  lines.forEach((ln, li) => {
    const tw = ln.reduce((a, i, k) => a + ws[i] + (k < ln.length - 1 ? gap(i) : 0), 0);
    let x = W / 2 - tw / 2;
    ln.forEach(i => {
      const p = ap(lt, k * .035, .45) * out; k++;
      if (p > 0) {
        const w = words[i];
        ctx.save(); ctx.translate(0, (1 - p) * 14);
        if (w.c) {
          A(p * .16); ctx.fillStyle = w.c; rrect(x - 6, y0 + li * lh - CAP_SIZE * .86, ws[i] + 12, CAP_SIZE * 1.12, 8); ctx.fill();
        }
        T(w.w, x, y0 + li * lh, CAP_SIZE, { w: w.c ? 700 : 500, f: BODY, c: w.c || C.white, a: p, align: 'left' });
        ctx.restore();
      }
      x += ws[i] + gap(i);
    });
  });
}

// ---------- fond, HUD, grain ----------
const grainCv = document.createElement('canvas'); grainCv.width = grainCv.height = 256;
(() => { const g = grainCv.getContext('2d'), d = g.createImageData(256, 256), r = rng(11);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 16; }
  g.putImageData(d, 0, 0); })();
const grainPat = ctx.createPattern(grainCv, 'repeat');
const STARS = (() => { const r = rng(5), a = []; for (let i = 0; i < 90; i++) a.push([r() * W, r() * H, .5 + r() * 1.6, r() * TAU, .2 + r() * .8]); return a; })();

function drawBG(t, tint) {
  ENV = 1;
  ctx.globalAlpha = 1; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W / 2, H * .42, 50, W / 2, H * .5, W * .75);
  g.addColorStop(0, rgba(tint || '#16244d', .55)); g.addColorStop(1, 'rgba(5,8,15,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // grille de points
  const sp = 48, off = (t * 8) % sp;
  ctx.fillStyle = 'rgba(120,150,255,.07)';
  for (let x = -sp + off; x < W + sp; x += sp) for (let y = 12; y < H; y += sp) ctx.fillRect(x, y, 2, 2);
  // poussière lumineuse
  for (const [x, y, r, ph, sp2] of STARS) {
    const yy = (y - t * 6 * sp2 + H * 10) % H;
    ctx.globalAlpha = .12 + .1 * Math.sin(t * sp2 + ph); ctx.fillStyle = '#9fc4ff';
    ctx.beginPath(); ctx.arc(x + Math.sin(t * .2 + ph) * 20, yy, r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawOverlay(t) {
  ctx.globalAlpha = 1;
  const v = ctx.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  // grain fixe (un grain animé rend la vidéo incompressible)
  ctx.fillStyle = grainPat; ctx.fillRect(0, 0, W, H);
}
function drawCaptionBand(a) {
  if (a <= 0) return;
  const g = ctx.createLinearGradient(0, 860, 0, H);
  g.addColorStop(0, 'rgba(3,5,10,0)'); g.addColorStop(.45, 'rgba(3,5,10,.72)'); g.addColorStop(1, 'rgba(3,5,10,.9)');
  ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(0, 860, W, H - 860); ctx.globalAlpha = 1;
}
function drawHUD(t, sc) {
  const first = CHAPTERS[0].start, a = prog(t, first - .5, first + .5) * (1 - prog(t, TOTAL - 14.5, TOTAL - 13.5));
  if (a <= 0) return;
  ENV = 1;
  // marque en haut à droite
  T("L'ÉLECTRICITÉ", W - 60, 66, 20, { w: 800, a: a * .85, align: 'right', ls: 4 });
  T('MASTERCLASS', W - 60, 92, 15, { w: 600, f: BODY, c: C.mute, a: a * .8, align: 'right', ls: 5 });
  icon('bolt', W - 60 - textW("L'ÉLECTRICITÉ", 20, 800, DISP, 4) - 26, 59, 26, C.yel, a);
  // chapitre en cours
  const ch = sc.chapter;
  if (ch && !sc.card) {
    const p = ap(t - sc.start, .2, .7) * a;
    A(p); ctx.fillStyle = ch.col; ctx.fillRect(60, 46, 4, 52);
    T('CHAPITRE ' + ch.num, 80, 66, 15, { w: 700, f: BODY, c: ch.col, a: p, align: 'left', ls: 4 });
    T(ch.title.toUpperCase(), 80, 96, 26, { w: 800, a: p, align: 'left', ls: 1.5 });
  } else if (sc.noChap && sc.hudLabel) {
    const p = ap(t - sc.start, .2, .7) * a;
    A(p); ctx.fillStyle = C.yel; ctx.fillRect(60, 46, 4, 52);
    T(sc.hudLabel, 80, 84, 26, { w: 800, a: p, align: 'left', ls: 1.5 });
  }
  // barre de progression segmentée
  const y = 1062, x0 = 60, x1 = W - 60, span = TOTAL;
  A(a * .5); ctx.fillStyle = '#1a2340'; ctx.fillRect(x0, y, x1 - x0, 3);
  CHAPTERS.forEach(c => {
    const sx = lerp(x0, x1, c.start / span), ex = lerp(x0, x1, c.end / span);
    const f = clamp((t - c.start) / (c.end - c.start));
    A(a * .9); ctx.fillStyle = c.col; ctx.fillRect(sx + 2, y, (ex - sx - 4) * f, 3);
    A(a * .6); ctx.fillStyle = '#05080f'; ctx.fillRect(sx - 1, y - 1, 3, 5);
  });
}

// carte de chapitre
function drawCard(lt, sc) {
  const d = sc.vdur, out = ap(lt, d - .55, .55, E.in);
  const col = sc.col;
  // balayage lumineux
  const sw = ap(lt, 0, .9, E.ioExpo);
  if (sw > 0 && sw < 1) {
    const x = lerp(-200, W + 200, sw);
    glowLine(x - 600, 540, x, 540, col, 3, (1 - sw) + .2);
    dot(x, 540, 10, col, 1);
  }
  ctx.save(); ctx.translate(-out * 160, 0);
  const a = 1 - out;
  // numéro géant
  const np = ap(lt, .25, .9, E.outExpo);
  ctx.save(); ctx.translate(0, (1 - np) * 80);
  T(sc.num, 640, 690, 380, { w: 900, stroke: rgba(col, .9), lw: 3, a: a * np, align: 'right' });
  ctx.save(); ctx.beginPath(); const fh = 300 * ap(lt, .7, 1.4, E.io); ctx.rect(0, 690 - fh, W, fh); ctx.clip();
  T(sc.num, 640, 690, 380, { w: 900, c: col, a: a * np * .95, align: 'right', glow: col, blur: 40 });
  ctx.restore(); ctx.restore();
  // barre verticale
  const bp = ap(lt, .45, .7);
  A(a); ctx.fillStyle = col; ctx.fillRect(712, 540 - 150 * bp, 5, 300 * bp);
  T('CHAPITRE ' + sc.num, 770, 432, 24, { w: 700, f: BODY, c: col, a: a * ap(lt, .6, .5), align: 'left', ls: 8 });
  wordsIn(sc.title, 766, 560, 112, lt, .7, { align: 'left', w: 900, a, stag: .1 });
  T(sc.sub, 770, 640, 36, { w: 500, f: BODY, c: C.mute, a: a * ap(lt, 1.3, .6), align: 'left' });
  ctx.restore();
}

// ---------- rendu ----------
let CUR = null;
function sceneAt(t) {
  for (const sc of SCENES) if (t < sc.start + sc.dur) return sc;
  return SCENES[SCENES.length - 1];
}
function render(t) {
  t = clamp(t, 0, TOTAL - 1e-3);
  const sc = sceneAt(t), lt = warpV(sc, t - sc.start);
  CUR = sc;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawBG(t, sc.tint);
  // fondu enchaîné doux en entrée / sortie de scène
  const fin = sc.noFadeIn ? 1 : ap(lt, 0, .5), fout = sc.noFadeOut ? 1 : 1 - ap(lt, sc.vdur - .45, .45, E.in);
  ENV = Math.min(fin, fout);
  ctx.save();
  const z = 1 + (1 - fin) * .025 - (1 - fout) * .02;
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  if (sc.card) drawCard(lt, sc); else sc.draw(lt, sc);
  ctx.restore();
  ENV = 1; ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  // légendes
  const cap = (sc.caps || []).find(c => lt >= c[0] && lt < c[1]);
  const bandA = (sc.caps && sc.caps.length) ? 1 : 0;
  drawCaptionBand(bandA * Math.min(ap(lt, 0, .4), 1 - ap(lt, sc.vdur - .4, .4)));
  if (cap) drawCaption(cap[2], lt - cap[0], cap[1] - cap[0]);
  drawHUD(t, sc);
  drawOverlay(t);
}
