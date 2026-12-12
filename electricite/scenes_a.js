// ======================================================================
//  SCÈNES — partie A : intro, atome, courant, tension, résistance, circuit
// ======================================================================

// ---------------------------------------------------------------- INTRO
const INTRO_BOLTS = [0, 1, 2].map(i => bolt(W / 2 + 60, -60, W / 2 - 20, 420, 300 + i, 260, 7));
const TITLE = "L'ÉLECTRICITÉ";
scene({
  dur: 14, noFadeIn: true, tint: '#0d1a3d',
  vo: [[2.5, "L'électricité. La masterclass."]],
  caps: [[7.6, 13.6, "Elle est {y:partout} autour de toi… mais c'est quoi, au juste ?"]],
  draw(t) {
    // étincelle qui s'allume
    const p0 = ap(t, .1, 1.1);
    if (t < 1.7) {
      halo(W / 2, 420, 160 * p0 * (1 + .15 * Math.sin(t * 30)), C.cyan, p0);
      dot(W / 2, 420, 5 + 2 * Math.sin(t * 25), C.white, p0);
    }
    // éclair
    if (t > 1.15 && t < 2.5) {
      const pts = INTRO_BOLTS[Math.floor(t * 24) % 3], part = polyPart(pts, prog(t, 1.15, 1.4));
      const fa = 1 - prog(t, 1.9, 2.5);
      glowPath(() => polyPath(part), C.cyan, 5, fa, 1.4);
      glowPath(() => polyPath(part), '#ffffff', 2, fa);
    }
    // onde de choc
    const sh = prog(t, 1.4, 3.2);
    if (sh > 0 && sh < 1) { strokeC(W / 2, 420, 60 + E.out(sh) * 900, C.cyan, 3 * (1 - sh), (1 - sh) * .8); strokeC(W / 2, 420, 40 + E.out(sh) * 600, C.white, 1.5, (1 - sh) * .5); }
    // titre lettre par lettre
    const size = 168, ls = 6;
    font(size, 900); ctx.letterSpacing = ls + 'px';
    const chars = [...TITLE], widths = chars.map(ch => ctx.measureText(ch).width);
    ctx.letterSpacing = '0px';
    const total = widths.reduce((a, b) => a + b, 0);
    let x = W / 2 - total / 2;
    const grad = ctx.createLinearGradient(W / 2 - total / 2, 0, W / 2 + total / 2, 0);
    const sheen = fract(t * .18) * 1.6 - .3;
    grad.addColorStop(0, '#ffffff'); grad.addColorStop(clamp(sheen - .15), '#d9f6ff');
    grad.addColorStop(clamp(sheen), '#7ff3ff'); grad.addColorStop(clamp(sheen + .15), '#d9f6ff'); grad.addColorStop(1, '#ffffff');
    chars.forEach((ch, i) => {
      const p = ap(t, 1.45 + i * .045, .7, E.outExpo);
      if (p > 0) {
        ctx.save(); ctx.translate(x + widths[i] / 2, 470); const s = lerp(1.6, 1, p); ctx.scale(s, s);
        T(ch, 0, 0, size, { w: 900, c: C.cyan, a: p * .35, glow: C.cyan, blur: 50 });
        ctx.save(); font(size, 900); ctx.textAlign = 'center'; A(p); ctx.fillStyle = grad;
        ctx.fillText(ch, 0, 0); ctx.restore();
        ctx.restore();
      }
      x += widths[i];
    });
    // petits arcs électriques entre les lettres
    if (t > 2.6) {
      const k = Math.floor(t * 3), r = rng(k * 7 + 1);
      if (r() > .35) {
        const i1 = Math.floor(r() * 12), xx = W / 2 - total / 2 + widths.slice(0, i1).reduce((a, b) => a + b, 0);
        const pts = bolt(xx, 470 - 120 * r(), xx + 90 + r() * 160, 470 - 140 * r(), k, 40, 5);
        glowPath(() => polyPath(pts), C.cyan, 1.5, .7 * (1 - fract(t * 3)));
      }
    }
    // sous-titres
    const s1 = ap(t, 3.0, .8);
    T('LA MASTERCLASS', W / 2, 580, 36, { w: 800, c: C.yel, a: s1, ls: 18 });
    A(s1); ctx.fillStyle = C.yel; ctx.fillRect(W / 2 - 300 * s1, 610, 600 * s1, 2);
    T("Tout comprendre, de l'atome jusqu'à ta prise.", W / 2, 670, 32, { w: 500, f: BODY, c: C.mute, a: ap(t, 3.6, .8) });
    // électrons en orbite autour du titre (avec traînée)
    const oa = ap(t, 3.4, 1.5);
    for (let i = 0; i < 9; i++) {
      for (let k = 7; k >= 0; k--) {
        const tt = t - k * .03, th = tt * (.5 + (i % 3) * .08) + i * TAU / 9;
        const px = W / 2 + Math.cos(th) * 860, py = 470 + Math.sin(th) * 230 * (i % 2 ? 1 : .8) - 40;
        if (k === 0) electron(px, py, 7, oa, false); else dot(px, py, 4 - k * .4, C.cyan, oa * (1 - k / 8) * .5);
      }
    }
    // flash blanc
    const fl = Math.max(0, 1 - Math.abs(t - 1.42) / .35);
    if (fl > 0) { ctx.globalAlpha = fl * .55; ctx.fillStyle = '#dff8ff'; ctx.fillRect(0, 0, W, H); }
  },
});

// ---------------------------------------------------------------- PARTOUT
const EVERY = [['bulb', 'Lumière', C.yel], ['phone', 'Smartphone', C.cyan], ['fridge', 'Frigo', C.blue], ['train', 'Train', C.violet], ['laptop', 'Ordinateur', C.green], ['house', 'Maison', C.orange]];
scene({
  dur: 17,
  caps: [
    [.4, 7.4, "Ta lampe, ton téléphone, ton frigo, le train, ton ordi, ta maison…"],
    [7.6, 12, "… tout ça fonctionne grâce à {y:l'électricité}."],
    [12.2, 16.7, "En quelques minutes, tu vas comprendre comment ça marche. {c:Vraiment.}"],
  ],
  draw(t) {
    const cw = 232, gap = 30, x0 = W / 2 - (6 * cw + 5 * gap) / 2, cy = 520, busY = 270;
    // source + bus
    const bp = ap(t, .2, 1.2, E.io);
    glowPath(() => { ctx.beginPath(); ctx.moveTo(40, busY); ctx.lineTo(lerp(40, x0 + 5 * (cw + gap) + cw / 2, bp), busY); }, C.dim, 3, 1, .4);
    dot(40, busY, 10, C.yel, bp);
    EVERY.forEach(([ic, label, col], i) => {
      const cx = x0 + i * (cw + gap) + cw / 2;
      const lit = 1.6 + i * .95, on = ap(t, lit, .4);
      const pop = ap(t, .3 + i * .09, .7, E.back);
      // goutte d'énergie
      const pa = prog(t, lit - 1.1, lit - .3), pd = prog(t, lit - .3, lit);
      if (pa > 0 && pa < 1) dot(lerp(40, cx, E.io(pa)), busY, 9, col, 1);
      if (pd > 0 && pd < 1) dot(cx, lerp(busY, cy - 150, pd), 9, col, 1);
      line(cx, busY, cx, cy - 150, on > 0 ? col : C.dim, 3, (.5 + .5 * on) * pop);
      if (on > 0) glowLine(cx, busY, cx, cy - 150, col, 2, on * .7);
      // carte
      ctx.save(); ctx.translate(cx, cy); ctx.scale(lerp(.6, 1, pop), lerp(.6, 1, pop)); ctx.translate(-cx, -cy);
      A(pop * .95); ctx.fillStyle = '#0b1226'; rrect(cx - cw / 2, cy - 150, cw, 300, 26); ctx.fill();
      A(pop); ctx.strokeStyle = mixc('#222c4a', col, on); ctx.lineWidth = 2; rrect(cx - cw / 2, cy - 150, cw, 300, 26); ctx.stroke();
      halo(cx, cy - 20, 200, col, on * (.7 + .15 * Math.sin(t * 3 + i)));
      icon(ic, cx, cy - 20, 120, mixc('#3a4566', col, on), pop, t);
      if (on > 0) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 30; icon(ic, cx, cy - 20, 120, col, on * .6, t); ctx.restore(); }
      T(label, cx, cy + 105, 28, { w: 700, c: mixc('#8590b0', '#ffffff', on), a: pop });
      ctx.restore();
    });
    // flux continu sur le bus une fois tout allumé
    const fa = ap(t, 7.2, 1);
    for (let i = 0; i < 26; i++) {
      const x = 40 + fract(i / 26 + t * .08) * (x0 + 5 * (cw + gap) + cw / 2 - 40);
      dot(x, busY, 4, C.yel, fa * .8);
    }
    // titre de section
    T("L'ÉLECTRICITÉ EST PARTOUT", W / 2, 180, 26, { w: 800, c: C.mute, a: ap(t, .5, .8), ls: 10 });
  },
});

