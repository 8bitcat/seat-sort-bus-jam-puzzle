// Menyerna i busslinjens eget formspråk: knappar är bussbiljetter (halvrunda hack i kortsidorna, en perforering och en
// läpp som försvinner när man trycker), rubriker är hållplatsskyltar i emalj med en rund H-bricka, rutor är tidtabeller
// på gräddvitt papper i träram med en färgad rubrikrand, och bakom allt ligger väntsalens mörka panel. Ikonerna är
// handritade kartor på 12×12 bildpunkter med sel-out-kontur, i samma pixelstorlek som allt annat.
import { M, slump, mix } from './hantverk.js';
const A = () => window.ARK;
const CACHE = new Map();
const minns = (k, f) => { if (!CACHE.has(k)) CACHE.set(k, f()); return CACHE.get(k); };
export const RAMP = {
  bla: [0xa0d0f8, 0x5a94e0, 0x3f6cbc, 0x2a4a8a],
  gron: [0xbce470, 0x6eb048, 0x4e903e, 0x346a32],
  rod: [0xff9c84, 0xe0544a, 0xb83a3c, 0x842838],
  gul: [0xfff2a0, 0xf6c244, 0xd6922e, 0xa06622],
  orange: [0xffca90, 0xf28a3a, 0xca622c, 0x8e4022],
  gra: [0xe6dccc, 0xc0b4a2, 0x988c7e, 0x6c6058],
  papper: [0xfffaec, 0xfcf0d6, 0xecd8b0, 0xc8a468],
  lila: [0xecc6f6, 0xac76d4, 0x8252b2, 0x573482],
  tra: [0xe8b878, 0xa8703e, 0x7e4e2c, 0x56321e],
};
export const TEXTFARG = { bla: '#fff8ec', gron: '#fff8ec', rod: '#fff8ec', gul: '#5a3a1c', orange: '#fff8ec', gra: '#3a2e2a', papper: '#5a3a1c', lila: '#fff8ec', tra: '#fff8ec' };

