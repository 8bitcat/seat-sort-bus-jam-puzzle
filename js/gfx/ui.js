// Menyernas grafik i Pixelports eget formspråk: rubriker är blå vägskyltar med gräddvit kant, rutor är
// parkeringsbiljetter (gräddvitt papper med perforerad kant och en färgad rand), knappar är skyltplattor med en
// läpp som försvinner när man trycker, och ikonerna är 12×12 bildpunkter med sel-out.
const A = () => window.ARK;
const CACHE = new Map();
const minns = (k, f) => { if (!CACHE.has(k)) CACHE.set(k, f()); return CACHE.get(k); };
const RAMP = {
  bla: [0x8cc0f0, 0x4a84cc, 0x3466aa, 0x234a80],
  gron: [0xa8d65a, 0x67a63e, 0x4c8a36, 0x2f6228],
  rod: [0xff9a84, 0xe8604c, 0xc23e3a, 0x8c2636],
  gul: [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020],
  orange: [0xffc890, 0xf08a3c, 0xc8642a, 0x8c4020],
  gra: [0xd8d0c0, 0xb0a898, 0x8a8278, 0x645e58],
  papper: [0xfff4dc, 0xf2e0b8, 0xe0c890, 0xc8a468],
  lila: [0xe0b8f0, 0xa874d0, 0x7a4ca8, 0x52307c],
};
export const TEXTFARG = { bla: '#fff8ec', gron: '#fff8ec', rod: '#fff8ec', gul: '#5a3a1c', orange: '#fff8ec', gra: '#3a2e2a', papper: '#5a3a1c', lila: '#fff8ec' };

// avfasad platta: hörnen kapas med r steg
function platta(P, x, y, w, h, c, r = 2) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dy = Math.min(j, h - 1 - j), dx = Math.min(i, w - 1 - i); if (dx + dy >= r) P.px(x + i, y + j, c); }
}
// knapp: plattan med läpp (2 rader) som försvinner när den trycks ner
export function knapp(w, h, farg = 'gron', nere = false) {
  return minns(`k${w}x${h}${farg}${nere}`, () => {
    const { Pix } = A(), R = RAMP[farg] || RAMP.gron, P = Pix(w + 2, h + 2), lapp = nere ? 0 : 2;
    platta(P, 1, 1 + (nere ? 2 : 0), w, h - 2, R[3], 3);
    platta(P, 1, 1 + (nere ? 2 : 0), w, h - 2 - lapp, R[1], 3);
    for (let i = 3; i < w - 3; i++) P.px(1 + i, 2 + (nere ? 2 : 0), R[0]);
    for (let j = 3; j < h - 5 - lapp; j++) P.px(2, 1 + j + (nere ? 2 : 0), R[0]);
    for (let i = 3; i < w - 3; i++) P.px(1 + i, h - 2 - lapp + (nere ? 2 : 0), R[2]);
    P.kontur(); return P.canvas();
  });
}
// vägskylten: blå (eller grön) platta med gräddvit inre kant
export function skylt(w, h, farg = 'bla') {
  return minns(`s${w}x${h}${farg}`, () => {
    const { Pix } = A(), R = RAMP[farg] || RAMP.bla, P = Pix(w + 2, h + 3);
    platta(P, 2, 3, w, h, 0x1e1a14, 3);
    platta(P, 1, 1, w, h, R[2], 3);
    platta(P, 2, 2, w - 2, h - 2, 0xfff8ec, 3);
    platta(P, 3, 3, w - 4, h - 4, R[1], 3);
    for (let i = 4; i < w - 4; i++) P.px(1 + i, 4, R[0]);
    P.kontur(); return P.canvas();
  });
}
// parkeringsbiljetten: papper med perforerad över- och underkant och en färgad rand överst
export function biljett(w, h, farg = 'orange') {
  return minns(`b${w}x${h}${farg}`, () => {
    const { Pix } = A(), R = RAMP[farg] || RAMP.orange, Pp = RAMP.papper, P = Pix(w + 2, h + 3);
    P.rect(3, 4, w - 2, h - 2, 0x1e1a14, 0.3);
    P.rect(1, 1, w, h, Pp[0]);
    for (let x = 1; x < w + 1; x += 4) { P.px(x + 1, 1, -1); P.px(x + 1, h, -1); }      // perforeringen
    const d = P.d; for (let x = 1; x < w + 1; x += 4) { d[1 * (w + 2) + x + 1] = -1; d[h * (w + 2) + x + 1] = -1; }
    P.rect(1, 3, w, 11, R[1]); P.rect(1, 3, w, 1, R[0]); P.rect(1, 13, w, 1, R[2]);
    P.rect(1, h - 2, w, 1, Pp[2]); P.rect(w, 2, 1, h - 2, Pp[1]);
    for (let y = 17; y < h - 3; y += 6) for (let x = 4; x < w - 2; x += 3) P.px(x, y, Pp[1]);   // svag linjering
    P.kontur(); return P.canvas();
  });
}
// ram runt en del av biljetten (för listrader)
export function rad(w, h, farg = 'papper') {
  return minns(`r${w}x${h}${farg}`, () => {
    const { Pix } = A(), R = RAMP[farg] || RAMP.papper, P = Pix(w, h);
    platta(P, 0, 0, w, h, R[1], 2); platta(P, 0, 0, w, h - 1, R[0], 2); for (let i = 2; i < w - 2; i++) P.px(i, h - 1, R[2]);
    return P.canvas();
  });
}

