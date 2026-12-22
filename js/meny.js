// Menyernas byggstenar: knappar som skyltplattor, biljettrutor, vägskyltar som rubriker, mynträknaren och listor.
// Varje funktion ritar OCH registrerar tryckytan för den här bilden (skarm.zon).
import { V, g, rect, bild, text, textW, stycke, zon, nedtryckt, tona } from './skarm.js';
import { knapp, skylt, biljett, ikon, TEXTFARG } from './gfx/ui.js';
import { ljud } from './ljud.js';
import { tal } from './sprak.js';

export const MORK = '#5a3a1c';
// knapp med text (och ikon). o: { farg, ikon, inaktiv, prick, tyst, undertext }
export function knappa(id, x, y, w, h, etikett, fn, o = {}) {
  const nere = nedtryckt(id) && !o.inaktiv, farg = o.inaktiv ? 'gra' : o.farg || 'gron';
  bild(knapp(w, h, farg, nere), x - 1, y - 1);
  const dy = nere ? 2 : 0, tf = TEXTFARG[farg] || '#fff8ec';
  const ik = o.ikon ? ikon(o.ikon) : null, tw = textW(etikett);
  const totalt = tw + (ik ? 15 : 0), x0 = Math.round(x + (w - totalt) / 2);
  const ty = o.undertext ? y + Math.round(h / 2) - 9 + dy : y + Math.round((h - 2) / 2) - 4 + dy;
  if (ik) bild(ik, x0 - 1, ty - 3);
  text(etikett, x0 + (ik ? 15 : 0), ty, { color: tf, shadow: farg === 'gul' || farg === 'gra' ? undefined : 'rgba(42,28,30,.45)' });
  if (o.undertext) text(o.undertext, x + w / 2, ty + 11, { color: tf, align: 'c' });
  if (o.prick) prick(x + w - 4, y - 1);
  zon(id, x, y, w, h, () => { if (o.inaktiv) { ljud.miss(); return; } if (!o.tyst) ljud.klick(); fn?.(); });
}
// fyrkantig ikonknapp (skylt) med valfri prick eller siffra
export function ikonKnapp(id, x, y, namn, fn, o = {}) {
  const s = o.s || 24, nere = nedtryckt(id);
  bild(knapp(s, s, o.farg || 'bla', nere), x - 1, y - 1);
  bild(ikon(namn), x + ((s - 14) >> 1), y + ((s - 16) >> 1) + (nere ? 2 : 0));
  if (o.tal != null) bricka(x + s - 6, y + s - 9, String(o.tal));
  if (o.prick) prick(x + s - 3, y - 1);
  zon(id, x, y, s, s, () => { ljud.klick(); fn?.(); });
}
export function prick(x, y) { const p = Math.floor(performance.now() / 400) % 2; rect(x - 2, y - 2 + p, 5, 5, '#c23e3a'); rect(x - 1, y - 3 + p, 3, 7, '#c23e3a'); rect(x - 3, y - 1 + p, 7, 3, '#c23e3a'); rect(x - 1, y - 2 + p, 2, 2, '#ff9a84'); }
export function bricka(x, y, s) { const w = Math.max(9, textW(s) + 4); rect(x - 1, y - 1, w + 2, 11, '#2a1c1e'); rect(x, y, w, 9, '#fff8ec'); text(s, x + w / 2, y + 1, { color: MORK, align: 'c' }); }
// mynträknaren uppe i hörnet
export function myntPill(x, y, mynt, id, fn) {
  const s = tal(mynt), w = textW(s) + 22;
  rect(x, y + 1, w, 14, '#2a1c1e'); rect(x + 1, y, w - 2, 16, '#2a1c1e'); rect(x + 1, y + 1, w - 2, 14, '#fff4dc'); rect(x + 1, y + 13, w - 2, 2, '#e0c890');
  bild(ikon('mynt'), x - 2, y + 1);
  text(s, x + 15, y + 4, { color: MORK });
  if (id) zon(id, x, y, w, 16, fn);
  return w;
}
// rubrik på en blå vägskylt, centrerad
export function rubrik(s, cx, y, farg = 'bla') {
  const w = Math.max(60, textW(s) + 20);
  bild(skylt(w, 19, farg), Math.round(cx - w / 2) - 1, y - 1);
  text(s, cx, y + 6, { color: '#fff8ec', align: 'c', shadow: 'rgba(42,28,30,.5)' });
  return w;
}
// ruta som parkeringsbiljett mitt på skärmen; ger det inre området
export function ruta(titel, w, h, farg = 'orange', stang) {
  tona(0.55);
  w = Math.min(w, V.W - 8); h = Math.min(h, V.H - V.top - V.bot - 8);
  const x = Math.round((V.W - w) / 2), y = Math.round(V.top + (V.H - V.top - V.bot - h) / 2);
  zon('ruta-bakom', 0, 0, V.W, V.H, () => {});
  bild(biljett(w, h, farg), x - 1, y - 1);
  text(titel, x + w / 2, y + 5, { color: '#fff8ec', align: 'c', shadow: 'rgba(42,28,30,.5)' });
  if (stang) { const id = 'stang'; rect(x + w - 14, y + 3, 11, 10, '#2a1c1e'); rect(x + w - 13, y + 4, 9, 8, nedtryckt(id) ? '#8c2636' : '#c23e3a'); text('x', x + w - 8, y + 4, { color: '#fff8ec', align: 'c' }); zon(id, x + w - 26, y - 6, 30, 24, () => { ljud.stang(); stang(); }); }
  return { x: x + 6, y: y + 19, w: w - 12, h: h - 23 };
}
export { stycke, text, rect, bild, textW, V, g };