// ---------------------------------------------------------------- CH 01 · ATOME
chapterCard('01', "L'atome", "Tout commence par l'infiniment petit", C.cyan);
const NUC = (() => { const a = []; for (let i = 0; i < 15; i++) { const r = 10.5 * Math.sqrt(i + .5), g = i * 2.39996; a.push([Math.cos(g) * r, Math.sin(g) * r, i % 2]); } return a.reverse(); })();
function nucleus(x, y, s, a, t) {
  halo(x, y, 110 * s, C.red, a * .7);
  NUC.forEach(([dx, dy, k], i) => {
    const b = 1 + .04 * Math.sin(t * 4 + i);
    (k ? neutron : proton)(x + dx * s * b, y + dy * s * b, 15 * s, a);
  });
}
const ORB = [[-.5, 1.0, 0], [.5, 1.25, 2], [1.57, .85, 4]];
function atomBig(cx, cy, s, a, t, emph = 0) {
  const rx = 330 * s, ry = 104 * s;
  const pos = [];
  ORB.forEach(([rot, sp, ph], oi) => {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    A(a * .32); ctx.strokeStyle = C.cyan; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.restore();
    for (let k = 0; k < 2; k++) {
      const th = t * sp + ph + k * Math.PI, ex = Math.cos(th) * rx, ey = Math.sin(th) * ry;
      pos.push([cx + ex * Math.cos(rot) - ey * Math.sin(rot), cy + ex * Math.sin(rot) + ey * Math.cos(rot), Math.sin(th), oi, th]);
    }
  });
  const er = 13 * s * (1 + emph * .35 * (.5 + .5 * Math.sin(t * 6)));
  pos.filter(p => p[2] < 0).forEach(p => electron(p[0], p[1], er, a));
  nucleus(cx, cy, s, a, t);
  pos.filter(p => p[2] >= 0).forEach(p => electron(p[0], p[1], er, a));
  if (emph > 0) pos.forEach(p => strokeC(p[0], p[1], er * 2.2, C.cyan, 1.5, a * emph * (1 - fract(t * 1.5))));
  return pos;
}
const LAT = (() => { const a = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) a.push([270 + c * 172 + (r % 2) * 86, 230 + r * 122]); return a; })();
const FREE = (() => { const r = rng(42), a = []; for (let i = 0; i < 30; i++) a.push({ x: 240 + r() * 1440, y: 220 + r() * 500, a1: .3 + r() * .5, a2: .7 + r() * .9, p1: r() * TAU, p2: r() * TAU, b1: .35 + r() * .5, b2: .9 + r() * .7, q1: r() * TAU, q2: r() * TAU }); return a; })();
function freePos(e, t, amp = 1) {
  return [e.x + amp * (150 * Math.sin(e.a1 * t + e.p1) + 60 * Math.sin(e.a2 * t + e.p2)), e.y + amp * (80 * Math.sin(e.b1 * t + e.q1) + 30 * Math.sin(e.b2 * t + e.q2))];
}
function smallAtom(x, y, a, t, i, heat = 0) {
  strokeC(x, y, 42, C.cyan, 1, a * .14);
  const g = ctx.createRadialGradient(x - 5, y - 5, 2, x, y, 18);
  g.addColorStop(0, mixc('#ffb38a', '#fff1c4', heat)); g.addColorStop(1, mixc('#c2452f', '#ff7b1f', heat));
  A(a); ctx.fillStyle = g; circle(x, y, 17); ctx.fill();
  A(a * .9); ctx.strokeStyle = '#4b0d10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7); ctx.stroke();
  for (let k = 0; k < 2; k++) { const th = t * 1.6 + i + k * Math.PI; dot(x + Math.cos(th) * 42, y + Math.sin(th) * 42, 3.5, C.cyan, a * .55); }
}
scene({
  dur: 34, tint: '#0f1a38',
  caps: [
    [.4, 5.5, "Prenons un simple fil électrique. À l'intérieur : du {k:cuivre}, un métal."],
    [5.7, 10.6, "Zoomons… encore… jusqu'aux briques de la matière : les {c:atomes}."],
    [11, 16.4, "Au centre, le {r:noyau}. Autour, des particules minuscules qui tournent : les {c:électrons}."],
    [16.6, 22, "Chaque électron porte une toute petite charge électrique {c:négative (−)}."],
    [22.4, 28, "Dans un métal, certains électrons sont {c:libres} : ils sautent d'atome en atome."],
    [28.2, 33.6, "Un fil de cuivre en contient des {y:milliards de milliards}. Ils n'attendent qu'une chose : qu'on les pousse."],
  ],
  draw(t) {
    // --- A : le câble + zoom
    if (t < 10.6) {
      const z = Math.pow(46, E.in(prog(t, 5.6, 10.2)));
      const fx = 1180, fy = 470;
      const sx = lerp(0, W / 2 - fx, E.io(prog(t, 5.6, 8)));
      const sy = lerp(0, H / 2 - 40 - fy, E.io(prog(t, 5.6, 8)));
      const aA = 1 - prog(t, 7.4, 8.6);
      ctx.save(); ctx.translate(fx + sx, fy + sy); ctx.scale(z, z); ctx.translate(-fx, -fy);
      const ep = ap(t, .2, 1.4, E.io);
      const xs = lerp(-200, 880, ep);
      // gaine
      const g = ctx.createLinearGradient(0, fy - 80, 0, fy + 80);
      g.addColorStop(0, '#2a3b66'); g.addColorStop(.3, '#4a63a3'); g.addColorStop(1, '#141d36');
      A(aA); ctx.fillStyle = g; ctx.fillRect(-300, fy - 80, xs + 300, 160);
      A(aA); ctx.fillStyle = '#1c2a4e'; ctx.beginPath(); ctx.ellipse(xs, fy, 26, 80, 0, 0, TAU); ctx.fill();
      // cuivre dénudé
      const cp = ap(t, .9, 1.2, E.io), xe = lerp(xs, fx, cp);
      const gc = ctx.createLinearGradient(0, fy - 48, 0, fy + 48);
      gc.addColorStop(0, '#8a4a1e'); gc.addColorStop(.3, '#ffb27a'); gc.addColorStop(.6, '#d17436'); gc.addColorStop(1, '#5a2a0e');
      A(aA); ctx.fillStyle = gc; ctx.fillRect(xs, fy - 48, xe - xs, 96);
      for (let i = 0; i < 7; i++) { A(aA * .25); ctx.fillStyle = '#ffd9b8'; ctx.fillRect(xs, fy - 42 + i * 13, xe - xs, 2); }
      // face coupée
      A(aA); ctx.fillStyle = '#c56a2e'; ctx.beginPath(); ctx.ellipse(xe, fy, 17, 48, 0, 0, TAU); ctx.fill();
      for (let i = 0; i < 19; i++) { const r = i ? (i < 7 ? 17 : 32) : 0, g2 = i * TAU / (i < 7 ? 6 : 12); fillC(xe + Math.cos(g2) * r * .32, fy + Math.sin(g2) * r * .92, 6.5, '#f39a5c', aA * .9); }
      halo(xe, fy, 90, C.copper, aA * cp * .6);
      ctx.restore();
      const ca = aA * (1 - prog(t, 5.4, 6.2));
      callout(500, 400, 420, 260, 'Gaine isolante', 'du plastique, qui protège', C.blue, ap(t, 1.6, 1.2) * ca, 'left');
      callout(1060, 520, 1200, 690, 'Cuivre', 'un métal qui conduit le courant', C.copper, ap(t, 2.6, 1.2) * ca, 'left');
      // tunnel de zoom
      const zt = prog(t, 6.6, 10.4);
      if (zt > 0 && zt < 1) for (let k = 0; k < 9; k++) { const q = fract(k / 9 + t * .9); strokeC(W / 2, H / 2 - 40, Math.pow(q, 2.2) * 1300, k % 2 ? C.copper : C.cyan, 2 + q * 3, Math.sin(Math.PI * zt) * (1 - q) * .8); }
      if (t > 8.2) { const fw = Math.max(0, 1 - Math.abs(t - 9.2) / .7); ctx.globalAlpha = fw * .35; ctx.fillStyle = '#ffe0c4'; ctx.fillRect(0, 0, W, H); }
    }
    // --- B : l'atome
    if (t > 8.4 && t < 23.6) {
      const a = ap(t, 8.4, 1.4) * (1 - prog(t, 22.4, 23.6));
      const s = lerp(.15, 1, ap(t, 8.4, 2.4, E.outExpo)) * lerp(1, .12, E.in(prog(t, 22.2, 23.6)));
      const cx = 960, cy = 480;
      const pos = atomBig(cx, cy, s, a, t, ap(t, 16.8, 1) * (1 - prog(t, 21.5, 22.2)));
      callout(cx + 30, cy - 30, 1400, 250, 'NOYAU', 'des protons (+) et des neutrons', C.red, ap(t, 11.6, 1.4) * (1 - prog(t, 21.8, 22.4)), 'left');
      const e0 = pos.reduce((m, p) => p[1] < m[1] ? p : m, pos[0]);
      callout(e0[0], e0[1], 520, 210, 'ÉLECTRON', 'charge négative (−)', C.cyan, ap(t, 13.2, 1.4) * (1 - prog(t, 21.8, 22.4)), 'right');
      if (t > 16.8) {
        const q = ap(t, 17.4, .8) * (1 - prog(t, 21.6, 22.3));
        pill(560, 780, '−  négatif', C.cyan, q, 28);
        pill(1360, 780, '+  positif', C.red, q, 28);
      }
    }
    // --- C : le réseau d'atomes et les électrons libres
    if (t > 22.4) {
      const a = ap(t, 22.4, 1.4);
      ctx.save(); const s = lerp(1.25, 1, ap(t, 22.4, 2.2, E.outExpo)); ctx.translate(W / 2, 480); ctx.scale(s, s); ctx.translate(-W / 2, -480);
      LAT.forEach(([x, y], i) => smallAtom(x, y, a * ap(t, 22.4 + (i % 9) * .06, .8), t, i));
      FREE.forEach((e, i) => {
        const [x, y] = freePos(e, t);
        if (i === 0) {
          for (let k = 30; k > 0; k--) { const [px, py] = freePos(e, t - k * .05); dot(px, py, 3, C.yel, a * (1 - k / 30) * .7); }
          electron(x, y, 11, a, true, C.yel);
          strokeC(x, y, 26, C.yel, 1.5, a * .6);
        } else electron(x, y, 9, a * ap(t, 23 + i * .05, .6));
      });
      ctx.restore();
      const q = ap(t, 23.6, .8) * (1 - prog(t, 27.6, 28.2));
      pill(W / 2, 135, 'électrons libres = ils se baladent entre les atomes', C.cyan, q, 26);
      const q2 = ap(t, 28.4, .8);
      if (q2 > 0) {
        A(q2 * .9); ctx.fillStyle = '#0b1226'; rrect(W / 2 - 520, 92, 1040, 110, 24); ctx.fill();
        A(q2); ctx.strokeStyle = rgba(C.yel, .6); ctx.lineWidth = 2; rrect(W / 2 - 520, 92, 1040, 110, 24); ctx.stroke();
        T('≈ 85 000 milliards de milliards', W / 2, 152, 46, { w: 900, c: C.yel, a: q2 });
        T("d'électrons libres dans 1 cm³ de cuivre", W / 2, 186, 22, { w: 500, f: BODY, c: C.mute, a: q2 });
      }
    }
  },
});