// ---------- ikoner 12×12 (×1) ----------
const IK = {
  mynt(Q, p) { Q.ellips(6, 6, 5, 5, p.gul[2]); Q.ellips(6, 6, 4, 4, p.gul[1]); Q.rect(5, 3, 2, 6, p.gul[3]); Q.px(4, 3, p.gul[0]); Q.px(3, 4, p.gul[0]); },
  stjarna(Q, p) { const pts = [[6, 0], [7, 4], [11, 4], [8, 7], [9, 11], [6, 9], [3, 11], [4, 7], [1, 4], [5, 4]]; fyllPoly(Q, pts, p.gul[1]); Q.px(5, 3, p.gul[0]); Q.px(4, 5, p.gul[0]); },
  stjarnaTom(Q, p) { const pts = [[6, 0], [7, 4], [11, 4], [8, 7], [9, 11], [6, 9], [3, 11], [4, 7], [1, 4], [5, 4]]; fyllPoly(Q, pts, 0x8a7a6a); Q.px(6, 6, 0x645e58); },
  krock(Q, p) { Q.rect(1, 4, 7, 5, p.rod[1]); Q.rect(1, 4, 7, 1, p.rod[0]); Q.rect(2, 9, 2, 2, 0x3a302e); Q.rect(6, 9, 2, 2, 0x3a302e); for (const [x, y] of [[9, 2], [10, 4], [9, 6], [11, 1], [11, 7]]) Q.px(x, y, p.gul[1]); Q.px(8, 4, p.gul[0]); },
  krockTom(Q) { Q.rect(1, 4, 7, 5, 0x8a8278); Q.rect(2, 9, 2, 2, 0x645e58); Q.rect(6, 9, 2, 2, 0x645e58); },
  bogsera(Q, p) { Q.rect(5, 0, 2, 6, p.sten[2]); Q.px(5, 0, p.sten[0]); Q.rect(2, 5, 8, 2, p.gul[1]); Q.rect(4, 7, 2, 3, p.sten[3]); Q.rect(4, 10, 5, 1, p.sten[3]); Q.px(8, 9, p.sten[3]); Q.px(2, 5, p.gul[0]); },
  angra(Q, p) { for (let a = 0.3; a < 4.9; a += 0.25) Q.px(Math.round(6 + Math.cos(a) * 4), Math.round(6 + Math.sin(a) * 4), p.bla[1]); for (let a = 0.3; a < 4.9; a += 0.3) Q.px(Math.round(6 + Math.cos(a) * 3), Math.round(6 + Math.sin(a) * 3), p.bla[2]); Q.rect(8, 1, 3, 1, p.bla[1]); Q.rect(10, 1, 1, 3, p.bla[1]); },
  tips(Q, p) { Q.ellips(6, 5, 4, 4, p.gul[1]); Q.ellips(5, 4, 2, 2, p.gul[0]); Q.rect(4, 9, 4, 2, p.sten[2]); Q.px(5, 11, p.sten[3]); Q.px(6, 11, p.sten[3]); },
  kugg(Q, p) { Q.ellips(6, 6, 4, 4, p.sten[2]); for (const [x, y] of [[5, 0], [5, 10], [0, 5], [10, 5], [1, 1], [9, 1], [1, 9], [9, 9]]) Q.rect(x, y, 2, 2, p.sten[2]); Q.ellips(6, 6, 2, 2, p.sten[4]); Q.px(4, 3, p.sten[0]); },
  butik(Q, p) { Q.rect(1, 4, 10, 7, p.rod[1]); Q.rect(1, 4, 10, 1, p.rod[0]); Q.rect(3, 1, 1, 4, p.tra[3]); Q.rect(8, 1, 1, 4, p.tra[3]); Q.rect(3, 1, 6, 1, p.tra[3]); Q.ellips(6, 7, 1, 1, p.gul[1]); },
  garage(Q, p) { Q.rect(1, 1, 10, 10, p.bla[1]); Q.rect(1, 1, 10, 1, p.bla[0]); Q.rect(4, 3, 2, 6, 0xfff8ec); Q.rect(6, 3, 2, 1, 0xfff8ec); Q.rect(6, 5, 2, 1, 0xfff8ec); Q.px(8, 4, 0xfff8ec); },
  karta(Q, p) { Q.rect(1, 2, 10, 8, p.papper[1]); Q.rect(4, 2, 1, 8, p.papper[3]); Q.rect(7, 2, 1, 8, p.papper[3]); Q.px(2, 4, p.rod[1]); Q.px(3, 5, p.rod[1]); Q.px(5, 6, p.rod[1]); Q.px(8, 5, p.rod[1]); Q.rect(9, 3, 2, 2, p.rod[1]); },
  gava(Q, p) { Q.rect(1, 4, 10, 7, p.rod[1]); Q.rect(1, 4, 10, 2, p.rod[0]); Q.rect(5, 4, 2, 7, p.gul[1]); Q.rect(3, 1, 2, 3, p.gul[1]); Q.rect(7, 1, 2, 3, p.gul[1]); },
  vanner(Q, p) { Q.ellips(4, 4, 2, 2, p.hud[0][1]); Q.rect(1, 7, 6, 4, p.bla[1]); Q.ellips(8, 4, 2, 2, p.hud[2][1]); Q.rect(6, 7, 5, 4, p.gron[1]); },
  flamma(Q, p) { Q.ellips(6, 7, 4, 4, p.rod[1]); Q.ellips(6, 4, 2, 3, p.rod[1]); Q.px(6, 0, p.rod[1]); Q.ellips(6, 8, 2, 2, p.gul[1]); Q.px(6, 6, p.gul[0]); },
  las(Q, p) { Q.rect(2, 5, 8, 6, p.gul[2]); Q.rect(2, 5, 8, 1, p.gul[1]); Q.rect(3, 1, 1, 4, p.sten[2]); Q.rect(8, 1, 1, 4, p.sten[2]); Q.rect(4, 0, 4, 1, p.sten[2]); Q.rect(5, 7, 2, 2, p.gul[3]); },
  ljud(Q, p) { Q.rect(1, 4, 3, 4, p.sten[2]); for (let i = 0; i < 4; i++) Q.rect(4 + i, 4 - i, 1, 4 + 2 * i, p.sten[2]); Q.rect(9, 4, 1, 4, p.sten[1]); Q.px(10, 3, p.sten[1]); Q.px(10, 8, p.sten[1]); },
  musik(Q, p) { Q.rect(4, 1, 1, 8, p.sten[3]); Q.rect(9, 0, 1, 8, p.sten[3]); Q.rect(4, 0, 6, 2, p.sten[3]); Q.ellips(3, 9, 2, 1, p.sten[3]); Q.ellips(8, 8, 2, 1, p.sten[3]); },
  klocka(Q, p) { Q.ellips(6, 5, 4, 4, p.gul[1]); Q.rect(2, 8, 8, 2, p.gul[2]); Q.rect(5, 10, 2, 1, p.gul[3]); Q.px(5, 3, p.gul[0]); },
  spel(Q, p) { Q.rect(1, 4, 10, 6, p.lila[1]); Q.rect(1, 4, 10, 1, p.lila[0]); Q.rect(3, 6, 1, 3, 0xfff8ec); Q.rect(2, 7, 3, 1, 0xfff8ec); Q.px(8, 6, p.gul[1]); Q.px(9, 8, p.rod[1]); },
  kalender(Q, p) { Q.rect(1, 2, 10, 9, 0xfff8ec); Q.rect(1, 2, 10, 3, p.rod[1]); Q.rect(3, 0, 1, 3, p.sten[3]); Q.rect(8, 0, 1, 3, p.sten[3]); Q.rect(4, 6, 4, 4, p.sten[2]); Q.rect(5, 7, 2, 2, 0xfff8ec); },
  pil(Q, p) { for (let i = 0; i < 6; i++) Q.rect(6 - i, 1 + i, 1 + 2 * i, 1, 0xfff8ec); Q.rect(4, 7, 4, 4, 0xfff8ec); },
  bock(Q, p) { for (let i = 0; i < 3; i++) Q.rect(1 + i, 5 + i, 2, 2, p.gras[2]); for (let i = 0; i < 6; i++) Q.rect(4 + i, 7 - i, 2, 2, p.gras[2]); },
  dela(Q, p) { Q.ellips(9, 2, 2, 2, p.bla[1]); Q.ellips(9, 9, 2, 2, p.bla[1]); Q.ellips(2, 6, 2, 2, p.bla[1]); Q.linje(2, 6, 9, 2, p.bla[2]); Q.linje(2, 6, 9, 9, p.bla[2]); },
  paus(Q, p) { Q.rect(2, 1, 3, 10, 0xfff8ec); Q.rect(7, 1, 3, 10, 0xfff8ec); },
  hem(Q, p) { for (let i = 0; i < 5; i++) Q.rect(6 - i, 1 + i, 2 * i, 1, p.tak[1]); Q.rect(2, 6, 8, 5, 0xfff8ec); Q.rect(5, 7, 2, 4, p.tra[2]); },
  krona(Q, p) { Q.rect(1, 5, 10, 5, p.gul[1]); Q.px(1, 3, p.gul[1]); Q.px(1, 4, p.gul[1]); Q.rect(5, 2, 2, 3, p.gul[1]); Q.px(10, 3, p.gul[1]); Q.px(10, 4, p.gul[1]); Q.px(3, 7, p.rod[1]); Q.px(6, 7, p.bla[1]); Q.px(8, 7, p.rod[1]); Q.rect(1, 5, 10, 1, p.gul[0]); },
  nyckel(Q, p) { Q.ellips(3, 6, 2, 2, p.gul[1]); Q.px(3, 6, -1); Q.rect(5, 5, 6, 2, p.gul[1]); Q.rect(8, 7, 1, 2, p.gul[2]); Q.rect(10, 7, 1, 2, p.gul[2]); Q.px(2, 4, p.gul[0]); },
  kista(Q, p) { Q.rect(1, 3, 10, 8, p.tra[1]); Q.rect(1, 3, 10, 3, p.tra[0]); Q.rect(1, 6, 10, 1, p.tra[3]); Q.rect(5, 5, 2, 3, p.gul[1]); Q.rect(3, 1, 6, 2, p.gul[1]); },
  bil(Q, p) { Q.rect(1, 4, 10, 5, p.rod[1]); Q.rect(3, 2, 6, 3, p.rod[1]); Q.rect(4, 3, 4, 2, p.vatten[0]); Q.rect(2, 9, 2, 2, 0x3a302e); Q.rect(8, 9, 2, 2, 0x3a302e); Q.px(1, 5, p.gul[0]); },
  veteran(Q, p) { Q.rect(1, 5, 10, 4, p.bla[1]); Q.rect(3, 2, 5, 3, 0xfff8ec); Q.rect(4, 3, 3, 2, p.vatten[0]); Q.ellips(3, 9, 2, 2, 0x3a302e); Q.ellips(9, 9, 2, 2, 0x3a302e); Q.rect(0, 6, 1, 2, p.sten[0]); },
};
function fyllPoly(Q, pts, c) {
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
    let inne = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y + 0.5) !== (yj > y + 0.5) && x + 0.5 < ((xj - xi) * (y + 0.5 - yi)) / (yj - yi) + xi) inne = !inne; }
    if (inne) Q.px(x, y, c);
  }
}
export function ikon(namn) {
  return minns(`i${namn}`, () => {
    const { Pix, PAL } = A(), Q = Pix(14, 14), p = { ...PAL, gron: RAMP.gron, bla: RAMP.bla, rod: RAMP.rod, gul: RAMP.gul, lila: RAMP.lila };
    const S = Pix(12, 12); (IK[namn] || IK.mynt)(S, p);
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const c = S.get(x, y); if (c >= 0) Q.px(x + 1, y + 1, c); }
    Q.kontur();
    return Q.canvas();
  });
}
// den stora stjärnan på resultatet (24×24, ritad i samma pixelstorlek, aldrig förstorad)
export function storStjarna(fylld) {
  return minns(`stj${fylld}`, () => {
    const { Pix } = A(), Q = Pix(26, 26), R = fylld ? RAMP.gul : [0xb0a898, 0x8a8278, 0x645e58, 0x443e3c];
    const pts = [], n = 5;
    for (let i = 0; i < n * 2; i++) { const r = i % 2 ? 5 : 11.5, a = -Math.PI / 2 + (i * Math.PI) / n; pts.push([13 + Math.cos(a) * r, 13 + Math.sin(a) * r]); }
    const inne = (x, y) => { let k = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) k = !k; } return k; };
    for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) if (inne(x + 0.5, y + 0.5)) Q.px(x, y, R[1]);
    for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) { if (Q.get(x, y) < 0) continue; if (Q.get(x, y - 1) < 0 || Q.get(x - 1, y) < 0) Q.px(x, y, R[0]); else if (Q.get(x, y + 1) < 0 || Q.get(x + 1, y) < 0) Q.px(x, y, R[2]); }
    if (fylld) { Q.px(10, 9, 0xfff8ec); Q.px(9, 10, 0xfff8ec); }
    Q.kontur(); return Q.canvas();
  });
}
