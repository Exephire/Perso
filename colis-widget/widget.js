// Mes colis: parcels on their way (Gmail + Outlook, gathered by a scheduled task), each with a pixel courier walking from the shop to home.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o });
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark });
const RED = P("#C62E24", "#FF6B5E"), DASH = P("#1D1A2240", "#F1EDE450"), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const { t, second, round, muted, root: base } = system({ ground: P("#FFFFFF", "#15171F"), ink: P("#1D1A22", "#F1EDE4"), gray: P("#1D1A22B3", "#F1EDE4B3"), muted: P("#1D1A229E", "#F1EDE48C"), accent: RED });

// Pixel courier (12 x 16), two leg poses, and a cardboard box for delivered parcels.
const PAL = { k: "#2A1D1A", r: "#E2403A", w: "#FFFFFF", s: "#F6C79A", b: "#3A6FD8", y: "#C98A3C", p: "#33405A", o: "#E88A2A", g: "#7A5A2A",
  n: "#1E3A6E", h: "#5A3420", B: "#3B82D6", L: "#9FD0F7", C: "#4A3A44", D: "#6B4226", W: "#B07A44", S: "#F2F8FF", T: "#8A5A34", Y: "#7FB2E8", q: "#E8D9B0" };
// Original trainer-style courier: navy cap with a white badge, orange jacket, parcel backpack.
const HEAD = ["...kkkkkk...", "..knnnnnnk..", "..knnwwnnk..", ".kBBBBBBBBk.", "..khsssshk..", "..kskssksk..", "..kssssssk..", "...kssssk...", "..kooooook..", ".kyooooooyk.", ".kyoowwooyk.", ".ksoooooosk.", "..kpppppk..."];
// Relay counter (start) and snowy wooden chalet (home), drawn for this widget.
const KIOSK = ["....kkkkk...", "....kBBBk...", "....kogok...", "....kBBBk...", "....kkqkk...", ".kkkkkqkkkk.", "kLLLLLqLLLLk", "kBCCCCqCCCBk", "kBCCCCCCCCBk", "kBBBBBBBBBBk", "kDWDWDWDWDWk", "kWLLWWWWLLWk", "kWLLWWWWLLWk", "kkkkkkkkkkkk"];
const CHALET = [".....SSSS..kk.", "....SSSSSS.kDk", "...SSTTTTSSkDk", "..SSTTTTTTSSk.", ".SSTTTTTTTTSS.", "SSkkkkkkkkkkSS", ".kWWWWWWWWWWk.", ".kWYYWWWWYYWk.", ".kWYYWWWWYYWk.", ".kWWWWDDWWWWk.", ".kWWWWDDWWWWk.", ".kkkkkkkkkkkk."];
const pix = (rows, w, h, label, offset) => Dots({ data: cells(rows), columns: rows[0].length, gap: 0, shape: "square", empty: "clear", width: w, height: h, label, offset });
const LEGS = [["..kpp.kppk..", "..kpk..kpk..", "..kk...kkk.."], ["...kppppk...", "...kpkkpk...", "...kk..kk..."]];
const BOXP = ["............", "............", "............", "............", "............", "............", "............", "..kkkkkkkk..", ".koooggoook.", ".kkkkkkkkkk.", ".koooggoook.", ".koooggoook.", ".koooggoook.", ".koooooooook", ".kkkkkkkkkk.", "............"];
const cells = rows => rows.join("").split("").map(c => PAL[c] || null);
const sprite = (h, rows, label) => Dots({ data: cells(rows), columns: 12, gap: 0, shape: "square", empty: "clear", width: h * 0.75, height: h, label });

// Progress of one parcel on its path, by calendar days.
const view = (p, now, zone) => {
  const today = dayOf(now, zone), od = dayOf(p.ordered, zone), eta = dayOf(p.eta, zone), left = eta - today;
  if (p.status === "delivered") return { prog: 1, days: "Livré", word: "livré", late: false, done: true };
  if (isNaN(eta)) return { prog: { ordered: 0.08, shipped: 0.35, out: 0.85 }[p.status] ?? 0.2, days: "?", word: "date inconnue", late: false };
  const tot = Math.max(1, eta - (isNaN(od) ? eta - 5 : od)), el = tot - left;
  let prog = Math.min(0.92, Math.max(0.05, el / tot));
  if (p.status === "out") prog = Math.max(prog, 0.85);
  if (left < 0) return { prog: 0.92, days: "+" + -left + " j", word: "en retard de " + -left + " j", late: true };
  return { prog, days: left === 0 ? "Auj." : left === 1 ? "Demain" : "J-" + left, word: left === 0 ? "aujourd'hui" : left === 1 ? "demain" : "dans " + left + " jours", late: false, left };
};

