// Pixelports parkeringspussel: rutnätet, fordonen, ett tryck och lösaren.
// Ett fordon står på en rad rutor och pekar åt ett håll (0 upp, 1 höger, 2 ner, 3 vänster). Ett tryck kör det rakt
// fram: är vägen till kanten fri lämnar det parkeringen, annars kör det in i det första hindret och studsar tillbaka
// (en krock). Glassbilen kör åt det håll som är fritt. Allt som lämnar parkeringen gör den friare, aldrig trängre:
// därför avgör en girig lösare (ta ut alla som kan, om och om igen) om en bana går att klara, och antalet varv är
// banans djup. Bommen är stängd tills bilen i samma färg har kört ut. Tåget står kvar på spåret tills så många
// fordon som skylten säger har kört ut, och sedan kör det själv.
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];

// fordonstyperna: längd i rutor och vad som gör dem speciella
export const TYPER = {
  bil:    { len: 2 },
  taxi:   { len: 2 },
  glass:  { len: 2, tva: true },   // glassbilen kör åt det håll som är fritt
  buss:   { len: 3 },
  traktor:{ len: 2 },
  turist: { len: 4, boss: true },  // bossbanans stora turistbuss
  brand:  { len: 3 },              // veckans fordon
  jul:    { len: 3 },
};

export function nyBana(C, R) { return { C, R, fordon: [], hinder: [], bommar: [], tag: null, ute: 0, krock: 0, drag: 0 }; }

// rutorna ett fordon står på
export function rutor(f) {
  const ut = [], ax = f.dir === 1 || f.dir === 3;
  for (let i = 0; i < f.len; i++) ut.push(ax ? [f.x + i, f.y] : [f.x, f.y + i]);
  return ut;
}
// fronten: den ruta fordonet kör ut ifrån när det kör åt hållet d
function front(f, d) {
  const ax = f.dir === 1 || f.dir === 3;
  if (ax) return d === 1 ? [f.x + f.len - 1, f.y] : [f.x, f.y];
  return d === 2 ? [f.x, f.y + f.len - 1] : [f.x, f.y];
}

// karta: ruta → vad som står där ('f' + fordon, 'h' hinder, 'b' stängd bom, 't' tåget)
export function karta(B) {
  const m = new Map(), k = (x, y) => y * 64 + x;
  for (const f of B.fordon) if (!f.ute) for (const [x, y] of rutor(f)) m.set(k(x, y), f);
  for (const h of B.hinder) m.set(k(h.x, h.y), 'h');
  for (const b of B.bommar) if (!b.oppen) m.set(k(b.x, b.y), 'b');
  if (B.tag && !B.tag.borta) for (let x = 0; x < B.C; x++) m.set(k(x, B.tag.y), 't');
  return { m, k };
}

// vägen ut åt hållet d: { fri, hinder: första hindret eller null, steg: rutor till hindret }
export function vag(B, f, d, K = karta(B)) {
  let [x, y] = front(f, d), steg = 0;
  for (;;) {
    x += DX[d]; y += DY[d];
    if (x < 0 || y < 0 || x >= B.C || y >= B.R) return { fri: true, hinder: null, steg };
    const v = K.m.get(K.k(x, y));
    if (v && v !== f) return { fri: false, hinder: v, steg, x, y };
    steg++;
  }
}
// åt vilka håll fordonet får köra (glassbilen åt båda)
export const hall = (f) => (f.tva ? [f.dir, (f.dir + 2) % 4] : [f.dir]);
// fritt håll ut, eller -1
export function friUt(B, f, K = karta(B)) {
  for (const d of hall(f)) if (vag(B, f, d, K).fri) return d;
  return -1;
}

