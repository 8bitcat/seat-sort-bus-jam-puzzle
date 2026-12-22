// Menyernas byggstenar i busslinjens stil: biljettknappar, hållplatsskyltar som rubriker, tidtabellsrutor, mynträknaren
// och små brickor med siffror. Varje funktion ritar OCH registrerar tryckytan för den här bilden (skarm.zon).
import { V, g, rect, bild, text, textW, stycke, zon, nedtryckt, tona } from './skarm.js';
import { knapp, skylt, biljett, ikon, TEXTFARG } from './gfx/ui.js';
import { ljud } from './ljud.js';
import { tal } from './sprak.js';

export const MORK = '#5a3a1c';
export const BRUN = '#8c5a34';
// knapp med text och valfri ikon. o: { farg, ikon, inaktiv, prick, tyst, undertext }
export function knappa(id, x, y, w, h, etikett, fn, o = {}) {
  const ned = nedtryckt(id) && !o.inaktiv, farg = o.inaktiv ? 'gra' : o.farg || 'gron';
  bild(knapp(w, h, farg, ned), x - 1, y - 1);
  const dy = ned ? 2 : 0, tf = TEXTFARG[farg] || '#fff8ec';
  const ik = o.ikon ? ikon(o.ikon) : null, tw = textW(etikett), bred = tw + (ik ? 15 : 0);
  const x0 = Math.round(x + (w - bred) / 2), ty = o.undertext ? y + Math.round(h / 2) - 9 + dy : y + Math.round((h - 2) / 2) - 4 + dy;
  if (ik) bild(ik, x0 - 1, ty - 3);
  text(etikett, x0 + (ik ? 15 : 0), ty, { color: tf, shadow: ['gul', 'gra', 'papper'].includes(farg) ? undefined : 'rgba(42,28,30,.45)' });
  if (o.undertext) text(o.undertext, x + w / 2, ty + 11, { color: tf, align: 'c' });
  if (o.prick) prick(x + w - 4, y - 1);
  zon(id, x, y, w, h, () => { if (o.inaktiv) { ljud.miss(); o.nej?.(); return; } if (!o.tyst) ljud.klick(); fn?.(); });
}
// fyrkantig ikonknapp med ett ord under (K3) och valfri prick
export function ikonKnapp(id, x, y, namn, fn, o = {}) {
  const s = o.s || 24, ned = nedtryckt(id);
  bild(knapp(s, s, o.farg || 'bla', ned), x - 1, y - 1);
  bild(ikon(namn), x + ((s - 14) >> 1), y + ((s - 16) >> 1) + (ned ? 2 : 0));
  if (o.ord) text(o.ord, x + s / 2, y + s + 2, { color: '#fff8ec', align: 'c', outline: '#2a1c1e' });
  if (o.tal != null) bricka(x + s - 6, y + s - 9, String(o.tal));
  if (o.prick) prick(x + s - 3, y - 1);
  zon(id, x - 2, y - 2, s + 4, s + (o.ord ? 12 : 4), () => { ljud.klick(); fn?.(); });
}
// röd prick som studsar (något väntar, K25)
export function prick(x, y) { const u = Math.floor(performance.now() / 420) % 2; rect(x - 2, y - 3 + u, 5, 7, '#b83a36'); rect(x - 3, y - 2 + u, 7, 5, '#b83a36'); rect(x - 1, y - 2 + u, 2, 2, '#ff9a84'); }
export function bricka(x, y, s) { const w = Math.max(9, textW(s) + 4); rect(x - 1, y - 1, w + 2, 11, '#2a1c1e'); rect(x, y, w, 9, '#fbeed2'); text(s, x + w / 2, y + 1, { color: MORK, align: 'c' }); }
// mynträknaren: ett biljettkort med mynt; trycket öppnar butiken (K22)
export function myntPill(x, y, mynt, id, fn) {
  const s = tal(mynt), w = textW(s) + 24;
  rect(x + 1, y, w - 2, 16, '#2a1c1e'); rect(x, y + 1, w, 14, '#2a1c1e'); rect(x + 1, y + 1, w - 2, 14, '#fbeed2'); rect(x + 1, y + 1, w - 2, 1, '#fff8ec'); rect(x + 1, y + 13, w - 2, 2, '#e8d2a8');
  for (let j = 3; j < 13; j += 2) rect(x + 15, y + j, 1, 1, '#c8a468');
  bild(ikon('mynt'), x, y + 1);
  text(s, x + 18, y + 4, { color: MORK });
  if (id) zon(id, x - 2, y - 3, w + 4, 22, fn);
  return w;
}
// rubrik på en hållplatsskylt, centrerad
export function rubrik(s, cx, y, farg = 'bla') {
  const w = Math.max(64, textW(s) + 30);
  bild(skylt(w, 19, farg), Math.round(cx - w / 2) - 1, y - 1);
  text(s, cx + 7, y + 6, { color: '#fff8ec', align: 'c', shadow: 'rgba(42,28,30,.5)' });
  return w;
}
// en tidtabell mitt på skärmen; ger det inre området. ✕ är 22×22 (44 pt) i övre högra hörnet (K7).
export function ruta(titel, w, h, farg = 'orange', stang) {
  tona(0.55);
  w = Math.min(w, V.W - 8); h = Math.min(h, V.H - V.top - V.bot - 8);
  const x = Math.round((V.W - w) / 2), y = Math.round(V.top + (V.H - V.top - V.bot - h) / 2);
  zon('ruta-bakom', 0, 0, V.W, V.H, () => {});
  bild(biljett(w, h, farg), x - 1, y - 1);
  text(titel, x + w / 2 - (stang ? 6 : 0), y + 5, { color: '#fff8ec', align: 'c', shadow: 'rgba(42,28,30,.5)' });
  if (stang) {
    const id = 'stang', ned = nedtryckt(id);
    rect(x + w - 16, y + 2, 14, 13, '#2a1c1e'); rect(x + w - 15, y + 3, 12, 11, ned ? '#842634' : '#b83a36'); rect(x + w - 15, y + 3, 12, 1, '#ff9a84');
    text('x', x + w - 9, y + 5, { color: '#fff8ec', align: 'c' });
    zon(id, x + w - 22, y - 4, 26, 24, () => { ljud.stang(); stang(); });
  }
  return { x: x + 6, y: y + 19, w: w - 12, h: h - 23 };
}
export { stycke, text, rect, bild, textW, V, g };
