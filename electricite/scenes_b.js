// ======================================================================
//  SCÈNES — partie B : puissance, AC/DC, réseau, maison, appareils,
//  sécurité, récap, outro
// ======================================================================
const fmt = n => Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ');

// ---------------------------------------------------------------- CH 06 · PUISSANCE
chapterCard('06', 'La puissance', 'Combien ça consomme', C.orange);
const APPS = [['bulb', 'Ampoule LED', 8], ['phone', 'Téléphone en charge', 15], ['laptop', 'Ordinateur portable', 60], ['tv', 'Télévision', 100], ['fridge', 'Frigo', 150], ['hair', 'Sèche-cheveux', 1500], ['kettle', 'Bouilloire', 2200], ['oven', 'Four', 2500]];
scene({
  dur: 21, tint: '#24180c',
  caps: [
    [.4, 5.6, "La {o:puissance}, c'est l'énergie utilisée {o:à chaque seconde}. On la mesure en {o:watts (W)}."],
    [5.8, 11.2, "Elle se calcule simplement : {y:tension} × {c:courant}. Une bouilloire : 230 V × 10 A ≈ {o:2 300 W}."],
    [11.4, 20.6, "Une ampoule LED ? Moins de 10 W. Un four ? Plus de 2 000 W. Ce qui {r:chauffe} est toujours le plus gourmand."],
  ],
  draw(t) {
    const p1 = 1 - ap(t, 10.8, .6);
    unitCard(960, 230, ap(t, .4, .9) * p1, { sym: 'P', name: 'PUISSANCE', unit: 'se mesure en watts (W)', col: C.orange, w: 620 });
    if (p1 > 0) {
      [['P', C.orange], ['=', C.white], ['U', C.yel], ['×', C.white], ['I', C.cyan]].forEach(([s, col], i) => {
        const p = ap(t, 5.9 + i * .1, .6, E.back) * p1;
        T(s, 960 + (i - 2) * 120, 500, 110, { w: 900, c: col, a: p, glow: col !== C.white ? col : null, blur: 30 });
      });
      const ea = ap(t, 7.6, .7) * p1;
      if (ea > 0) {
        icon('kettle', 560, 660, 110, C.orange, ea, t, 4);
        for (let k = 0; k < 3; k++) { const q = fract(t * .7 + k / 3); A(ea * (1 - q) * .6); ctx.strokeStyle = '#cfd8f5'; ctx.lineWidth = 4; ctx.beginPath(); for (let y = 0; y < 50; y += 4) ctx[y ? 'lineTo' : 'moveTo'](520 + k * 10 + 8 * Math.sin(y * .2 + t * 4), 590 - q * 60 - y); ctx.stroke(); }
        const w = 2300 * ap(t, 8.4, 2, E.out);
        T('230 V', 760, 682, 50, { w: 800, c: C.yel, a: ea, align: 'left' });
        T('×', 930, 682, 50, { w: 800, c: C.mute, a: ea });
        T('10 A', 990, 682, 50, { w: 800, c: C.cyan, a: ea, align: 'left' });
        T('=', 1150, 682, 50, { w: 800, c: C.mute, a: ea });
        T(fmt(w) + ' W', 1210, 682, 62, { w: 900, c: C.orange, a: ea, align: 'left', glow: C.orange, blur: 20 });
      }
    }
    // barres comparatives
    const ba = ap(t, 11.2, .6);
    if (ba > 0) {
      T('PUISSANCE DE QUELQUES APPAREILS', W / 2, 165, 24, { w: 800, c: C.mute, a: ba, ls: 6 });
      APPS.forEach(([ic, name, w], i) => {
        const y = 225 + i * 78, p = ap(t, 11.4 + i * .28, 1.1, E.outExpo);
        if (p <= 0) return;
        const hot = w >= 1000, col = hot ? mixc(C.orange, C.red, (w - 1500) / 1000) : C.cyan;
        icon(ic, 300, y, 54, col, p, t, 4.5);
        T(name, 350, y + 10, 28, { w: 600, f: BODY, a: p, align: 'left' });
        const bx = 690, bl = Math.max(8, 980 * w / 2500 * p);
        A(p * .5); ctx.fillStyle = '#1a2340'; rrect(bx, y - 12, 980, 24, 12); ctx.fill();
        A(p); ctx.fillStyle = col; rrect(bx, y - 12, bl, 24, 12); ctx.fill();
        if (hot) halo(bx + bl, y, 70, col, p * .8);
        T(fmt(w * Math.min(1, p * 1.05)) + ' W', bx + bl + 18, y + 11, 30, { w: 800, c: col, a: p, align: 'left' });
      });
      pill(1640, 537, 'les appareils qui chauffent ↓', C.red, ap(t, 16, .8), 24);
    }
  },
});
scene({
  dur: 21, tint: '#1a1a10',
  caps: [
    [.4, 6, "Sur ta facture, on ne compte pas en watts, mais en {o:kilowattheures (kWh)}."],
    [6.2, 12.2, "1 kWh, c'est une puissance de 1 000 W pendant une heure. Ça coûte environ {g:25 centimes}."],
    [12.4, 20.6, "Avec 1 kWh, tu peux faire : 30 minutes de four… 10 heures de télé… ou {y:100 heures} d'ampoule LED !"],
  ],
  draw(t) {
    const a = ap(t, 0, .8);
    // compteur
    const mx = 470, my = 470;
    A(a); ctx.fillStyle = '#cfe8a8'; rrect(mx - 170, my - 230, 340, 460, 36); ctx.fill();
    A(a); ctx.fillStyle = '#9fc276'; rrect(mx - 170, my + 120, 340, 110, [0, 0, 36, 36]); ctx.fill();
    A(a); ctx.fillStyle = '#0d1a10'; rrect(mx - 130, my - 170, 260, 110, 12); ctx.fill();
    const kwh = 4271.3 + Math.max(0, t - 1) * .37;
    T(fmt(Math.floor(kwh)).padStart(6, '0') + ',' + Math.floor(fract(kwh) * 10), mx + 110, my - 98, 44, { w: 800, c: '#7dff9f', a, align: 'right', glow: '#3dff7a', blur: 14 });
    T('kWh', mx + 110, my - 70, 18, { w: 700, f: BODY, c: '#7dff9f', a: a * .8, align: 'right' });
    const blink = fract(t * 1.4) < .15 ? 1 : 0;
    fillC(mx - 90, my, 10, blink ? '#ff4d4d' : '#5a1a1a', a); if (blink) halo(mx - 90, my, 50, C.red, a);
    T('COMPTEUR', mx, my + 190, 26, { w: 900, c: '#2d4a1a', a, ls: 6 });
    // définition
    const da = ap(t, 6.2, .8);
    if (da > 0) {
      A(da * .92); ctx.fillStyle = '#0b1226'; rrect(820, 160, 960, 200, 30); ctx.fill();
      A(da); ctx.strokeStyle = rgba(C.orange, .6); ctx.lineWidth = 2; rrect(820, 160, 960, 200, 30); ctx.stroke();
      T('1 kWh', 870, 285, 92, { w: 900, c: C.orange, a: da, align: 'left', glow: C.orange, blur: 20 });
      T('= 1 000 W', 1200, 248, 42, { w: 800, a: da, align: 'left' });
      T('pendant 1 heure', 1200, 296, 30, { w: 500, f: BODY, c: C.mute, a: da, align: 'left' });
      const ca = ap(t, 9, .6, E.back);
      fillC(1660, 260, 70 * ca, '#ffcc33', da); strokeC(1660, 260, 56 * ca, '#b88400', 4, da);
      T('≈ 0,25 €', 1660, 375, 34, { w: 800, c: C.green, a: da * ca });
      T('€', 1660, 280, 56 * ca, { w: 900, c: '#7a5200', a: da * ca });
    }
    // équivalences
    const EQ = [['oven', '30 min', 'de four (2 000 W)', C.red, .5], ['tv', '10 h', 'de télé (100 W)', C.cyan, 10], ['bulb', '100 h', "d'ampoule LED (10 W)", C.yel, 100]];
    EQ.forEach(([ic, big, small, col, hrs], i) => {
      const p = ap(t, 12.8 + i * 1.6, .8, E.back);
      if (p <= 0) return;
      const x = 820 + i * 330, y = 440;
      A(p * .9); ctx.fillStyle = '#0b1226'; rrect(x, y, 300, 360, 26); ctx.fill();
      A(p); ctx.strokeStyle = rgba(col, .5); ctx.lineWidth = 2; rrect(x, y, 300, 360, 26); ctx.stroke();
      halo(x + 150, y + 100, 120, col, p * .5);
      icon(ic, x + 150, y + 100, 100, col, p, t, 4);
      T(big, x + 150, y + 240, 64, { w: 900, c: col, a: p });
      T(small, x + 150, y + 285, 22, { w: 500, f: BODY, c: C.mute, a: p });
      // barre de temps qui se vide
      const q = prog(t, 12.8 + i * 1.6, 20.5);
      A(p * .5); ctx.fillStyle = '#1a2340'; rrect(x + 40, y + 315, 220, 10, 5); ctx.fill();
      A(p); ctx.fillStyle = col; rrect(x + 40, y + 315, 220 * (1 - q), 10, 5); ctx.fill();
    });
  },
});

