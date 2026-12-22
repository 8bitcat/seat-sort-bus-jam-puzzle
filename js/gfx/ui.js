// Menyerna i busslinjens eget formspråk: knappar är bussbiljetter (halvrunda hack i kortsidorna, en perforering och en
// läpp som försvinner när man trycker), rubriker är hållplatsskyltar med en rund H-bricka, rutor är tidtabeller på
// gräddvitt papper med en färgad rubrikrand, nitar i hörnen och tunna linjer som i en tidtabell. Ikonerna är 12×12
// bildpunkter med sel-out-kontur och ritas i samma pixelstorlek som allt annat.
const A = () => window.ARK;
const CACHE = new Map();
const minns = (k, f) => { if (!CACHE.has(k)) CACHE.set(k, f()); return CACHE.get(k); };
export const RAMP = {
  bla: [0x9cc8f4, 0x5a90dc, 0x3d6cb8, 0x284a88],
  gron: [0xb4dc6a, 0x74b048, 0x52903a, 0x336a2c],
  rod: [0xff9a84, 0xe0584a, 0xb83a36, 0x842634],
  gul: [0xfff0a0, 0xf2b53a, 0xd08c2a, 0x9c6420],
  orange: [0xffc890, 0xf08a3c, 0xc8642a, 0x8c4020],
  gra: [0xe0d6c4, 0xb8ac98, 0x908474, 0x6a5e54],
  papper: [0xfff4dc, 0xfbeed2, 0xe8d2a8, 0xc8a468],
  lila: [0xe0b8f0, 0xa874d0, 0x7a4ca8, 0x52307c],
  tra: [0xe8b878, 0xa0683f, 0x7c4a2a, 0x56321e],
};
export const TEXTFARG = { bla: '#fff8ec', gron: '#fff8ec', rod: '#fff8ec', gul: '#5a3a1c', orange: '#fff8ec', gra: '#3a2e2a', papper: '#5a3a1c', lila: '#fff8ec', tra: '#fff8ec' };