// biljettformen: rektangel med rundade hörn (r) och ett halvrunt hack mitt på varje kortsida
function form(w, h, r = 2) {
  const hack = h >= 14 ? 2 : 0, my = (h - 1) / 2;
  return (i, j) => {
    const dy = Math.min(j, h - 1 - j), dx = Math.min(i, w - 1 - i);
    if (dx < 0 || dy < 0 || dx + dy < r) return false;
    return !(hack && dx < hack && Math.abs(j - my) < 2.2 - dx * 0.6);
  };
}
const kant = (f, i, j) => !f(i - 1, j) || !f(i + 1, j) || !f(i, j - 1) || !f(i, j + 1);
// knapp: en biljett med läpp (2 rader), ljus överkant, en tunn inre ram och perforering till vänster
export function knapp(w, h, farg = 'gron', nere = false, slat = false) {
  return minns(`k${w}x${h}${farg}${nere}${slat}`, () => {
    const R = RAMP[farg] || RAMP.gron, P = A().Pix(w + 2, h + 2), lapp = nere ? 0 : 2, dy = nere ? 2 : 0, hy = h - 2 - lapp;
    const f = form(w, h - 2), f2 = form(w, hy), stor = !slat && w >= 40 && h >= 18;
    for (let j = 0; j < h - 2; j++) for (let i = 0; i < w; i++) if (f(i, j)) P.px(1 + i, 1 + j + dy, R[3]);
    for (let j = 0; j < hy; j++) for (let i = 0; i < w; i++) {
      if (!f2(i, j)) continue;
      let c = j > hy * 0.62 ? mix(R[1], R[2], 0.28) : R[1];
      if (kant(f2, i, j)) c = j < hy / 2 && (j < 3 || i < 3) ? R[0] : j > hy - 3 ? R[2] : i < 3 ? mix(R[1], R[0], 0.5) : R[2];
      P.px(1 + i, 1 + j + dy, c);
    }
    P.rect(5, 2 + dy, Math.min(7, w >> 2), 1, mix(R[0], 0xffffff, 0.55));                          // blänket uppe till vänster
    if (stor) for (let j = 4; j < hy - 3; j += 3) { P.rect(7, 1 + j + dy, 1, 2, R[2]); P.px(8, 1 + j + dy, mix(R[1], R[0], 0.5)); }   // perforeringen
    P.kontur(); return P.canvas();
  });
}
// hållplatsskylten: emaljerad tavla med mässingskant och en rund H-bricka till vänster
export function skylt(w, h, farg = 'bla') {
  return minns(`s${w}x${h}${farg}`, () => {
    const R = RAMP[farg] || RAMP.bla, G = RAMP.gul, P = A().Pix(w + 2, h + 3), f = form(w, h, 3);
    const ut = A().Pix(w + 2, h + 3);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (f(i, j)) {
      const k1 = kant(f, i, j), inre = !k1 && (kant(f, i - 1, j) || kant(f, i + 1, j) || kant(f, i, j - 1) || kant(f, i, j + 1));
      P.px(1 + i, 1 + j, k1 ? (j < h / 2 ? G[j < 2 ? 0 : 1] : G[2]) : inre ? (j < h / 2 ? R[2] : R[3]) : j === 2 ? R[1] : j > h - 5 ? mix(R[2], R[3], 0.35) : R[2]);
    }
    if (h >= 15) { const cy = 1 + (h >> 1); P.ellips(9, cy, 5, 5, G[2]); P.ellips(9, cy, 5, 5, G[1]); P.ellips(9, cy, 4, 4, 0xfffaf0); P.rect(7, cy - 2, 1, 5, R[2]); P.rect(11, cy - 2, 1, 5, R[2]); P.rect(8, cy, 3, 1, R[2]); P.px(6, cy - 3, G[0]); }
    P.kontur();
    for (let y = 0; y < h + 3; y++) for (let x = 0; x < w + 2; x++) if (P.get(x, y) < 0 && P.get(x, y - 1) >= 0) P.px(x, y, 0x1e1a14, 0.35);
    return P.canvas();
  });
}
// tidtabellen (rutor): gräddvitt papper i träram, färgad rubrikrand, mässingshörn och en klämma överst
export function biljett(w, h, farg = 'orange') {
  return minns(`b${w}x${h}${farg}`, () => {
    const R = RAMP[farg] || RAMP.orange, Pp = RAMP.papper, T = M.tra, G = RAMP.gul, P = A().Pix(w + 2, h + 4), f = form(w, h, 3);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const d = Math.min(i, j, w - 1 - i, h - 1 - j); if (Math.min(i, w - 1 - i) + Math.min(j, h - 1 - j) < 2) continue;
      P.px(1 + i, 1 + j, d === 0 ? (j === 0 || i === 0 ? T[0] : T[3]) : d === 1 ? (j === h - 2 || i === w - 2 ? T[3] : T[2]) : j > h - 4 || i > w - 4 ? Pp[2] : Pp[1]);
    }
    P.rect(3, 3, w - 4, 11, R[1]); P.rect(3, 3, w - 4, 1, R[0]); P.rect(3, 12, w - 4, 1, R[2]); P.rect(3, 13, w - 4, 1, R[3]); P.rect(3, 14, w - 4, 1, Pp[2]);
    for (const [x, y, a, b] of [[1, h - 6, 0, 1], [w - 4, h - 6, 1, 1]]) { P.rect(x, y + 5, 5, 2, G[2]); P.rect(a ? x + 3 : x, y + 2, 2, 5, G[2]); P.rect(a ? x + 3 : x, y + 2, 1, 5, G[1]); P.px(a ? x + 3 : x + 1, y + 5, G[0]); }
    const cx = 1 + (w >> 1); P.rect(cx - 8, 0, 16, 3, M.gra[2]); P.rect(cx - 7, 0, 14, 1, M.gra[0]); P.rect(cx - 8, 2, 16, 1, M.gra[3]); P.px(cx - 5, 1, 0xffffff); P.px(cx + 5, 1, MORKT);   // klämman
    P.kontur();
    for (let x = 4; x < w; x++) for (let y = h + 1; y < h + 4; y++) if (P.get(x, y) < 0) P.px(x, y, 0x1e1a14, 0.3);
    return P.canvas();
  });
}
const MORKT = 0x2a1c1e;
// Mollys pratbubbla: papper med mjuka hörn, utan rubrikrand så att texten får hela ytan, och en porträttplatta till vänster
export function bubbla(w, h) {
  return minns(`bu${w}x${h}`, () => {
    const P = A().Pix(w + 2, h + 4), Pp = RAMP.papper, G = RAMP.gul, B = RAMP.bla;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = Math.min(i, w - 1 - i), dy = Math.min(j, h - 1 - j), d = Math.min(dx, dy); if (dx + dy < 3) continue; P.px(1 + i, 1 + j, d === 0 || dx + dy === 3 ? (j < h / 2 ? G[1] : G[2]) : d === 1 && j < 3 ? 0xffffff : j > h - 4 ? Pp[2] : Pp[1]); }
    for (let j = 3; j < h - 3; j++) for (let i = 3; i < 30; i++) P.px(1 + i, 1 + j, i === 29 ? Pp[3] : (i + j) % 8 < 1 ? 0xb4dcf4 : 0x9cccec);
    P.rect(4, h - 4, 26, 2, B[1]); P.kontur();
    for (let x = 4; x < w; x++) for (let y = h + 1; y < h + 4; y++) if (P.get(x, y) < 0) P.px(x, y, 0x1e1a14, 0.3);
    return P.canvas();
  });
}
// listrad: ett papperskort med ljus överkant, skugga nertill och en färgad flik till vänster
export function rad(w, h, farg = 'papper') {
  return minns(`r${w}x${h}${farg}`, () => {
    const R = RAMP[farg] || RAMP.papper, Pp = RAMP.papper, P = A().Pix(w, h), f = form(w, h, 2), bas = farg === 'papper' ? Pp[0] : mix(Pp[0], R[0], 0.22);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (f(i, j)) P.px(i, j, j === h - 1 ? 0xa8845a : j === h - 2 ? Pp[2] : j === 0 ? 0xffffff : kant(f, i, j) ? Pp[3] : bas);
    if (farg !== 'papper') for (let j = 1; j < h - 1; j++) for (let i = 0; i < 4; i++) if (f(i, j)) P.px(i, j, i === 0 ? R[0] : i === 3 ? R[2] : R[1]);
    return P.canvas();
  });
}
// väntsalens panel bakom kartan, stationen och butiken: mörka brädor med en list, så att papper och knappar lyser
export function panel(w, h, list) {
  return minns(`pan${w}x${h}.${list}`, () => {
    const P = A().Pix(w, h), C = [0x4c3230, 0x422a2a, 0x382324, 0x2c1b1e];
    for (let x = 0; x < w; x++) { const i = x % 18, b = Math.floor(x / 18); for (let y = 0; y < h; y++) { let c = i === 17 ? C[3] : i === 0 ? C[0] : C[1]; if (i > 1 && i < 16 && slump(b * 5 + (i >> 1), y >> 4, 5) < 0.12) c = C[2]; P.px(x, y, c); } }
    P.rect(0, 0, w, list - 4, 0x35211f); for (let y = 0; y < list - 4; y += 9) P.rect(0, y, w, 1, 0x2c1b1e);
    P.rect(0, list - 4, w, 4, M.tra[3]); P.rect(0, list - 4, w, 1, M.tra[1]); P.rect(0, list - 1, w, 1, M.brun[4]); P.rect(0, list, w, 2, 0x1e1214, 0.4);
    return P.canvas();
  });
}
// mätare: träränna med fyllning i tre toner och ett blänk
export function matare(w, h, del, farg = 'gron') {
  const n = Math.round((w - 4) * Math.max(0, Math.min(1, del)));
  return minns(`mat${w}x${h}.${n}.${farg}`, () => { const P = A().Pix(w, h), R = RAMP[farg]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = Math.min(i, w - 1 - i) + Math.min(j, h - 1 - j); if (d < 1) continue; const k = i === 0 || j === 0 || i === w - 1 || j === h - 1; P.px(i, j, k ? M.brun[4] : j === 1 ? M.brun[3] : M.brun[2]); } for (let i = 0; i < n; i++) { P.rect(2 + i, 2, 1, h - 4, R[1]); P.px(2 + i, 2, R[0]); P.px(2 + i, h - 3, R[2]); } if (n > 0 && n < w - 4) P.rect(1 + n, 2, 1, h - 4, R[0]); return P.canvas(); });
}
export function kryss(nere) { return minns(`x${nere}`, () => { const P = A().Pix(16, 15), R = RAMP.rod; P.rect(1, 2, 14, 11, R[3]); P.rect(2, 1, 12, 13, R[3]); P.rect(1, 2, 14, nere ? 11 : 9, R[1]); P.rect(2, 1, 12, nere ? 13 : 11, R[1]); P.rect(2, 1, 12, 1, R[0]); P.rect(1, 2, 1, 7, R[0]); for (let i = 0; i < 5; i++) for (const x of [5 + i, 9 - i]) P.rect(x, 4 + i, 2, 1, 0xfffaf0); P.kontur(); return P.canvas(); }); }
export function hand(upp) {
  return minns(`hand${upp ? 1 : 0}`, () => {
    const P = A().Pix(15, 18), L = ['....WW.......', '...WWWw......', '...WWWw......', '...WWWw......', '...WWWw......', '...WWWwWW....', '...WWWwWWwWW.', '.WWWWWwWWwWWw', 'WWWWWWwWWwWWw', 'WWwWWWWWWWWWw', '.WWWWWWWWWWWw', '..WWWWWWWWWw.', '..wWWWWWWWww.', '...bbbbbbbb..', '...BBBBBBBB..', '...bbbbbbbb..'];
    L.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') P.px(1 + x, 1 + (upp ? y : 15 - y), F[c]); })); P.kontur(); return P.canvas();
  });
}
// presenten och stjärnkistan när de öppnas: undersidan 36×28 och locket 42×14
export function lada(kista) {
  return minns(`lada${kista ? 1 : 0}`, () => {
    const P = A().Pix(38, 30), R = kista ? [0xe8b878, 0xb87a46, 0x8e5a34, 0x5e3a22] : RAMP.rod, G = RAMP.gul;
    P.rect(1, 1, 36, 28, R[1]); P.rect(1, 1, 3, 28, R[0]); P.rect(32, 1, 5, 28, R[2]); P.rect(1, 26, 36, 3, R[3]); P.rect(1, 1, 36, 3, R[3]);
    if (kista) { for (const y of [11, 19]) P.rect(1, y, 36, 1, R[3]); for (const x of [5, 29]) { P.rect(x, 1, 4, 28, G[2]); P.rect(x, 1, 1, 28, G[0]); for (const y of [6, 15, 23]) P.px(x + 2, y, G[3]); } P.rect(15, 1, 8, 9, G[1]); P.rect(15, 1, 8, 1, G[0]); P.rect(18, 4, 2, 4, MORKT); }
    else { for (const [x, y] of [[8, 9], [27, 8], [10, 19], [28, 19]]) { P.rect(x - 1, y, 3, 1, R[0]); P.rect(x, y - 1, 1, 3, R[0]); } P.rect(15, 1, 8, 28, G[1]); P.rect(15, 1, 2, 28, G[0]); P.rect(21, 1, 2, 28, G[2]); }
    P.kontur(); return P.canvas();
  });
}
export function lock(kista) {
  return minns(`lock${kista ? 1 : 0}`, () => {
    const P = A().Pix(44, 20), R = kista ? [0xe8b878, 0xb87a46, 0x8e5a34, 0x5e3a22] : RAMP.rod, G = RAMP.gul, y = 9;
    P.rect(1, y, 42, 10, R[1]); P.rect(1, y, 42, 2, R[0]); P.rect(1, y + 8, 42, 2, R[2]); P.rect(38, y + 2, 5, 6, R[2]);
    if (kista) { P.rect(3, y - 4, 38, 4, R[1]); P.rect(5, y - 5, 34, 1, R[0]); for (const x of [8, 32]) { P.rect(x, y - 5, 4, 15, G[2]); P.rect(x, y - 5, 1, 15, G[0]); } P.rect(18, y + 3, 8, 7, G[1]); P.rect(18, y + 3, 8, 1, G[0]); }
    else { P.rect(18, y, 8, 10, G[1]); P.rect(18, y, 2, 10, G[0]); for (const [a, b] of [[13, 1], [23, 0]]) { P.ellips(a + 4, 5, 4, 3, G[1]); P.ellips(a + 4, 5, 2, 1, G[3]); P.rect(a + 2, 2, 4, 1, G[0]); } P.rect(20, 5, 4, 4, G[2]); P.rect(20, 5, 3, 1, G[0]); }
    P.kontur(); return P.canvas();
  });
}