// ---------------------------------------------------------------- CH 07 · AC / DC
chapterCard('07', 'Continu & alternatif', 'Deux façons de circuler', C.violet);
scene({
  dur: 32, tint: '#1a1430',
  caps: [
    [.4, 6, "Il existe deux façons de faire circuler le courant."],
    [6.2, 12.2, "Le {c:courant continu} : toujours dans le même sens. C'est celui des {c:piles et des batteries}."],
    [12.4, 18.6, "Le {y:courant alternatif} : les électrons font des {y:allers-retours}, sans arrêt. C'est celui de ta prise."],
    [18.8, 24.6, "En France, il change de sens 100 fois par seconde : {y:50 allers-retours} par seconde, soit {y:50 hertz (Hz)}."],
    [24.8, 31.6, "Pourquoi l'alternatif ? Parce qu'il est {g:facile à produire} et {g:facile à transformer}. Tu vas voir."],
  ],
  draw(t) {
    const hiDC = t < 6.2 ? .6 : t < 12.4 ? 1 : .55, hiAC = t < 12.4 ? .45 : 1;
    [0, 1].forEach(k => {
      const y0 = k ? 520 : 160, h = 300, p = ap(t, k ? 1 : .4, .8) * (k ? hiAC : hiDC);
      const col = k ? C.yel : C.cyan;
      A(p * .9); ctx.fillStyle = '#0a1124'; rrect(90, y0, 1740, h, 30); ctx.fill();
      A(p); ctx.strokeStyle = rgba(col, .45); ctx.lineWidth = 2; rrect(90, y0, 1740, h, 30); ctx.stroke();
      icon(k ? 'plug' : 'battery', 190, y0 + 150, 110, col, p, t, 4);
      T(k ? 'ALTERNATIF' : 'CONTINU', 270, y0 + 130, 44, { w: 900, c: col, a: p, align: 'left' });
      T(k ? 'AC · prise de courant' : 'DC · piles, batteries', 270, y0 + 175, 24, { w: 500, f: BODY, c: C.mute, a: p, align: 'left' });
      // fil
      const wx0 = 660, wx1 = 1240, wy = y0 + 150;
      wireBandLocal(wx0, wx1, wy - 40, wy + 40, p);
      ctx.save(); ctx.beginPath(); ctx.rect(wx0, wy - 40, wx1 - wx0, 80); ctx.clip();
      for (let i = 0; i < 18; i++) {
        const base = wx0 + i * 34;
        const x = k ? base + 70 * Math.sin(TAU * .5 * t) : wx0 + fract(i / 18 + t * .18) * (wx1 - wx0 + 40) - 20;
        electron(x, wy + 18 * Math.sin(i * 1.7), 8, p);
      }
      ctx.restore();
      if (!k) arrow(880, wy - 70, 1020, wy - 70, col, 3, p, 14);
      else { const s = Math.sin(TAU * .5 * t); arrow(950 - 70 * s, wy - 70, 950 + 70 * s, wy - 70, col, 3, p * Math.abs(s), 14); }
      // graphe
      const gx0 = 1300, gx1 = 1780, gy = wy;
      line(gx0, gy, gx1, gy, C.dim, 2, p);
      line(gx0, gy - 100, gx0, gy + 100, C.dim, 2, p);
      T('temps →', gx1, gy + 125, 18, { w: 600, f: BODY, c: C.mute, a: p, align: 'right' });
      ctx.save(); ctx.beginPath();
      for (let x = gx0; x <= gx1; x += 4) {
        const tt = t - (gx1 - x) / 160;
        const v = k ? Math.sin(TAU * .5 * tt) : 1;
        x === gx0 ? ctx.moveTo(x, gy - v * 70) : ctx.lineTo(x, gy - v * 70);
      }
      ctx.restore();
      glowPath(() => { ctx.beginPath(); for (let x = gx0; x <= gx1; x += 4) { const tt = t - (gx1 - x) / 160; const v = k ? Math.sin(TAU * .5 * tt) : 1; x === gx0 ? ctx.moveTo(x, gy - v * 70) : ctx.lineTo(x, gy - v * 70); } }, col, 3, p);
      dot(gx1, gy - (k ? Math.sin(TAU * .5 * t) : 1) * 70, 8, col, p);
    });
    const hz = ap(t, 19, .7, E.back);
    if (hz > 0) {
      ctx.save(); ctx.translate(1530, 548); ctx.rotate(-.04);
      A(hz); ctx.fillStyle = C.yel; rrect(-140, -34, 280, 68, 34); ctx.fill();
      T('50 Hz', 0, 18, 46, { w: 900, c: '#2a1d00', a: hz });
      ctx.restore();
      T('(ici au ralenti)', 1530, 610, 20, { w: 500, f: BODY, c: C.mute, a: hz });
    }
    const why = ap(t, 25.2, .7, E.back);
    pill(1000, 485, '✓ facile à produire', C.green, why, 26);
    pill(1400, 485, '✓ facile à transformer', C.green, ap(t, 26.2, .7, E.back), 26);
  },
});

// ---------------------------------------------------------------- CH 08 · RÉSEAU
chapterCard('08', 'Le réseau', 'De la centrale à ta prise', C.yel);
function coilBlock(x, y, w, h, a, glowA) {
  const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
  g.addColorStop(0, '#7a3c14'); g.addColorStop(.5, '#e89a5c'); g.addColorStop(1, '#7a3c14');
  A(a); ctx.fillStyle = g; rrect(x - w / 2, y - h / 2, w, h, 12); ctx.fill();
  for (let i = 0; i < 14; i++) { A(a * .55); ctx.fillStyle = '#4a1f08'; ctx.fillRect(x - w / 2, y - h / 2 + 6 + i * (h - 12) / 14, w, 3); }
  halo(x, y, 140, C.orange, glowA);
}
const SOURCES = [['tower', 'La vapeur', 'centrales nucléaires, gaz, charbon…', C.white], ['dam', "L'eau", 'barrages hydroélectriques', C.blue], ['wind', 'Le vent', 'éoliennes', C.green], ['solar', 'Exception : le solaire', 'la lumière met directement les électrons en mouvement', C.yel]];
scene({
  dur: 28, tint: '#1f1a10',
  caps: [
    [.4, 6, "Comment fabrique-t-on l'électricité ? Avec un {r:aimant} et une {o:bobine} de fil de cuivre."],
    [6.2, 12.2, "Quand l'aimant tourne, il {y:pousse puis tire} les électrons du fil, dans un sens puis dans l'autre : du courant alternatif !"],
    [12.4, 18.2, "C'est l'{o:alternateur}. Presque toutes les centrales en ont un. Ce qui change, c'est ce qui le fait tourner :"],
    [18.4, 23.6, "la {w:vapeur} (centrales nucléaires, au gaz…), l'{b:eau} des barrages, ou le {g:vent} des éoliennes."],
    [23.8, 27.6, "Seule exception : le {y:panneau solaire}, où la lumière met directement les électrons en mouvement."],
  ],
  draw(t) {
    const a = ap(t, 0, .8), cx = 700, cy = 470;
    const th = integ(t, [[0, 0], [2, 0], [4, 2.2], [40, 2.2]]);
    const s = Math.sin(th);
    // stator
    strokeC(cx, cy, 250, '#2a3558', 26, a);
    strokeC(cx, cy, 250, C.dim, 2, a);
    coilBlock(cx - 250, cy, 90, 210, a, a * Math.abs(s) * .9);
    coilBlock(cx + 250, cy, 90, 210, a, a * Math.abs(s) * .9);
    // lignes de champ
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(th);
    for (let k = 1; k <= 3; k++) { A(a * .22); ctx.strokeStyle = C.violet; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 120 + k * 50, 40 + k * 38, 0, 0, TAU); ctx.stroke(); }
    // aimant
    A(a); ctx.fillStyle = '#e8435a'; rrect(0, -34, 150, 68, [0, 18, 18, 0]); ctx.fill();
    A(a); ctx.fillStyle = '#3f6fe0'; rrect(-150, -34, 150, 68, [18, 0, 0, 18]); ctx.fill();
    T('N', 100, 18, 50, { w: 900, a }); T('S', -100, 18, 50, { w: 900, a });
    ctx.restore();
    fillC(cx, cy, 14, '#c9cfe3', a);
    const ra = ap(t, 2, .6);
    for (let k = 0; k < 2; k++) { const g = -th * 0 + (k ? Math.PI : 0) + th; A(a * ra * .7); ctx.strokeStyle = C.white; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 300, g + .2, g + .9); ctx.stroke(); }
    callout(cx + 60, cy - 20, 1080, 180, 'Aimant', 'qui tourne', C.red, ap(t, 1, 1.2) * (1 - ap(t, 11.8, .6)), 'left');
    callout(cx - 280, cy + 80, 330, 770, 'Bobine', 'du fil de cuivre enroulé', C.orange, ap(t, 2, 1.2) * (1 - ap(t, 11.8, .6)), 'right');
    pill(cx, 120, 'ALTERNATEUR', C.orange, ap(t, 12.6, .6, E.back), 34);
    // sortie : fil + ampoule + courbe
    const oa = ap(t, 6.4, .8) * (1 - ap(t, 17.8, .6));
    if (oa > 0) {
      const wy = cy - 60;
      glowPath(() => { ctx.beginPath(); ctx.moveTo(cx + 295, wy); ctx.lineTo(1300, wy); }, C.dim, 8, oa, .3);
      for (let i = 0; i < 12; i++) electron(cx + 330 + i * 52 + 26 * Math.sin(th), wy, 7, oa);
      const br = Math.abs(s);
      halo(1360, wy - 10, 220 * br + 40, '#ffe08a', oa * br);
      A(oa * (.2 + .7 * br)); ctx.fillStyle = '#fff3c0'; circle(1360, wy - 10, 56); ctx.fill();
      strokeC(1360, wy - 10, 56, '#d8e0f5', 3, oa);
      const gx0 = 1080, gx1 = 1640, gy = 650;
      line(gx0, gy, gx1, gy, C.dim, 2, oa);
      glowPath(() => { ctx.beginPath(); for (let x = gx0; x <= gx1; x += 4) { const ang = integ(t - (gx1 - x) / 220, [[0, 0], [2, 0], [4, 2.2], [40, 2.2]]); const v = Math.sin(ang); x === gx0 ? ctx.moveTo(x, gy - v * 70) : ctx.lineTo(x, gy - v * 70); } }, C.yel, 3, oa);
      dot(gx1, gy - s * 70, 8, C.yel, oa);
      T('le courant change de sens à chaque demi-tour', (gx0 + gx1) / 2, gy + 110, 22, { w: 500, f: BODY, c: C.mute, a: oa });
    }
    // ce qui fait tourner
    SOURCES.forEach(([ic, name, sub, col], i) => {
      const p = ap(t, i < 3 ? 18.6 + i * 1.3 : 24, .7, E.back);
      if (p <= 0) return;
      const y = 250 + i * 150, x = 1140;
      ctx.save(); ctx.translate((1 - p) * 60, 0);
      A(p * .9); ctx.fillStyle = '#0b1226'; rrect(x, y - 60, 680, 120, 24); ctx.fill();
      A(p); ctx.strokeStyle = rgba(col, .45); ctx.lineWidth = 2; rrect(x, y - 60, 680, 120, 24); ctx.stroke();
      icon(ic, x + 70, y, 80, col, p, t * 2, 4);
      T(name, x + 140, y - 6, 34, { w: 800, c: col, a: p, align: 'left' });
      T(sub, x + 140, y + 32, 21, { w: 500, f: BODY, c: C.mute, a: p, align: 'left' });
      ctx.restore();
      if (i < 3) arrow(x - 10, y, cx + 320, cy + (i - 1) * 60, col, 2, p * .5 * (1 - ap(t, 23.8, .5)), 12);
    });
  },
});

