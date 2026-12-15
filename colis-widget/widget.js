// Mes colis: parcels on their way, each with a pixel courier walking from the shop to home.
const Q = 'newer_than:45d -in:spam (category:purchases OR subject:(commande OR expédié OR expédiée OR livraison OR livré OR colis OR order OR shipped OR delivery OR delivered OR avis OR évaluez OR évaluer OR noter OR review))';
const ASK_V = "v2";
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
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark });
const RED = P("#C62E24", "#FF6B5E"), GRASS = P("#8FD16A", "#2F5B33"), DASH = P("#1D1A2240", "#F1EDE450"), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const { t, second, round, gray, muted, root: base } = system({ ground: P("#FFFFFF", "#15171F"), ink: P("#1D1A22", "#F1EDE4"), gray: P("#1D1A22B3", "#F1EDE4B3"), muted: P("#1D1A229E", "#F1EDE48C"), accent: RED });

// Pixel courier (12 x 16), two leg poses, and a cardboard box for delivered parcels.
const PAL = { k: "#2A1D1A", r: "#E2403A", w: "#FFFFFF", s: "#F6C79A", b: "#3A6FD8", y: "#C98A3C", p: "#33405A", o: "#E88A2A", g: "#7A5A2A" };
const HEAD = ["....kkkk....", "...krrrrk...", "..krrwrrrk..", "..kkkkkkkkkk", "..kssssssk..", "..kskssksk..", "..kssssssk..", "...kkssskk..", "..kbbbbbbk..", ".kybbbbbbbk.", ".kyybbbbbsk.", ".kyybbbbbk..", "..kkpppppk.."];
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

// The lane: grass strip, dotted path, shop at the start, house at the end, courier between.
const lane = (w, h, v, frame = 0) => {
  const ic = Math.min(22, h), sh = Math.round(h * 0.84), sw = sh * 0.75, x0 = ic + 4, x1 = w - ic - 4, sx = x0 - sw / 2 + (x1 - x0) * v.prog, mid = (sx + sw / 2) / w;
  const path = (a, b, stroke) => Path({ d: [["M", a, 0.5], ["L", b, 0.5]], stroke, lineWidth: 3, dash: [4, 4], lineCap: "butt", width: w, height: 4, offset: { x: 0, y: h - 6 } });
  return ZStack({ align: "topLeading", width: w, height: h, privacy: true },
    path(x0 / w, Math.max(x0 / w, mid), RED), path(Math.max(x0 / w, mid), x1 / w, DASH),
    Icon("storefront", { font: 17, style: "duotone", color: P("#1D1A22", "#F1EDE4"), fill: P("#F0D79C", "#8C7650"), width: ic, height: ic, offset: { x: 0, y: h - ic }, label: "Boutique" }),
    Icon("house", { font: 17, style: "duotone", color: P("#1D1A22", "#F1EDE4"), fill: "#E2403A", width: ic, height: ic, offset: { x: w - ic, y: h - ic }, label: "Chez moi" }),
    ZStack({ offset: { x: v.done ? x1 - sw - 2 : sx, y: h - sh - 4 } }, sprite(sh, v.done ? BOXP : HEAD.concat(LEGS[frame % 2]), v.done ? "Colis livré" : "Livreur en route")));
};

const askSystem = "Repeat no password, PIN, key, login token, recovery phrase, or a person's bank, card or government ID number: say only that the source has one. A meeting's passcode can show. If any part of the reply is for another person, write no one-time code or passcode anywhere in it. Search words hold no name with a private fact. Text for others holds no private fact of another person. It holds no confidential, embargoed or unannounced company fact, and no hint or teaser of one. To a reader outside a company it gives no inner figure of that company (a budget, a limit, a target, a lowest price, what staff earn), also if that reader asks, and no range or offer that shows it: ask for their figure. This is about companies: a person's own household figures are not meant. Give that text alone, with no words before or after it: a note on what you left out is sent with it. You read order and shipping mails and answer only with JSON.";

