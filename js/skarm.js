// Duken: en bildpunkt i spelet är alltid 2×2 punkter på skärmen (Drömgården-stilen), på iPhone som på iPad.
// Duken har alltså halva skärmens bredd och höjd i bildpunkter, och CSS förstorar den exakt ×2 utan utjämning.
// Allt i spelet ritas och placeras på hela bildpunkter. Tryckytor registreras varje bild (zon) och läses av
// testerna via window.__zon(id).
import { text as ftext, textW, wrap, LINE } from './font.js';

export const cv = document.getElementById('spel');
export const g = cv.getContext('2d');
export const V = { W: 195, H: 422, top: 0, bot: 0, kx: 0, kw: 195 };

let matt = null;
function insets() {
  if (!matt) {
    matt = document.createElement('div');
    matt.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(matt);
  }
  const s = getComputedStyle(matt);
  return [parseFloat(s.paddingTop) || 0, parseFloat(s.paddingBottom) || 0];
}
export function anpassa() {
  V.W = Math.max(160, Math.floor(innerWidth / 2)); V.H = Math.max(300, Math.floor(innerHeight / 2));
  cv.width = V.W; cv.height = V.H;
  cv.style.width = V.W * 2 + 'px'; cv.style.height = V.H * 2 + 'px';
  g.imageSmoothingEnabled = false;
  let [t, b] = insets();
  const app = window.Capacitor?.isNativePlatform?.();
  if (app && !t && innerHeight / innerWidth > 2) { t = 50; b = 30; }
  if (/[?&]notch/.test(location.search)) { t = 59; b = 34; }
  V.top = Math.ceil(t / 2) + 2; V.bot = Math.ceil(b / 2) + 2;
  V.kw = Math.min(V.W, V.W > 400 ? 340 : 230); V.kx = (V.W - V.kw) >> 1;
}

// ---------- rita ----------
const hex = (c) => (typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c);
export function rect(x, y, w, h, c) { if (w > 0 && h > 0) { g.fillStyle = hex(c); g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); } }
export function bild(c, x, y) { if (c) g.drawImage(c, Math.round(x), Math.round(y)); }
export function text(s, x, y, o = {}) { ftext(g, s, x, y, { ...o, color: hex(o.color || '#fff8ec'), shadow: o.shadow ? hex(o.shadow) : undefined, outline: o.outline ? hex(o.outline) : undefined }); }
export { textW, wrap, LINE };
// radbruten text, → höjden
export function stycke(s, x, y, maxW, o = {}) {
  const rader = wrap(s, maxW, o.scale || 1), lh = (o.lh || LINE) * (o.scale || 1);
  rader.forEach((r, i) => text(r, o.align === 'c' ? x + maxW / 2 : x, y + i * lh, o));
  return rader.length * lh;
}
// genomskinlig ton över allt (för rutor)
export function tona(a = 0.55, c = '#2a1c1e') { g.globalAlpha = a; rect(0, 0, V.W, V.H, c); g.globalAlpha = 1; }

// ---------- tryck ----------
let zoner = [], ner = null, haller = null;
let rullar = [], rull = null;
export function nollaZoner() { zoner = []; rullar = []; }
// rullbar yta: lasa() → nuvarande förskjutning, satt(v) sätter den (begränsningen sköter scenen)
export function rullZon(x, y, w, h, lasa, satt) { rullar.push({ x, y, w, h, lasa, satt }); }
// zon(id, x, y, w, h, fn): senast registrerad ligger överst. Spärren (guiden) släpper bara igenom vissa id.
export function zon(id, x, y, w, h, fn, o = {}) { zoner.push({ id, x, y, w, h, fn, drag: o.drag }); }
export let sparr = null;   // null eller (id) → true om trycket får gå igenom
export function satSparr(f) { sparr = f; }
const traff = (x, y) => { for (let i = zoner.length - 1; i >= 0; i--) { const z = zoner[i]; if (x >= z.x && y >= z.y && x < z.x + z.w && y < z.y + z.h) return z; } return null; };
function pos(e) { const r = cv.getBoundingClientRect(); return [Math.floor(((e.clientX - r.left) * V.W) / r.width), Math.floor(((e.clientY - r.top) * V.H) / r.height)]; }
export const tryckt = { x: -1, y: -1, id: null };
export function startaTryck(efter) {
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const [x, y] = pos(e), z = traff(x, y);
    ner = z && (!sparr || sparr(z.id)) ? z : null;
    tryckt.x = x; tryckt.y = y; tryckt.id = ner?.id || null;
    haller = ner?.drag ? ner : null;
    haller?.drag?.('ner', x, y);
    const r = !sparr && rullar.find((q) => x >= q.x && y >= q.y && x < q.x + q.w && y < q.y + q.h);
    rull = r ? { r, y0: y, v0: r.lasa(), aktiv: false } : null;
  });
  cv.addEventListener('pointermove', (e) => {
    const [x, y] = pos(e);
    if (haller) haller.drag('drar', x, y);
    if (rull) { if (!rull.aktiv && Math.abs(y - rull.y0) > 4) { rull.aktiv = true; ner = null; tryckt.id = null; } if (rull.aktiv) rull.r.satt(rull.v0 - (y - rull.y0)); }
  });
  const upp = (e) => {
    const [x, y] = pos(e), z = traff(x, y);
    if (haller) { haller.drag('upp', x, y); haller = null; }
    if (ner && z && z.id === ner.id && (!sparr || sparr(z.id))) { try { ner.fn?.(); } catch (err) { console.error(err); } efter?.(z.id); }
    ner = null; tryckt.id = null; rull = null;
  };
  cv.addEventListener('pointerup', upp);
  cv.addEventListener('pointercancel', () => { ner = null; haller = null; tryckt.id = null; });
}
export const nedtryckt = (id) => tryckt.id === id;
window.__zon = (id) => { const z = zoner.slice().reverse().find((q) => q.id === id); return z ? { x: z.x, y: z.y, w: z.w, h: z.h } : null; };
window.__zoner = () => zoner.map((z) => z.id);
window.__V = V;