// --- le grand voyage : panorama
const GROUND = 700;
const PYL = [1150, 1600, 2050, 2500], POLES = [3120, 3420, 3720], HOUSES = [4230, 4480, 4730];
function catenary(x1, y1, x2, y2, sag, n = 16) { const a = []; for (let i = 0; i <= n; i++) { const u = i / n; a.push([lerp(x1, x2, u), lerp(y1, y2, u) + sag * Math.sin(Math.PI * u)]); } return a; }
const NET = (() => {
  let pts = [[640, 610], [820, 610], [860, 560]];
  pts = pts.concat(catenary(860, 560, PYL[0] + 80, 342, 30).slice(1));
  for (let i = 0; i < PYL.length - 1; i++) pts = pts.concat(catenary(PYL[i] + 80, 342, PYL[i + 1] + 80, 342, 60).slice(1));
  pts = pts.concat(catenary(PYL[3] + 80, 342, 2800, 560, 40).slice(1));
  pts = pts.concat(catenary(2800, 560, POLES[0] + 40, 512, 25).slice(1));
  for (let i = 0; i < POLES.length - 1; i++) pts = pts.concat(catenary(POLES[i] + 40, 512, POLES[i + 1] + 40, 512, 30).slice(1));
  pts = pts.concat(catenary(POLES[2] + 40, 512, 3950, 600, 25).slice(1));
  pts = pts.concat(catenary(3950, 600, HOUSES[2] + 60, 600, 20, 30).slice(1));
  return pts;
})();
const NETL = polyLen(NET);
function netColor(x) { return x < 860 ? C.orange : x < 2800 ? C.red : x < 3950 ? C.orange : C.green; }
function pylon(x, a) {
  A(a); ctx.strokeStyle = '#7d88a8'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x - 50, GROUND); ctx.lineTo(x - 14, 320); ctx.lineTo(x, 290); ctx.lineTo(x + 14, 320); ctx.lineTo(x + 50, GROUND);
  for (let i = 0; i < 8; i++) { const y1 = GROUND - i * 48, y2 = y1 - 48, w1 = lerp(50, 14, (GROUND - y1) / 380), w2 = lerp(50, 14, (GROUND - y2) / 380); ctx.moveTo(x - w1, y1); ctx.lineTo(x + w2, y2); ctx.moveTo(x + w1, y1); ctx.lineTo(x - w2, y2); }
  ctx.moveTo(x - 90, 330); ctx.lineTo(x + 90, 330); ctx.moveTo(x - 70, 380); ctx.lineTo(x + 70, 380); ctx.stroke();
  for (const dx of [-80, 80]) { line(x + dx, 330, x + dx, 342, '#c9cfe3', 3, a); }
  for (const dx of [-60, 60]) { line(x + dx, 380, x + dx, 392, '#c9cfe3', 3, a); }
}
function transfo(x, a, col, label) {
  A(a); ctx.fillStyle = '#3a4566'; rrect(x - 60, GROUND - 120, 120, 120, 8); ctx.fill();
  for (let i = 0; i < 6; i++) { A(a); ctx.fillStyle = '#566188'; ctx.fillRect(x - 54 + i * 20, GROUND - 110, 8, 100); }
  for (const dx of [-30, 0, 30]) { A(a); ctx.fillStyle = '#b9c2dd'; rrect(x + dx - 6, GROUND - 160, 12, 40, 4); ctx.fill(); }
  halo(x, GROUND - 60, 160, col, a * .5);
}
function house(x, a, lit) {
  A(a); ctx.fillStyle = '#1b2440'; ctx.fillRect(x - 70, GROUND - 110, 140, 110);
  A(a); ctx.fillStyle = '#2b3760'; ctx.beginPath(); ctx.moveTo(x - 85, GROUND - 108); ctx.lineTo(x, GROUND - 170); ctx.lineTo(x + 85, GROUND - 108); ctx.closePath(); ctx.fill();
  for (const dx of [-36, 36]) { A(a); ctx.fillStyle = mixc('#0b1020', '#ffd97a', lit); ctx.fillRect(x + dx - 18, GROUND - 82, 36, 30); if (lit > 0) halo(x + dx, GROUND - 67, 70, C.yel, a * lit * .8); }
  A(a); ctx.fillStyle = '#0b1020'; ctx.fillRect(x - 14, GROUND - 44, 28, 44);
}
function worldLabel(x, y, big, small, col, a) {
  if (a <= 0) return;
  T(big, x, y, 50, { w: 900, c: col, a, glow: col, blur: 22 });
  if (small) T(small, x, y + 36, 24, { w: 600, f: BODY, c: C.mute, a });
}
scene({
  dur: 40, tint: '#141a30',
  caps: [
    [.4, 5.6, "Maintenant, suivons l'électricité, de la {o:centrale} jusqu'à ta prise."],
    [5.8, 11.6, "À la sortie, un {y:transformateur} fait grimper la tension jusqu'à {r:400 000 volts}."],
    [11.8, 18.6, "Pourquoi si haut ? Pour la même puissance, plus la tension est haute, plus le courant est faible… et {g:moins on perd d'énergie} en chaleur dans les câbles."],
    [18.8, 24.6, "Les lignes très haute tension traversent le pays. Puis d'autres transformateurs font {y:redescendre} la tension, étape par étape."],
    [24.8, 30.6, "20 000 V dans les lignes du quartier… puis {g:230 V} après le dernier transformateur, celui de ta rue."],
    [30.8, 35.6, "Et le transformateur ne fonctionne {y:qu'en alternatif}. Voilà pourquoi tout le réseau l'utilise !"],
    [35.8, 39.6, "À chaque seconde, le réseau produit exactement ce que le pays consomme. Un équilibre permanent."],
  ],
  draw(t) {
    const camX = kf(t, [[0, 520], [5.6, 520], [8.2, 900], [11.6, 900], [18.6, 1830], [24.6, 2900], [27.4, 3560], [30.6, 4300], [35.6, 4300], [38.6, 2440]]);
    const z = kf(t, [[0, 1], [5.6, 1], [8.2, 1.12], [11.6, 1.12], [13, .92], [18.6, .92], [24.6, 1.04], [30.6, 1.04], [35.6, 1.0], [38.6, .37]]);
    const a = ap(t, 0, .8);
    ctx.save(); ctx.translate(W / 2, 470); ctx.scale(z, z); ctx.translate(-camX, -480);
    // sol
    const gg = ctx.createLinearGradient(0, GROUND, 0, GROUND + 400); gg.addColorStop(0, '#16203d'); gg.addColorStop(1, '#05080f');
    A(a); ctx.fillStyle = gg; ctx.fillRect(-1000, GROUND, 7000, 600);
    A(a); ctx.fillStyle = '#2b3760'; ctx.fillRect(-1000, GROUND, 7000, 3);
    // centrale
    for (const tx of [250, 450]) {
      A(a); ctx.fillStyle = '#2a3354'; ctx.beginPath(); ctx.moveTo(tx - 90, GROUND); ctx.quadraticCurveTo(tx - 40, GROUND - 160, tx - 62, GROUND - 300); ctx.lineTo(tx + 62, GROUND - 300); ctx.quadraticCurveTo(tx + 40, GROUND - 160, tx + 90, GROUND); ctx.closePath(); ctx.fill();
      A(a); ctx.strokeStyle = '#4a5682'; ctx.lineWidth = 2; ctx.stroke();
      for (let k = 0; k < 8; k++) { const q = fract(t * .12 + k / 8 + tx * .001); fillC(tx + 20 * Math.sin(k * 3 + t * .4) + q * 60, GROUND - 320 - q * 260, 40 + q * 70, '#c9d3ef', a * (1 - q) * .22); }
    }
    A(a); ctx.fillStyle = '#323d64'; ctx.fillRect(540, GROUND - 110, 150, 110);
    A(a); ctx.fillStyle = '#3c4a78'; ctx.beginPath(); ctx.arc(615, GROUND - 110, 60, Math.PI, 0); ctx.fill();
    worldLabel(400, 190, 'CENTRALE', "l'alternateur produit le courant", C.orange, a * (1 - ap(t, 30, 1)));
    transfo(860, a, C.yel);
    worldLabel(860, 470, '↑ TRANSFORMATEUR', 'élévateur', C.yel, ap(t, 6.4, .8) * (1 - ap(t, 30, 1)));
    PYL.forEach(x => pylon(x, a));
    // fils (3 phases)
    const wires = [-80, 80].map(dx => { let p = []; for (let i = 0; i < PYL.length - 1; i++) p = p.concat(catenary(PYL[i] + dx, 342, PYL[i + 1] + dx, 342, 60)); return p; });
    wires.forEach(p => { A(a * .7); ctx.strokeStyle = '#8590b0'; ctx.lineWidth = 2; polyPath(p); ctx.stroke(); });
    worldLabel(1825, 190, '400 000 V', 'très haute tension', C.red, ap(t, 9, .8) * (1 - ap(t, 30, 1)));
    transfo(2800, a, C.orange);
    worldLabel(2800, 470, '↓ TRANSFORMATEUR', 'abaisseur', C.orange, ap(t, 20.5, .8) * (1 - ap(t, 30, 1)));
    POLES.forEach(x => { A(a); ctx.fillStyle = '#5c6788'; ctx.fillRect(x - 6, 500, 12, GROUND - 500); ctx.fillRect(x - 50, 504, 100, 8); });
    worldLabel(3420, 400, '20 000 V', 'moyenne tension', C.orange, ap(t, 24.8, .8) * (1 - ap(t, 30, 1)));
    // transfo de quartier
    A(a); ctx.fillStyle = '#2d5a43'; rrect(3890, GROUND - 120, 120, 120, 8); ctx.fill();
    A(a); ctx.strokeStyle = '#3dffa0'; ctx.lineWidth = 2; rrect(3890, GROUND - 120, 120, 120, 8); ctx.stroke();
    icon('bolt', 3950, GROUND - 60, 50, C.yel, a);
    worldLabel(3950, 470, '↓ TRANSFO DE RUE', null, C.green, ap(t, 26.5, .8) * (1 - ap(t, 30, 1)));
    worldLabel(4480, 380, '230 V', 'ta maison', C.green, ap(t, 28.4, .8) * (1 - ap(t, 32, 1)));
    HOUSES.forEach((x, i) => house(x, a, ap(t, 28 + i * .4, .6)));
    // fil principal + impulsions d'énergie
    glowPath(() => polyPath(NET), '#56628c', 2, a * .9, .4);
    for (let i = 0; i < 70; i++) {
      const s = fract(i / 70 + t * 520 / NETL) * NETL, [x, y] = polyAt(NET, s);
      const col = netColor(x);
      dot(x, y, x > 860 && x < 2800 ? 7 : 5.5, col, a);
    }
    ctx.restore();
    // encadré « pourquoi si haut »
    const wa = ap(t, 12, .7) * (1 - ap(t, 18.4, .6));
    if (wa > 0) {
      const bx = 260, by = 700, bw = 1400;
      A(wa * .95); ctx.fillStyle = '#0b1226'; rrect(bx, by, bw, 140, 24); ctx.fill();
      A(wa); ctx.strokeStyle = rgba(C.green, .5); ctx.lineWidth = 2; rrect(bx, by, bw, 140, 24); ctx.stroke();
      const rows = [['230 V', 'courant énorme', 'câbles brûlants, pertes énormes', C.red, 1], ['400 000 V', 'courant minuscule', 'très peu de pertes', C.green, .06]];
      rows.forEach(([v, c1, c2, col, f], i) => {
        const y = by + 48 + i * 52, p = ap(t, 12.6 + i * 1.6, .7);
        T(v, bx + 40, y + 12, 34, { w: 900, c: col, a: wa * p, align: 'left' });
        T('→ ' + c1, bx + 280, y + 10, 26, { w: 700, f: BODY, a: wa * p, align: 'left' });
        A(wa * p * .5); ctx.fillStyle = '#1a2340'; rrect(bx + 610, y - 6, 300, 20, 10); ctx.fill();
        A(wa * p); ctx.fillStyle = col; rrect(bx + 610, y - 6, Math.max(14, 300 * f * p), 20, 10); ctx.fill();
        T('→ ' + c2, bx + 940, y + 10, 26, { w: 600, f: BODY, c: col, a: wa * p, align: 'left' });
      });
    }
    // alternatif
    const ac = ap(t, 31, .6) * (1 - ap(t, 35.4, .5));
    pill(W / 2, 150, 'transformateur = uniquement en courant alternatif', C.yel, ac, 28);
    // équilibre
    const ba = ap(t, 36, .7);
    if (ba > 0) {
      const wob = Math.sin(t * 2.2) * .03;
      ctx.save(); ctx.translate(W / 2, 150); ctx.rotate(wob);
      line(-300, 0, 300, 0, C.white, 4, ba);
      pill(-300, 36, 'PRODUCTION', C.orange, ba, 22); pill(300, 36, 'CONSOMMATION', C.cyan, ba, 22);
      ctx.restore();
      A(ba); ctx.fillStyle = C.white; ctx.beginPath(); ctx.moveTo(W / 2, 150); ctx.lineTo(W / 2 - 22, 196); ctx.lineTo(W / 2 + 22, 196); ctx.closePath(); ctx.fill();
    }
  },
});