// ---------- ikoner 12×12: en bokstav per bildpunkt ----------
const F = { k: 0x2a1c1e, W: 0xfffaf0, w: 0xe6d2ac, Y: 0xfff2a0, y: 0xf6c83e, g: 0xd6922e, G: 0xa06622, R: 0xff9c84, r: 0xe4564a, s: 0xb83a3c, S: 0x842838, B: 0xa0d0f8, b: 0x5a94e0, c: 0x3f6cbc, C: 0x2a4a8a, N: 0xbce470, n: 0x74b64a, m: 0x4e903e, M: 0x346a32,
  T: 0xe8b878, t: 0xc98e52, u: 0xa46a3a, U: 0x7c4a2a, V: 0x56321e, a: 0xe4ded4, d: 0xb6aea4, e: 0x8e867e, E: 0x68605c, P: 0xecc6f6, p: 0xb27cda, q: 0x8252b2, Q: 0x573482, O: 0xffca90, o: 0xf28a3a, z: 0xca622c, H: 0xffe4c8, h: 0xf6c8a0, i: 0xdc9c74, L: 0xdcf6fa, l: 0x84d0e6, x: 0x56b0d8, X: 0x3a8cc4 };
const IK = {
  mynt: '....yyyy....|..YYyyyygg..|.YYyyyyyygg.|.YyyGGGGygG.|YyyGYyyyyygG|YyyGyyyyyygG|yyyGyyyyyygG|yyyGyyyyyygG|.yyyGGGGygG.|.gyyyyyyygG.|..ggyyyggG..|....GGGG....',
  stjarna: '.....YY.....|.....Yy.....|....YYyy....|....Yyyy....|YYYYYyyyyyyg|.YYyyyyyyyg.|..Yyyyyyyg..|...yyyyyg...|..Yyyyyyyg..|..yyyyyyyg..|.yyyg..ggyg.|.yg......gg.',
  stjarnaTom: '.....ee.....|.....ee.....|....eeEE....|....eEEE....|eeeeeEEEEEEE|.eeEEEEEEEE.|..eEEEEEEE..|...EEEEEE...|..eEEEEEEE..|..EEEEEEEE..|.EEEE..EEEE.|.EE......EE.',
  hjarta: '............|..RRr..rrr..|.RRrrrrrrrs.|RRWrrrrrrrrs|RWrrrrrrrrrs|Rrrrrrrrrrrs|rrrrrrrrrrss|.rrrrrrrrss.|..rrrrrrss..|...rrrrss...|....rrss....|.....ss.....',
  hjartaTom: '............|..eee..eee..|.eEEEeeEEEE.|eEEEEEEEEEEE|eEEEEEEEEEEE|EEEEEEEEEEEE|EEEEEEEEEEEE|.EEEEEEEEEE.|..EEEEEEEE..|...EEEEEE...|....EEEE....|.....EE.....',
  bank: '.......NNN..|.......Nnm..|TTTTTNNNnNNN|ttttTNnnnnnm|uuuuunmmnmmm|.......Nnm..|TTTTTTTnmTTT|tttttttttttt|UUUUUUUUUUUU|.Vu......uV.|.Vu......uV.|.VV......VV.',
  blanda: '............|YYY......YY.|yyyy....yyYY|...yy..yyyyg|....yyyy.yg.|.....yy..g..|.....cb..B..|....ccbb.bB.|...bb..bbbbB|BBBb....bbbc|bbb......bc.|............',
  magnet: '.aaa....aaa.|.Wad....Wad.|.Rrs....Rrs.|.Rrs....Rrs.|.Rrs....Rrs.|.Rrs....Rrs.|.Rrs....Rrs.|.Rrrr..rrrs.|.RrrrrrrrrS.|..rrrrrrrsS.|...rrrrssS..|....SSSS....',
  kugg: '....addd....|.ad.ad.de.d.|.dddddddddE.|..dda..ede..|addd....eeEE|add......eeE|ddd......eeE|dede....eeEE|..eee..eEE..|.eeeeeeeeEE.|.e.eeeeE.EE.|....eeEE....',
  butik: '.UUUUUUUUUU.|RRWWrrWWrrWW|RrWWrrWWrrWw|rrWWrrWWssww|.s.w.s.w.s.w|.TttttttttU.|.TLlxttUUUU.|.TlxXttuyuU.|.TxxXttuuuU.|.TttttuUuuU.|.tttttuuuuU.|.UUUUUUUUUU.',
  station: '.....Rs.....|....RrrS....|...RrWWsS...|..RrWkkWsS..|.RrrrWWrssS.|RrrrrrrrssSS|.WWWWWWWWWw.|.WlXWuuWlXw.|.WXXWuuWXXw.|.WWWWuuWWWw.|.WWWWuUWWWw.|.eeeeeeeeeE.',
  karta: '............|NNn.WWw.NNn.|NnnWWWwwNnnm|NnnWrWwwnnnm|nnnrWrwwnnmm|nxxWWWrwnnrm|xxnWWWwrrrmm|nnnWWWwwnnmm|nnnWWWwwnnxx|nnmWWWwwnxxm|mm..www..mm.|............',
  gava: '..gYy..Yyg..|..y.yYYy.g..|...yyyyyg...|RRRRRYyrrrrs|RrrrrYgrrrrs|ssssSggSssSS|.RrrrYyrrrs.|.RrrrYyrrrs.|.RrrrYyrrrs.|.rrrrYyrrss.|.rrrrYyrsss.|.SSSSGGSSSS.',
  vanner: '...rr.......|..Rrrs..bb..|.RrrrrsBbbc.|.sssssSBbbbc|.HhhhiSccccC|.hkhkiiHhhhi|.hhhhiihkhki|..iiii.hhhhi|.RrrrsS.iiii|RrrrrrsBbbbc|RrrrrrsBbbbc|rrrrssSbbbcC',
  flamma: '.....o......|.....oo.....|....Ooo..o..|...OOooo.oo.|..OOooooooo.|.OOooyoooooz|.OooyyyoooOz|.oooyYyyoooz|.ooyyYYyyooz|.zoyYWYyyoz.|..zoyYYyoz..|...zzzzzz...',
  las: '...aaadd....|..aa...de...|..ad...de...|..ad...de...|.YYYYYYYYYg.|.YyyyyyyygG.|.YyyyVVyygG.|.YyyyVVyygG.|.yyyyyVyygG.|.yyyyyVyygG.|.ggggggggGG.|............',
  ljud: '......a..b..|.....aa...b.|....aad.b..b|.aaaadd..b.b|.adddde..b.b|.addddeb.b.b|.addddeb.b.b|.edddee..b.b|.eeeeee..b.b|....eeE.b..b|.....eE...b.|......E..b..',
  musik: '.....PPppppp|.....Pppppqq|.....pqqqqqq|.....p.....q|.....p.....q|.....p.....q|.....p.....q|..PPpp..PPpq|.Pppppq.pppq|.ppppqqppppq|.ppppq.pppqQ|..qqq...qqQ.',
  klocka: '....tttt....|..ttWWWWuu..|.tWWWkWWWWu.|.tWWWWWWWwu.|tWWWWkWWWWwU|tWWWWkWWWWwU|tWkWWkrrrkwU|uWWWWWWWWWwU|.uWWWWWWWwU.|.uWWWWkWWwU.|..UUwwwwUU..|....UUUU....',
  spel: '............|..PPP..PPp..|.PpppPPpppq.|PppWpppprppq|PpWWWppypbpq|PppWppppnppq|pppppppppppq|pppqqqqqpppq|pppq...qpppq|ppq.....qpqQ|.qq......qQ.|............',
  kalender: '..d......d..|.ad.....ad..|NNNNnnnnnnnm|NnnnnnnnnnnM|MMMMMMMMMMMM|WWWWWWWWWWWw|WdWWdWWrrrWw|WWWWWWWrWrWw|WdWWdWWrrrWw|WWWWWWWWWWWw|WdWWdWWdWWww|wwwwwwwwwwww',
  angra: '...Y........|..YY........|.YYyyyyy....|YYyyyyyyyy..|.Yyygggyyyg.|..Yy....yyyg|...y.....yyg|.........yyg|.........yyg|...YYyyyyyg.|...yyyyyyg..|...ggggggG..',
  kista: '..TTTTTTTT..|.TYtttttYtu.|TtYtttttYtuU|TtYttYytYtuU|uuYuuYguYuUU|VVGVYkkgGVVV|TtYtYkygYtuU|TtYttggtYtuU|ttYtttttYtuU|ttYtttttYuuU|uugUUUUUgUUV|VVVVVVVVVVVV',
  trad: '....NNNn....|..NNNnnnnm..|.NNnnnnnnmm.|.NnnrnnnnmM.|NNnnnnnrnmmM|NnnnnnnnnmmM|nnrnnnmnmmMM|.nnnnmnnrmM.|..mmmmmMMM..|.....tU.....|.....tU.....|....ttUV....',
  perrong: '....RRrr....|..RRrrrrss..|RRrrrrrrrsss|WwWwWwWwWwWw|.de......de.|.de.WWWw.de.|.de.bbbb.de.|.de......de.|.deTTTTTTde.|.deuuuuuude.|.de.V..V.de.|.EE.V..V.EE.',
  oga: 'RRrr....bb..|RWWr....bb..|RWWr..bbbbbb|rrrs..bbbbbb|........bb..|...Y....bb..|...y........|..yyy..n..nn|..yyy...nnn.|.yyyyy...n..|.yyyyy..nnn.|gggggggnn..n',
  pil: '..WW........|..WWWW......|..WWWWWW....|..WWWWWWWW..|..WWWWWWWWWW|..WWWWWWWWWW|..WWWWWWWWWw|..WWWWWWWWw.|..WWWWWWww..|..WWWWww....|..WWww......|............',
  pilner: '...YYyyyg...|...Yyyyyg...|...Yyyyyg...|...Yyyyyg...|...Yyyyyg...|YYYYyyyyyggg|.YyyyyyyygG.|..YyyyyygG..|...YyyygG...|....yygG....|.....gG.....|............',
  bock: '..........NN|.........NNn|........NNnm|.......NNnm.|NN....NNnm..|NNn..NNnm...|nnnnNNnm....|.nnnnnm.....|..nnnm......|...mm.......|............|............',
  dela: '.......BBb..|......Bbbbc.|.....Bbbbbc.|...aadbbbcc.|.BBb..dccc..|Bbbbc.......|bbbbc.......|bbbcc.dBBb..|.cccadBbbbc.|......bbbbc.|......bbbcc.|.......ccc..',
  paus: '............|.WWWw..WWWw.|.WWWw..WWWw.|.WWWw..WWWw.|.WWWw..WWWw.|.WWWw..WWWw.|.WWWw..WWWw.|.WWWw..WWWw.|.WWWw..WWWw.|.WWWw..WWWw.|.wwww..wwww.|............',
  hem: '.....RR.....|....RrrsUU..|...RrrrrsU..|..RrrrrrrsS.|.RrrrrrrrssS|RRrrrrrrrssS|.WWWWWWWWWw.|.WllWWuuWWw.|.WlXWWuuWWw.|.WWWWWuUWWw.|.WWWWWuuWWw.|.eeeeeeeeeE.',
  linjekort: '............|YYYYYYYYYYYg|YyyyyyyyyyyG|YWWWWyVVVVyG|YWhhWyyyyyyG|YWkkWyVVVyyG|YWrrWyyyyyyG|YrrrrybbbbyG|YyyyyyyyyyyG|rrrrrrrrrrrs|gGGGGGGGGGGG|............',
  vaska: '....UUU.....|...U...U....|..TTttttuu..|.TtttttttuU.|TtttttttttuU|TttYYyyttuuU|TttYggggtuuU|TttYyyygtuuU|tttyggggtuUU|tttyyyygtuUV|.ttttttuuUV.|..UUUUUUVV..',
  koffert: '....VVVV....|...V....V...|TTTTTTTTTTTu|TtYyYyYyYytU|tYyyYyyYyygU|uyygyygyygGU|VVVVVkkVVVVV|TtYtykkytYtU|TtYtttttttYU|ttYtttttttYU|uuguuuuuuugV|VVVVVVVVVVVV',
  livboj: '....RrrW....|..RrrrrWWW..|.RrrrrrWWWW.|.rrrr..wWWw.|WWWr....wwrs|WWW......rrs|WWW......rrs|WWWw....srrs|.rrrw..WWss.|.rrrrrWWWWw.|..srrsWWWw..|....ssww....',
  buss: '............|..RRRRRRRR..|.RrrrrrrrrrR|RSLlSLlSLlSr|RSlxSlxSlxSs|RSSSSSSSSxSs|WWWWWWWWWxWw|rrrrrrrrrxry|srkkssssskks|.kdek...kdek|.kekk...kekk|..kk.....kk.',
  tips: '...YYYyy....|..YYWWyyyg..|.YYWWyyyyyg.|.YYWyyyyyyg.|.Yyyygygyyg.|.Yyyyyyyygg.|..yyygygyg..|...yygygg...|....dddd....|....aade....|....dddE....|.....EE.....',
  pass: '............|YYYYYYYYYYYY|YyyGyyyrryyG|YyyyyyyrryyG|YyyGyrrrrrrG|.yyyyyrrrry.|.yyGyyrrrry.|yyyyyrrssrrG|yyyGyrsyysrG|yyyyyyyyyyyG|gggGgggggggG|............',
  dekor: '...l....l...|..l..LL..l..|..x..Ll..x..|.....Lx.....|...addddd...|....addE....|l....ad....l|.x...ad...x.|.aalxxxxlee.|aaxxLxxxXxEE|ddddddddeeEE|..eeeeeeEE..',
};
// en ikon: 12×12 motiv på en 14×14 duk så att konturen får plats runt om
export function ikon(namn) {
  return minns(`ikon:${namn}`, () => {
    const duk = A().Pix(14, 14);
    (IK[namn] || IK.mynt).split('|').forEach((r, y) => [...r].forEach((t, x) => { if (t !== '.') duk.px(1 + x, 1 + y, F[t]); }));
    duk.kontur();
    return duk.canvas();
  });
}
window.__ikoner = () => Object.entries(IK).filter(([, s]) => s.split('|').length !== 12 || s.split('|').some((r) => r.length !== 12)).map(([n]) => n);   // provet: fel mått
window.__ikonlista = () => Object.keys(IK);
// den stora stjärnan på resultatet: fem uddar med fasetter, ljus uppifrån vänster
export function storStjarna(fylld) {
  return minns(`storstjarna:${fylld ? 1 : 0}`, () => {
    const Q = A().Pix(28, 28), ramp = fylld ? [0xfffbd0, 0xfff2a0, 0xf6c83e, 0xe0a030, 0xb87424] : [0xb0a498, 0x988c80, 0x80746a, 0x6c6058, 0x584e48];
    const uddar = Array.from({ length: 10 }, (_, i) => { const r = i & 1 ? 5.6 : 12.6, v = (i * Math.PI) / 5 - Math.PI / 2; return [14 + r * Math.cos(v), 14.5 + r * Math.sin(v)]; });
    const tri = (a, b, c, px, py) => { const s = (p, q) => (q[0] - p[0]) * (py - p[1]) - (q[1] - p[1]) * (px - p[0]); const d1 = s(a, b), d2 = s(b, c), d3 = s(c, a); return (d1 >= 0 && d2 >= 0 && d3 >= 0) || (d1 <= 0 && d2 <= 0 && d3 <= 0); };
    for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) for (let i = 0; i < 10; i++) if (tri([14, 14.5], uddar[i], uddar[(i + 1) % 10], x + 0.5, y + 0.5)) { const v = ((i + 0.5) * Math.PI) / 5 - Math.PI / 2, nx = Math.cos(v + (i & 1 ? 0.75 : -0.75)), ny = Math.sin(v + (i & 1 ? 0.75 : -0.75)), l = nx * 0.55 + ny * 0.83; Q.px(x, y, ramp[l < -0.7 ? 0 : l < -0.2 ? 1 : l < 0.35 ? 2 : l < 0.8 ? 3 : 4]); break; }
    if (fylld) for (const [x, y] of [[11, 10], [10, 11], [11, 11]]) Q.px(x, y, 0xffffff);
    Q.kontur(); return Q.canvas();
  });
}
// småsaker i menyerna: den röda pricken, sifferbrickan, mynträknaren, ministjärnorna på banknapparna, lappen och märket
export function prickBild() { return minns('prick', () => { const P = A().Pix(9, 9), R = RAMP.rod; P.ellips(4, 4, 3, 3, R[2]); P.ellips(4, 3, 3, 2, R[1]); P.rect(2, 2, 2, 1, 0xffffff); P.px(2, 3, R[0]); P.kontur(); return P.canvas(); }); }
export function brickaBild(w) { return minns(`br${w}`, () => { const P = A().Pix(w + 2, 13), Pp = RAMP.papper; P.rect(1, 2, w, 9, Pp[3]); P.rect(2, 1, w - 2, 11, Pp[3]); P.rect(2, 2, w - 2, 9, Pp[1]); P.rect(2, 1, w - 2, 1, 0xffffff); P.kontur(); return P.canvas(); }); }
export function pillBild(w) {
  return minns(`pill${w}`, () => {
    const P = A().Pix(w + 2, 19), Pp = RAMP.papper, G = RAMP.gul;
    P.rect(1, 2, w, 14, Pp[1]); P.rect(2, 1, w - 2, 16, Pp[1]); P.rect(2, 1, w - 2, 1, 0xffffff); P.rect(2, 15, w - 2, 1, Pp[2]); P.rect(2, 16, w - 2, 1, Pp[3]); P.rect(w, 3, 1, 12, Pp[2]);
    P.rect(1, 3, 15, 12, G[1]); P.rect(2, 1, 14, 1, G[0]); P.rect(2, 2, 14, 13, G[1]); P.rect(2, 15, 14, 1, G[2]); P.rect(2, 16, 14, 1, G[3]); P.rect(1, 3, 1, 11, G[0]);
    for (let y = 2; y < 16; y += 2) P.px(16, y, Pp[3]);
    P.kontur(); return P.canvas();
  });
}
export function miniStj(pa) { return minns(`ms${pa ? 1 : 0}`, () => { const P = A().Pix(7, 7), c = pa ? [0xfff2a0, 0xf6c83e, 0xd6922e] : [0x8a7e72, 0x6c6058, 0x584e48]; ['..a..', 'aabbb', '.bbb.', '.b.c.'].forEach((r, y) => [...r].forEach((t, x) => { if (t !== '.') P.px(1 + x, 1 + y, c['abc'.indexOf(t)]); })); P.kontur(); return P.canvas(); }); }
export function lappBild(w, h) { return minns(`lapp${w}x${h}`, () => { const P = A().Pix(w + 2, h + 4), Pp = RAMP.papper, B = RAMP.bla, f = form(w, h, 2); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (f(i, j)) P.px(1 + i, 1 + j, j === 0 ? 0xffffff : j > h - 3 ? Pp[2] : kant(f, i, j) ? Pp[2] : Pp[1]); for (let j = 1; j < h - 1; j++) for (let i = 0; i < 4; i++) if (f(i, j)) P.px(1 + i, 1 + j, i === 0 ? B[0] : i === 3 ? B[2] : B[1]); P.kontur(); for (let x = 3; x < w; x++) for (let y = h + 1; y < h + 4; y++) if (P.get(x, y) < 0) P.px(x, y, 0x1e1a14, 0.3); return P.canvas(); }); }
export function marke(w, farg) { return minns(`mk${w}${farg}`, () => { const P = A().Pix(w + 2, 13), R = RAMP[farg]; P.rect(1, 1, w, 10, R[2]); P.rect(1, 1, w, 1, R[1]); P.rect(1, 10, w, 1, R[3]); P.rect(1, 1, 1, 10, R[1]); P.kontur(); return P.canvas(); }); }
export function damm(r) { return minns(`damm${r}`, () => { const P = A().Pix(r * 2 + 3, r * 2 + 3); P.ellips(r + 1, r + 1, r, r, 0xa8987c); P.ellips(r, r, r - 1, r - 1, 0xcabb9e); P.px(r - 1, r - 1, 0xe8dcc4); return P.canvas(); }); }
