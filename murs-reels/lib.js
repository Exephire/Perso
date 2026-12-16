// Fonctions partagées des vidéos « Les murs expliqués » (extraites de reel.html).
const W = 1080, H = 1920;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const params = new URLSearchParams(location.search);
if (params.has('capture')) document.body.classList.add('capture');
/* ---------- utilitaires ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const easeInOut = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const easeBack = k => { k = clamp(k); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

let TL, S = {}, E = {}, words = [], chunks = [];
const events = [];   // pour la bande-son : {t, type}

/* Temps d'un mot : W('found', 'fondations') */
function Wd(scene, frag, n = 0) {
  const ln = TL.lines.find(l => l.scene === scene);
  if (!ln) { (window.MISSES = window.MISSES || []).push(scene); return 0; }
  const hits = ln.words.filter(w => w.w.toLowerCase().includes(frag.toLowerCase()));
  if (!hits.length) (window.MISSES = window.MISSES || []).push(scene + ':' + frag);
  return (hits[n] || hits[0] || ln.words[0]).t0;
}

/* Timeline : début/fin des scènes et découpe des sous-titres (2 à 4 mots) */
function setupTimeline(tl) {
  TL = tl;
  TL.lines.forEach((l, i) => {
    S[l.scene] = l.start;
    E[l.scene] = (TL.lines[i + 1] ? TL.lines[i + 1].start : TL.duration);
    l.words.forEach(w => words.push(w));
  });
  // découpe des sous-titres : 2 à 4 mots, coupure à la ponctuation
  TL.lines.forEach(l => {
    let cur = [];
    const flush = () => { if (cur.length) chunks.push({ words: cur, line: l }); cur = []; };
    l.words.forEach((w, i) => {
      cur.push(w);
      const len = cur.map(x => x.w).join(' ').length;
      const next = l.words[i + 1];
      if (/[,:;.?!…]$/.test(w.w) || cur.length >= 4 || len > 16 || (next && next.w.length > 9 && len > 10)) flush();
    });
    flush();
  });
  chunks.forEach((c, i) => {
    c.t0 = c.words[0].t0 - 0.04;
    const nx = chunks[i + 1];
    c.t1 = nx && nx.line === c.line ? nx.words[0].t0 - 0.04 : c.line.end + 0.12;
  });
}
/* ---------- fond : studio sombre, lueur orange, bokeh ---------- */
const bokeh = (() => { const r = rng(7); return Array.from({ length: 18 }, () => ({ x: r() * W, y: r() * H, r: 30 + r() * 110, a: 0.06 + r() * 0.16, s: r() * 6.28, c: r() < .75 ? '255,140,40' : '255,200,90' })); })();
function background(t, glowY = 1180, hue = '255,110,30') {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1c1511'); g.addColorStop(1, '#0b0907');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const rg = ctx.createRadialGradient(W / 2, glowY, 40, W / 2, glowY, 900);
  rg.addColorStop(0, `rgba(${hue},0.42)`); rg.addColorStop(0.45, `rgba(${hue},0.12)`); rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  for (const b of bokeh) {
    const x = b.x + Math.sin(t * 0.3 + b.s) * 40, y = b.y + Math.cos(t * 0.25 + b.s) * 30;
    const bg = ctx.createRadialGradient(x, y, 0, x, y, b.r);
    bg.addColorStop(0, `rgba(${b.c},${b.a})`); bg.addColorStop(0.7, `rgba(${b.c},${b.a * 0.6})`); bg.addColorStop(1, `rgba(${b.c},0)`);
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y, b.r, 0, 7); ctx.fill();
  }
}
function vignette() {
  const v = ctx.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1250);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

/* ---------- objets « 3D » : dégradé + reflet + ombre ---------- */
function chunky(x, y, w, h, c1, c2, r = 8, shadow = true) {
  ctx.save();
  if (shadow) { ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; }
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; rr(x, y, w, h, r); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.28; ctx.fillStyle = '#fff';
  rr(x + 4, y + 3, w - 8, Math.min(10, h * 0.25), r); ctx.fill(); ctx.restore();
}