// ---------------------------------------------------------------- CH 02 · COURANT
chapterCard('02', 'Le courant', 'Des électrons qui se déplacent', C.cyan);
const FLOW = (() => { const r = rng(9), a = []; for (let i = 0; i < 70; i++) a.push({ x: r() * 2120, y: r(), p: r() * TAU, f: .8 + r() * 1.5, q: r() * TAU }); return a; })();
function wireBand(y0, y1, a, heatX = null) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#2a1408'); g.addColorStop(.5, '#3b1e0c'); g.addColorStop(1, '#1d0d05');
  A(a); ctx.fillStyle = g; ctx.fillRect(0, y0, W, y1 - y0);
  A(a * .9); ctx.fillStyle = C.copper; ctx.fillRect(0, y0 - 2, W, 3); ctx.fillRect(0, y1 - 1, W, 3);
  A(a * .25); ctx.fillStyle = C.copper; ctx.fillRect(0, y0 - 14, W, 2); ctx.fillRect(0, y1 + 12, W, 2);
}
scene({
  dur: 21, tint: '#0c1a36',
  caps: [
    [.4, 5.8, "Quand tous ces électrons avancent {c:dans le même sens}, on obtient un {c:courant électrique}."],
    [6, 11.4, "Le courant, c'est le {c:nombre d'électrons} qui passent à un endroit, à chaque seconde."],
    [11.6, 20.6, "On l'appelle l'{c:intensité}, et on la mesure en {c:ampères (A)}."],
  ],
  draw(t) {
    const y0 = 290, y1 = 560, a = ap(t, 0, .8);
    wireBand(y0, y1, a);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 13; c++) smallAtom(70 + c * 150 + (r % 2) * 75, 340 + r * 85, a * .55, t, r * 13 + c);
    const D = integ(t, [[0, 0], [2.2, 0], [4.5, 170], [30, 170]]);
    FLOW.forEach((e, i) => {
      const x = ((e.x + D + 22 * Math.sin(t * e.f + e.p)) % 2120 + 2120) % 2120 - 100;
      const y = lerp(y0 + 26, y1 - 26, e.y) + 14 * Math.sin(t * e.f * 1.3 + e.q);
      electron(x, y, 9, a);
    });
    // flèche de sens
    const da = ap(t, 3.5, .8) * (1 - prog(t, 10, 11));
    arrow(300, 240, 700, 240, C.cyan, 3, da, 16);
    T('sens de déplacement des électrons', 500, 215, 22, { w: 600, f: BODY, c: C.cyan, a: da });
    // porte de comptage
    const ga = ap(t, 5.8, .8);
    if (ga > 0) {
      const gx = 1400;
      ctx.save(); ctx.setLineDash([10, 10]); ctx.lineDashOffset = -t * 30;
      glowPath(() => { ctx.beginPath(); ctx.moveTo(gx, y0 - 30); ctx.lineTo(gx, y1 + 30); }, C.yel, 3, ga);
      ctx.restore();
      const n = Math.floor(Math.pow(Math.max(0, t - 6.2), 3.2) * 4.7e16);
      const s = n.toLocaleString('fr-FR').replace(/ | /g, ' ');
      A(ga * .92); ctx.fillStyle = '#0b1226'; rrect(gx - 330, 120, 660, 120, 20); ctx.fill();
      A(ga); ctx.strokeStyle = rgba(C.yel, .6); ctx.lineWidth = 2; rrect(gx - 330, 120, 660, 120, 20); ctx.stroke();
      T('ÉLECTRONS PASSÉS PAR ICI', gx, 160, 18, { w: 700, f: BODY, c: C.yel, a: ga, ls: 4 });
      T(t < 6.3 ? '0' : s, gx, 214, 42, { w: 800, a: ga, f: BODY });
    }
    // unité
    unitCard(560, 730, ap(t, 11.8, .9), { sym: 'I', name: 'INTENSITÉ', unit: 'se mesure en ampères (A)', col: C.cyan });
    const ex = [['Ampoule LED', '≈ 0,04 A'], ['Télévision', '≈ 0,5 A'], ['Bouilloire', '≈ 10 A']];
    ex.forEach(([n, v], i) => {
      const p = ap(t, 13.6 + i * .5, .6);
      if (p <= 0) return;
      ctx.save(); ctx.translate((1 - p) * 40, 0);
      A(p * .9); ctx.fillStyle = '#0b1226'; rrect(1010, 650 + i * 62, 640, 50, 14); ctx.fill();
      T(n, 1036, 684 + i * 62, 26, { w: 600, f: BODY, c: C.white, a: p, align: 'left' });
      T(v, 1626, 684 + i * 62, 28, { w: 800, c: C.cyan, a: p, align: 'right' });
      ctx.restore();
    });
    T('1 ampère ≈ 6 milliards de milliards d\'électrons par seconde', 1330, 615, 21, { w: 500, f: BODY, c: C.mute, a: ap(t, 15.5, .8) });
  },
});