// biljettformen: rektangel med rundade hörn (r) och ett halvrunt hack mitt på varje kortsida
function form(w, h, r = 2) {
  const hack = h >= 14 ? 2 : 0, my = (h - 1) / 2;
  return (i, j) => {
    const dy = Math.min(j, h - 1 - j), dx = Math.min(i, w - 1 - i);
    if (dx + dy < r) return false;
    if (hack && (i < hack || i > w - 1 - hack) && Math.abs(j - my) < 2.2 - Math.min(i, w - 1 - i) * 0.6) return false;
    return true;
  };
}
// knapp: en biljett med läpp (2 rader) och perforering till vänster
export function knapp(w, h, farg = 'gron', nere = false) {
  return minns(`k${w}x${h}${farg}${nere}`, () => {
    const { Pix } = A(), R = RAMP[farg] || RAMP.gron, P = Pix(w + 2, h + 2), lapp = nere ? 0 : 2, dy = nere ? 2 : 0;
    const f = form(w, h - 2), f2 = form(w, h - 2 - lapp);
    for (let j = 0; j < h - 2; j++) for (let i = 0; i < w; i++) if (f(i, j)) P.px(1 + i, 1 + j + dy, R[3]);
    for (let j = 0; j < h - 2 - lapp; j++) for (let i = 0; i < w; i++) if (f2(i, j)) P.px(1 + i, 1 + j + dy, R[1]);
    for (let i = 3; i < w - 3; i++) P.px(1 + i, 2 + dy, R[0]);
    for (let i = 3; i < w - 3; i++) P.px(1 + i, h - 2 - lapp + dy, R[2]);
    if (w >= 40 && h >= 18) for (let j = 4; j < h - 5 - lapp; j += 2) P.px(7, 1 + j + dy, R[2]);   // perforeringen
    P.kontur(); return P.canvas();
  });
}
// hållplatsskylten: mörk tavla med gul kant och en rund H-bricka till vänster
export function skylt(w, h, farg = 'bla') {
  return minns(`s${w}x${h}${farg}`, () => {
    const { Pix } = A(), R = RAMP[farg] || RAMP.bla, G = RAMP.gul, P = Pix(w + 2, h + 3), f = form(w, h, 3);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (f(i, j)) { P.px(2 + i, 3 + j, 0x1e1a14, 0.35); }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (f(i, j)) P.px(1 + i, 1 + j, G[1]);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) if (f(i, j) && f(i - 1, j) && f(i + 1, j) && f(i, j - 1) && f(i, j + 1)) P.px(1 + i, 1 + j, R[2]);
    for (let i = 4; i < w - 4; i++) P.px(1 + i, 3, R[1]);
    if (h >= 15) { P.ellips(8, 1 + (h >> 1), 4, 4, G[1]); P.ellips(8, 1 + (h >> 1), 3, 3, 0xfff8ec); const cy = 1 + (h >> 1); P.rect(7, cy - 2, 1, 5, R[2]); P.rect(10, cy - 2, 1, 5, R[2]); P.rect(8, cy, 2, 1, R[2]); }
    P.kontur(); return P.canvas();
  });
}
// tidtabellen (rutor): gräddvitt papper, färgad rubrikrand, nitar i hörnen, tunna tabellinjer och en klämma överst
export function biljett(w, h, farg = 'orange') {
  return minns(`b${w}x${h}${farg}`, () => {
    const { Pix } = A(), R = RAMP[farg] || RAMP.orange, Pp = RAMP.papper, P = Pix(w + 2, h + 3);
    P.rect(3, 4, w - 2, h - 2, 0x1e1a14, 0.3);
    const f = form(w, h, 3);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (f(i, j)) P.px(1 + i, 1 + j, Pp[1]);
    for (let i = 3; i < w - 3; i++) { P.px(1 + i, 1, Pp[0]); P.px(1 + i, h, Pp[3]); }
    P.rect(2, 3, w - 2, 11, R[1]); P.rect(2, 3, w - 2, 1, R[0]); P.rect(2, 13, w - 2, 1, R[2]);
    for (let y = 22; y < h - 4; y += 11) for (let x = 6; x < w - 4; x += 2) P.px(x, y, Pp[2]);     // tabellinjerna
    for (const [x, y] of [[4, 16], [w - 3, 16], [4, h - 3], [w - 3, h - 3]]) { P.px(x, y, Pp[3]); P.px(x - 1, y - 1, Pp[0]); }
    const cx = 1 + (w >> 1); P.rect(cx - 6, 0, 12, 3, 0x908474); P.rect(cx - 5, 0, 10, 1, 0xd8d0c0);     // klämman
    P.kontur(); return P.canvas();
  });
}
// listrad: pappersremsa med en färgad flik till vänster
export function rad(w, h, farg = 'papper') {
  return minns(`r${w}x${h}${farg}`, () => {
    const { Pix } = A(), R = RAMP[farg] || RAMP.papper, Pp = RAMP.papper, P = Pix(w, h), f = form(w, h, 2);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (f(i, j)) P.px(i, j, j === h - 1 ? Pp[3] : j === 0 ? 0xfffaf0 : Pp[0]);
    if (farg !== 'papper') for (let j = 1; j < h - 1; j++) { P.px(1, j, R[1]); P.px(2, j, R[1]); P.px(3, j, R[2]); }
    return P.canvas();
  });
}