// The lane: dotted path, shop at the start, house at the end, courier between.
const lane = (w, h, v, frame = 0) => {
  const bh = Math.min(h, h >= 60 ? 44 : 26), kw = bh * 12 / 14, hh = bh * 12 / 14, sh = Math.round(h * 0.84), sw = sh * 0.75, x0 = kw + 4, x1 = w - bh - 4, sx = x0 - sw / 2 + (x1 - x0) * v.prog, mid = (sx + sw / 2) / w;
  const path = (a, b, stroke) => Path({ d: [["M", a, 0.5], ["L", b, 0.5]], stroke, lineWidth: 3, dash: [4, 4], lineCap: "butt", width: w, height: 4, offset: { x: 0, y: h - 6 } });
  return ZStack({ align: "topLeading", width: w, height: h, privacy: true },
    path(x0 / w, Math.max(x0 / w, mid), RED), path(Math.max(x0 / w, mid), x1 / w, DASH),
    pix(KIOSK, kw, bh, "Centre de colis", { x: 0, y: h - bh }),
    pix(CHALET, bh, hh, "Chez moi", { x: w - bh, y: h - hh }),
    ZStack({ offset: { x: v.done ? x1 - sw - 2 : sx, y: h - sh - 4 } }, sprite(sh, v.done ? BOXP : HEAD.concat(LEGS[frame % 2]), v.done ? "Colis livré" : "Livreur en route")));
};

const STATUS = ["ordered", "shipped", "out", "delivered"];
const str = (x, n) => (typeof x === "string" ? x.slice(0, n) : "");