// analogie de l'eau + billes
const WATER = (() => { const r = rng(77), a = []; for (let i = 0; i < 46; i++) a.push([r(), r(), r() * TAU]); return a; })();
scene({
  dur: 22, tint: '#0b1a3a',
  caps: [
    [.4, 5, "Pense à de l'{b:eau dans un tuyau}."],
    [5.2, 10, "Le courant électrique, c'est comme le {c:débit} : la quantité qui circule à chaque seconde."],
    [10.3, 15.8, "Les électrons, eux, avancent très lentement… à peine {y:quelques millimètres par minute} !"],
    [16, 21.6, "Mais le fil est déjà plein : pousse d'un côté, ça sort {y:aussitôt} de l'autre. Voilà pourquoi la lumière s'allume instantanément."],
  ],
  draw(t) {
    const pa = ap(t, 0, .8) * (1 - prog(t, 9.6, 10.4));
    if (pa > 0) {
      const D = t * 160;
      [[120, 'L\'EAU', 'débit : 3 litres par seconde', C.blue], [1020, 'L\'ÉLECTRICITÉ', 'courant : 3 ampères', C.cyan]].forEach(([x0, ttl, sub, col], k) => {
        const p = ap(t, k ? 1.6 : .2, .8) * pa;
        if (p <= 0) return;
        A(p * .9); ctx.fillStyle = '#0a1124'; rrect(x0, 200, 780, 480, 30); ctx.fill();
        A(p); ctx.strokeStyle = rgba(col, .45); ctx.lineWidth = 2; rrect(x0, 200, 780, 480, 30); ctx.stroke();
        T(ttl, x0 + 390, 270, 40, { w: 900, c: col, a: p, ls: 6 });
        // tuyau
        const ty0 = 380, ty1 = 500;
        if (!k) {
          const g = ctx.createLinearGradient(0, ty0, 0, ty1); g.addColorStop(0, '#5f6b8a'); g.addColorStop(.15, '#202a44'); g.addColorStop(.85, '#202a44'); g.addColorStop(1, '#5f6b8a');
          A(p); ctx.fillStyle = g; ctx.fillRect(x0 + 40, ty0 - 10, 700, ty1 - ty0 + 20);
          A(p * .8); ctx.fillStyle = '#123a7a'; ctx.fillRect(x0 + 40, ty0, 700, ty1 - ty0);
          ctx.save(); ctx.beginPath(); ctx.rect(x0 + 40, ty0, 700, ty1 - ty0); ctx.clip();
          WATER.forEach(([u, v, ph]) => { const x = x0 + 40 + fract(u + D / 700) * 700, y = lerp(ty0 + 10, ty1 - 10, v) + 6 * Math.sin(t * 3 + ph); dot(x, y, 6, '#6fb4ff', p * .9); });
          ctx.restore();
        } else {
          wireBandLocal(x0 + 40, x0 + 740, ty0, ty1, p);
          ctx.save(); ctx.beginPath(); ctx.rect(x0 + 40, ty0, 700, ty1 - ty0); ctx.clip();
          WATER.forEach(([u, v, ph]) => { const x = x0 + 40 + fract(u + D / 700) * 700, y = lerp(ty0 + 14, ty1 - 14, v) + 6 * Math.sin(t * 3 + ph); electron(x, y, 8, p); });
          ctx.restore();
        }
        arrow(x0 + 300, 560, x0 + 480, 560, col, 3, p, 14);
        T(sub, x0 + 390, 630, 30, { w: 600, f: BODY, c: C.white, a: p });
      });
      const eq = ap(t, 5.4, .6, E.back) * pa;
      fillC(960, 440, 46 * eq, '#05080f', 1); strokeC(960, 440, 46 * eq, C.yel, 2.5, eq);
      T('=', 960, 462, 64, { w: 900, c: C.yel, a: eq });
    }
    // --- les billes
    const ba = ap(t, 10.2, .8);
    if (ba > 0) {
      const tx0 = 330, tx1 = 1590, ty = 470, R = 34, step = 74, n = 17;
      T('LE FIL EST DÉJÀ REMPLI D\'ÉLECTRONS', W / 2, 270, 26, { w: 800, c: C.mute, a: ba, ls: 6 });
      // tube
      A(ba * .5); ctx.fillStyle = '#0d1630'; rrect(tx0 - 10, ty - 50, tx1 - tx0 + 20, 100, 50); ctx.fill();
      A(ba); ctx.strokeStyle = rgba(C.cyan, .45); ctx.lineWidth = 2; rrect(tx0 - 10, ty - 50, tx1 - tx0 + 20, 100, 50); ctx.stroke();
      const T0 = 12.2, per = 2.3, tt = Math.max(0, t - T0);
      const k = t < T0 ? -1 : Math.floor(tt / per), f = t < T0 ? 0 : E.io(clamp(fract(tt / per) / .32));
      const shift = (k < 0 ? 0 : k) + (t < T0 ? 0 : f) ;
      const whole = Math.floor(shift), part = shift - whole;
      ctx.save(); ctx.beginPath(); ctx.rect(tx0 - 200, ty - 60, tx1 - tx0 + 400, 120); ctx.clip();
      for (let j = -1; j <= n; j++) {
        const id = j - whole;
        const x = tx0 + R + (j + part) * step;
        const special = id === 3;
        if (x > tx1 + R + step) continue;
        const exiting = x > tx1 - R + 2;
        const col = special ? C.yel : C.cyan;
        const al = exiting ? 1 - prog(x, tx1 - R, tx1 + step) : 1;
        dot(x, ty, R * .55, col, ba * al);
        strokeC(x, ty, R * .82, col, 2, ba * al * .5);
      }
      ctx.restore();
      // piston
      const px = tx0 - 140 + (t < T0 ? 0 : (fract(tt / per) < .32 ? f : 1 - E.io(prog(fract(tt / per), .5, .9)))) * 100;
      A(ba); ctx.fillStyle = C.white; rrect(px - 160, ty - 12, 160, 24, 6); ctx.fill(); rrect(px - 6, ty - 44, 26, 88, 8); ctx.fill();
      T('on pousse ici', tx0 - 60, ty + 110, 26, { w: 700, c: C.white, a: ba * ap(t, 12, .6) });
      // sortie instantanée
      const flash = t < T0 ? 0 : Math.max(0, 1 - fract(tt / per) / .45);
      halo(tx1 + 40, ty, 180, C.yel, ba * flash);
      T('… ça sort ici, aussitôt !', tx1 - 30, ty + 110, 26, { w: 700, c: C.yel, a: ba * ap(t, 12.6, .6) * (.5 + .5 * flash) });
      // la bille témoin
      const sx = tx0 + R + (3 + whole + part) * step;
      const ma = ap(t, 13.2, .8) * ba;
      if (sx < tx1) {
        line(sx, ty - 46, sx, ty - 110, C.yel, 2, ma);
        pill(sx, ty - 140, 'un électron : ≈ 4 mm par minute', C.yel, ma, 22);
      }
    }
  },
});
function wireBandLocal(x0, x1, y0, y1, a) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#2a1408'); g.addColorStop(.5, '#3b1e0c'); g.addColorStop(1, '#1d0d05');
  A(a); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  A(a); ctx.fillStyle = C.copper; ctx.fillRect(x0, y0 - 2, x1 - x0, 3); ctx.fillRect(x0, y1 - 1, x1 - x0, 3);
}