/* ---------- le gecko (mascotte originale) ---------- */
function gecko(x, y, rot, s, t, opts = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const OUT = '#14240c', lw = 7;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const sway = Math.sin(t * 3) * 0.25, step = Math.sin(t * 9) * (opts.walk ? 1 : 0.15);
  // queue
  ctx.strokeStyle = OUT; ctx.lineWidth = 30 + lw;
  const tail = () => { ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(10 + sway * 40, 110, 70 + sway * 60, 120, 60 + sway * 50, 160); ctx.stroke(); };
  tail(); ctx.strokeStyle = '#7fd04a'; ctx.lineWidth = 30; tail();
  // pattes
  const leg = (sx, sy, dir, ph) => {
    const k = Math.sin(ph) * 10;
    const fx = sx + dir * 48, fy = sy + (sy < 0 ? -22 : 26) + k;
    ctx.strokeStyle = OUT; ctx.lineWidth = 18 + lw; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.strokeStyle = '#7fd04a'; ctx.lineWidth = 18; ctx.stroke();
    for (let i = -1; i <= 1; i++) { const a = (sy < 0 ? -Math.PI / 2 : Math.PI / 2) + dir * (0.9 + i * 0.6) * (sy < 0 ? -1 : 1);
      const tx = fx + Math.cos(a) * 16 * dir * 0 + Math.cos(a) * 18, ty = fy + Math.sin(a) * 18;
      ctx.fillStyle = OUT; ctx.beginPath(); ctx.arc(tx, ty, 10, 0, 7); ctx.fill();
      ctx.fillStyle = '#b6f07c'; ctx.beginPath(); ctx.arc(tx, ty, 6.5, 0, 7); ctx.fill(); }
  };
  leg(-26, -22, -1, t * 9); leg(26, -22, 1, t * 9 + Math.PI); leg(-24, 30, -1, t * 9 + Math.PI); leg(24, 30, 1, t * 9);
  // corps
  ctx.fillStyle = '#7fd04a'; ctx.strokeStyle = OUT; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.ellipse(0, 4, 38, 62, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5aa834'; for (const [px, py, pr] of [[-12, -10, 8], [14, 8, 9], [-8, 30, 7], [12, -30, 6]]) { ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(-14, -14, 9, 24, 0.2, 0, 7); ctx.fill();
  // tête
  ctx.fillStyle = '#86d652'; ctx.beginPath(); ctx.ellipse(0, -72, 46, 40, 0, 0, 7); ctx.fill(); ctx.stroke();
  // yeux (grands, brillants)
  const blink = (t % 3.7) < 0.12 ? 0.12 : 1;
  for (const ex of [-30, 30]) {
    ctx.fillStyle = '#86d652'; ctx.beginPath(); ctx.arc(ex, -86, 24, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(ex, -88, 17, 17 * blink, 0, 0, 7); ctx.fill();
    if (blink > 0.5) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex - 6, -95, 6.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(ex + 6, -82, 3, 0, 7); ctx.fill(); }
  }
  // sourire + joues
  ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -62, 18, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,90,0.5)'; for (const cx of [-30, 30]) { ctx.beginPath(); ctx.ellipse(cx, -58, 9, 6, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
// positions du gecko par scène (monde) : x, y, rotation (rad), échelle
/* ---------- textes ---------- */
function outlined(text, x, y, size, fill, opts = {}) {
  ctx.save(); ctx.font = `${opts.weight || 900} ${size}px ${opts.family || 'Mont'}`; ctx.textAlign = opts.align || 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
  ctx.strokeStyle = '#140b04'; ctx.lineWidth = size * 0.2; ctx.strokeText(text, x, y);
  ctx.shadowColor = 'transparent';
  if (Array.isArray(fill)) { const g = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2); g.addColorStop(0, fill[0]); g.addColorStop(1, fill[1]); ctx.fillStyle = g; } else ctx.fillStyle = fill;
  ctx.fillText(text, x, y); ctx.restore();
}
function subtitles(t) {
  const c = chunks.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const k = easeBack((t - c.t0) / 0.18);
  let size = 92; ctx.font = `900 ${size}px Mont`;
  const txt = c.words.map(w => w.w).join(' ');
  while (ctx.measureText(txt).width * 1.14 + size * 0.16 * (c.words.length - 1) > 960) { size -= 3; ctx.font = `900 ${size}px Mont`; }
  const space = ctx.measureText(' ').width + size * 0.08, widths = c.words.map(w => ctx.measureText(w.w).width);
  const pad = widths.map(w => w * 0.05);
  const total = widths.reduce((a, b) => a + b, 0) + pad.reduce((a, b) => a + b, 0) * 2 + space * (c.words.length - 1);
  const y = 560;
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k);
  let x = -total / 2;
  c.words.forEach((w, i) => {
    const active = t >= w.t0 - 0.03 && (t < (c.words[i + 1] ? c.words[i + 1].t0 - 0.03 : c.t1));
    const pop = active ? 1 + 0.12 * (1 - easeOut((t - w.t0) / 0.15)) : 1;
    x += pad[i];
    ctx.save(); ctx.translate(x + widths[i] / 2, 0); ctx.scale(pop, pop);
    outlined(w.w, 0, 0, size, active ? '#ffd23f' : '#ffffff');
    ctx.restore();
    x += widths[i] + pad[i] + space;
  });
  ctx.restore();
}