// ---------- ikoner 12×12 ----------
const ST = [[6, 0], [7, 4], [11, 4], [8, 7], [9, 11], [6, 9], [3, 11], [4, 7], [1, 4], [5, 4]];
const IK = {
  mynt(Q, p) { Q.ellips(6, 6, 5, 5, p.gul[2]); Q.ellips(6, 6, 4, 4, p.gul[1]); Q.rect(4, 4, 4, 1, p.gul[3]); Q.rect(4, 7, 4, 1, p.gul[3]); Q.rect(4, 4, 1, 4, p.gul[3]); Q.px(3, 3, p.gul[0]); Q.px(2, 5, p.gul[0]); },
  stjarna(Q, p) { fyllPoly(Q, ST, p.gul[1]); Q.px(5, 3, p.gul[0]); Q.px(4, 5, p.gul[0]); },
  stjarnaTom(Q) { fyllPoly(Q, ST, 0x908474); Q.px(6, 6, 0x6a5e54); },
  hjarta(Q, p) { Q.ellips(3, 4, 3, 3, p.rod[1]); Q.ellips(8, 4, 3, 3, p.rod[1]); for (let i = 0; i < 6; i++) Q.rect(1 + i, 6 + i, 10 - 2 * i, 1, p.rod[1]); Q.px(2, 3, p.rod[0]); Q.px(3, 2, p.rod[0]); Q.rect(8, 7, 2, 1, p.rod[2]); },
  hjartaTom(Q) { Q.ellips(3, 4, 3, 3, 0x908474); Q.ellips(8, 4, 3, 3, 0x908474); for (let i = 0; i < 6; i++) Q.rect(1 + i, 6 + i, 10 - 2 * i, 1, 0x908474); },
  bank(Q, p) { Q.rect(0, 4, 12, 2, p.tra[0]); Q.rect(0, 6, 12, 1, p.tra[2]); Q.rect(1, 7, 1, 4, p.tra[2]); Q.rect(10, 7, 1, 4, p.tra[2]); Q.rect(0, 1, 12, 2, p.tra[1]); Q.rect(5, 7, 3, 3, p.gron[1]); Q.rect(6, 6, 1, 5, 0xfff8ec); Q.rect(5, 8, 3, 1, 0xfff8ec); },
  blanda(Q, p) { Q.linje(1, 3, 9, 9, p.bla[1]); Q.linje(1, 9, 9, 3, p.gul[1]); Q.rect(9, 1, 2, 3, p.gul[1]); Q.rect(8, 3, 3, 1, p.gul[1]); Q.rect(9, 9, 2, 2, p.bla[1]); Q.rect(8, 9, 3, 1, p.bla[1]); Q.px(1, 3, p.bla[0]); Q.px(1, 9, p.gul[0]); },
  magnet(Q, p) { Q.rect(1, 1, 3, 7, p.rod[1]); Q.rect(8, 1, 3, 7, p.rod[1]); Q.rect(1, 8, 10, 3, p.rod[1]); Q.rect(1, 1, 3, 2, p.sten[0]); Q.rect(8, 1, 3, 2, p.sten[0]); Q.rect(4, 8, 4, 3, p.rod[2]); Q.px(2, 4, p.rod[0]); },
  kugg(Q, p) { Q.ellips(6, 6, 4, 4, p.sten[2]); for (const [x, y] of [[5, 0], [5, 10], [0, 5], [10, 5], [1, 1], [9, 1], [1, 9], [9, 9]]) Q.rect(x, y, 2, 2, p.sten[2]); Q.ellips(6, 6, 2, 2, p.sten[4]); Q.px(4, 3, p.sten[0]); },
  butik(Q, p) { Q.rect(1, 4, 10, 7, p.rod[1]); for (let x = 1; x < 11; x += 2) Q.rect(x, 4, 1, 2, 0xfff8ec); Q.rect(1, 3, 10, 1, p.rod[2]); Q.rect(4, 7, 4, 4, p.tra[1]); Q.rect(0, 2, 12, 1, p.tra[2]); },
  station(Q, p) { for (let i = 0; i < 6; i++) Q.rect(6 - i, i, 2 * i, 1, p.tak[1]); Q.rect(1, 6, 10, 5, p.papper[1]); Q.rect(4, 7, 4, 4, p.tra[2]); Q.rect(2, 7, 1, 2, p.vatten[1]); Q.rect(9, 7, 1, 2, p.vatten[1]); Q.ellips(6, 3, 1, 1, 0xfff8ec); },
  karta(Q, p) { Q.rect(1, 2, 10, 8, p.papper[1]); Q.rect(4, 2, 1, 8, p.papper[3]); Q.rect(7, 2, 1, 8, p.papper[3]); Q.px(2, 8, p.rod[1]); Q.px(3, 7, p.rod[1]); Q.px(4, 6, p.rod[1]); Q.px(6, 6, p.rod[1]); Q.px(8, 5, p.rod[1]); Q.rect(8, 3, 2, 2, p.gron[1]); },
  gava(Q, p) { Q.rect(1, 4, 10, 7, p.bla[1]); Q.rect(1, 4, 10, 2, p.bla[0]); Q.rect(5, 4, 2, 7, p.gul[1]); Q.rect(3, 1, 2, 3, p.gul[1]); Q.rect(7, 1, 2, 3, p.gul[1]); },
  vanner(Q, p) { Q.ellips(4, 4, 2, 2, p.hud[0][1]); Q.rect(2, 1, 5, 2, p.rod[1]); Q.rect(1, 7, 6, 4, p.rod[1]); Q.ellips(8, 4, 2, 2, p.hud[2][1]); Q.rect(6, 1, 5, 2, p.bla[1]); Q.rect(6, 7, 5, 4, p.bla[1]); },
  flamma(Q, p) { Q.ellips(6, 7, 4, 4, p.orange[1]); Q.ellips(6, 4, 2, 3, p.orange[1]); Q.px(6, 0, p.orange[1]); Q.ellips(6, 8, 2, 2, p.gul[1]); Q.px(6, 6, p.gul[0]); },
  las(Q, p) { Q.rect(2, 5, 8, 6, p.gul[2]); Q.rect(2, 5, 8, 1, p.gul[1]); Q.rect(3, 1, 1, 4, p.sten[2]); Q.rect(8, 1, 1, 4, p.sten[2]); Q.rect(4, 0, 4, 1, p.sten[2]); Q.rect(5, 7, 2, 2, p.gul[3]); },
  ljud(Q, p) { Q.rect(1, 4, 3, 4, p.sten[2]); for (let i = 0; i < 4; i++) Q.rect(4 + i, 4 - i, 1, 4 + 2 * i, p.sten[2]); Q.rect(9, 4, 1, 4, p.sten[1]); Q.px(10, 3, p.sten[1]); Q.px(10, 8, p.sten[1]); },
  musik(Q, p) { Q.rect(4, 1, 1, 8, p.sten[3]); Q.rect(9, 0, 1, 8, p.sten[3]); Q.rect(4, 0, 6, 2, p.sten[3]); Q.ellips(3, 9, 2, 1, p.sten[3]); Q.ellips(8, 8, 2, 1, p.sten[3]); },
  klocka(Q, p) { Q.ellips(6, 6, 5, 5, p.tra[2]); Q.ellips(6, 6, 4, 4, 0xfff8ec); Q.rect(6, 3, 1, 4, p.sten[4]); Q.rect(6, 6, 3, 1, p.sten[4]); },
  spel(Q, p) { Q.rect(1, 4, 10, 6, p.lila[1]); Q.rect(1, 4, 10, 1, p.lila[0]); Q.rect(3, 6, 1, 3, 0xfff8ec); Q.rect(2, 7, 3, 1, 0xfff8ec); Q.px(8, 6, p.gul[1]); Q.px(9, 8, p.rod[1]); },
  kalender(Q, p) { Q.rect(1, 2, 10, 9, 0xfff8ec); Q.rect(1, 2, 10, 3, p.gron[1]); Q.rect(3, 0, 1, 3, p.sten[3]); Q.rect(8, 0, 1, 3, p.sten[3]); Q.rect(4, 6, 4, 4, p.sten[2]); Q.rect(5, 7, 2, 2, 0xfff8ec); },
  angra(Q, p) {   // en pil som vänder tillbaka (ångra)
    Q.rect(4, 2, 5, 2, p.gul[1]); Q.rect(8, 3, 2, 2, p.gul[1]); Q.rect(9, 4, 2, 4, p.gul[1]); Q.rect(8, 7, 2, 2, p.gul[2]); Q.rect(3, 8, 6, 2, p.gul[2]);
    Q.rect(4, 2, 5, 1, p.gul[0]); for (let i = 0; i < 4; i++) Q.rect(1 + i, 3 - i, 1, 1 + 2 * i, p.gul[1]); Q.px(1, 3, p.gul[0]);
  },
  kista(Q, p) {   // stjärnkistan: trä med guldband och lås
    Q.rect(1, 2, 10, 3, p.tra[2]); Q.rect(2, 1, 8, 1, p.tra[2]); Q.rect(1, 2, 10, 1, p.tra[1]);
    Q.rect(1, 5, 10, 6, p.tra[1]); Q.rect(1, 5, 10, 1, p.tra[3]); Q.rect(1, 10, 10, 1, p.tra[3]);
    Q.rect(3, 1, 1, 10, p.gul[2]); Q.rect(8, 1, 1, 10, p.gul[2]); Q.rect(5, 4, 2, 3, p.gul[1]); Q.px(5, 4, p.gul[0]);
  },
  trad(Q, p) { Q.rect(5, 7, 2, 5, p.tra[2]); Q.ellips(6, 5, 5, 5, p.gras[2]); Q.ellips(5, 4, 3, 3, p.gras[1]); Q.px(4, 3, p.gras[0]); Q.px(8, 5, p.rod[1]); },
  perrong(Q, p) { Q.rect(0, 2, 12, 3, p.rod[1]); Q.rect(0, 2, 12, 1, p.rod[0]); Q.rect(2, 5, 1, 7, p.sten[3]); Q.rect(9, 5, 1, 7, p.sten[3]); Q.rect(3, 8, 6, 1, p.tra[1]); Q.rect(4, 9, 1, 3, p.tra[3]); Q.rect(7, 9, 1, 3, p.tra[3]); },
  oga(Q, p) {   // färgsymbolerna: fyra former i fyra färger
    Q.rect(1, 1, 4, 4, p.rod[1]); Q.rect(2, 2, 2, 2, 0xfff8ec);
    Q.rect(8, 0, 2, 6, p.bla[1]); Q.rect(6, 2, 6, 2, p.bla[1]);
    for (let i = 0; i < 4; i++) Q.rect(3 - i, 7 + i, 1 + 2 * i, 1, p.gul[1]);
    for (let i = 0; i < 4; i++) { Q.px(7 + i, 7 + i, p.gron[2]); Q.px(10 - i, 7 + i, p.gron[2]); }
  },
  pil(Q) { for (let i = 0; i < 6; i++) Q.rect(3 + i, 1 + i, 1, 10 - 2 * i, 0xfff8ec); },
  bock(Q, p) { for (let i = 0; i < 3; i++) Q.rect(1 + i, 5 + i, 2, 2, p.gras[2]); for (let i = 0; i < 6; i++) Q.rect(4 + i, 7 - i, 2, 2, p.gras[2]); },
  dela(Q, p) { Q.ellips(9, 2, 2, 2, p.bla[1]); Q.ellips(9, 9, 2, 2, p.bla[1]); Q.ellips(2, 6, 2, 2, p.bla[1]); Q.linje(2, 6, 9, 2, p.bla[2]); Q.linje(2, 6, 9, 9, p.bla[2]); },
  paus(Q) { Q.rect(2, 1, 3, 10, 0xfff8ec); Q.rect(7, 1, 3, 10, 0xfff8ec); },
  hem(Q, p) { for (let i = 0; i < 5; i++) Q.rect(6 - i, 1 + i, 2 * i, 1, p.tak[1]); Q.rect(2, 6, 8, 5, 0xfff8ec); Q.rect(5, 7, 2, 4, p.tra[2]); },
  linjekort(Q, p) { Q.rect(0, 2, 12, 8, p.gul[1]); Q.rect(0, 2, 12, 1, p.gul[0]); Q.rect(0, 9, 12, 1, p.gul[3]); Q.rect(2, 4, 3, 3, p.rod[1]); Q.rect(6, 4, 4, 1, p.gul[3]); Q.rect(6, 6, 3, 1, p.gul[3]); Q.px(3, 5, 0xfff8ec); },
  vaska(Q, p) { Q.rect(1, 4, 10, 7, p.tra[1]); Q.rect(1, 4, 10, 2, p.tra[0]); Q.rect(4, 1, 4, 1, p.tra[3]); Q.rect(3, 2, 1, 2, p.tra[3]); Q.rect(8, 2, 1, 2, p.tra[3]); Q.ellips(6, 8, 2, 2, p.gul[1]); Q.px(6, 7, p.gul[0]); },
  koffert(Q, p) { Q.rect(0, 3, 12, 8, p.tra[2]); Q.rect(0, 3, 12, 2, p.tra[1]); Q.rect(4, 1, 4, 2, p.tra[3]); Q.rect(2, 6, 8, 4, p.gul[1]); Q.rect(2, 6, 8, 1, p.gul[0]); Q.px(5, 8, p.gul[3]); Q.px(7, 8, p.gul[3]); },
  livboj(Q, p) { Q.ellips(6, 6, 5, 5, p.rod[1]); Q.ellips(6, 6, 2, 2, -1); for (const [x, y] of [[5, 1], [5, 9], [1, 5], [9, 5]]) Q.rect(x, y, 2, 2, 0xfff8ec); },
  buss(Q, p) { Q.rect(0, 2, 12, 7, p.rod[1]); Q.rect(0, 2, 12, 1, p.rod[0]); Q.rect(1, 4, 2, 2, p.vatten[0]); Q.rect(4, 4, 2, 2, p.vatten[0]); Q.rect(7, 4, 2, 2, p.vatten[0]); Q.rect(10, 4, 2, 3, p.vatten[1]); Q.rect(2, 9, 2, 2, 0x3a302e); Q.rect(8, 9, 2, 2, 0x3a302e); Q.px(11, 7, p.gul[0]); },
  tips(Q, p) { Q.ellips(6, 5, 4, 4, p.gul[1]); Q.ellips(5, 4, 2, 2, p.gul[0]); Q.rect(4, 9, 4, 2, p.sten[2]); Q.px(5, 11, p.sten[3]); Q.px(6, 11, p.sten[3]); },
  pass(Q, p) {   // säsongspasset: en guldbiljett med stämpelhål och en stjärna
    Q.rect(0, 2, 12, 8, p.gul[1]); Q.rect(0, 2, 12, 1, p.gul[0]); Q.rect(0, 9, 12, 1, p.gul[3]);
    for (let y = 3; y < 9; y += 2) Q.px(3, y, p.gul[3]);
    Q.rect(7, 4, 1, 5, p.rod[1]); Q.rect(5, 6, 5, 1, p.rod[1]); Q.px(6, 5, p.rod[1]); Q.px(8, 5, p.rod[1]); Q.px(6, 7, p.rod[1]); Q.px(8, 7, p.rod[1]);
  },
  dekor(Q, p) { Q.ellips(6, 9, 5, 2, p.sten[2]); Q.ellips(6, 8, 4, 1, p.vatten[1]); Q.rect(5, 2, 2, 6, p.sten[1]); Q.px(4, 1, p.vatten[0]); Q.px(7, 1, p.vatten[0]); Q.px(6, 0, p.vatten[0]); },
};
// punkt-i-polygon med jämn–udda-regeln: fyller varje bildpunkt vars mitt ligger innanför hörnen
function innanfor(hörn, px, py) {
  let inne = false;
  for (let i = 0; i < hörn.length; i++) {
    const [ax, ay] = hörn[i], [bx, by] = hörn[(i + hörn.length - 1) % hörn.length];
    if ((ay > py) === (by > py)) continue;
    if (px < ax + ((bx - ax) * (py - ay)) / (by - ay)) inne = !inne;
  }
  return inne;
}
function fyllPoly(Q, hörn, c, storlek = 12) {
  for (let py = 0; py < storlek; py++) for (let px = 0; px < storlek; px++) if (innanfor(hörn, px + 0.5, py + 0.5)) Q.px(px, py, c);
}
// en ikon: 12×12 motiv på en 14×14 duk så att konturen får plats runt om
export function ikon(namn) {
  return minns(`ikon:${namn}`, () => {
    const { Pix, PAL } = A();
    const ramper = Object.assign({}, PAL, { gron: RAMP.gron, bla: RAMP.bla, rod: RAMP.rod, gul: RAMP.gul, lila: RAMP.lila, orange: RAMP.orange, tra: RAMP.tra, papper: RAMP.papper });
    const motiv = Pix(12, 12), duk = Pix(14, 14);
    (IK[namn] || IK.mynt)(motiv, ramper);
    for (let i = 0; i < 144; i++) { const c = motiv.get(i % 12, (i / 12) | 0); if (c >= 0) duk.px(1 + (i % 12), 1 + ((i / 12) | 0), c); }
    duk.kontur();
    return duk.canvas();
  });
}
// den stora stjärnan på resultatet: fem uddar, ljus kant uppe till vänster och skugga nere till höger
export function storStjarna(fylld) {
  return minns(`storstjarna:${fylld ? 1 : 0}`, () => {
    const { Pix } = A(), Q = Pix(26, 26);
    const ramp = fylld ? RAMP.gul : [0xb8ac98, 0x908474, 0x6a5e54, 0x443e3c];
    const hörn = Array.from({ length: 10 }, (_, i) => {
      const r = i & 1 ? 5 : 11.5, v = (i * Math.PI) / 5 - Math.PI / 2;
      return [13 + r * Math.cos(v), 13 + r * Math.sin(v)];
    });
    fyllPoly(Q, hörn, ramp[1], 26);
    const tom = (x, y) => Q.get(x, y) < 0;
    for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) {
      if (tom(x, y)) continue;
      if (tom(x - 1, y) || tom(x, y - 1)) Q.px(x, y, ramp[0]);
      else if (tom(x + 1, y) || tom(x, y + 1)) Q.px(x, y, ramp[2]);
    }
    if (fylld) for (const [x, y] of [[10, 9], [9, 10]]) Q.px(x, y, 0xfff8ec);
    Q.kontur();
    return Q.canvas();
  });
}