// ---------------------------------------------------------------- CH 09 · MAISON
chapterCard('09', 'Ta maison', 'Compteur, tableau, prises', C.green);
const CIRC = [
  ['Éclairage', C.yel, [[600, 612], [600, 572], [1440, 572]], [[612, 612], [612, 342], [1440, 342]]],
  ['Prises', C.cyan, [[596, 690], [596, 778], [1440, 778]]],
  ['Four', C.orange, [[624, 690], [624, 762], [1180, 762], [1180, 740]]],
  ['Chauffe-eau', C.red, [[636, 640], [980, 640], [980, 452], [1330, 452]]],
];
scene({
  dur: 24, tint: '#0f1f1c',
  caps: [
    [.4, 6, "Le câble arrive chez toi et passe d'abord par le {c:compteur} : il mesure tout ce que tu consommes."],
    [6.2, 12.2, "Ensuite, le {y:tableau électrique} : le centre de tri. Il répartit le courant en plusieurs {y:circuits}."],
    [12.4, 18.2, "Un circuit pour les lumières, un pour les prises, un pour le four, un pour le chauffe-eau…"],
    [18.4, 23.6, "Et chaque circuit est protégé par son propre {g:disjoncteur}."],
  ],
  draw(t) {
    const a = ap(t, 0, .8), G = 800;
    A(a * .6); ctx.fillStyle = '#16203d'; ctx.fillRect(0, G, W, 6);
    // poteau de rue
    A(a); ctx.fillStyle = '#5c6788'; ctx.fillRect(194, 400, 12, G - 400); ctx.fillRect(160, 404, 80, 8);
    const feed = catenary(200, 410, 470, 600, 50);
    glowPath(() => polyPath(feed), '#56628c', 3, a, .4);
    for (let i = 0; i < 6; i++) { const [x, y] = polyAt(feed, fract(i / 6 + t * .5) * polyLen(feed)); dot(x, y, 5, C.green, a); }
    // maison (coupe)
    A(a); ctx.fillStyle = '#0c1430'; ctx.fillRect(520, 330, 940, 470);
    A(a); ctx.fillStyle = '#16203f'; ctx.beginPath(); ctx.moveTo(490, 332); ctx.lineTo(990, 150); ctx.lineTo(1490, 332); ctx.closePath(); ctx.fill();
    A(a); ctx.strokeStyle = '#3a4a7a'; ctx.lineWidth = 6; ctx.strokeRect(520, 330, 940, 470);
    ctx.fillStyle = '#3a4a7a'; ctx.fillRect(520, 556, 940, 8); ctx.fillRect(986, 330, 8, 470);
    [['Salon', 755, 650], ['Cuisine', 1225, 650], ['Chambre', 755, 420], ['Salle de bain', 1225, 420]].forEach(([n, x, y]) => T(n.toUpperCase(), x, y, 18, { w: 700, f: BODY, c: '#4a5a8a', a, ls: 4 }));
    // mobilier
    icon('tv', 820, 720, 90, '#3a4a7a', a, t, 3); icon('oven', 1260, 720, 90, '#3a4a7a', a, t, 3);
    A(a); ctx.fillStyle = '#26345e'; rrect(640, 470, 200, 50, 10); ctx.fill(); rrect(640, 440, 50, 40, 8); ctx.fill();
    A(a); ctx.fillStyle = '#26345e'; rrect(1300, 400, 70, 130, 30); ctx.fill();
    // compteur
    A(a); ctx.fillStyle = '#cfe8a8'; rrect(450, 600, 50, 80, 8); ctx.fill();
    A(a); ctx.fillStyle = '#0d1a10'; ctx.fillRect(458, 612, 34, 16);
    glowLine(500, 640, 590, 640, C.green, 3, a);
    callout(475, 600, 330, 200, 'Compteur', 'mesure ta consommation', C.green, ap(t, .8, 1.2) * (1 - ap(t, 11.8, .5)), 'right');
    // tableau
    A(a); ctx.fillStyle = '#e6eaf5'; rrect(580, 600, 70, 100, 8); ctx.fill();
    for (let i = 0; i < 4; i++) { A(a); ctx.fillStyle = CIRC[i][1]; ctx.fillRect(588 + i * 15, 630, 10, 36); }
    callout(615, 650, 330, 310, 'Tableau électrique', 'le centre de tri', C.yel, ap(t, 6.4, 1.2) * (1 - ap(t, 17.6, .5)), 'right');
    // circuits
    CIRC.forEach(([name, col, ...paths], i) => {
      const on = ap(t, 12.4 + i * 1.3, 1.1, E.io);
      paths.forEach(p => {
        const part = polyPart(p, on);
        if (on > 0) glowPath(() => polyPath(part), col, 3, a);
        if (on >= 1) { const L = polyLen(p); for (let k = 0; k < 8; k++) { const [x, y] = polyAt(p, fract(k / 8 + t * .35) * L); dot(x, y, 4.5, col, a); } }
      });
      if (on > 0) pill(1640, 400 + i * 70, name, col, on, 24);
    });
    const lights = ap(t, 13.2, .6);
    [[755, 572], [1225, 572], [755, 342], [1225, 342]].forEach(([x, y]) => { line(x, y, x, y + 26, '#8590b0', 2, a); fillC(x, y + 34, 10, mixc('#3a4566', '#fff3c0', lights), a); halo(x, y + 60, 170, C.yel, a * lights * .7); });
    const tvOn = ap(t, 14, .6); A(a * tvOn); ctx.fillStyle = '#4dc3ff'; ctx.fillRect(781, 694, 78, 46); halo(820, 715, 100, C.cyan, a * tvOn * .5);
    const ovOn = ap(t, 15.2, .6); halo(1260, 726, 120, C.orange, a * ovOn); A(a * ovOn); ctx.fillStyle = '#ff7a2a'; ctx.fillRect(1236, 714, 48, 26);
    const ceOn = ap(t, 16.6, .6); halo(1335, 465, 110, C.red, a * ceOn * .7);
    // disjoncteurs
    const dj = ap(t, 18.6, .7, E.back);
    if (dj > 0) {
      CIRC.forEach(([, col], i) => { const x = 1595 + i * 0, y = 400 + i * 70; A(dj); ctx.fillStyle = '#e6eaf5'; rrect(1530, y - 22, 34, 44, 6); ctx.fill(); A(dj); ctx.fillStyle = C.green; ctx.fillRect(1541, y - 16, 12, 14); });
      T('1 circuit = 1 disjoncteur', 1640, 690, 24, { w: 700, f: BODY, c: C.green, a: dj });
    }
  },
});
const BRK = ['Éclairage', 'Prises salon', 'Cuisine', 'Four', 'Chauffe-eau', 'Chambres'];
function breaker(x, y, w, on, a, col, label, big) {
  A(a); ctx.fillStyle = '#e6eaf5'; rrect(x - w / 2, y - 110, w, 220, 10); ctx.fill();
  A(a); ctx.fillStyle = '#c7cde0'; ctx.fillRect(x - w / 2, y - 110, w, 30); ctx.fillRect(x - w / 2, y + 80, w, 30);
  A(a); ctx.fillStyle = '#2b3350'; rrect(x - 20, y - 60, 40, 120, 8); ctx.fill();
  const ly = lerp(y + 18, y - 50, on);
  A(a); ctx.fillStyle = on > .5 ? '#1c1f2b' : '#1c1f2b'; rrect(x - 16, ly, 32, 34, 6); ctx.fill();
  A(a); ctx.fillStyle = on > .5 ? C.green : C.red; ctx.fillRect(x - w / 2 + 10, y - 100, 14, 10);
  if (big) T(big, x, y - 82, 14, { w: 800, f: BODY, c: '#2b3350', a });
  T(label, x, y + 150, 17, { w: 700, f: BODY, c: col || C.white, a });
}
scene({
  dur: 26, tint: '#101c26',
  caps: [
    [.4, 6, "Si trop de courant passe — trop d'appareils branchés, ou un {r:court-circuit} — les fils chauffent dangereusement."],
    [6.2, 11.6, "Le {g:disjoncteur} le détecte et {g:coupe tout seul}, en une fraction de seconde. Plus de danger."],
    [11.8, 18.2, "L'{c:interrupteur différentiel}, lui, vérifie que tout le courant qui part revient bien."],
    [18.4, 25.6, "S'il manque ne serait-ce que {y:30 milliampères} — par exemple parce que le courant passe à travers une personne — il coupe {g:immédiatement}."],
  ],
  draw(t) {
    const a = ap(t, 0, .8);
    const px = 960, py = 520;
    A(a * .95); ctx.fillStyle = '#121a33'; rrect(px - 560, py - 190, 1120, 400, 30); ctx.fill();
    A(a); ctx.strokeStyle = '#2b3760'; ctx.lineWidth = 3; rrect(px - 560, py - 190, 1120, 400, 30); ctx.stroke();
    A(a); ctx.fillStyle = '#5c6788'; ctx.fillRect(px - 520, py - 140, 1040, 10);
    const diffOn = 1 - ap(t, 20.6, .25, E.out);
    const x0 = px - 356, SP = 120;
    breaker(x0, py, 150, diffOn, a, C.cyan, 'DIFFÉRENTIEL', '30 mA');
    const cuisOn = 1 - ap(t, 6.5, .25, E.out);
    BRK.forEach((n, i) => {
      const x = x0 + 140 + i * SP;
      const on = (i === 2 ? cuisOn : 1) * diffOn;
      breaker(x, py, 96, on, a, i === 2 && t < 11.8 ? C.red : C.white, n);
      // fil sortant
      const live = on > .5;
      line(x, py + 110, x, py + 126, live ? (i === 2 && t < 6.6 ? mixc(C.cyan, C.red, prog(t, 1, 6)) : C.cyan) : '#3a4566', 5, a);
    });
    // clac
    const fl = Math.max(0, 1 - Math.abs(t - 6.6) / .4);
    if (fl > 0) { halo(x0 + 140 + 2 * SP, py, 260, C.yel, fl); T('CLAC !', x0 + 140 + 2 * SP, py - 230, 60, { w: 900, c: C.yel, a: fl * 1.2 }); }
    const fl2 = Math.max(0, 1 - Math.abs(t - 20.7) / .45);
    if (fl2 > 0) { halo(x0, py, 320, C.yel, fl2); T('CLAC !', x0, py - 230, 60, { w: 900, c: C.yel, a: fl2 * 1.2 }); }
    // phase 1 : surcharge
    const p1 = ap(t, .6, .6) * (1 - ap(t, 11.4, .5));
    if (p1 > 0) {
      const cx = x0 + 140 + 2 * SP;
      const I = t < 6.6 ? kf(t, [[1.2, 0], [2.2, 8], [3.4, 8], [4, 14], [5, 14], [5.6, 26]]) : 0;
      [['kettle', 1.2], ['oven', 3.4], ['hair', 5]].forEach(([ic, tt], k) => { const p = ap(t, tt, .5, E.back) * p1; icon(ic, 1280 + k * 140, 170, 70, t > 6.6 ? '#3a4566' : C.orange, p, t, 4); });
      A(p1 * .92); ctx.fillStyle = '#0b1226'; rrect(cx - 330, 120, 540, 110, 20); ctx.fill();
      const col = I > 20 ? C.red : C.cyan;
      T('CIRCUIT CUISINE', cx - 300, 160, 18, { w: 800, f: BODY, c: C.mute, a: p1, align: 'left', ls: 3 });
      T((Math.round(I * 10) / 10).toString().replace('.', ',') + ' A', cx - 300, 210, 44, { w: 900, c: col, a: p1, align: 'left' });
      A(p1 * .5); ctx.fillStyle = '#1a2340'; rrect(cx - 100, 180, 280, 16, 8); ctx.fill();
      A(p1); ctx.fillStyle = col; rrect(cx - 100, 180, 280 * clamp(I / 30), 16, 8); ctx.fill();
      line(cx - 100 + 280 * 20 / 30, 170, cx - 100 + 280 * 20 / 30, 206, C.white, 2, p1);
      T('max 20 A', cx - 100 + 280 * 20 / 30, 165, 14, { w: 700, f: BODY, c: C.white, a: p1 });
    }
    // phase 2 : différentiel
    const p2 = ap(t, 12, .6);
    if (p2 > 0) {
      const leak = ap(t, 18.6, 1.2);
      const out = 10, back = t < 20.6 ? 10 - .03 * leak : 0;
      const bx = 520, by = 120;
      A(p2 * .92); ctx.fillStyle = '#0b1226'; rrect(bx, by, 880, 150, 20); ctx.fill();
      A(p2); ctx.strokeStyle = rgba(C.cyan, .4); ctx.lineWidth = 2; rrect(bx, by, 880, 150, 20); ctx.stroke();
      arrow(bx + 40, by + 50, bx + 200, by + 50, C.red, 4, p2, 14);
      T('ALLER', bx + 220, by + 60, 24, { w: 800, f: BODY, c: C.white, a: p2, align: 'left' });
      T(t < 20.6 ? out.toFixed(3).replace('.', ',') + ' A' : '0,000 A', bx + 520, by + 62, 34, { w: 800, c: C.white, a: p2, align: 'right' });
      arrow(bx + 200, by + 108, bx + 40, by + 108, C.blue, 4, p2, 14);
      T('RETOUR', bx + 220, by + 118, 24, { w: 800, f: BODY, c: C.white, a: p2, align: 'left' });
      T(back.toFixed(3).replace('.', ',') + ' A', bx + 520, by + 120, 34, { w: 800, c: leak > .1 && t < 20.6 ? C.red : C.white, a: p2, align: 'right' });
      const ok = leak < .1;
      if (t < 20.6) {
        pill(bx + 720, by + 75, ok ? '✓ tout revient' : '⚠ fuite : 30 mA', ok ? C.green : C.red, p2, 26);
      } else pill(bx + 720, by + 75, 'COUPÉ', C.green, p2, 30);
      // personne
      const pa = leak * (1 - ap(t, 22, 1));
      if (pa > 0) {
        const hx = 1620, hy = 330;
        fillC(hx, hy, 26, C.red, pa * .9);
        A(pa); ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx, hy + 30); ctx.lineTo(hx, hy + 120); ctx.moveTo(hx, hy + 120); ctx.lineTo(hx - 26, hy + 200); ctx.moveTo(hx, hy + 120); ctx.lineTo(hx + 26, hy + 200); ctx.moveTo(hx, hy + 55); ctx.lineTo(hx - 60, hy + 20); ctx.stroke();
        for (let k = 0; k < 5; k++) { const q = fract(t * 1.5 + k / 5); dot(hx, hy + 40 + q * 160, 5, C.yel, pa); }
      }
    }
  },
});
scene({
  dur: 22, tint: '#101a26',
  caps: [
    [.4, 6, "Et la prise ? Derrière, il y a {w:trois fils}, chacun avec son rôle."],
    [6.2, 11.6, "La {r:phase} : c'est elle qui apporte la tension. Le fil « sous pression »."],
    [11.8, 16.6, "Le {b:neutre} : le chemin du retour, pour fermer la boucle."],
    [16.8, 21.6, "La {g:terre} : la sécurité. En cas de fuite, elle envoie le courant dans le sol… au lieu de passer par toi."],
  ],
  draw(t) {
    const a = ap(t, 0, .8), sx = 560, sy = 470;
    // fils (derrière)
    const W3 = [
      ['PHASE', C.red, 'apporte la tension (230 V)', [sx - 50, sy + 10], [1160, 290], 6.4],
      ['NEUTRE', C.blue, 'le chemin du retour', [sx + 50, sy + 10], [1160, 470], 12],
      ['TERRE', C.green, 'la sécurité : vers le sol', [sx, sy - 70], [1160, 650], 17],
    ];
    W3.forEach(([name, col, sub, [x1, y1], [x2, y2], t0], i) => {
      const p = ap(t, t0, 1.2, E.io);
      if (p <= 0) return;
      const pts = []; for (let k = 0; k <= 30; k++) { const u = k / 30; pts.push([lerp(x1, x2, u) + 0 * u, lerp(y1, y2, E.io(u))]); }
      const part = polyPart(pts, p);
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      A(a); ctx.strokeStyle = col; ctx.lineWidth = 16; polyPath(part); ctx.stroke();
      if (i === 2) { ctx.setLineDash([18, 18]); A(a); ctx.strokeStyle = C.yel; ctx.lineWidth = 16; polyPath(part); ctx.stroke(); ctx.setLineDash([]); }
      A(a * .35); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.translate(0, -4); polyPath(part); ctx.stroke();
      ctx.restore();
      if (i < 2 && p >= 1) { const L = polyLen(pts); for (let k = 0; k < 6; k++) { const s = fract(k / 6 + t * .4 * (i ? -1 : 1)) * L; const [x, y] = polyAt(pts, i ? L - s : s); dot(x, y, 6, C.white, a * .8); } }
      const lp = ap(t, t0 + .6, .8);
      T(name, x2 + 40, y2 + 4, 52, { w: 900, c: col, a: lp, align: 'left' });
      T(sub, x2 + 42, y2 + 46, 26, { w: 500, f: BODY, c: C.mute, a: lp, align: 'left' });
      if (i === 2 && lp > 0) {
        // symbole de terre
        const gx = x2 + 520, gy = y2 - 20;
        line(gx, gy - 30, gx, gy, C.green, 4, lp);
        [40, 26, 12].forEach((w, k) => line(gx - w, gy + k * 12, gx + w, gy + k * 12, C.green, 4, lp));
      }
    });
    // la prise (devant)
    const pp = ap(t, .2, .9, E.back);
    ctx.save(); ctx.translate(sx, sy); ctx.scale(lerp(.8, 1, pp), lerp(.8, 1, pp));
    A(a); ctx.fillStyle = '#e9edf7'; rrect(-190, -190, 380, 380, 60); ctx.fill();
    A(a); ctx.strokeStyle = '#b9c2dd'; ctx.lineWidth = 3; rrect(-190, -190, 380, 380, 60); ctx.stroke();
    const g = ctx.createRadialGradient(0, -20, 30, 0, 0, 140); g.addColorStop(0, '#c7cde0'); g.addColorStop(1, '#9aa3be');
    A(a); ctx.fillStyle = g; circle(0, 0, 135); ctx.fill();
    [[-50, 10, C.red, 6.4], [50, 10, C.blue, 12]].forEach(([x, y, col, t0]) => { fillC(x, y, 17, '#1b1f2c', a); const q = ap(t, t0, .6); strokeC(x, y, 26, col, 4, a * q); halo(x, y, 80, col, a * q * .6); });
    const tq = ap(t, 17, .6);
    A(a); ctx.fillStyle = '#d7dbe8'; rrect(-14, -96, 28, 46, 8); ctx.fill(); A(a); ctx.strokeStyle = '#7d88a8'; ctx.lineWidth = 2; rrect(-14, -96, 28, 46, 8); ctx.stroke();
    strokeC(0, -73, 36, C.green, 4, a * tq); halo(0, -73, 90, C.green, a * tq * .6);
    ctx.restore();
  },
});