// ---------------------------------------------------------------- CH 03 · TENSION
chapterCard('03', 'La tension', 'Ce qui pousse les électrons', C.yel);
function tank(x, yb, w, h, lvl, a, t) {
  A(a * .85); ctx.fillStyle = '#0b1328'; rrect(x, yb - h, w, h, 12); ctx.fill();
  const wy = yb - h * lvl;
  ctx.save(); rrect(x, yb - h, w, h, 12); ctx.clip();
  const g = ctx.createLinearGradient(0, wy, 0, yb); g.addColorStop(0, '#3d8bff'); g.addColorStop(1, '#0f3f99');
  A(a); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, yb);
  for (let i = 0; i <= 20; i++) ctx.lineTo(x + i * w / 20, wy + 4 * Math.sin(t * 3 + i * .7));
  ctx.lineTo(x + w, yb); ctx.closePath(); ctx.fill();
  ctx.restore();
  A(a); ctx.strokeStyle = '#8fb4ff'; ctx.lineWidth = 3; rrect(x, yb - h, w, h, 12); ctx.stroke();
  return wy;
}
scene({
  dur: 21, tint: '#1a1a2e',
  caps: [
    [.4, 5.6, "Pour que les électrons bougent, il faut quelque chose qui les {y:pousse}."],
    [5.8, 11.2, "L'eau coule du haut vers le bas. Plus la {y:différence de hauteur} est grande, plus elle pousse fort."],
    [11.4, 20.6, "En électricité, cette poussée s'appelle la {y:tension}. On la mesure en {y:volts (V)}."],
  ],
  draw(t) {
    const a = ap(t, 0, .8), ground = 800;
    A(a * .5); ctx.fillStyle = '#1a2340'; ctx.fillRect(100, ground, 1720, 3);
    const lb = kf(t, [[0, 600], [8.6, 600], [10.6, 330]]);
    // tour
    A(a); ctx.strokeStyle = '#5c6788'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(330, ground); ctx.lineTo(360, lb); ctx.moveTo(530, ground); ctx.lineTo(500, lb);
    for (let y = ground; y > lb + 20; y -= 60) { ctx.moveTo(lerp(330, 360, (ground - y) / (ground - lb)), y); ctx.lineTo(lerp(530, 500, (ground - y - 60) / (ground - lb)), y - 60); }
    ctx.stroke();
    const wl = tank(300, lb, 260, 170, .8, a, t);
    const wr = tank(1380, ground - 10, 260, 150, .35, a, t);
    // tuyau
    const pipe = [[430, lb], [430, lb + 20], [430, 760], [1510, 760], [1510, ground - 10 - 1]];
    glowPath(() => polyPath([[430, lb + 2], [430, 760], [1510, 760], [1510, ground - 12]]), '#24345e', 22, a, .3);
    A(a); ctx.strokeStyle = '#4c6fb8'; ctx.lineWidth = 3; ctx.setLineDash([]);
    // robinet
    const open = ap(t, 1, .8);
    A(a); ctx.fillStyle = '#c9d3f0'; rrect(940, 726, 40, 68, 6); ctx.fill();
    ctx.save(); ctx.translate(960, 716); ctx.rotate(-open * Math.PI / 2); A(a); ctx.fillStyle = C.yel; rrect(-50, -8, 100, 16, 8); ctx.fill(); ctx.restore();
    // flux d'eau
    const pts = [[430, lb + 5], [430, 760], [1510, 760], [1510, ground - 12]], L = polyLen(pts);
    const D = integ(t, [[0, 0], [1.2, 0], [2.4, 120], [8.6, 120], [10.6, 330], [30, 330]]);
    for (let i = 0; i < 40; i++) { const s = fract(i / 40 + D / L) * L; const [x, y] = polyAt(pts, s); dot(x, y, 6, '#7fbaff', a * open); }
    // différence de hauteur
    const ha = ap(t, 6, .8);
    if (ha > 0) {
      ctx.save(); ctx.setLineDash([8, 8]);
      line(560, wl, 860, wl, C.yel, 2, ha * .7); line(860, wr, 1380, wr, C.yel, 2, ha * .7);
      ctx.restore();
      arrow(860, wr - 4, 860, wl + 16, C.yel, 4, ha, 18); arrow(860, wl + 4, 860, wr - 16, C.yel, 4, ha, 18);
      const lab = t < 11.4 ? 'différence de hauteur' : 'TENSION';
      const lp = t < 11.4 ? 1 : ap(t, 11.4, .5, E.back);
      T(lab, 890, (wl + wr) / 2 + 12, t < 11.4 ? 32 : 52 * lp, { w: 800, c: C.yel, a: ha, align: 'left', glow: t > 11.4 ? C.yel : null, blur: 20 });
    }
    // vitesse
    const sp = ap(t, 2.5, .8);
    pill(1510, 520, t < 9.6 ? 'ça coule…' : 'ça coule beaucoup plus fort !', t < 9.6 ? C.blue : C.yel, sp, 24);
    unitCard(1280, 250, ap(t, 13, .9), { sym: 'U', name: 'TENSION', unit: 'se mesure en volts (V)', col: C.yel, w: 600 });
  },
});
const VOLTS = [['battery', 'Pile', 1.5, '1,5 V'], ['phone', 'Batterie de téléphone', 3.7, '3,7 V'], ['battery', 'Batterie de voiture', 12, '12 V'], ['plug', 'Prise de courant', 230, '230 V'], ['house', 'Ligne de quartier', 20000, '20 000 V'], ['pylon', 'Ligne très haute tension', 400000, '400 000 V']];
scene({
  dur: 22, tint: '#1d1a2c',
  caps: [
    [.4, 6, "Une {y:pile}, c'est une pompe : elle fait sortir les électrons par sa borne {c:−} et les récupère par sa borne {r:+}."],
    [6.2, 12.2, "Une pile : 1,5 V. Ta prise : {y:230 V}. Les grandes lignes électriques : jusqu'à {r:400 000 V} !"],
    [12.4, 21.6, "Plus la tension est élevée, plus la poussée est forte… et plus c'est {r:dangereux}."],
  ],
  draw(t) {
    const a = ap(t, 0, .8);
    // --- pile et sa boucle
    const bx = 330, by = 500;
    const loop = [[bx, by + 150], [bx, 770], [760, 770], [760, 250], [bx, 250], [bx, by - 150]];
    glowPath(() => polyPath(loop), C.dim, 8, a, .3);
    glowPath(() => polyPath(loop), C.cyan, 2.5, a * .4);
    const L = polyLen(loop), D = t * 120;
    for (let i = 0; i < 22; i++) { const s = fract(i / 22 + D / L) * L; const [x, y] = polyAt(loop, s); electron(x, y, 8, a); }
    // ampoule sur la boucle
    halo(760, 510, 170, C.yel, a * (.75 + .1 * Math.sin(t * 7)));
    fillC(760, 510, 44, '#fff2b0', a);
    icon('bulb', 760, 514, 80, '#7a5a00', a);
    // pile
    const g = ctx.createLinearGradient(bx - 80, 0, bx + 80, 0);
    g.addColorStop(0, '#2b2f3f'); g.addColorStop(.35, '#5a6078'); g.addColorStop(1, '#1b1e29');
    A(a); ctx.fillStyle = g; rrect(bx - 80, by - 160, 160, 320, 22); ctx.fill();
    A(a); ctx.fillStyle = C.yel; rrect(bx - 80, by - 160, 160, 120, [22, 22, 0, 0]); ctx.fill();
    A(a); ctx.fillStyle = '#c9cfe3'; rrect(bx - 26, by - 186, 52, 30, 6); ctx.fill();
    T('+', bx, by - 72, 70, { w: 900, c: '#3d2a00', a });
    T('−', bx, by + 130, 80, { w: 900, c: C.cyan, a });
    T('1,5 V', bx, by + 40, 40, { w: 900, c: C.white, a });
    // chevrons de pompage
    pill(bx, 860 - 40, 'une pompe à électrons', C.yel, ap(t, 1.5, .8), 24);
    // --- échelle des tensions
    const x0 = 960, maxL = 470, ya = ap(t, 6.2, .6);
    T('ÉCHELLE DES TENSIONS', x0, 200, 22, { w: 800, c: C.mute, a: ya, align: 'left', ls: 6 });
    VOLTS.forEach(([ic, name, v, lab], i) => {
      const y = 270 + i * 96, p = ap(t, 6.4 + i * .8, .9, E.outExpo);
      if (p <= 0) return;
      const frac = (Math.log10(v) + .6) / (Math.log10(400000) + .6);
      const col = mixc(C.green, C.red, Math.pow(i / 5, 1.2));
      icon(ic, x0 + 26, y + 6, 48, col, p, t, 4);
      T(name, x0 + 70, y - 8, 24, { w: 600, f: BODY, c: C.white, a: p, align: 'left' });
      A(p * .5); ctx.fillStyle = '#1a2340'; rrect(x0 + 70, y + 8, maxL, 14, 7); ctx.fill();
      const bl = maxL * frac * p;
      A(p); ctx.fillStyle = col; rrect(x0 + 70, y + 8, Math.max(14, bl), 14, 7); ctx.fill();
      halo(x0 + 70 + bl, y + 15, 50, col, p * .8);
      const shown = v * Math.pow(p, 3);
      const txt = p < 1 ? (v >= 1000 ? Math.round(shown).toLocaleString('fr-FR').replace(/ | /g, ' ') + ' V' : (Math.round(shown * 10) / 10).toString().replace('.', ',') + ' V') : lab;
      T(txt, x0 + 70 + maxL + 200, y + 22, 32, { w: 800, c: col, a: p, align: 'right' });
    });
    // danger
    const dg = ap(t, 12.8, .8);
    pill(1700, 192, '⚠  DANGER', C.red, dg * (.7 + .3 * Math.sin(t * 6)), 24);
    if (dg > 0) halo(1650, 750, 260, C.red, dg * (.35 + .15 * Math.sin(t * 6)));
  },
});