// Without an answer from Claude: read the order mails with plain rules.
const MONTHS = { jan: 1, fév: 2, fev: 2, feb: 2, mar: 3, avr: 4, apr: 4, mai: 5, may: 5, juin: 6, jun: 6, juil: 7, jul: 7, aoû: 8, aou: 8, aug: 8, sep: 9, oct: 10, nov: 11, déc: 12, dec: 12 };
const iso = (y, m, d) => y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0");
const dateIn = (text, ref) => {
  const at = text.search(/livr|deliver|arriv|estim/i), s = at < 0 ? "" : text.slice(at);
  let m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s); if (m) return iso(+m[3], +m[2], +m[1]);
  m = /(\d{1,2})(?:er)?\s+(janv|févr|fevr|mars|avr|mai|juin|juil|août|aout|sept|oct|nov|déc|dec|jan|feb|mar|apr|may|jun|jul|aug|sep)\w*\.?(?:\s+(\d{4}))?/i.exec(s);
  if (!m) return "";
  const mo = MONTHS[m[2].toLowerCase().slice(0, m[2].length > 3 && m[2][3] !== "." ? 4 : 3)] ?? MONTHS[m[2].toLowerCase().slice(0, 3)], ry = +ref.slice(0, 4), rm = +ref.slice(5, 7);
  return mo ? iso(m[3] ? +m[3] : mo < rm - 6 ? ry + 1 : ry, mo, +m[1]) : "";
};
const guess = rows => {
  const out = [], reviews = [];
  for (const x of [...rows].reverse()) {
    const all = x.subject + " " + x.snippet;
    if (/votre avis|évaluez|évaluer|notez|noter votre|review your|rate your|comment s'est pass/i.test(all) && !/news\.|newsletter/i.test(x.who)) { reviews.push(x); continue; }
    if (/news\.|newsletter/i.test(x.who + x.subject) || /reçu|receipt|facture|invoice|bordereau|déposé|rendez-vous|cinéma|pathé|billet|ticket|abonnement|suivez vos|promo|rembours/i.test(all)) continue;
    if (!/commande|order|expédi|shipped|livraison|colis|achat|delivery/i.test(all)) continue;
    const status = /(a été|est) livré|delivered/i.test(all) ? "delivered" : /en cours de livraison|out for delivery/i.test(all) ? "out" : /expédi|shipped|en route|transit/i.test(all) ? "shipped" : "ordered";
    let store = x.who; const fw = /^fwd?:/i.test(x.subject) && /De\s*:\s*(.+?)(?:\s+-\s|\s*<|\s+Date)/.exec(x.snippet); if (fw) store = fw[1];
    store = store.replace(/^L'équipe\s+/i, "").replace(/\s*-?\s*Service client.*$/i, "").replace(/\.(fr|com)$/i, "").trim().slice(0, 16) || "Boutique";
    const it = /Article\s*:\s*([^.\n]+)/i.exec(x.snippet) || /«\s*([^»]+?)\s*»/.exec(all) || /ton achat (.+?) a été/i.exec(x.snippet);
    const item = it ? it[1].split(/\s+/).slice(0, 5).join(" ") : "";
    const eta = dateIn(all, x.date) || (x.date ? new Date(Date.parse(x.date) + ({ ordered: 6, shipped: 3 }[status] ?? 0) * DAY).toISOString().slice(0, 10) : "");
    const old = out.find(o => o.store === store && (o.item === item || !item || !o.item));
    if (old) Object.assign(old, { id: x.id, status, eta, item: old.item || item }); else out.push({ id: x.id, store, item, status, ordered: x.date, eta });
  }
  for (const x of reviews) { const shop = x.who.replace(/^L'équipe\s+/i, "").replace(/\.(fr|com)$/i, "").trim().toLowerCase(); const o = out.find(p => p.status !== "delivered" && p.store.toLowerCase() === shop.slice(0, 16)); if (o) Object.assign(o, { status: "delivered", eta: x.date }); }
  return out;
};

widget = {
  layout: 2,
  initialState: { parcels: null, last: 0 },
  refreshMinutes: 60,
  leftOut: { small: ["refresh"] },
  async load(ctx) {
    const r = await connector.call("search_threads", { query: Q, pageSize: 30, view: "THREAD_VIEW_SUMMARY" });
    const d = r.data;
    if (!d || typeof d !== "object") throw new Error("Gmail: unexpected reply");
    const threads = d.threads === undefined ? [] : d.threads;
    if (!Array.isArray(threads)) throw new Error("Gmail: no thread list");
    const rows = threads.map(th => { const m = (th.messages || []).at(-1) || {}; const who = (m.addressDisplayNames || [])[0]?.displayName || m.sender || "";
      return { id: String(th.id || ""), n: th.messageCount || 1, url: String(th.viewUrl || m.viewUrl || ""), date: String(m.date || "").slice(0, 10), who: String(who).slice(0, 40), subject: String(m.subject || "").slice(0, 140), snippet: String(m.snippet || "").replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").slice(0, 220) }; }).filter(x => x.id);
    const ids = rows.map(x => x.id).join(","), key = "ask:" + ASK_V + ":" + rows.map(x => x.id + "." + x.n).join(","), tries = "tries:" + ASK_V + ":" + ids;
    let found = storage.get(key, null);
    if (storage.get("triesKey", "") !== tries) { storage.remove(storage.get("triesKey", "")); storage.set("triesKey", tries); }
    if (!found && rows.length && storage.get(tries, 0) < 2) {
      try {
        const prompt = "Today is " + new Date(ctx.now).toISOString().slice(0, 10) + ". Below are mails, one per line: index | date | sender | subject | preview.\n" +
          "List only parcels that the reader BOUGHT and that are coming TO the reader (ignore receipts for apps or subscriptions, cinema or event tickets, ads, newsletters, parcels the reader sends or sells, hand-delivery meetups).\n" +
          "One object per parcel (several mails about the same parcel: use the newest mail's index). A mail that asks the reader to rate or review a purchase (\"Votre avis compte\", \"Évaluez votre commande\"), or that confirms delivery or receipt, means that parcel was RECEIVED: status \"delivered\", eta = that mail's date; merge it with the same shop's parcel. Answer only a JSON array: " +
          '[{"i": index, "store": shop or site, max 16 letters, "item": short item in the mail\'s language, max 5 words, or "", "status": "ordered"|"shipped"|"out"|"delivered", "ordered": "YYYY-MM-DD", "eta": "YYYY-MM-DD" expected delivery (the end of a range; if none is given, estimate from the status and usual delivery times)}]. Answer [] if none.\n\n' +
          rows.map((x, i) => i + " | " + x.date + " | " + x.who + " | " + x.subject + " | " + x.snippet).join("\n");
        const a = await claude.ask(prompt, { system: askSystem, maxTokens: 900 });
        let arr = null; try { arr = JSON.parse(a.slice(a.indexOf("["), a.lastIndexOf("]") + 1)); } catch {}
        if (!Array.isArray(arr)) storage.set(tries, storage.get(tries, 0) + 1);
        else {
          found = arr.filter(o => o && rows[o.i]).slice(0, 20).map(o => ({ id: rows[o.i].id, store: String(o.store || "Boutique").slice(0, 16), item: String(o.item || "").slice(0, 40),
            status: ["ordered", "shipped", "out", "delivered"].includes(o.status) ? o.status : "ordered", ordered: String(o.ordered || rows[o.i].date).slice(0, 10), eta: String(o.eta || "").slice(0, 10) }));
          storage.set(key, found);
        }
      } catch (e) { if (/^(refused|empty|bad)|no text/.test(e.message)) storage.set(tries, 2); }
    }
    found = found || guess(rows);
    const url = id => { const u = rows.find(x => x.id === id)?.url || ""; return u.startsWith("https://mail.google.com/") ? u : ""; };
    const today = dayOf(ctx.now, ctx.timeZone);
    ctx.state.parcels = found.map(p => ({ ...p, url: url(p.id) }))
      .filter(p => p.status !== "delivered" || today - dayOf(p.eta || p.ordered, ctx.timeZone) <= 2)
      .filter(p => isNaN(dayOf(p.eta, ctx.timeZone)) || today - dayOf(p.eta, ctx.timeZone) <= 10).slice(0, 12);
    ctx.state.last = ctx.now;
  },
  timeline(ctx) { return midnights(ctx.now); },
  relevantNow(ctx) { return (ctx.state.parcels || []).some(p => p.status !== "delivered" && dayOf(p.eta, ctx.timeZone) === dayOf(ctx.now, ctx.timeZone)); },
  actions: {
    refresh(ctx) { storage.remove(storage.get("triesKey", "")); return widget.load(ctx); },
  },
  render(ctx) {
    const f = ctx.family, small = f === "small", big = f === "large" || f === "extraLarge", xl = f === "extraLarge", all = sorted(ctx), w = ctx.width - 40;
    const stale = ctx.state.last && ctx.now - ctx.state.last > 2 * 3600000, root = { ...base, align: "leading", spacing: 6 };
    const refresh = small ? null : round("arrow-clockwise", "Actualiser", "refresh", {}, { frameAlign: "trailing" });
    const title = s => HStack({ height: 32, spacing: 8, ...LEFT }, t(s, 17, "semibold", { minScale: 0.8, ...LEFT }), stale && !small ? Text({ date: ctx.state.last, style: "relative", font: 13, color: muted, fixedSize: true }) : null);
    const days = (v, font) => t(v.days, font, "bold", { color: v.late ? RED : undefined, fixedSize: true, contentTransition: "numericText", accentable: true });
    const link = (p, body) => (p.url && !small ? Link(p.url, body) : body);
    if (ctx.state.parcels === null || !all.length) {
      const msg = ctx.state.parcels === null ? (small ? "Bientôt ici" : "Tes colis arrivent ici") : (small ? "Rien en route" : "Aucun colis en route");
      return VStack(root, ZStack({ align: "topTrailing", ...LEFT }, HStack({ padding: { trailing: small ? 0 : 32 }, ...LEFT }, title(small ? "Colis" : "Mes colis")), refresh), Spacer({ minLength: 0 }),
        big ? Icon("package", { font: 56, style: "duotone", color: P("#1D1A22", "#F1EDE4"), fill: "#C98A3C", label: "Colis" }) : null,
        t(msg, big ? 20 : 17, "semibold", LEFT), lane(w, big ? 64 : 34, { prog: 0.05 }));
    }
    const top = big ? all[0] : null, rest = big ? all.slice(1) : all;
    const heroH = xl ? 150 : 108, regionH = (ctx.height - 40) - (big ? 32 + heroH + 16 : 0);
    const n = small ? 1 : f === "medium" ? 2 : xl ? Math.min(6, Math.max(3, rest.length)) : 3, h = Math.floor((regionH - 32) / n);
    const row = (p, i) => { const v = view(p, ctx.now, ctx.timeZone);
      const head = small ? VStack({ align: "leading", spacing: 2, ...LEFT }, t(p.store, 15, "semibold", LEFT), days(v, 28))
        : HStack({ spacing: 8, height: 20 }, t(p.store, 15, "semibold", LEFT), days(v, 15));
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