// ---------------------------------------------------------------- CH 10 · APPAREILS
chapterCard('10', 'Tes appareils', "Ce que devient l'électricité", C.violet);
const USES = [['CHALEUR', C.orange, 'radiateur · four · bouilloire'], ['LUMIÈRE', C.yel, 'LED · écrans · lampes'], ['MOUVEMENT', C.cyan, 'ventilateur · lave-linge · train'], ['INFORMATION', C.violet, 'téléphone · ordinateur · box']];
scene({
  dur: 24, tint: '#18122c',
  caps: [
    [.4, 5.6, "Dans tes appareils, l'électricité se transforme. Toujours en l'une de ces quatre choses :"],
    [5.8, 10.1, "De la {o:chaleur} : radiateur, four, grille-pain, sèche-cheveux… grâce à la résistance."],
    [10.3, 14.6, "De la {y:lumière} : une LED transforme le courant directement en lumière, presque sans chauffer."],
    [14.8, 19.1, "Du {c:mouvement} : un moteur utilise des aimants et des bobines… comme l'alternateur, mais à l'envers !"],
    [19.3, 23.6, "Et de l'{v:information} : ton téléphone contient des milliards de minuscules {v:interrupteurs}, qui calculent avec des 0 et des 1."],
  ],
  draw(t) {
    const cw = 390, gap = 36, x0 = W / 2 - (4 * cw + 3 * gap) / 2;
    const win4 = [[5.8, 10.1], [10.3, 14.6], [14.8, 19.1], [19.3, 23.6]];
    USES.forEach(([name, col, sub], i) => {
      const pop = ap(t, .4 + i * .15, .7, E.back);
      const [w0, w1] = win4[i];
      const act = ap(t, w0, .5) * (1 - ap(t, w1, .5)), done = t > w0 ? 1 : 0;
      const lv = Math.max(act, done * .55, t < 5.8 ? .35 : .25);
      const x = x0 + i * (cw + gap), y = 190, h = 520, cx = x + cw / 2, cy = 380;
      ctx.save(); ctx.translate(cx, y + h / 2); const s = lerp(.7, 1, pop) * (1 + act * .04); ctx.scale(s, s); ctx.translate(-cx, -(y + h / 2));
      A(pop * .92); ctx.fillStyle = '#0b1226'; rrect(x, y, cw, h, 30); ctx.fill();
      A(pop); ctx.strokeStyle = mixc('#222c4a', col, lv); ctx.lineWidth = 2 + act * 2; rrect(x, y, cw, h, 30); ctx.stroke();
      halo(cx, cy, 260, col, pop * act * .8);
      const al = pop * (.35 + .65 * lv);
      if (i === 0) {
        icon('heater', cx, cy, 170, col, al, t, 5);
        for (let k = 0; k < 4; k++) { const q = fract(t * .6 + k / 4); A(al * Math.sin(Math.PI * q)); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); for (let yy = 0; yy < 60; yy += 4) ctx[yy ? 'lineTo' : 'moveTo'](cx - 60 + k * 40 + 8 * Math.sin(yy * .15 + t * 4), cy - 100 - q * 70 - yy); ctx.stroke(); }
      } else if (i === 1) {
        A(al); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy - 10, 44, Math.PI, 0); ctx.lineTo(cx + 44, cy + 40); ctx.lineTo(cx - 44, cy + 40); ctx.closePath(); ctx.fill();
        A(al); ctx.fillStyle = '#8590b0'; ctx.fillRect(cx - 54, cy + 40, 108, 14); ctx.fillRect(cx - 24, cy + 54, 6, 70); ctx.fillRect(cx + 18, cy + 54, 6, 56);
        for (let k = 0; k < 16; k++) { const g = -Math.PI + k * Math.PI / 15, q = fract(t * .9 + k * .37); dot(cx + Math.cos(g) * (60 + q * 110), cy - 10 + Math.sin(g) * (60 + q * 110), 5, col, al * (1 - q) * (.4 + act)); }
      } else if (i === 2) {
        const sp = integ(t, [[0, 1], [14.8, 1], [16, 9], [40, 9]]);
        icon('fan', cx, cy, 200, col, al, sp, 5);
      } else {
        icon('chip', cx, cy, 150, col, al, t, 5);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
          const rr = rng(r * 31 + c * 7 + Math.floor(t * (4 + act * 8)))();
          T(rr > .5 ? '1' : '0', x + 50 + c * 58, (r < 2 ? y + 40 + r * 34 : y + 290 + (r - 2) * 34), 24, { w: 700, f: BODY, c: col, a: al * .6 });
        }
      }
      T(name, cx, y + 440, 40, { w: 900, c: lv > .5 ? col : C.white, a: pop * (.5 + .5 * lv), ls: 3 });
      T(sub, cx, y + 480, 20, { w: 500, f: BODY, c: C.mute, a: pop });
      ctx.restore();
    });
  },
});
scene({
  dur: 16, tint: '#101a2c',
  caps: [
    [.4, 7, "Mais ton téléphone, lui, fonctionne en {c:courant continu}, avec une toute petite tension."],
    [7.2, 15.6, "Son {y:chargeur} transforme le 230 V alternatif de la prise en environ {c:5 V continu}. Un mini-poste électrique dans ta main !"],
  ],
  draw(t) {
    const a = ap(t, 0, .8), y = 470;
    // prise
    icon('plug', 300, y, 200, C.yel, a, t, 5);
    T('PRISE', 300, y + 160, 28, { w: 900, c: C.yel, a, ls: 4 });
    // signal alternatif
    const s1 = ap(t, .6, 1);
    glowPath(() => { ctx.beginPath(); for (let x = 420; x <= 780; x += 3) { const v = Math.sin((x - t * 220) * .05) * 60; x === 420 ? ctx.moveTo(x, y + v) : ctx.lineTo(x, y + v); } }, C.yel, 4, a * s1);
    T('230 V ~ alternatif', 600, y - 110, 30, { w: 800, c: C.yel, a: a * s1 });
    // chargeur
    const cp = ap(t, 2, .8, E.back);
    ctx.save(); ctx.translate(960, y); ctx.scale(lerp(.7, 1, cp), lerp(.7, 1, cp));
    A(a * cp); ctx.fillStyle = '#e9edf7'; rrect(-150, -120, 300, 240, 34); ctx.fill();
    T('CHARGEUR', 0, -60, 30, { w: 900, c: '#1b2440', a: a * cp, ls: 3 });
    const st = [['↓', 'baisse la tension', ap(t, 8, .6)], ['⇉', 'redresse le courant', ap(t, 9.6, .6)]];
    st.forEach(([ic, txt, p], k) => { T(ic, -110, 2 + k * 56, 34, { w: 900, c: k ? C.cyan : C.orange, a: a * cp * (.3 + .7 * p), align: 'left' }); T(txt, -70, k * 56, 22, { w: 700, f: BODY, c: '#1b2440', a: a * cp * (.3 + .7 * p), align: 'left' }); });
    ctx.restore();
    // signal continu
    const s2 = ap(t, 3, 1);
    glowPath(() => { ctx.beginPath(); ctx.moveTo(1140, y - 30); ctx.lineTo(1500, y - 30); }, C.cyan, 4, a * s2);
    for (let k = 0; k < 8; k++) dot(1140 + fract(k / 8 + t * .5) * 360, y - 30, 6, C.cyan, a * s2);
    T('5 V ⎓ continu', 1320, y - 110, 30, { w: 800, c: C.cyan, a: a * s2 });
    // téléphone + batterie
    const px = 1650;
    A(a); ctx.strokeStyle = C.white; ctx.lineWidth = 5; rrect(px - 80, y - 160, 160, 320, 28); ctx.stroke();
    const lvl = .12 + .85 * prog(t, 3, 15);
    A(a); ctx.strokeStyle = C.green; ctx.lineWidth = 4; rrect(px - 40, y - 60, 80, 140, 10); ctx.stroke(); ctx.fillStyle = C.green; ctx.fillRect(px - 14, y - 72, 28, 10);
    A(a); ctx.fillStyle = C.green; ctx.fillRect(px - 32, y + 72 - 124 * lvl, 64, 124 * lvl);
    halo(px, y, 160, C.green, a * .4);
    T(Math.round(lvl * 100) + ' %', px, y + 130, 28, { w: 800, c: C.green, a });
  },
});