// ett tryck på fordonet: { ut: true, dir } eller { ut: false, dir, steg, hinder }
export function tryck(B, f) {
  if (f.ute) return null;
  const K = karta(B), d = friUt(B, f, K);
  B.drag++;
  if (d >= 0) { utur(B, f); return { ut: true, dir: d }; }
  const v = vag(B, f, f.dir, K);
  B.krock++;
  return { ut: false, dir: f.dir, steg: v.steg, hinder: v.hinder };
}
// fordonet lämnar parkeringen (också bogsering): bommar i samma färg öppnas, tåget räknar ner
export function utur(B, f) {
  f.ute = true; B.ute++;
  for (const b of B.bommar) if (b.farg === f.farg) b.oppen = true;
  if (B.tag && !B.tag.borta && B.ute >= B.tag.efter) B.tag.borta = true;
}
export const kvar = (B) => B.fordon.filter((f) => !f.ute);
export const klar = (B) => B.fordon.every((f) => f.ute);

// ---------- lösaren ----------
function kopia(B) {
  return { ...B, fordon: B.fordon.map((f) => ({ ...f })), bommar: B.bommar.map((b) => ({ ...b })), tag: B.tag ? { ...B.tag } : null };
}
// girig: varje varv kör alla som har fri väg ut. → { ok, djup, forsta: fria fordon i början, ordning: [[id …] per varv] }
export function los(B0) {
  const B = kopia(B0), ordning = [];
  let forsta = -1;
  for (;;) {
    const K = karta(B), fria = kvar(B).filter((f) => friUt(B, f, K) >= 0);
    if (forsta < 0) forsta = fria.length;
    if (!fria.length) break;
    ordning.push(fria.map((f) => f.id));
    for (const f of fria) utur(B, f);
  }
  return { ok: klar(B), djup: ordning.length, forsta, ordning };
}
// ett fordon som kan köra ut nu (tipset), helst ett som låser upp något
export function tips(B) {
  const K = karta(B), fria = kvar(B).filter((f) => friUt(B, f, K) >= 0);
  if (!fria.length) return null;
  const varde = (f) => { const C = kopia(B); utur(C, C.fordon.find((g) => g.id === f.id)); const K2 = karta(C); return kvar(C).filter((g) => friUt(C, g, K2) >= 0).length; };
  return fria.map((f) => [f, varde(f) + (f.len >= 3 ? 1 : 0)]).sort((a, b) => b[1] - a[1])[0][0];
}