widget = {
  layout: 2,
  initialState: { parcels: null, at: 0 },
  refreshMinutes: 60,
  leftOut: { small: ["refresh"] },
  async load(ctx) {
    const d = storage.get("data", null);
    if (!d || typeof d !== "object") { ctx.state.parcels = null; ctx.state.at = 0; return; }
    const list = Array.isArray(d.parcels) ? d.parcels : [];
    const today = dayOf(ctx.now, ctx.timeZone);
    ctx.state.parcels = list.filter(p => p && typeof p === "object").map(p => {
      const url = str(p.url, 600);
      return { store: str(p.store, 16) || "Boutique", item: str(p.item, 40), status: STATUS.includes(p.status) ? p.status : "ordered",
        ordered: str(p.ordered, 10), eta: str(p.eta, 10), url: /^https:\/\/(outlook\.live\.com|outlook\.office\.com|mail\.google\.com)\//.test(url) ? url : "" };
    }).filter(p => p.status !== "delivered" || today - dayOf(p.eta || p.ordered, ctx.timeZone) <= 2)
      .filter(p => isNaN(dayOf(p.eta, ctx.timeZone)) || today - dayOf(p.eta, ctx.timeZone) <= 10).slice(0, 12);
    const at = Date.parse(d.at);
    ctx.state.at = isNaN(at) ? 0 : at;
  },
  timeline(ctx) { return midnights(ctx.now); },
  relevantNow(ctx) { return (ctx.state.parcels || []).some(p => p.status !== "delivered" && dayOf(p.eta, ctx.timeZone) === dayOf(ctx.now, ctx.timeZone)); },
  actions: {
    refresh(ctx) { return widget.load(ctx); },
  },
  render(ctx) {
    const f = ctx.family, small = f === "small", big = f === "large" || f === "extraLarge", xl = f === "extraLarge", all = sorted(ctx), w = ctx.width - 40;
    const stale = ctx.state.at && ctx.now - ctx.state.at > 26 * 3600000, root = { ...base, align: "leading", spacing: 6 };
    const refresh = small ? null : round("arrow-clockwise", "Actualiser", "refresh", {}, { frameAlign: "trailing" });
    const age = Text({ date: ctx.state.at, style: "relative", font: 13, color: muted, fixedSize: true });
    const title = s => HStack({ height: 32, spacing: 8, ...LEFT }, stale && small ? Text({ date: ctx.state.at, style: "relative", font: 13, color: muted, lineLimit: 1, minScale: 0.6, ...LEFT }) : t(s, 17, "semibold", { minScale: 0.8, ...LEFT }), stale && !small ? age : null);
    const days = (v, font) => t(v.days, font, "bold", { color: v.late ? RED : undefined, fixedSize: true, contentTransition: "numericText", accentable: true });
    const link = (p, body) => (p.url && !small ? Link(p.url, body) : body);
    if (ctx.state.parcels === null || !all.length) {
      const msg = ctx.state.parcels === null ? (small ? "Bientôt ici" : "Tes colis arrivent ici") : (small ? "Rien en route" : "Aucun colis en route");
      return VStack(root, ZStack({ align: "topTrailing", ...LEFT }, HStack({ padding: { trailing: small ? 0 : 32 }, ...LEFT }, title(small ? "Colis" : "Mes colis")), refresh), Spacer({ minLength: 0 }),
        big ? Icon("package", { font: 56, style: "duotone", color: P("#1D1A22", "#F1EDE4"), fill: "#C98A3C", label: "Colis" }) : null,
        t(msg, big ? 20 : 17, "semibold", LEFT), small && stale ? age : null, lane(w, big ? 64 : 34, { prog: 0.05 }));
    }
    const top = big ? all[0] : null, rest = big ? all.slice(1) : all;
    const heroH = xl ? 150 : 108, regionH = (ctx.height - 40) - (big ? 32 + heroH + 16 : 0);
    const n = small ? 1 : f === "medium" ? 2 : xl ? Math.min(6, Math.max(3, rest.length)) : 4, h = Math.floor((regionH - 32) / n);
    const row = (p, i) => { const v = view(p, ctx.now, ctx.timeZone), name = p.item || p.store;
      if (big) return link(p, HStack({ spacing: 8, height: h, maxWidth: "infinity" }, t(name, 15, "semibold", { width: 136, frameAlign: "leading", privacy: true }),
        lane(w - 136 - 56 - 16, xl ? 32 : 24, v, i), HStack({ width: 56, frameAlign: "trailing" }, days(v, 15))));
      const head = small ? VStack({ align: "leading", spacing: 2, ...LEFT }, t(name, 15, "semibold", { ...LEFT, minScale: 0.7, privacy: true }), days(v, 28))
        : HStack({ spacing: 8, height: 20 }, t(name, 15, "semibold", { ...LEFT, privacy: true }), days(v, 15));
      return link(p, VStack({ align: "leading", spacing: small ? 6 : 3, height: h, maxWidth: "infinity", frameAlign: "topLeading" }, head, lane(w, small ? h - 62 : Math.min(xl ? 64 : 40, h - 25), v, i))); };
    const go = all.filter(p => p.status !== "delivered").length;
    const label = big ? (rest.length ? rest.length + (rest.length > 1 ? " autres colis" : " autre colis") : "Rien d'autre en route") : small ? "Colis" : go ? go + " colis" : "Mes colis";
    const list = rest.length ? List({ id: "colis", spacing: 0 }, Header({ height: 32, padding: { trailing: small || big ? 0 : 32 } }, title(label)), rest.map(row))
      : VStack({ align: "leading", ...FULL }, title(label), Spacer({ minLength: 0 }));
    if (!big) return VStack({ ...root, spacing: 0 }, ZStack({ align: "topTrailing", ...FULL }, list, refresh));
    const v = view(top, ctx.now, ctx.timeZone);
    const hero = link(top, VStack({ align: "leading", spacing: 4, height: heroH, ...LEFT },
      HStack({ align: "bottom", spacing: 8 }, VStack({ align: "leading", spacing: 6, ...LEFT }, t(top.store, 20, "semibold", LEFT), second(top.item || v.word, 15, { ...LEFT, minScale: 0.7, privacy: true })), days(v, 34)),
      Spacer({ minLength: 4 }), lane(w, xl ? 80 : 44, v)));
    return VStack({ ...root, spacing: 0 }, HStack({ height: 32, ...LEFT }, second(v.done ? "Dernier colis" : "Prochain colis", 15, LEFT), refresh), hero, Spacer({ minLength: 16, maxHeight: 16 }), list);
  },
  lockScreen: {
    circular: ctx => { const p = sorted(ctx).find(x => x.status !== "delivered"); return VStack({ spacing: 0 }, Icon("package", { font: 20, style: "fill" }), Text(p ? view(p, ctx.now, ctx.timeZone).days : "0", { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 })); },
    rectangular: ctx => { const go = sorted(ctx).filter(x => x.status !== "delivered"), p = go[0];
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text("Colis", { font: 15, weight: "semibold" }),
        Text(p ? p.store + " " + view(p, ctx.now, ctx.timeZone).word : "Aucun en route", { font: 15, lineLimit: 1, minScale: 0.6 }),
        go.length > 1 ? Text((go.length - 1) + (go.length > 2 ? " autres en route" : " autre en route"), { font: 15, lineLimit: 1, color: "secondary" }) : null); },
    inline: ctx => { const p = sorted(ctx).find(x => x.status !== "delivered"); return Text(p ? p.store + " " + view(p, ctx.now, ctx.timeZone).days : "Aucun colis", { lineLimit: 1, minScale: 0.6 }); },
  },
};

// Late first, then by arrival date; delivered last.
function sorted(ctx) {
  const rank = p => { const v = view(p, ctx.now, ctx.timeZone); return v.done ? 1e6 : v.late ? -100 + v.prog : isNaN(dayOf(p.eta, ctx.timeZone)) ? 1e5 : dayOf(p.eta, ctx.timeZone); };
  return [...(ctx.state.parcels || [])].sort((a, b) => rank(a) - rank(b));
}