// ---------------------------------------------------------------- CH 11 · SÉCURITÉ
chapterCard('11', 'Sécurité', 'Le plus important de tous', C.red);
const RULES = [['panel', 'Coupe le disjoncteur', 'avant de toucher un fil ou une ampoule', C.green, 12.6], ['drop', "L'eau et l'électricité", 'ne font jamais bon ménage', C.blue, 15], ['pylon', 'Haute tension = danger', "on ne s'approche jamais, même d'un câble au sol", C.red, 18]];
scene({
  dur: 24, tint: '#2a0f16',
  caps: [
    [.4, 6, "Dernière chose, la plus importante : ton {r:corps conduit l'électricité}, surtout s'il est mouillé."],
    [6.2, 12.2, "Quelques dizaines de milliampères qui traversent le cœur peuvent suffire à le {r:dérégler}."],
    [12.4, 17.6, "Alors : on {g:coupe le disjoncteur} avant de toucher un fil, et on garde l'{b:eau} loin des prises."],
    [17.8, 23.6, "Et on ne s'approche {r:jamais} des lignes ou des postes haute tension, même tombés au sol."],
  ],
  draw(t) {
    const a = ap(t, 0, .8), hx = 560, G = 800;
    A(a * .6); ctx.fillStyle = '#3a1a24'; ctx.fillRect(250, G, 640, 5);
    // fil dénudé
    line(720, 80, 720, 210, '#8590b0', 8, a);
    const sp = fract(t * 2.3);
    if (sp < .4) { const pts = bolt(720, 210, 700, 240, Math.floor(t * 12), 20, 4); glowPath(() => polyPath(pts), C.yel, 2, a); }
    halo(720, 215, 80, C.yel, a * (.5 + .5 * Math.sin(t * 20)));
    // silhouette
    const body = '#2b3352';
    fillC(hx, 280, 52, body, a);
    A(a); ctx.fillStyle = body; rrect(hx - 78, 345, 156, 250, 50); ctx.fill();
    A(a); ctx.strokeStyle = body; ctx.lineWidth = 46; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx + 55, 380); ctx.lineTo(705, 240); ctx.moveTo(hx - 55, 380); ctx.lineTo(hx - 110, 540);
    ctx.moveTo(hx - 35, 590); ctx.lineTo(hx - 45, G - 20); ctx.moveTo(hx + 35, 590); ctx.lineTo(hx + 45, G - 20); ctx.stroke();
    // trajet du courant
    const path = [[705, 240], [hx + 40, 390], [hx, 430], [hx, 590], [hx + 40, G - 20], [hx + 40, G + 30]];
    const ca = ap(t, 1, .8);
    glowPath(() => polyPath(path), C.red, 4, a * ca * (.6 + .4 * Math.sin(t * 10)));
    const L = polyLen(path);
    for (let k = 0; k < 10; k++) { const [x, y] = polyAt(path, fract(k / 10 + t * .7) * L); dot(x, y, 7, C.yel, a * ca); }
    // cœur
    const beat = t < 6.2 ? Math.pow(Math.max(0, Math.sin(t * 7)), 8) : Math.abs(Math.sin(t * 19 + Math.sin(t * 7) * 2)) * rng(Math.floor(t * 10))();
    ctx.save(); ctx.translate(hx - 10, 430); ctx.scale(1 + beat * .18, 1 + beat * .18);
    icon('heart', 0, 0, 70, C.red, a, t, 6); ctx.restore();
    halo(hx - 10, 430, 120, C.red, a * beat);
    pill(hx - 220, 230, 'le corps = conducteur', C.red, ap(t, 1.5, .8) * (1 - ap(t, 11.8, .5)), 24);
    const ma = ap(t, 6.6, .7, E.back);
    if (ma > 0) {
      A(ma * .92); ctx.fillStyle = '#0b1226'; rrect(170, 640, 300, 130, 22); ctx.fill();
      A(ma); ctx.strokeStyle = rgba(C.red, .6); ctx.lineWidth = 2; rrect(170, 640, 300, 130, 22); ctx.stroke();
      T('30 mA', 320, 712, 56, { w: 900, c: C.red, a: ma });
      T('= 0,03 ampère', 320, 748, 22, { w: 500, f: BODY, c: C.mute, a: ma });
    }
    // règles
    RULES.forEach(([ic, ttl, sub, col, t0], i) => {
      const p = ap(t, t0, .7, E.back);
      if (p <= 0) return;
      const x = 1000, y = 210 + i * 190;
      ctx.save(); ctx.translate((1 - p) * 80, 0);
      A(p * .92); ctx.fillStyle = '#0b1226'; rrect(x, y, 800, 160, 26); ctx.fill();
      A(p); ctx.strokeStyle = rgba(col, .55); ctx.lineWidth = 2; rrect(x, y, 800, 160, 26); ctx.stroke();
      halo(x + 90, y + 80, 110, col, p * .5);
      icon(ic, x + 90, y + 80, 90, col, p, t, 4.5);
      T(ttl, x + 180, y + 72, 38, { w: 800, c: col, a: p, align: 'left' });
      T(sub, x + 180, y + 114, 24, { w: 500, f: BODY, c: C.mute, a: p, align: 'left' });
      ctx.restore();
    });
  },
});