// ---------------------------------------------------------------- CH 04 · RÉSISTANCE
chapterCard('04', 'La résistance', 'Ce qui freine les électrons', C.red);
const RES = (() => { const r = rng(31), a = []; for (let i = 0; i < 80; i++) a.push({ u: r(), v: r(), p: r() * TAU, f: 1 + r() * 2 }); return a; })();
function narrowY(x, rx0, rx1) { // facteur de rétrécissement
  const e = .35;
  if (x < rx0 - 120 || x > rx1 + 120) return 1;
  if (x >= rx0 && x <= rx1) return e;
  const q = x < rx0 ? (rx0 - x) / 120 : (x - rx1) / 120;
  return lerp(e, 1, E.io(q));
}
scene({
  dur: 22, tint: '#24141c',
  caps: [
    [.4, 5.6, "Tous les matériaux ne laissent pas passer les électrons aussi facilement."],
    [5.8, 11.2, "La {r:résistance}, c'est ce qui {r:freine} le courant. Les électrons se cognent aux atomes…"],
    [11.4, 16.6, "… et chaque choc produit de la {o:chaleur}. C'est ce qui fait rougir ton grille-pain !"],
    [16.8, 21.6, "Encore plus chaud, et ça se met à briller : c'est le principe des anciennes {y:ampoules à filament}."],
  ],
  draw(t) {
    const a = ap(t, 0, .8), cy = 420, hh = 120, rx0 = 800, rx1 = 1120;
    const heat = ap(t, 6.5, 5, E.io);
    // contour du fil avec rétrécissement
    const top = [], bot = [];
    for (let x = -20; x <= W + 20; x += 10) { const f = narrowY(x, rx0, rx1); top.push([x, cy - hh * f]); bot.push([x, cy + hh * f]); }
    const g = ctx.createLinearGradient(0, cy - hh, 0, cy + hh);
    g.addColorStop(0, '#2a1408'); g.addColorStop(.5, '#3b1e0c'); g.addColorStop(1, '#1d0d05');
    A(a); ctx.fillStyle = g; ctx.beginPath(); top.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath(); ctx.fill();
    // zone résistive chauffée
    const hc = mixc('#3a1c0c', '#ff5a1f', heat);
    A(a); ctx.fillStyle = hc; ctx.fillRect(rx0, cy - hh * .35, rx1 - rx0, hh * .7);
    halo((rx0 + rx1) / 2, cy, 380, '#ff5a1f', a * heat * (.8 + .1 * Math.sin(t * 9)));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) smallAtom(rx0 + 30 + i * 52 + j * 26, cy - 20 + j * 40, a * .9, t, i * 2 + j, heat);
    A(a); ctx.strokeStyle = C.copper; ctx.lineWidth = 3; ctx.beginPath(); top.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    ctx.beginPath(); bot.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    // électrons
    const D = t * 95;
    RES.forEach((e, i) => {
      const x = ((e.u * 2100 + D) % 2100) - 90;
      const f = narrowY(x, rx0, rx1), inR = x > rx0 - 20 && x < rx1 + 20;
      const jit = inR ? 9 * Math.sin(t * 22 * e.f + e.p) : 0;
      const y = cy + (e.v - .5) * 2 * (hh - 22) * f + jit;
      electron(x + (inR ? 5 * Math.cos(t * 18 * e.f + e.p) : 0), y, 8, a);
    });
    // étincelles de choc
    for (let k = 0; k < 14; k++) {
      const r = rng(k * 13 + 5), ph = r(), x = lerp(rx0 + 10, rx1 - 10, r()), y = cy + (r() - .5) * 70;
      const q = fract(t * 1.7 + ph), s = q < .25 ? Math.sin(q / .25 * Math.PI) : 0;
      if (s > 0) { halo(x, y, 34, C.orange, a * s * ap(t, 5.8, 1)); for (let m = 0; m < 4; m++) { const g2 = m * TAU / 4 + k; line(x + Math.cos(g2) * 6, y + Math.sin(g2) * 6, x + Math.cos(g2) * 18 * s, y + Math.sin(g2) * 18 * s, C.yel, 2, a * s * ap(t, 5.8, 1)); } }
    }
    // ondes de chaleur
    for (let k = 0; k < 5; k++) {
      const q = fract(t * .5 + k / 5), x = lerp(rx0 + 30, rx1 - 30, k / 4);
      A(a * heat * Math.sin(Math.PI * q) * .8); ctx.strokeStyle = C.orange; ctx.lineWidth = 3; ctx.beginPath();
      for (let y = 0; y < 70; y += 4) { const yy = cy - 60 - q * 70 - y; ctx[y ? 'lineTo' : 'moveTo'](x + 9 * Math.sin(y * .12 + t * 5), yy); }
      ctx.stroke();
    }
    pill((rx0 + rx1) / 2, 165, 'RÉSISTANCE', C.red, ap(t, 6, .6), 30);
    // exemples
    const ta = ap(t, 11.6, .9);
    if (ta > 0) {
      const x = 560, y = 720;
      A(ta * .9); ctx.fillStyle = '#1b1e29'; rrect(x - 170, y - 80, 340, 150, 30); ctx.fill();
      A(ta); ctx.strokeStyle = '#8590b0'; ctx.lineWidth = 3; rrect(x - 170, y - 80, 340, 150, 30); ctx.stroke();
      A(ta); ctx.fillStyle = '#d9a35b'; rrect(x - 110, y - 125, 90, 70, 14); ctx.fill(); rrect(x + 20, y - 125, 90, 70, 14); ctx.fill();
      A(ta); ctx.fillStyle = '#05080f'; rrect(x - 140, y - 50, 280, 90, 10); ctx.fill();
      halo(x, y - 5, 200, C.orange, ta * heat);
      glowPath(() => { ctx.beginPath(); for (let i = 0; i <= 14; i++) ctx.lineTo(x - 125 + i * 18, y - 5 + (i % 2 ? -30 : 30)); }, '#ff6a2a', 4, ta);
      T('CHALEUR', x + 220, y + 10, 34, { w: 900, c: C.orange, a: ta, align: 'left' });
    }
    const ba = ap(t, 16.9, .9);
    if (ba > 0) {
      const x = 1300, y = 690, br = .6 + .4 * ap(t, 17.4, 1.5);
      halo(x, y, 300 * br, '#fff1b8', ba * br);
      A(ba * .35); ctx.fillStyle = '#fff6d0'; circle(x, y, 86); ctx.fill();
      A(ba); ctx.strokeStyle = '#e8eefc'; ctx.lineWidth = 3; circle(x, y, 86); ctx.stroke();
      A(ba); ctx.fillStyle = '#8590b0'; rrect(x - 36, y + 78, 72, 54, 8); ctx.fill();
      glowPath(() => { ctx.beginPath(); ctx.moveTo(x - 20, y + 80); ctx.lineTo(x - 20, y); for (let i = 0; i <= 8; i++) ctx.lineTo(x - 20 + i * 5, y - 14 + (i % 2) * 14); ctx.lineTo(x + 20, y + 80); }, '#ffffff', 3, ba);
      T('LUMIÈRE', x + 150, y + 20, 34, { w: 900, c: C.yel, a: ba, align: 'left' });
    }
  },
});
scene({
  dur: 21, tint: '#1f1426',
  caps: [
    [.4, 5.6, "La résistance se mesure en {r:ohms (Ω)}. Et voici la relation qui relie tout :"],
    [5.8, 11.2, "Plus on {y:pousse} (la tension), plus le {c:courant} est fort."],
    [11.4, 16.2, "Plus ça {r:freine} (la résistance), plus le courant est faible."],
    [16.4, 20.6, "C'est la {w:loi d'Ohm} : {y:U} = {r:R} × {c:I}. Le cœur de toute l'électricité."],
  ],
  draw(t) {
    const ua = 1 - ap(t, 15.8, .6);
    unitCard(960, 220, ap(t, .4, .9) * ua, { sym: 'Ω', name: 'RÉSISTANCE', unit: 'se mesure en ohms (Ω)', col: C.red, w: 620 });
    // formule finale
    const fa = ap(t, 16.2, .8, E.back);
    if (fa > 0) {
      const parts = [['U', C.yel, 'tension'], ['=', C.white, ''], ['R', C.red, 'résistance'], ['×', C.white, ''], ['I', C.cyan, 'courant']];
      parts.forEach(([s, col, lab], i) => {
        const p = ap(t, 16.2 + i * .1, .6, E.back), x = 960 + (i - 2) * 130;
        T(s, x, 250, 120, { w: 900, c: col, a: p, glow: col !== C.white ? col : null, blur: 30 });
        if (lab) T(lab, x, 296, 20, { w: 600, f: BODY, c: C.mute, a: p });
      });
    }
    // simulation
    const U = kf(t, [[0, 6], [6.2, 6], [8.6, 12]]), R = kf(t, [[0, 3], [11.6, 3], [14, 6]]), I = U / R;
    const a = ap(t, 1.2, .8), y = 560;
    const loop = [[300, y], [1620, y]];
    glowPath(() => polyPath(loop), C.dim, 10, a, .3);
    const D = integ(t, [[0, 0], [1, 0], [2, 50 * 2], [6.2, 100], [8.6, 200], [11.6, 200], [14, 100], [30, 100]]);
    for (let i = 0; i < 26; i++) { const x = 300 + fract(i / 26 + D / 1320) * 1320; electron(x, y + 6 * Math.sin(i * 2.1), 8, a); }
    // résistance (zigzag)
    const rx = 960, zz = 10 + R * 4;
    A(a); ctx.fillStyle = '#05080f'; ctx.fillRect(rx - 150, y - 50, 300, 100);
    glowPath(() => { ctx.beginPath(); ctx.moveTo(rx - 150, y); for (let i = 0; i <= zz; i++) ctx.lineTo(rx - 130 + i * 260 / zz, y + (i % 2 ? -36 : 36)); ctx.lineTo(rx + 150, y); }, C.red, 4, a);
    // jauges
    function gauge(x, lab, val, unit, col, maxv, arrowDir) {
      const p = a;
      A(p * .92); ctx.fillStyle = '#0b1226'; rrect(x - 140, 660, 280, 160, 24); ctx.fill();
      A(p); ctx.strokeStyle = rgba(col, .6); ctx.lineWidth = 2; rrect(x - 140, 660, 280, 160, 24); ctx.stroke();
      T(lab, x - 110, 712, 28, { w: 900, c: col, a: p, align: 'left' });
      T((Math.round(val * 10) / 10).toString().replace('.', ',') + ' ' + unit, x + 110, 712, 40, { w: 800, c: C.white, a: p, align: 'right' });
      A(p * .5); ctx.fillStyle = '#1a2340'; rrect(x - 110, 760, 220, 16, 8); ctx.fill();
      A(p); ctx.fillStyle = col; rrect(x - 110, 760, 220 * val / maxv, 16, 8); ctx.fill();
      if (arrowDir) { const q = .6 + .4 * Math.sin(t * 8); T(arrowDir > 0 ? '▲' : '▼', x + 120, 652, 30, { w: 900, c: arrowDir > 0 ? C.green : C.red, a: p * q }); }
    }
    const upU = t > 6 && t < 11 ? 1 : 0, upR = t > 11.4 && t < 16 ? 1 : 0;
    gauge(420, 'U', U, 'V', C.yel, 12, upU);
    gauge(960, 'R', R, 'Ω', C.red, 6, upR);
    gauge(1500, 'I', I, 'A', C.cyan, 4, upU ? 1 : upR ? -1 : 0);
    T('I = U ÷ R', 960, 430, 28, { w: 800, c: C.mute, a: a * ua * ap(t, 2.5, .8), ls: 3 });
  },
});