// ---------- att göra en bana ----------
// p: { C, R, antal, typer: { bil: vikt, … }, djup: [min, max], hinder, bommar, tag, boss, seed }
export function gor(p) {
  const rnd = slump(p.seed);
  let basta = null, bastaPoang = -1e9;
  for (let forsok = 0; forsok < 260; forsok++) {
    const B = forsokBana(p, rnd);
    if (!B) continue;
    const L = los(B);
    if (!L.ok) continue;
    const [lo, hi] = p.djup;
    const n = kvar(B).length;
    let poang = -Math.abs(n - p.antal) * 3 - Math.max(0, lo - L.djup) * 5 - Math.max(0, L.djup - hi) * 5 - Math.max(0, L.forsta - (p.fria || 3)) * 2;
    if (poang > bastaPoang) { basta = B; bastaPoang = poang; }
    if (poang >= 0 && forsok > 20) break;
  }
  return basta;
}
function forsokBana(p, rnd) {
  const B = nyBana(p.C, p.R), upptagen = new Set(), k = (x, y) => y * 64 + x;
  const ledig = (x, y) => x >= 0 && y >= 0 && x < p.C && y < p.R && !upptagen.has(k(x, y));
  const FARGER = ['rod', 'bla', 'gul', 'gron', 'lila', 'orange'];
  let id = 0;
  const stall = (typ, x, y, dir) => {
    const T = TYPER[typ], f = { id: id++, typ, x, y, len: T.len, dir, tva: !!T.tva, farg: FARGER[Math.floor(rnd() * FARGER.length)], ute: false };
    const r = rutor(f);
    if (!r.every(([a, b]) => ledig(a, b))) return null;
    for (const [a, b] of r) upptagen.add(k(a, b));
    B.fordon.push(f);
    return f;
  };
  // tåget först: en hel rad mitt i
  if (p.tag) {
    const y = 2 + Math.floor(rnd() * (p.R - 4));
    B.tag = { y, efter: p.tag, borta: false };
    for (let x = 0; x < p.C; x++) upptagen.add(k(x, y));
  }
  // bossens turistbuss mitt i
  if (p.boss) {
    const ax = rnd() < 0.5, dir = ax ? (rnd() < 0.5 ? 1 : 3) : (rnd() < 0.5 ? 0 : 2);
    const x = ax ? Math.floor((p.C - 4) / 2) : Math.floor(p.C / 2) - (rnd() < 0.5 ? 1 : 0), y = ax ? Math.floor(p.R / 2) : Math.floor((p.R - 4) / 2);
    if (!stall('turist', x, y, dir)) return null;
  }
  for (let i = 0; i < (p.hinder || 0); i++) {
    const x = Math.floor(rnd() * p.C), y = Math.floor(rnd() * p.R);
    if (ledig(x, y)) { upptagen.add(k(x, y)); B.hinder.push({ x, y, typ: rnd() < 0.5 ? 'kon' : 'blomlada' }); }
  }
  const vikter = Object.entries(p.typer), summa = vikter.reduce((s, [, v]) => s + v, 0);
  const valjTyp = () => { let r = rnd() * summa; for (const [t, v] of vikter) { r -= v; if (r <= 0) return t; } return vikter[0][0]; };
  let miss = 0;
  while (B.fordon.length < p.antal && miss < 400) {
    const typ = valjTyp(), dir = Math.floor(rnd() * 4), len = TYPER[typ].len;
    const ax = dir === 1 || dir === 3;
    const x = Math.floor(rnd() * (p.C - (ax ? len - 1 : 0))), y = Math.floor(rnd() * (p.R - (ax ? 0 : len - 1)));
    if (!stall(typ, x, y, dir)) miss++;
  }
  // bommar: en stängd bom på en tom ruta, i färgen på ett fordon som står någon annanstans
  for (let i = 0; i < (p.bommar || 0); i++) {
    for (let t = 0; t < 30; t++) {
      const x = Math.floor(rnd() * p.C), y = Math.floor(rnd() * p.R);
      if (!ledig(x, y)) continue;
      const nyckel = B.fordon[Math.floor(rnd() * B.fordon.length)];
      if (!nyckel || nyckel.typ === 'turist') continue;
      upptagen.add(k(x, y)); B.bommar.push({ x, y, farg: nyckel.farg, oppen: false });
      break;
    }
  }
  // låsningar bryts genom att vända fordon som inte kommer ut
  for (let varv = 0; varv < 40; varv++) {
    const L = los(B);
    if (L.ok) break;
    const ute = new Set(L.ordning.flat()), fast = B.fordon.filter((f) => !ute.has(f.id) && f.typ !== 'turist');
    if (!fast.length) return null;
    const f = fast[Math.floor(rnd() * fast.length)];
    f.dir = (f.dir + 2) % 4;
  }
  if (B.tag) B.tag.efter = Math.min(B.tag.efter, Math.max(1, B.fordon.length - 2));
  return B;
}
export function slump(seed) {
  let s = (seed | 0) || 1;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// en bana som text (sparas för att kunna börja om exakt samma bana)
export const tillJson = (B) => JSON.stringify({ C: B.C, R: B.R, fordon: B.fordon.map(({ id, typ, x, y, len, dir, tva, farg }) => ({ id, typ, x, y, len, dir, tva, farg })), hinder: B.hinder, bommar: B.bommar.map(({ x, y, farg }) => ({ x, y, farg })), tag: B.tag ? { y: B.tag.y, efter: B.tag.efter } : null });
export function franJson(s) {
  const o = typeof s === 'string' ? JSON.parse(s) : s;
  const B = nyBana(o.C, o.R);
  B.fordon = o.fordon.map((f) => ({ ...f, ute: false }));
  B.hinder = o.hinder || []; B.bommar = (o.bommar || []).map((b) => ({ ...b, oppen: false }));
  B.tag = o.tag ? { ...o.tag, borta: false } : null;
  return B;
}