// ---------------------------------------------------------------- RÉCAP
const RECAP = [['U', 'TENSION', 'volts (V)', 'la poussée', C.yel, 5.4], ['I', 'COURANT', 'ampères (A)', 'le débit', C.cyan, 10.4], ['R', 'RÉSISTANCE', 'ohms (Ω)', 'le frein (qui chauffe)', C.red, 14.9], ['P', 'PUISSANCE', 'watts (W)', "l'énergie par seconde", C.orange, 19.4]];
const CHAIN = [['tower', 'Centrale', C.orange], ['pylon', 'Lignes THT', C.red], ['box', 'Transfos', C.yel], ['panel', 'Tableau', C.green], ['plug', 'Prise', C.cyan], ['bulb', 'Appareil', C.yel]];
scene({
  dur: 32, noChap: true, hudLabel: 'RÉCAP', tint: '#141a34',
  caps: [
    [.6, 5, "Récapitulons."],
    [5.2, 10.1, "La {y:tension}, en volts : la {y:poussée} qui met les électrons en mouvement."],
    [10.3, 14.6, "Le {c:courant}, en ampères : le {c:débit} d'électrons qui circulent."],
    [14.8, 19.1, "La {r:résistance}, en ohms : ce qui {r:freine}… et qui chauffe."],
    [19.3, 23.6, "La {o:puissance}, en watts : l'{o:énergie} utilisée à chaque seconde."],
    [23.8, 31.6, "Et le voyage : {o:centrale} → {r:lignes haute tension} → {y:transformateurs} → {g:tableau} → {c:prise} → ton appareil."],
  ],
  draw(t) {
    const tp = 1 - ap(t, 4.6, .6);
    if (tp > 0) wordsIn('Ce que tu dois retenir', W / 2, 500, 110, t, .3, { w: 900, a: tp, stag: .12 });
    const cw = 400, gap = 30, x0 = W / 2 - (4 * cw + 3 * gap) / 2;
    RECAP.forEach(([sym, name, unit, desc, col, t0], i) => {
      const p = ap(t, t0, .8, E.back);
      if (p <= 0) return;
      const x = x0 + i * (cw + gap), y = 150, h = 330, cx = x + cw / 2;
      ctx.save(); ctx.translate(cx, y + h / 2); ctx.scale(lerp(.7, 1, p), lerp(.7, 1, p)); ctx.translate(-cx, -(y + h / 2));
      A(p * .92); ctx.fillStyle = '#0b1226'; rrect(x, y, cw, h, 30); ctx.fill();
      A(p); ctx.strokeStyle = rgba(col, .6); ctx.lineWidth = 2; rrect(x, y, cw, h, 30); ctx.stroke();
      halo(cx, y + 110, 180, col, p * .6);
      T(sym, cx, y + 150, 130, { w: 900, c: col, a: p, glow: col, blur: 30 });
      T(name, cx, y + 215, 34, { w: 900, a: p, ls: 3 });
      T(unit, cx, y + 252, 24, { w: 600, f: BODY, c: col, a: p });
      T(desc, cx, y + 294, 22, { w: 500, f: BODY, c: C.mute, a: p });
      ctx.restore();
    });
    const fa = ap(t, 21.5, .8);
    if (fa > 0) {
      T('U = R × I', W / 2 - 260, 575, 54, { w: 900, c: C.white, a: fa });
      T('P = U × I', W / 2 + 260, 575, 54, { w: 900, c: C.white, a: ap(t, 22.2, .8) });
      T('loi d\'Ohm', W / 2 - 260, 610, 20, { w: 600, f: BODY, c: C.mute, a: fa, ls: 3 });
      T('puissance', W / 2 + 260, 610, 20, { w: 600, f: BODY, c: C.mute, a: ap(t, 22.2, .8), ls: 3 });
    }
    // la chaîne
    const ca = ap(t, 24, .6);
    if (ca > 0) {
      const y = 730, sx = 330, step = (W - 660) / 5;
      const pts = [[sx, y], [sx + 5 * step, y]];
      line(sx, y, sx + 5 * step * ap(t, 24, 3, E.io), y, C.dim, 4, ca);
      for (let k = 0; k < 12; k++) { const x = sx + fract(k / 12 + t * .15) * 5 * step; if (x < sx + 5 * step * ap(t, 24, 3, E.io)) dot(x, y, 6, netColorAt(x, sx, step), ca); }
      CHAIN.forEach(([ic, lab, col], i) => {
        const p = ap(t, 24 + i * .5, .6, E.back);
        const x = sx + i * step;
        fillC(x, y, 52 * p, '#0b1226', 1); strokeC(x, y, 52 * p, col, 3, p);
        icon(ic, x, y, 56, col, p, t, 5);
        T(lab, x, y + 92, 24, { w: 700, f: BODY, c: col, a: p });
      });
    }
  },
});
function netColorAt(x, sx, step) { const i = Math.min(5, Math.floor((x - sx) / step)); return CHAIN[i][2]; }