// ---------------------------------------------------------------- CH 05 · CIRCUIT
chapterCard('05', 'Le circuit', 'Une boucle fermée', C.green);
scene({
  dur: 30, tint: '#0e2020',
  caps: [
    [.4, 6, "L'électricité a besoin d'un {g:chemin fermé} : une boucle. C'est ce qu'on appelle un {g:circuit}."],
    [6.2, 12.2, "Les électrons sortent de la pile, traversent l'ampoule… et reviennent à la pile. En boucle."],
    [12.4, 18.6, "Un {y:interrupteur}, c'est juste un pont : ouvert, la boucle est coupée et {r:tout s'arrête}."],
    [18.8, 24.6, "Fermé, le chemin est rétabli : {g:ça repart}. Chaque interrupteur chez toi fait exactement ça."],
    [24.8, 29.6, "Attention : l'ampoule ne « mange » pas les électrons. Elle utilise l'{y:énergie} qu'ils transportent."],
  ],
  draw(t) {
    const a = ap(t, 0, .8);
    const L0 = 520, R0 = 1400, T0 = 250, B0 = 760, sx = 960;
    const loop = [[L0, 600], [L0, B0], [R0, B0], [R0, T0], [L0, T0], [L0, 420], [L0, 600]];
    const L = polyLen(loop);
    const draw = ap(t, .2, 1.6, E.io);
    const open = kf(t, [[0, 0], [12.6, 0], [13.1, 1], [19, 1], [19.5, 0]], E.out);
    const speed = [[0, 0], [1.4, 0], [2.6, 150], [12.6, 150], [13.1, 0], [19.4, 0], [20, 150], [40, 150]];
    const cur = kf(t, speed, E.lin) / 150;
    glowPath(() => polyPath(polyPart(loop, draw)), C.dim, 10, a, .3);
    glowPath(() => polyPath(polyPart(loop, draw)), C.green, 2.5, a * (.25 + .6 * cur));
    // électrons
    const D = integ(t, speed);
    for (let i = 0; i < 44; i++) {
      const s = fract(i / 44 + D / L) * L, [x, y] = polyAt(loop, s);
      if (y > B0 - 2 && x > sx - 70 && x < sx + 70) continue; // dans l'interrupteur
      electron(x, y, 8, a * ap(t, 1.2, .8));
    }
    // interrupteur
    A(a); ctx.fillStyle = '#05080f'; ctx.fillRect(sx - 72, B0 - 20, 144, 40);
    fillC(sx - 70, B0, 10, C.white, a); fillC(sx + 70, B0, 10, C.white, a);
    ctx.save(); ctx.translate(sx - 70, B0); ctx.rotate(-open * .6);
    A(a); ctx.strokeStyle = C.yel; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(142, 0); ctx.stroke();
    ctx.restore();
    const st = open > .5;
    pill(sx, B0 + 66, st ? 'OUVERT : le courant ne passe plus' : 'FERMÉ : le courant passe', st ? C.red : C.green, ap(t, 12.4, .5) * ap(t, 3, .6), 24);
    if (open > 0 && open < 1) halo(sx, B0, 120, C.yel, a * Math.sin(Math.PI * open));
    // ampoule
    const lit = cur;
    halo(sx, T0 - 40, 330 * (.4 + .6 * lit), '#ffe08a', a * lit);
    A(a * (.15 + .7 * lit)); ctx.fillStyle = '#fff3c0'; circle(sx, T0 - 70, 70); ctx.fill();
    A(a); ctx.strokeStyle = '#d8e0f5'; ctx.lineWidth = 3; circle(sx, T0 - 70, 70); ctx.stroke();
    A(a); ctx.fillStyle = '#05080f'; ctx.fillRect(sx - 40, T0 - 8, 80, 16);
    A(a); ctx.fillStyle = '#8590b0'; rrect(sx - 34, T0 - 16, 68, 28, 6); ctx.fill();
    glowPath(() => { ctx.beginPath(); ctx.moveTo(sx - 16, T0 - 14); ctx.lineTo(sx - 16, T0 - 70); for (let i = 0; i <= 6; i++) ctx.lineTo(sx - 16 + i * 32 / 6, T0 - 82 + (i % 2) * 12); ctx.lineTo(sx + 16, T0 - 14); }, mixc('#5a4a2a', '#ffffff', lit), 3, a);
    if (lit > .5) for (let i = 0; i < 10; i++) { const g = -Math.PI / 2 + (i - 4.5) * .3, r0 = 100, r1 = 130 + 15 * Math.sin(t * 5 + i); line(sx + Math.cos(g) * r0, T0 - 70 + Math.sin(g) * r0, sx + Math.cos(g) * r1, T0 - 70 + Math.sin(g) * r1, C.yel, 3, a * (lit - .5) * 2); }
    // pile
    const g = ctx.createLinearGradient(L0 - 60, 0, L0 + 60, 0);
    g.addColorStop(0, '#2b2f3f'); g.addColorStop(.35, '#5a6078'); g.addColorStop(1, '#1b1e29');
    A(a); ctx.fillStyle = g; rrect(L0 - 60, 410, 120, 200, 18); ctx.fill();
    A(a); ctx.fillStyle = C.yel; rrect(L0 - 60, 410, 120, 70, [18, 18, 0, 0]); ctx.fill();
    T('+', L0, 462, 50, { w: 900, c: '#3d2a00', a }); T('−', L0, 592, 56, { w: 900, c: C.cyan, a });
    // étiquettes
    callout(L0 - 60, 510, 300, 330, 'Pile', 'la pompe', C.yel, ap(t, 2, 1.2) * (1 - ap(t, 11.6, .6)), 'right');
    callout(sx + 70, T0 - 70, 1560, 160, 'Ampoule', 'le récepteur', C.yel, ap(t, 2.6, 1.2) * (1 - ap(t, 11.6, .6)), 'left');
    callout(R0, 520, 1560, 520, 'Fils', 'le chemin', C.green, ap(t, 3.2, 1.2) * (1 - ap(t, 11.6, .6)), 'left');
    // énergie
    const ea = ap(t, 25, .8);
    if (ea > 0) {
      for (let i = 0; i < 12; i++) { const q = fract(t * .6 + i / 12), g2 = -Math.PI / 2 + (i - 5.5) * .35; dot(sx + Math.cos(g2) * (80 + q * 200), T0 - 70 + Math.sin(g2) * (80 + q * 200), 5, C.yel, ea * (1 - q)); }
      pill(1650, 700, 'électrons : ils font le tour', C.cyan, ea, 22, 'center');
      pill(1650, 760, 'énergie : elle est livrée', C.yel, ap(t, 25.8, .8), 22, 'center');
    }
  },
});
