// Seat Sort – skärmen och fingret.
// Duken har halva skärmens punkter i varje led och visas dubbelt så stor (1 bildpunkt = 2×2 punkter, Drömgården-stilen).
// Varje bild börjar med en tom lista över tryckytor; knapparna lägger till sig när de ritas, och den som ritades sist
// ligger överst. Testerna läser ytorna med window.__zon(id).
import { text as fontText, textW, wrap, LINE } from './font.js';

export const cv = document.getElementById('spel');
export const g = cv.getContext('2d');
// W×H: dukens mått · top/bot: säker yta (notch och hemlinje) · kx/kw: den smala spalten för kort och listor på iPad
export const V = { W: 195, H: 422, top: 0, bot: 0, kx: 0, kw: 195 };

// säker yta läses från CSS env() via ett osynligt element som bara skapas en gång
const sakerYta = (() => {
  let el = null;
  return () => {
    if (!el) {
      el = Object.assign(document.createElement('div'), {});
      el.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;'
        + 'padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
      document.body.appendChild(el);
    }
    const cs = getComputedStyle(el);
    return { uppe: parseFloat(cs.paddingTop) || 0, nere: parseFloat(cs.paddingBottom) || 0 };
  };
})();

export function anpassa() {
  // iPad: 1 bildpunkt = 3×3 punkter, så att torget och knapparna fyller skärmen (fortfarande en enda pixelstorlek)
  const sk = innerWidth >= 740 && innerHeight >= 960 ? 3 : 2;
  const bredd = Math.max(160, Math.floor(innerWidth / sk)), hojd = Math.max(300, Math.floor(innerHeight / sk));
  Object.assign(V, { W: bredd, H: hojd });
  cv.width = bredd; cv.height = hojd;
  Object.assign(cv.style, { width: `${bredd * sk}px`, height: `${hojd * sk}px` });
  g.imageSmoothingEnabled = false;
  let { uppe, nere } = sakerYta();
  // i appen på en hög telefon utan svar från env(): räkna med notch och hemlinje ändå
  if (!uppe && window.Capacitor?.isNativePlatform?.() && innerHeight > innerWidth * 2) { uppe = 50; nere = 30; }
  if (new URLSearchParams(location.search).has('notch')) { uppe = 59; nere = 34; }   // testerna
  V.top = 2 + Math.ceil(uppe / sk);
  V.bot = 2 + Math.ceil(nere / sk);
  V.kw = bredd > 300 ? Math.min(bredd, 300) : Math.min(bredd, 230);
  V.kx = (bredd - V.kw) >> 1;
}

// ---------- ritning på hela bildpunkter ----------
const farg = (c) => (typeof c === 'number' ? `#${c.toString(16).padStart(6, '0')}` : c);
export function rect(x, y, w, h, c) {
  if (w <= 0 || h <= 0) return;
  g.fillStyle = farg(c);
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export const bild = (c, x, y) => { if (c) g.drawImage(c, Math.round(x), Math.round(y)); };
export function text(s, x, y, o = {}) {
  const val = { ...o, color: farg(o.color || '#fff8ec') };
  if (o.shadow) val.shadow = farg(o.shadow); else delete val.shadow;
  if (o.outline) val.outline = farg(o.outline); else delete val.outline;
  fontText(g, s, x, y, val);
}
export { textW, wrap, LINE };
// ett stycke som bryts inom maxW; svarar med höjden det tog
export function stycke(s, x, y, maxW, o = {}) {
  const sk = o.scale || 1, steg = (o.lh || LINE) * sk, mitt = o.align === 'c';
  const rader = wrap(s, maxW, sk);
  for (let i = 0; i < rader.length; i++) text(rader[i], mitt ? x + maxW / 2 : x, y + i * steg, o);
  return rader.length * steg;
}
// slöjan bakom rutor
export function tona(a = 0.55, c = '#2a1c1e') { const f = g.globalAlpha; g.globalAlpha = a; rect(0, 0, V.W, V.H, c); g.globalAlpha = f; }

// ---------- fingret ----------
const ytor = [];        // { id, x, y, w, h, fn, drag }
const rullytor = [];    // { x, y, w, h, lasa, satt }
let aktiv = null;       // ytan där fingret sattes ner
let dras = null;        // en yta med drag-funktion som följer fingret
let rullning = null;    // pågående rullning av en lista
export function nollaZoner() { ytor.length = 0; rullytor.length = 0; }
export function zon(id, x, y, w, h, fn, o = {}) { ytor.push({ id, x, y, w, h, fn, drag: o.drag }); }
// en lista som går att rulla: lasa() ger förskjutningen, satt(v) ändrar den (scenen håller gränserna)
export function rullZon(x, y, w, h, lasa, satt) { rullytor.push({ x, y, w, h, lasa, satt }); }
// spärren (guiden): null, eller en funktion som säger vilka id som får tryckas
export let sparr = null;
export function satSparr(f) { sparr = f; }
export const tryckt = { x: -1, y: -1, id: null };
export const nedtryckt = (id) => tryckt.id === id;

const inom = (r, x, y) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
const ytaVid = (x, y) => { for (let i = ytor.length - 1; i >= 0; i--) if (inom(ytor[i], x, y)) return ytor[i]; return null; };
const slapps = (z) => !!z && (!sparr || sparr(z.id));
function punkt(e) {
  const r = cv.getBoundingClientRect();
  return [Math.floor(((e.clientX - r.left) / r.width) * V.W), Math.floor(((e.clientY - r.top) / r.height) * V.H)];
}
export function startaTryck(efter) {
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const [x, y] = punkt(e), z = ytaVid(x, y);
    aktiv = slapps(z) ? z : null;
    Object.assign(tryckt, { x, y, id: aktiv ? aktiv.id : null });
    dras = aktiv && aktiv.drag ? aktiv : null;
    if (dras) dras.drag('ner', x, y);
    const lista = sparr ? null : rullytor.find((r) => inom(r, x, y));
    rullning = lista ? { lista, y0: y, start: lista.lasa(), igang: false } : null;
  });
  cv.addEventListener('pointermove', (e) => {
    const [x, y] = punkt(e);
    if (dras) dras.drag('drar', x, y);
    if (!rullning) return;
    if (!rullning.igang && Math.abs(y - rullning.y0) > 4) { rullning.igang = true; aktiv = null; tryckt.id = null; }
    if (rullning.igang) rullning.lista.satt(rullning.start - (y - rullning.y0));
  });
  const slapp = (e) => {
    const [x, y] = punkt(e), z = ytaVid(x, y);
    if (dras) { dras.drag('upp', x, y); dras = null; }
    if (aktiv && z && z.id === aktiv.id && slapps(z)) {
      try { if (aktiv.fn) aktiv.fn(); } catch (err) { console.error(err); }
      if (efter) efter(z.id);
    }
    aktiv = null; rullning = null; tryckt.id = null;
  };
  cv.addEventListener('pointerup', slapp);
  cv.addEventListener('pointercancel', () => { aktiv = null; dras = null; rullning = null; tryckt.id = null; });
}

// för testerna
window.__zon = (id) => { for (let i = ytor.length - 1; i >= 0; i--) if (ytor[i].id === id) { const { x, y, w, h } = ytor[i]; return { x, y, w, h }; } return null; };
window.__zoner = () => ytor.map((z) => z.id);
window.__V = V;