// ---------------------------------------------------------------- OUTRO
scene({
  dur: 16, noChap: true, tint: '#0a0f1f',
  caps: [
    [.6, 6, "Maintenant, quand tu appuies sur un interrupteur…"],
    [6.4, 11, "… tu sais exactement ce qui se passe."],
  ],
  draw(t) {
    const click = 6.3, on = ap(t, click, .15, E.out);
    const a = ap(t, 0, 1) * (1 - ap(t, 10.4, .8));
    // l'interrupteur
    const sx = W / 2, sy = 470;
    if (a > 0) {
      ctx.save(); ctx.translate(sx, sy); const z = lerp(1, 1.06, ap(t, 4.5, 1.8)); ctx.scale(z, z);
      A(a); ctx.fillStyle = '#e9edf7'; rrect(-160, -220, 320, 440, 40); ctx.fill();
      A(a); ctx.fillStyle = '#d3d8e8'; rrect(-90, -150, 180, 300, 24); ctx.fill();
      const rock = lerp(1, -1, on);
      A(a); ctx.fillStyle = '#f7f9ff'; rrect(-84, -144 + (rock > 0 ? 0 : 10), 168, 288 - 10, 22); ctx.fill();
      A(a * .5); ctx.fillStyle = '#b9c2dd'; ctx.fillRect(-84, rock > 0 ? 100 : -144 + 10, 168, 34);
      fillC(0, -110 * rock * .7, 7, on > .5 ? C.green : '#8590b0', a);
      ctx.restore();
    }
    // explosion de lumière
    if (t > click) {
      const q = prog(t, click, click + 2.5);
      halo(sx, sy, 200 + E.out(q) * 1600, '#ffe7a0', (1 - q * .7) * (1 - ap(t, 14, 1)));
      strokeC(sx, sy, 100 + E.outExpo(q) * 1300, C.yel, 6 * (1 - q), (1 - q));
      strokeC(sx, sy, 60 + E.outExpo(prog(t, click + .12, click + 2.6)) * 1100, C.cyan, 3 * (1 - q), (1 - q) * .7);
      for (let i = 0; i < 40; i++) { const r = rng(i * 3 + 1), g = r() * TAU, d = E.out(q) * (300 + r() * 900); dot(sx + Math.cos(g) * d, sy + Math.sin(g) * d, 3 + r() * 4, [C.yel, C.cyan, C.white][i % 3], (1 - q)); }
      const fl = Math.max(0, 1 - (t - click) / .4);
      if (fl > 0) { ctx.globalAlpha = fl * .7; ctx.fillStyle = '#fff6dc'; ctx.fillRect(0, 0, W, H); }
    }
    // titre final
    const ta = ap(t, 10.8, 1.2) * (1 - ap(t, 15.2, .6));
    if (ta > 0) {
      icon('bolt', W / 2, 300, 110, C.yel, ta, t);
      halo(W / 2, 300, 200, C.yel, ta * .6);
      T("L'ÉLECTRICITÉ", W / 2, 500, 150, { w: 900, a: ta, ls: 6, glow: C.cyan, blur: 40 });
      T('Tu sais maintenant comment ça marche.', W / 2, 590, 36, { w: 500, f: BODY, c: C.mute, a: ap(t, 11.6, .8) * ta });
      T('FIN', W / 2, 720, 26, { w: 800, c: C.yel, a: ap(t, 12.4, .8) * ta, ls: 16 });
    }
  },
});

buildTimeline();
