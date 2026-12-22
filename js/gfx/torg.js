// Busstorget: resenärerna, bussarna, väntskjulet, torget med staden runt om, hindren och chauffören Molly.
// 1 bildpunkt = 1 punkt på duken (= 2×2 på skärmen). En ruta är 16 bildpunkter. Material och träd kommer ur hantverk.js.
import { M, LOV, MORK, mix, slump, sprite, stall, vy, vagg, tak, hus, trad, smatrad, gran, palm, buske, rabatt, parkbank, sten, gatlykta, mark, vatten, gatsten, markis, bjalke, stolpe } from './hantverk.js';

const A = () => window.ARK;
const CACHE = new Map();
const minns = (k, f) => { if (!CACHE.has(k)) { CACHE.set(k, f()); if (CACHE.size > 600) CACHE.delete(CACHE.keys().next().value); } return CACHE.get(k); };
export const RUTA = 16;
// färgerna på mössor, rockar och bussar (ljus, bas, skugga, mörk)
export const FARG = [
  [0xff9c84, 0xe4564a, 0xb83a3c, 0x842838],   // röd
  [0xa0d0f8, 0x5a94e0, 0x3f6cbc, 0x2a4a8a],   // blå
  [0xfff2a0, 0xf6cc3e, 0xd6922e, 0xa06622],   // gul
  [0xbce470, 0x74b64a, 0x4e903e, 0x346a32],   // grön
  [0xecc6f6, 0xb27cda, 0x8252b2, 0x573482],   // lila
  [0xffca90, 0xf28a3a, 0xca622c, 0x8e4022],   // orange
];
export const FARGHEX = FARG.map((r) => '#' + r[1].toString(16).padStart(6, '0'));
// färgblindläget (s2): varje färg har en egen form, på rocken och på bussen. 3×3, rad för rad.
export const SYMB = ['.#.#.#.#.', '.#.###.#.', '####.####', '#.#.#.#.#', '.#.#.####', '###...###'];   // ring, plus, ruta, kryss, triangel, likamed
let symbPa = false;
export const symbOn = () => symbPa;
export function setSymb(b) { symbPa = !!b; }
export function symbol(P, x, y, f, c) { const m = SYMB[f]; if (m) for (let i = 0; i < 9; i++) if (m[i] === '#') P.px(x + (i % 3), y + Math.floor(i / 3), c); }
const HUD = [[0xffe4c8, 0xf6c8a0, 0xdc9c74], [0xf4c490, 0xdc9c64, 0xb47444], [0xcc9060, 0xac6e44, 0x845030], [0xffecdc, 0xf8d6c4, 0xdcac98], [0x94603e, 0x70442c, 0x502e1e]];
const HAR = [[0x9a6238, 0x6e4228], [0x5e4034, 0x3e2a26], [0x4a3430, 0x2e2022], [0xf0c868, 0xc08c3c], [0x3e2c2c, 0x261c20]];
const LUVA = [0xc8beb0, 0x9e9488, 0x776e68, 0x544c4c];
const STENTON = 0xc6b8a2;   // torgets ton: de som inte kan gå än blandas mot den och kliver tillbaka i bilden

// ---------- resenären: 14×19 i en ruta på 16×21. riktning 0 ner, 1 upp, 2 vänster, 3 höger. steg 0/1 = gångcykel ----------
export const RES_W = 16, RES_H = 21;
// foten ska stå på (fx, fy): rita bilden på (fx − RES_X, fy − RES_Y)
export const RES_X = 8, RES_Y = 20;
export function resenar(f, rikt = 0, steg = 0, o = {}) {
  const k = `r${f}.${rikt}.${steg}.${o.dold ? 1 : 0}.${o.sitt ? 1 : 0}.${o.hud ?? 0}.${o.glad ? 1 : 0}.${o.bar ? 1 : 0}.${o.dov ? 1 : 0}.${symbPa ? 1 : 0}`;
  return minns(k, () => {
    const P = A().Pix(RES_W, RES_H), C = o.dold ? LUVA : FARG[f], n = (o.hud ?? 0) % HUD.length, H = HUD[n], F = HAR[n];
    const sid = rikt >= 2, bak = rikt === 1, vand = rikt === 3;
    // sidovyn ritas vänd åt vänster och speglas
    const R = (x, y, w, h, c) => P.rect(1 + (vand ? 14 - x - w : x), 1 + y, w, h, c), Px = (x, y, c) => R(x, y, 1, 1, c);
    const B = [0x74626a, 0x564852, 0x3e343e], SKO = [0x8a5a3e, 0x5c3a2c];
    const g = steg ? 1 : 0;
    // benen: det ena lyfts i gången
    if (o.sitt) { R(4, 14, 7, 2, B[1]); R(4, 14, 7, 1, B[0]); R(4, 16, 2, 1, B[1]); R(9, 16, 2, 1, B[1]); R(3, 17, 3, 2, SKO[1]); R(9, 17, 3, 2, SKO[1]); R(3, 17, 2, 1, SKO[0]); R(9, 17, 2, 1, SKO[0]); }
    else if (sid) { const a = steg ? [3, 9] : [5, 7]; R(a[1], 15, 3, 2, B[2]); R(a[1], 17, 3, 2, SKO[1]); R(a[0], 15, 3, 2, B[1]); R(a[0] - 1, 17, 4, 2, SKO[1]); R(a[0] - 1, 17, 2, 1, SKO[0]); }
    else { R(4, 15, 3, 3 - g, B[1]); R(8, 15 - 0, 3, 2 + g, B[2]); R(4, 15, 1, 3 - g, B[0]); R(3, 17 - g, 4, 2, SKO[1]); R(8, 17, 4, 2, SKO[1]); if (!bak) { R(3, 17 - g, 2, 1, SKO[0]); R(8, 17, 2, 1, SKO[0]); } }
    const y = o.sitt ? 0 : steg ? -1 + 1 : 0;   // kroppen
    // rocken: rundade axlar, vid i nederkant, ljus till vänster och skugga till höger
    R(4, 9 + y, 7, 1, C[1]); R(3, 10 + y, 9, 6, C[1]); R(2, 14 + y, 11, 2, C[1]);
    R(3, 10 + y, 2, 5, C[0]); R(2, 14 + y, 1, 2, C[0]); R(10, 10 + y, 2, 6, C[2]); R(12, 14 + y, 1, 2, C[2]); R(2, 15 + y, 11, 1, C[2]); R(9, 15 + y, 4, 1, C[3]);
    if (!sid && !bak) { R(7, 11 + y, 1, 5, C[2]); Px(6, 11 + y, 0xfff0b0); Px(6, 13 + y, 0xfff0b0); }
    if (bak) { R(5, 11 + y, 5, 4, M.tra[2]); R(5, 11 + y, 5, 1, M.tra[1]); R(5, 13 + y, 5, 1, M.tra[3]); Px(7, 13 + y, 0xf6d050); }   // ryggsäcken
    // armarna
    if (o.glad) { R(1, 6 + y, 2, 5, C[1]); R(12, 6 + y, 2, 5, C[2]); R(1, 4 + y, 2, 2, H[1]); R(12, 4 + y, 2, 2, H[1]); }
    else if (sid) { const ax = steg ? 5 : 6; R(ax, 11 + y, 3, 4, C[2]); R(ax, 11 + y, 1, 4, C[1]); R(ax, 14 + y, 2, 2, H[1]); R(10, 12 + y, 3, 4, M.tra[2]); R(10, 12 + y, 3, 1, M.tra[1]); R(10, 15 + y, 3, 1, M.tra[3]); }
    else { R(1, 11 + y, 2, 4 - g, C[0]); R(2, 11 + y, 1, 4 - g, C[1]); R(12, 11 + y, 2, 3 + g, C[2]); R(1, 15 + y - g, 2, 1, H[1]); R(12, 14 + y + g, 2, 1, H[2]); }
    if (symbPa && !o.dold && !bak) { R(5, 10 + y, 5, 5, C[3]); for (let i = 0; i < 9; i++) if (SYMB[f][i] === '#') Px(6 + (vand ? 2 - (i % 3) : i % 3), 11 + y + Math.floor(i / 3), 0xfff8ec); }
    // huvudet 8×6 med hår vid öronen
    if (!o.dold) {
      R(3, 4 + y, 9, 5, H[1]); R(4, 9 + y, 7, 1, H[2]); R(3, 4 + y, 1, 5, H[0]); R(11, 5 + y, 1, 4, H[2]);
      if (bak) { R(3, 4 + y, 9, 5, F[0]); R(9, 4 + y, 3, 5, F[1]); R(4, 9 + y, 7, 1, F[1]); }
      else if (sid) { R(8, 4 + y, 4, 5, F[0]); R(10, 5 + y, 2, 4, F[1]); Px(2, 7 + y, H[1]); R(4, 6 + y, 1, 2, MORK); Px(5, 8 + y, 0xf08a7a); Px(3, 8 + y, H[2]); }
      else { R(3, 4 + y, 1, 3, F[0]); R(11, 4 + y, 1, 3, F[1]); R(5, 6 + y, 1, 2, MORK); R(9, 6 + y, 1, 2, MORK); Px(5, 6 + y, 0x6a5458); Px(9, 6 + y, 0x6a5458); Px(4, 8 + y, 0xf08a7a); Px(10, 8 + y, 0xf08a7a); if (o.glad) { R(6, 8 + y, 3, 1, 0x8c2636); } else R(7, 8 + y, 1, 1, H[2]); }
    }
    // mössan med tofs och uppvikt kant (bar: den har flugit av)
    if (o.bar && !o.dold) { R(4, 2 + y, 7, 1, F[0]); R(3, 3 + y, 9, 2, F[0]); R(9, 3 + y, 3, 2, F[1]); }
    else if (o.dold) {   // luvan: en grå kappa med huva och ett frågetecken
      R(5, 0 + y, 5, 1, C[0]); R(3, 1 + y, 9, 2, C[1]); R(2, 3 + y, 11, 6, C[1]); R(3, 9 + y, 9, 1, C[2]); R(3, 1 + y, 3, 1, C[0]); R(2, 3 + y, 1, 5, C[0]); R(11, 3 + y, 2, 6, C[2]);
      if (!bak) { R(4, 4 + y, 7, 5, 0x4a4246); R(4, 4 + y, 7, 1, C[3]); R(5, 6 + y, 1, 2, 0xfff0b0); R(9, 6 + y, 1, 2, 0xfff0b0); R(6, 10 + y, 3, 1, 0xfff8ec); Px(9, 11 + y, 0xfff8ec); R(7, 12 + y, 2, 1, 0xfff8ec); Px(7, 14 + y, 0xfff8ec); Px(7, 11 + y, C[1]); Px(6, 11 + y, C[1]); Px(6, 13 + y, C[1]); }
    } else hatt(R, y, C, bak);
    P.kontur();
    if (o.dov) for (let i = 0; i < P.d.length; i++) if (P.d[i] >= 0) P.d[i] = mix(P.d[i], STENTON, 0.5);
    return P.canvas();
  });
}
function hatt(R, y, C, bak) {
  R(6, -1 + y, 3, 2, C[0]); R(8, y, 1, 1, C[1]);                                         // tofsen
  R(4, 1 + y, 7, 1, C[1]); R(3, 2 + y, 9, 2, C[1]); R(4, 1 + y, 3, 1, C[0]); R(3, 2 + y, 2, 1, C[0]); R(10, 2 + y, 2, 2, C[2]);
  R(2, 3 + y, 11, 2, C[2]); R(2, 3 + y, 8, 1, C[0]); R(10, 3 + y, 3, 1, C[1]); R(9, 4 + y, 4, 1, C[3]);   // kanten
  if (bak) R(3, 5 + y, 9, 1, C[3]);
}
// en lös mössa (Blanda), samma form som på huvudet och samma hörn som resenärsbilden
export function losMossa(f) { return minns(`lm${f}`, () => { const P = A().Pix(RES_W, 9); hatt((x, y, w, h, c) => P.rect(1 + x, 2 + y, w, h, c), 0, FARG[f], false); P.kontur(); return P.canvas(); }); }

// ---------- bussen (sidan, front åt höger): 3 säten = enkel, 6 = dubbeldäckare ----------
// lack (s5): standard | rutig | blom | stjarn | guld (Linjekortets guldbuss) | natt | regn | vinter | var | sommar | host.
// Lacken ändrar randen, hjulnaven och fönstren, aldrig bussens färg.
const FON_Y = (dubbel, rad) => (dubbel ? 4 + rad * 13 : 5);
export function bussBild(f, s, o = {}) {
  const dubbel = s > 3, lack = o.lack || (o.guld ? 'guld' : 'standard');
  return minns(`b${f}.${s}.${lack}.${o.vink ? 1 : 0}.${symbPa ? 1 : 0}`, () => {
    const C = FARG[f], W = 60, H = dubbel ? 40 : 30, P = A().Pix(W + 2, H + 3), Q = vy(P, 1, 1), kh = H - 5, natt = lack === 'natt', G = M.gul;
    const inne = (x, y) => { const d = Math.min(y, 3), a = [3, 1, 1, 0][d], b = [5, 3, 2, 1][d]; return x >= a && x < W - b; };
    // karossen: ljust tak, färgad sida, mörkare kjol
    for (let y = 0; y < kh; y++) for (let x = 0; x < W; x++) {
      if (!inne(x, y)) continue; const nere = kh - 1 - y;
      let c = y === 0 ? mix(C[0], 0xffffff, 0.45) : y < 3 ? C[0] : nere < 1 ? C[3] : nere < 4 ? C[2] : C[1];
      if (y >= 3 && nere >= 4 && x === 0) c = C[0]; if (y > 2 && x >= W - 2 && nere >= 1) c = C[2];
      Q.px(x, y, c);
    }
    for (const x of [8, 20, 32]) Q.rect(x, 1, 6, 1, C[1]);                                   // takluckorna
    Q.rect(1, 3, W - 4, 1, C[2]);
    // randen under fönstren: lackens mönster
    const ry = kh - 7; rand(Q, 1, ry, W - 2, lack, C);
    // fönstren: mörk list, tre toner glas och en reflex på snedden
    const gl = natt ? [0x6ae4f0, 0x34507a, 0x263a5e, 0x1c2a48] : [0xdcf4fc, 0x9ed2ea, 0x6aa6cc, 0x46789e];
    const ruta = (x, y, w, h) => {
      Q.rect(x - 1, y - 1, w + 2, h + 2, C[3]);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = i + j; Q.px(x + i, y + j, j === 0 ? gl[1] : d === 3 || d === 4 || d === 6 ? gl[natt ? 2 : 0] : j > h - 3 ? gl[3] : gl[2]); }
      if (natt) { Q.rect(x + 3, y + 1, 4, 2, 0xf6d050); Q.rect(x + 3, y + 1, 4, 1, 0xfff0a0); Q.rect(x, y, w, 1, gl[0]); }
    };
    for (let r = 0; r < (dubbel ? 2 : 1); r++) { for (let i = 0; i < 3; i++) ruta(4 + i * 13, FON_Y(dubbel, r), 11, dubbel ? 8 : 9); if (dubbel && !r) { ruta(43, FON_Y(true, 0), 13, 8); Q.rect(1, FON_Y(true, 0) + 10, W - 3, 1, C[2]); Q.rect(1, FON_Y(true, 0) + 11, W - 3, 1, C[0]); } }
    // dörren: två blad med glas och en handledare i mässing
    const dy = dubbel ? 16 : 4, dh = kh - dy - 2;
    Q.rect(42, dy, 8, dh + 1, C[3]); for (const x of [43, 46]) { Q.rect(x, dy + 1, 3, dh - 1, gl[2]); Q.rect(x, dy + 1, 1, dh - 1, gl[1]); Q.rect(x, dy + 1, 3, 1, gl[1]); Q.rect(x, dy + dh - 5, 3, 4, C[2]); } Q.px(45, dy + (dh >> 1), G[0]); Q.px(46, dy + (dh >> 1), G[0]);
    Q.rect(42, kh - 2, 8, 1, M.gra[0]);
    // framrutan med chauffören
    const fy = dubbel ? 16 : 5; Q.rect(50, fy - 1, 9, 11, C[3]); Q.rect(51, fy, 8, 9, gl[2]); Q.rect(51, fy, 8, 1, gl[1]); Q.px(57, fy + 2, gl[0]); Q.px(56, fy + 3, gl[0]); Q.px(58, fy + 1, gl[0]);
    Q.rect(52, fy + 4, 4, 4, HUD[0][1]); Q.px(55, fy + 5, MORK); Q.rect(51, fy + 2, 5, 2, 0x34548e); Q.rect(51, fy + 2, 4, 1, 0x5a80c0); Q.rect(54, fy + 3, 3, 1, 0x22305a); Q.rect(51, fy + 8, 5, 1, 0x34548e);
    if (o.vink) { Q.rect(57, fy + 3, 1, 4, 0x34548e); Q.rect(57, fy + 1, 2, 2, HUD[0][0]); }
    // lyktor, stötfångare och spegel
    Q.rect(W - 4, kh - 9, 3, 4, G[1]); Q.rect(W - 4, kh - 9, 2, 2, 0xfffbe0); Q.rect(W - 3, kh - 4, 3, 2, M.gra[1]); Q.rect(W - 3, kh - 4, 3, 1, M.gra[0]); Q.rect(0, kh - 9, 2, 3, 0xe8483e); Q.px(0, kh - 9, 0xffa890); Q.rect(0, kh - 4, 2, 2, M.gra[1]);
    Q.rect(W - 2, fy + 1, 2, 4, MORK);
    // linjeskylten på taket med tända punkter
    Q.rect(18, 0, 20, 4, 0x2e2428); Q.rect(18, 0, 20, 1, 0x5a4a4c); for (const x of [20, 21, 23, 25, 26, 28, 30, 31, 33, 35]) Q.px(x, 2, 0xffc450);
    // hjulen under mörka hjulhus
    for (const hx of [11, 47 - 4]) { Q.ellips(hx, kh, 6, 5, C[3]); Q.rect(hx - 3, kh - 5, 7, 1, C[3]); }
    for (let x = 0; x < W; x++) for (let y = kh; y <= H; y++) P.d[(y + 1) * (W + 2) + x + 1] = -1;
    for (const hx of [11, 43]) { Q.ellips(hx, kh, 4, 4, 0x352c30); Q.ellips(hx, kh, 4, 4, 0x352c30); Q.rect(hx - 2, kh - 4, 4, 1, 0x5e5256); const n = lack === 'guld' ? [G[0], G[1], G[2]] : natt ? [0xb8f8ff, 0x6ae4f0, 0x3aa8c8] : [M.gra[0], M.gra[1], M.gra[2]]; Q.ellips(hx, kh, 2, 2, n[1]); Q.rect(hx - 1, kh - 2, 2, 1, n[0]); Q.rect(hx, kh + 1, 2, 1, n[2]); Q.px(hx, kh, 0x352c30); }
    // färgblindläget: bussens form på en ljus skylt
    if (symbPa) { Q.rect(23, kh - 9, 9, 7, C[3]); Q.rect(24, kh - 8, 7, 5, 0xfff8ec); symbol(Q, 26, kh - 7, f, C[3]); }
    P.kontur();
    for (let x = 2; x < W; x++) for (let y = H - 2; y <= H + 1; y++) if (P.get(x + 1, y) < 0 && !(y === H + 1 && (x < 6 || x > W - 6))) P.px(x + 1, y, 0x1e1a14, 0.3);
    return P.canvas();
  });
}
function rand(Q, x0, y, w, lack, C) {
  const rad = (j, c) => Q.rect(x0, y + j, w, 1, c), G = M.gul;
  if (lack === 'guld') { rad(0, G[0]); rad(1, G[1]); rad(2, G[2]); for (let x = 4; x < w; x += 8) Q.px(x0 + x, y + 1, 0xfffbe0); }
  else if (lack === 'natt') { rad(0, 0x2a3a66); rad(1, 0x6ae4f0); rad(2, 0xf47ad0); }
  else if (lack === 'vinter') { rad(0, 0xdcf0fa); rad(1, 0x8cc4e6); rad(2, 0x4e8cc4); for (let x = 3; x < w - 2; x += 7) { Q.px(x0 + x, y, 0xffffff); Q.px(x0 + x - 1, y + 1, 0xffffff); Q.px(x0 + x + 1, y + 1, 0xffffff); Q.px(x0 + x, y + 2, 0xffffff); } }
  else if (lack === 'var') { rad(0, 0xf6fbe0); rad(1, 0xb4dc6a); rad(2, 0x6aa644); for (let x = 3; x < w - 1; x += 6) { const c = (x / 3) % 4 < 2 ? 0xf47a9c : 0xfff8ec; Q.rect(x0 + x, y, 2, 2, c); Q.px(x0 + x, y + 1, 0xf6d050); } }
  else if (lack === 'sommar') { rad(0, 0xf8dc6a); rad(1, 0x6cc4e4); rad(2, 0x3a8cc4); for (let x = 0; x < w; x += 6) { Q.rect(x0 + x, y + 1, 3, 1, 0xdcf4fc); Q.px(x0 + x + 3, y + 2, 0xdcf4fc); } }
  else if (lack === 'host') { rad(0, 0xf8c060); rad(1, 0xd8743a); rad(2, 0xa0442e); for (let x = 2; x < w - 1; x += 6) { Q.px(x0 + x, y + 1, 0xfff0a0); Q.px(x0 + x + 1, y, 0xc23e3a); Q.px(x0 + x + 3, y + 2, 0xf8b444); } }
  else if (lack === 'regn') [0, 5, 2, 3, 1, 4].forEach((c, i) => { const a = Math.round((i * w) / 6), b = Math.round(((i + 1) * w) / 6); for (let j = 0; j < 3; j++) Q.rect(x0 + a, y + j, b - a, 1, FARG[c][j]); });
  else {
    rad(0, 0xffffff); rad(1, 0xfff4dc); rad(2, 0xe2d0b0);
    if (lack === 'rutig') for (let j = 0; j < 3; j++) for (let x = 0; x < w; x++) if (((x >> 1) + j) % 2) Q.px(x0 + x, y + j, 0x3a2c30);
    if (lack === 'blom') for (let x = 3; x < w - 2; x += 7) { const c = (x / 7) % 2 < 1 ? 0xf47a9c : 0xf6b83a; Q.px(x0 + x, y, c); Q.px(x0 + x - 1, y + 1, c); Q.px(x0 + x + 1, y + 1, c); Q.px(x0 + x, y + 2, c); Q.px(x0 + x, y + 1, 0xfff0a0); Q.px(x0 + x + 3, y + 1, 0x5a9240); Q.px(x0 + x + 4, y + 2, 0x5a9240); }
    if (lack === 'stjarn') { rad(0, 0x3e5a9e); rad(1, 0x34498a); rad(2, 0x283a70); for (let x = 3; x < w - 2; x += 7) { Q.px(x0 + x, y, G[0]); Q.rect(x0 + x - 1, y + 1, 3, 1, G[1]); Q.px(x0 + x, y + 2, G[1]); Q.px(x0 + x + 3, y + ((x >> 1) % 3), 0xfff8ec); } }
  }
}
export const BUSS_W = 62;
export const bussH = (s) => (s > 3 ? 43 : 33);
// var i bussbilden en sittande resenär syns (fönster k av s)
export function fonsterPos(s, k) { const dubbel = s > 3, rad = dubbel ? Math.floor(k / 3) : 0; return [1 + 4 + (k % 3) * 13 + 1, 1 + FON_Y(dubbel, rad) + (dubbel ? 0 : 1)]; }
// resenären i fönstret: mössa och ansikte, 9×8
export function mossa(f) {
  return minns(`m${f}`, () => { const C = FARG[f], P = A().Pix(9, 8); P.rect(3, 0, 3, 1, C[0]); P.rect(1, 1, 7, 2, C[1]); P.rect(1, 1, 3, 1, C[0]); P.rect(0, 3, 9, 1, C[2]); P.rect(0, 3, 5, 1, C[0]); P.rect(1, 4, 7, 4, HUD[f % 3][1]); P.rect(7, 4, 1, 4, HUD[f % 3][2]); P.rect(2, 5, 1, 2, MORK); P.rect(5, 5, 1, 2, MORK); P.px(1, 7, 0xf08a7a); P.px(6, 7, 0xf08a7a); return P.canvas(); });
}
// en liten buss: 16×11 (dubbeldäckaren 16×13) för kön överst, och 28×17 för kartan
export function miniBuss(f, s) {
  return minns(`mini${f}.${s > 3 ? 6 : 3}.${symbPa ? 1 : 0}`, () => {
    const C = FARG[f], h = s > 3 ? 11 : 9, P = A().Pix(17, h + 3), Q = vy(P, 1, 1);
    Q.rect(1, 0, 13, 1, C[0]); Q.rect(0, 1, 15, h - 2, C[1]); Q.rect(0, 1, 15, 1, C[0]); Q.rect(0, h - 2, 15, 1, C[2]);
    for (let r = 0; r < (s > 3 ? 2 : 1); r++) for (let i = 0; i < 4; i++) { Q.rect(1 + i * 3.5, 2 + r * 3, i === 3 ? 3 : 2, 2, 0x5a8cb4); Q.px(1 + i * 3.5, 2 + r * 3, 0xdcf4fc); }
    for (const x of [2, 10]) { Q.rect(x, h - 2, 3, 3, 0x352c30); Q.px(x + 1, h - 1, M.gra[0]); } Q.px(14, h - 3, 0xfff0a0);
    if (symbPa) { Q.rect(5, 1, 5, 5, 0xfff8ec); symbol(Q, 6, 2, f, MORK); }
    P.kontur(); return P.canvas();
  });
}
export function kartBuss(lack = 'standard') {
  return minns(`kbuss${lack}`, () => {
    const C = FARG[0], P = A().Pix(32, 21), Q = vy(P, 1, 1);
    Q.rect(2, 0, 25, 1, mix(C[0], 0xffffff, 0.4)); Q.rect(1, 1, 28, 13, C[1]); Q.rect(0, 3, 30, 10, C[1]); Q.rect(1, 1, 27, 1, C[0]); Q.rect(0, 12, 30, 2, C[2]); Q.rect(0, 3, 1, 8, C[0]);
    rand(Q, 0, 9, 30, lack, C);
    for (let i = 0; i < 3; i++) { Q.rect(2 + i * 6, 3, 5, 5, C[3]); Q.rect(2 + i * 6, 3, 4, 5, 0x6aa6cc); Q.px(3 + i * 6, 3, 0xdcf4fc); Q.px(2 + i * 6, 4, 0xdcf4fc); Q.rect(2 + i * 6, 7, 4, 1, 0x46789e); }
    Q.rect(20, 3, 3, 10, 0x46789e); Q.rect(20, 3, 1, 10, 0x9ed2ea); Q.rect(24, 3, 5, 6, 0x6aa6cc); Q.rect(25, 5, 3, 3, HUD[0][1]); Q.rect(24, 4, 4, 1, 0x34548e); Q.rect(28, 10, 2, 2, 0xfff0a0); Q.rect(9, 0, 9, 2, 0x2e2428); for (let x = 10; x < 17; x += 2) Q.px(x, 1, 0xffc450);
    for (const x of [6, 23]) { Q.ellips(x, 14, 3, 3, 0x352c30); Q.ellips(x, 14, 1, 1, M.gra[1]); }
    P.kontur(); for (let x = 2; x < 30; x++) for (let y = 18; y < 21; y++) if (P.get(x, y) < 0) P.px(x, y, 0x1e1a14, 0.26);
    return P.canvas();
  });
}
// VIP-kronan (s6): 9×8 med kontur
export function krona() { return minns('krona', () => { const P = A().Pix(11, 9), G = M.gul; P.rect(1, 4, 9, 4, G[1]); for (const x of [1, 5, 9]) P.rect(x, 1 + (x === 5 ? 0 : 1), 1, 4, G[1]); P.rect(2, 3, 1, 2, G[1]); P.rect(4, 3, 3, 2, G[1]); P.rect(8, 3, 1, 2, G[1]); P.rect(1, 3, 1, 4, G[0]); P.px(5, 1, 0xfffbe0); P.rect(1, 7, 9, 1, G[2]); P.px(3, 6, 0xe4564a); P.px(5, 6, 0x5a94e0); P.px(7, 6, 0xe4564a); P.kontur(); return P.canvas(); }); }
// isblocket (s6) runt den som är frusen: genomskinligt med ljusa kanter, sprickor när en buss är kvar
export function isblock(sprucken) {
  return minns(`is${sprucken ? 1 : 0}`, () => {
    const P = A().Pix(16, 22);
    for (let y = 1; y < 22; y++) for (let x = 0; x < 16; x++) { if ((x === 0 || x === 15) && (y < 3 || y > 20)) continue; P.px(x, y, (x + y) % 11 < 3 ? 0xe6f8ff : 0xa8dcf2, 0.56); }
    P.rect(1, 1, 14, 1, 0xffffff, 0.95); P.rect(0, 3, 1, 17, 0xf0fcff, 0.95); P.rect(15, 3, 1, 18, 0x5a9ec8, 0.95); P.rect(1, 21, 14, 1, 0x5a9ec8, 0.95); P.rect(3, 4, 1, 5, 0xffffff, 0.9); P.rect(5, 4, 1, 2, 0xffffff, 0.9); P.rect(12, 15, 1, 3, 0xffffff, 0.8);
    for (const [x, h] of [[3, 2], [8, 1], [11, 2]]) P.rect(x, 21 - h, 2, h, 0xffffff, 0.7);
    if (sprucken) for (const [x, y] of [[8, 3], [7, 4], [8, 5], [9, 6], [8, 7], [7, 8], [6, 9], [10, 7], [11, 8], [12, 9], [7, 10], [8, 11], [5, 10], [8, 12], [9, 13]]) P.px(x, y, 0x3a78a8, 0.95);
    return P.canvas();
  });
}
export function hjarta(stor) { return minns(`hj${stor ? 1 : 0}`, () => { const P = A().Pix(9, 8), R = [0xffc4d0, 0xf0607e, 0xc03a5c]; for (const x of [1, 5]) P.rect(x, 1, 3, 3, R[1]); P.rect(1, 2, 7, 2, R[1]); P.rect(2, 4, 5, 1, R[1]); P.rect(3, 5, 3, 1, R[2]); P.px(4, 6, R[2]); P.rect(1, 1, 2, 1, R[0]); P.px(1, 2, R[0]); P.px(7, 3, R[2]); if (stor) { P.px(5, 1, R[0]); P.px(2, 2, 0xffffff); } P.kontur(); return P.canvas(); }); }

// ---------- väntskjulet: tegeltak, glasad rygg, stolpar i trä och en bänk med en plats per person ----------
export function bankBild(platser) {
  return minns(`bank${platser}`, () => {
    const w = platser * 15 + 8, h = 30, P = A().Pix(w + 2, h + 2), T = M.tegel, Tr = M.tra;
    // glaset bakom
    P.rect(4, 8, w - 6, 13, 0xb8d8dc); for (let i = 0; i < w - 6; i++) for (let j = 0; j < 13; j++) { const d = (i + j) % 30; if (d < 4 || d === 6) P.px(4 + i, 8 + j, 0xdcf0f0); } P.rect(4, 19, w - 6, 2, 0x94bcc4);
    for (let i = 0; i <= platser; i++) { const x = 4 + i * 15; if (i && i < platser) P.rect(x, 8, 1, 13, Tr[2]); }
    // taket med pannor, nock och snickarglädje
    for (let j = 0; j < 6; j++) for (let i = 0; i < w; i++) { const q = (i + (j > 2 ? 2 : 0)) % 5; P.px(1 + i, 1 + j, j === 0 ? T[0] : j === 5 ? T[4] : j === 3 ? T[3] : q === 0 ? T[2] : i > w - 5 ? T[2] : T[1]); }
    for (let i = 0; i < w - 2; i++) { P.px(2 + i, 7, i % 4 < 2 ? 0xfff4dc : 0xe6d0a4); if (i % 4 < 2) P.px(2 + i, 8, 0xe6d0a4); }
    // stolparna
    for (const x of [2, w - 3]) stolpe(P, x, 8, 3, h - 10, Tr);
    // sitsen
    for (let i = 0; i < platser; i++) { const x = 5 + i * 15; P.rect(x + 1, 24, 2, 5, M.jarn[2]); P.rect(x + 11, 24, 2, 5, M.jarn[3]); }
    P.rect(5, 21, w - 8, 2, Tr[1]); P.rect(5, 21, w - 8, 1, Tr[0]); P.rect(5, 23, w - 8, 2, Tr[2]); P.rect(5, 24, w - 8, 1, Tr[3]);
    for (let i = 1; i < platser; i++) P.rect(4 + i * 15, 21, 1, 3, Tr[3]);
    P.kontur();
    for (let x = 3; x < w; x++) for (let y = h - 3; y < h + 1; y++) if (P.get(x, y) < 0) P.px(x, y, 0x1e1a14, 0.24);
    return P.canvas();
  });
}
export const bankPlats = (i) => [5 + i * 15, 4];

// ---------- staden: himmel, bakgrund och hus per tema ----------
const HF = {   // husen längs gatan, från vänster till höger (upprepas på breda skärmar)
  lindby: [
    { w: 34, h: 24, form: 'sadel', vagg: 'puts', vr: M.puts, tak: M.tegel, luckor: M.gron, dorr: M.rod, lada: 1, skorsten: 1 }, { w: 26, h: 26, form: 'gavel', vagg: 'sta', vr: M.rod, tak: M.skiffer, rh: 14, dorr: M.bla, lada: 2 },
    { w: 40, h: 22, form: 'sadel', vagg: 'puts', vr: M.gul, tak: M.tegel, luckor: M.bla, dorr: M.gron, lada: 3, rh: 14, skorsten: 1 }, { w: 28, h: 28, form: 'gavel', vagg: 'puts', vr: M.vit, tak: M.tegel, rh: 13, karm: M.brun, dorr: M.brun, lada: 1 }, { w: 34, h: 23, form: 'sadel', vagg: 'sta', vr: M.bla, tak: M.skiffer, dorr: M.gul, lada: 4 }],
  hamn: [
    { w: 26, h: 28, form: 'trapp', vagg: 'tegel', vr: M.tegel, tak: M.tegel, rh: 14, dorr: M.bla }, { w: 28, h: 25, form: 'gavel', vagg: 'ligg', vr: M.bla, tak: M.skiffer, rh: 13, dorr: M.vit }, { w: 26, h: 30, form: 'trapp', vagg: 'puts', vr: M.gul, tak: M.tegel, rh: 12, dorr: M.gron },
    { w: 34, h: 22, form: 'sadel', vagg: 'sta', vr: M.rod, tak: M.skiffer, dorr: M.vit, skorsten: 1 }, { w: 26, h: 28, form: 'trapp', vagg: 'puts', vr: M.rosa, tak: M.tegel, rh: 14, dorr: M.bla }],
  sno: [
    { w: 34, h: 22, form: 'sadel', vagg: 'ligg', vr: M.brun, tak: M.skiffer, rh: 14, dorr: M.rod, lyse: 0.9, skorsten: 1, sno: 1 }, { w: 28, h: 24, form: 'gavel', vagg: 'ligg', vr: M.tra, tak: M.brun, rh: 15, dorr: M.gron, lyse: 0.9, sno: 1, luckor: M.rod },
    { w: 38, h: 22, form: 'sadel', vagg: 'sta', vr: M.rod, tak: M.brun, rh: 14, dorr: M.brun, lyse: 0.9, skorsten: 1, sno: 1 }, { w: 28, h: 26, form: 'gavel', vagg: 'ligg', vr: M.brun, tak: M.skiffer, rh: 15, dorr: M.bla, lyse: 0.9, sno: 1 }],
  marknad: [
    { w: 32, h: 30, form: 'sadel', vagg: 'puts', vr: M.gul, tak: M.tegel, markis: M.rod, lada: 2, rh: 10 }, { w: 26, h: 32, form: 'gavel', vagg: 'puts', vr: M.rosa, tak: M.tegel, markis: M.gron, rh: 11 }, { w: 34, h: 29, form: 'sadel', vagg: 'puts', vr: M.gron, tak: M.skiffer, markis: M.gul, rh: 11 },
    { w: 28, h: 32, form: 'gavel', vagg: 'sta', vr: M.bla, tak: M.tegel, markis: M.rod, rh: 11 }, { w: 32, h: 30, form: 'sadel', vagg: 'puts', vr: M.vit, tak: M.tegel, markis: M.bla, lada: 1, rh: 10 }],
  klock: [
    { w: 34, h: 28, form: 'sadel', vagg: 'sten', vr: M.sten, tak: M.skiffer, dorr: M.bla, rh: 13, skorsten: 1 }, { w: 24, h: 30, form: 'gavel', vagg: 'tegel', vr: M.tegel, tak: M.skiffer, rh: 12, dorr: M.brun }, { klocka: 1, w: 22, h: 40 },
    { w: 36, h: 26, form: 'sadel', vagg: 'tegel', vr: M.tegel, tak: M.brun, dorr: M.gron, rh: 13, skorsten: 1 }, { w: 28, h: 28, form: 'gavel', vagg: 'sten', vr: M.sten, tak: M.tegel, rh: 13, dorr: M.rod }],
  tunnel: [
    { w: 28, h: 22, form: 'gavel', vagg: 'ligg', vr: M.brun, tak: M.gron, rh: 12, dorr: M.gul, lyse: 0.6 }, { berg: 1, w: 62, h: 38 }, { w: 34, h: 21, form: 'sadel', vagg: 'sten', vr: M.gra, tak: M.brun, dorr: M.rod, lyse: 0.6, skorsten: 1 }, { w: 26, h: 23, form: 'gavel', vagg: 'sta', vr: M.tra, tak: M.skiffer, rh: 12, dorr: M.bla }],
  sol: [
    { w: 30, h: 26, form: 'platt', vagg: 'puts', vr: M.vit, luckor: M.bla, dorr: M.bla, rh: 15, kupol: 1 }, { w: 26, h: 30, form: 'platt', vagg: 'puts', vr: M.rosa, dorr: M.bla, lada: 1, rh: 6 }, { w: 34, h: 24, form: 'sadel', vagg: 'puts', vr: M.vit, tak: M.tegel, luckor: M.bla, dorr: M.gul, rh: 9 },
    { w: 28, h: 28, form: 'platt', vagg: 'puts', vr: M.gul, dorr: M.bla, markis: M.bla, rh: 6 }, { w: 30, h: 26, form: 'platt', vagg: 'puts', vr: M.vit, luckor: M.bla, dorr: M.rod, rh: 15, kupol: 1 }],
  stor: [
    { w: 34, h: 40, form: 'platt', vagg: 'tegel', vr: M.tegel, dorr: M.brun, rh: 6, lyse: 0.45 }, { w: 28, h: 46, form: 'platt', vagg: 'sten', vr: M.sten, dorr: M.bla, rh: 6, lyse: 0.45 }, { w: 38, h: 36, form: 'platt', vagg: 'puts', vr: M.bla, dorr: M.gul, markis: M.rod, rh: 6, lyse: 0.45 },
    { w: 28, h: 44, form: 'platt', vagg: 'tegel', vr: M.gra, dorr: M.rod, rh: 6, lyse: 0.45 }, { w: 34, h: 38, form: 'platt', vagg: 'puts', vr: M.gul, dorr: M.gron, rh: 6, lyse: 0.45 }],
};
const HIMMEL = {   // tre toner uppifrån, molnens färg, fjärran i två toner
  lindby: [0x8ccdf0, 0xa8dcf4, 0xc8ecf6, 0xffffff, 0x9cc88c, 0x7cb474], hamn: [0x86c8f0, 0xa4daf4, 0xccf0f6, 0xffffff, 0x8cbcd4, 0x6ca8c8], sno: [0xa8b8e0, 0xc4cfec, 0xe4e6f4, 0xffffff, 0xd4dcf0, 0xb4c0e0], marknad: [0x90d0ec, 0xb4e2f0, 0xdcf2ec, 0xffffff, 0xa4cc88, 0x84b870],
  klock: [0xf0b48c, 0xf6cca0, 0xfce4bc, 0xfff4dc, 0xd89c70, 0xb87c5c], tunnel: [0xa4bcd0, 0xbcd0dc, 0xd8e2e0, 0xf6f6ee, 0xa0a49c, 0x84887c], sol: [0x5cc0ec, 0x8cd8f2, 0xc4f0f0, 0xffffff, 0x6cc0d4, 0x4ea8c4], stor: [0xe0a0a8, 0xf0bca8, 0xfadcb8, 0xfff0dc, 0xb4909c, 0x947888],
};
const FJARRAN = { lindby: 'kullar', hamn: 'master', sno: 'berg', marknad: 'kullar', klock: 'kullar', tunnel: 'berg', sol: 'hav', stor: 'torn' };
export function himmel(P, tema, W, bas) {   // bas = raden där husen börjar
  const F = HIMMEL[tema] || HIMMEL.lindby, h = bas;
  for (let y = 0; y < h; y++) { const t = y / h; P.rect(0, y, W, 1, t < 0.34 ? F[0] : t < 0.62 ? F[1] : F[2]); }
  for (let x = 0; x < W; x += 3) { if (slump(x, 1, 5) < 0.5) P.rect(x, Math.floor(h * 0.34), 3, 1, F[0]); if (slump(x, 2, 5) < 0.5) P.rect(x, Math.floor(h * 0.62), 3, 1, F[1]); }
  for (let k = 0; k < Math.ceil(W / 58); k++) { const x = Math.floor(k * 58 + slump(k, 3, 2) * 26), y = 5 + Math.floor(slump(k, 4, 2) * Math.max(3, h * 0.35)); for (const [dx, dy, w, hh] of [[0, 3, 22, 3], [3, 1, 14, 3], [7, -1, 7, 3]]) P.rect(x + dx, y + dy, w, hh, F[3]); P.rect(x + 2, y + 5, 18, 1, mix(F[3], F[1], 0.45)); P.rect(x + 14, y + 3, 7, 2, mix(F[3], F[1], 0.3)); }
  const typ = FJARRAN[tema] || 'kullar';
  for (let x = 0; x < W; x++) {
    if (typ === 'berg') { for (const [per, hh, c, s] of [[52, 30, F[4], 0], [38, 21, F[5], 17]]) { const u = Math.abs(((x + s) % per) - per / 2) / (per / 2), t = Math.round(hh * (1 - u) + slump(x >> 1, s, 3) * 2) + 4; P.rect(x, h - t, 1, t, c); if (u < 0.34) P.rect(x, h - t, 1, Math.max(1, Math.round((0.34 - u) * 16)), 0xffffff); if ((x + s) % per > per / 2) P.rect(x, h - t + 6, 1, t, mix(c, F[5], 0.5)); } }
    else if (typ === 'kullar') { const a = Math.round(17 + Math.sin(x / 17) * 5 + Math.sin(x / 7) * 1.6), b = Math.round(9 + Math.sin(x / 11 + 2) * 4 + Math.sin(x / 3) * 1.2); P.rect(x, h - a, 1, a, F[4]); P.rect(x, h - b, 1, b, F[5]); P.px(x, h - b, mix(F[5], F[4], 0.5)); }
    else if (typ === 'hav') { P.rect(x, h - 18, 1, 18, F[4]); if (x % 9 < 4) P.px(x, h - 14 + (x % 4), 0xffffff); }
    else if (typ === 'master') { P.rect(x, h - 14, 1, 14, F[4]); if (x % 11 < 4) P.px(x, h - 11 + (x % 3), 0xffffff); }
  }
  if (typ === 'torn') for (let k = 0, x = -4; x < W; k++) { const w = 10 + Math.floor(slump(k, 1, 8) * 14), hh = 18 + Math.floor(slump(k, 2, 8) * 34); P.rect(x, h - hh, w, hh, F[k % 2 ? 4 : 5]); for (let y = h - hh + 3; y < h; y += 4) for (let i = 2; i < w - 2; i += 3) if (slump(i + x, y, 4) < 0.5) P.px(x + i, y, 0xffe09c); if (k % 3 === 0) P.rect(x + (w >> 1), h - hh - 6, 1, 6, F[5]); x += w - 1; }
  if (typ === 'master') for (let x = 9; x < W; x += 31) { P.rect(x, h - 40, 1, 40, 0x7c5a48); P.rect(x - 5, h - 32, 11, 1, 0x7c5a48); for (let i = 0; i < 12; i++) P.rect(x + 1, h - 31 + i, 1 + (i >> 1), 1, i % 4 === 3 ? 0xe4705c : 0xfff8ec); }
}
export function klocktorn(sno = false, w = 22, h = 40, tk = M.tegel, vr = M.sten) {
  return sprite(`ktorn${w}${h}${sno ? 1 : 0}${tk[1]}${vr[1]}`, w + 4, h + 20, (P) => {
    const x = 2, y = 20, cx = x + (w >> 1);
    vagg(P, x, y, w, h, 'sten', vr, 3); bjalke(P, x - 1, y - 1, w + 2, 3, vr); bjalke(P, x - 1, y + 19, w + 2, 2, vr);
    for (let j = 0; j < 17; j++) { const b = Math.round((j / 16) * (w / 2 + 1)); for (let i = -b; i <= b; i++) P.px(cx + i, 2 + j, j % 4 === 3 ? tk[3] : i > b * 0.3 ? tk[2] : i < -b * 0.5 ? tk[0] : tk[1]); }
    P.rect(cx, -1, 1, 4, M.gul[1]); P.px(cx, -1, M.gul[0]);
    P.ellips(cx, y + 10, 7, 7, M.brun[2]); P.ellips(cx, y + 10, 6, 6, 0xfffaf0); P.ellips(cx, y + 10, 6, 6, 0xfffaf0); for (const [a, b] of [[0, -5], [5, 0], [0, 5], [-5, 0]]) P.px(cx + a, y + 10 + b, MORK); P.rect(cx, y + 6, 1, 5, MORK); P.rect(cx, y + 10, 4, 1, 0xc23e3a);
    P.rect(cx - 3, y + h - 12, 7, 12, M.brun[2]); P.rect(cx - 3, y + h - 12, 2, 12, M.brun[1]); P.rect(cx - 2, y + h - 13, 5, 1, M.brun[2]); P.px(cx + 2, y + h - 6, M.gul[0]);
    if (h > 34) { P.rect(cx - 2, y + 23, 5, 6, M.lyse[1]); P.rect(cx - 2, y + 23, 5, 1, M.lyse[0]); P.rect(cx, y + 23, 1, 6, vr[3]); }
  }, { sno });
}
function bergvagg(w, h) {   // klippan med tunnelmynningen bakom gatan i Tunnelbäck
  return sprite(`bergvagg${w}${h}`, w, h + 14, (P) => {
    for (let x = 0; x < w; x++) { const t = Math.round(12 * (1 - Math.sin((x / w) * Math.PI)) + slump(x >> 2, 1, 6) * 5); for (let y = t; y < h + 14; y++) { const r = slump((x + (y >> 2)) >> 2, y >> 2, 7), l = (x / w) * 0.9 + r * 0.8; P.px(x, y, y < t + 3 ? (y === t ? M.gron[0] : M.gron[1 + (y - t)]) : M.gra[l < 0.4 ? 1 : l < 1 ? 2 : 3]); } }
    const cx = w >> 1, bas = h + 14; P.ellips(cx, bas - 12, 17, 16, M.sten[3]); P.ellips(cx, bas - 12, 16, 15, M.sten[1]); P.rect(cx - 16, bas - 12, 33, 12, M.sten[1]); for (let a = 0; a < 12; a++) { const v = Math.PI + (a / 11) * Math.PI; P.linje(cx + Math.cos(v) * 12, bas - 12 + Math.sin(v) * 11, cx + Math.cos(v) * 16, bas - 12 + Math.sin(v) * 15, M.sten[3]); }
    P.ellips(cx, bas - 11, 12, 12, 0x2e2428); P.rect(cx - 12, bas - 11, 25, 11, 0x2e2428); P.ellips(cx + 1, bas - 9, 9, 9, 0x1e181c); P.rect(cx - 8, bas - 9, 19, 9, 0x1e181c); P.ellips(cx - 8, bas - 16, 1, 1, 0xffdc74);
  });
}
// gatans hus på rad: foten på y
export function gata(g, tema, W, y) {
  const L = HF[tema] || HF.lindby; let x = -10;
  for (let i = 0; x < W; i++) { const o = L[i % L.length], c = o.klocka ? klocktorn(false, o.w, o.h) : o.berg ? bergvagg(o.w, o.h) : hus({ ...o, s: i % L.length }); stall(g, c, x + c.mitt, y); x += (o.w || 30) + (o.berg ? 0 : 4); }
}

// ---------- torget och det som står runt det ----------
const MARK = { lindby: 'gras', hamn: 'vatten', sno: 'sno', marknad: 'gras', klock: 'gras', tunnel: 'hed', sol: 'sand', stor: 'sten' };
// saker som bara finns i en stad
const bat = (s) => sprite(`bat${s % 3}`, 30, 32, (P) => { const R = [M.rod, M.bla, M.vit][s % 3]; for (let y = 0; y < 8; y++) { const a = y < 2 ? 0 : Math.round((y - 1) * 0.7); P.rect(a + 1, 24 + y, 28 - a * 2, 1, y < 2 ? R[0] : y < 5 ? R[1] : y === 5 ? 0xfff8ec : R[3]); } P.rect(3, 23, 24, 1, M.tra[2]); P.rect(14, 1, 1, 23, M.brun[1]); for (let y = 0; y < 19; y++) { P.rect(16, 3 + y, 1 + Math.round(y * 0.6), 1, y % 6 > 3 ? R[1] : y > 15 ? M.vit[2] : M.vit[0]); const b = Math.round(y * 0.45); if (y > 3) { P.rect(13 - b, 2 + y, b, 1, M.vit[1]); P.px(13 - b, 2 + y, M.vit[0]); } } P.rect(15, 0, 4, 2, R[1]); });
const fiskebat = () => sprite('fiskebat', 46, 34, (P) => { for (let y = 0; y < 12; y++) { const a = Math.round(y * 0.6); P.rect(a, 22 + y, 46 - a - Math.round(y * 0.3), 1, y < 2 ? M.vit[0] : y < 7 ? M.bla[1] : y === 7 ? M.vit[1] : M.rod[2]); } P.rect(20, 9, 14, 13, M.vit[1]); P.rect(20, 9, 1, 13, M.vit[0]); P.rect(32, 9, 2, 13, M.vit[2]); P.rect(18, 7, 18, 3, M.rod[1]); P.rect(18, 7, 18, 1, M.rod[0]); for (const x of [22, 28]) { P.rect(x, 12, 5, 5, M.glas[2]); P.rect(x, 12, 5, 1, M.glas[0]); P.px(x, 13, M.glas[0]); } P.rect(26, 1, 1, 6, M.brun[1]); P.rect(27, 1, 5, 3, M.gul[1]); P.rect(8, 6, 1, 16, M.brun[1]); P.linje(8, 6, 2, 20, M.brun[2]); P.rect(10, 18, 8, 5, M.tra[1]); P.rect(10, 18, 8, 1, M.tra[0]); P.rect(10, 20, 8, 1, M.tra[3]); for (const x of [6, 38]) P.ellips(x, 25, 2, 2, 0xf08a3c); });
const boj = (s) => sprite(`boj${s % 2}`, 9, 13, (P) => { P.ellips(4, 9, 4, 3, s % 2 ? M.gul[1] : M.rod[1]); P.rect(1, 8, 7, 2, 0xfff8ec); P.rect(3, 2, 3, 5, s % 2 ? M.gul[1] : M.rod[1]); P.px(3, 2, 0xffd4c4); P.rect(4, 0, 1, 2, M.jarn[3]); });
const anka = (s) => sprite(`anka${s % 2}`, 12, 9, (P) => { const v = s % 2 ? 1 : 0, X = (x, w = 1) => (v ? 12 - x - w : x), R = (x, y, w, h, c) => P.rect(X(x, w), y, w, h, c); R(2, 4, 9, 4, 0xfffaf0); R(1, 5, 11, 2, 0xfffaf0); R(3, 7, 8, 1, M.vit[2]); R(5, 5, 4, 1, M.vit[2]); R(2, 0, 4, 5, v ? 0x4a8e3c : 0xfffaf0); R(2, 0, 2, 1, v ? 0x6cb044 : 0xffffff); R(0, 2, 2, 1, 0xf08a3c); R(3, 1, 1, 1, MORK); });
const snogubbe = () => sprite('snogubbe', 20, 29, (P) => { P.ellips(9, 21, 8, 7, M.sno[1]); P.ellips(7, 19, 5, 4, M.sno[0]); P.ellips(9, 10, 5, 5, M.sno[1]); P.ellips(8, 9, 3, 3, M.sno[0]); for (let i = 0; i < 6; i++) P.px(13 + (i % 3), 22 + i, M.sno[2]); P.rect(5, 1, 9, 4, M.jarn[3]); P.rect(3, 5, 13, 1, M.jarn[3]); P.rect(5, 3, 9, 1, M.rod[1]); P.px(7, 9, MORK); P.px(11, 9, MORK); P.rect(9, 10, 4, 1, 0xf08a3c); P.rect(4, 14, 11, 2, M.rod[1]); P.rect(12, 15, 2, 5, M.rod[2]); P.px(9, 18, MORK); P.px(9, 21, MORK); P.linje(1, 14, 3, 19, M.brun[2]); P.linje(16, 18, 19, 13, M.brun[2]); }, { skugga: [9, 9] });
const marknadsstand = (s) => sprite(`stand${s % 3}`, 38, 34, (P) => { const R = [M.rod, M.gron, M.bla][s % 3]; for (const x of [2, 34]) stolpe(P, x, 8, 2, 26, M.tra); vagg(P, 2, 22, 34, 12, 'sta', M.tra, s); P.rect(0, 20, 38, 3, M.tra[1]); P.rect(0, 20, 38, 1, M.tra[0]); markis(P, 0, 2, 38, 9, R); const V = [[0xe4564a, 0xffb0a0], [0xf28a3a, 0xffd0a0], [0x74b64a, 0xd4f090], [0xf6cc3e, 0xfff6c0]]; for (let l = 0; l < 3; l++) { const [c, h] = V[(l + s) % 4]; P.rect(3 + l * 11, 17, 10, 3, M.brun[2]); for (let i = 0; i < 4; i++) { P.rect(4 + l * 11 + i * 2, 15 + (i % 2), 2, 2, c); P.px(4 + l * 11 + i * 2, 15 + (i % 2), h); } } }, { skugga: [19, 18] });
const solur = () => sprite('solur', 24, 36, (P) => { P.rect(4, 31, 16, 5, M.sten[2]); P.rect(4, 31, 16, 1, M.sten[0]); P.rect(6, 28, 12, 3, M.sten[1]); stolpe(P, 9, 16, 6, 12, M.sten); P.ellips(12, 9, 9, 9, M.brun[2]); P.ellips(12, 9, 8, 8, M.gul[1]); P.ellips(12, 9, 7, 7, 0xfffaf0); for (const [a, b] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) P.px(12 + a, 9 + b, MORK); P.rect(12, 4, 1, 6, MORK); P.rect(12, 9, 5, 1, 0xc23e3a); }, { skugga: [12, 11] });
const fontan = () => sprite('fontan', 54, 36, (P) => { P.ellips(27, 25, 26, 10, M.sten[3]); P.ellips(27, 23, 26, 10, M.sten[1]); P.ellips(27, 23, 23, 8, M.vatten[3]); P.ellips(27, 24, 22, 7, M.vatten[2]); for (const [x, y, n] of [[10, 23, 5], [38, 26, 6], [20, 29, 4], [33, 19, 4]]) P.rect(x, y, n, 1, M.vatten[0]); stolpe(P, 24, 10, 7, 15, M.sten); P.ellips(27, 11, 10, 3, M.sten[2]); P.ellips(27, 10, 10, 3, M.sten[0]); P.ellips(27, 10, 8, 2, M.vatten[1]); for (let i = 0; i < 9; i++) { for (const v of [-1, 1]) { P.px(27 + v * (9 + (i >> 2)), 11 + i, i % 2 ? M.vatten[0] : 0xffffff); } } P.rect(26, 1, 3, 9, M.vatten[1]); P.rect(26, 1, 1, 9, 0xffffff); for (const v of [-1, 1]) { P.px(27 + v * 3, 1, M.vatten[0]); P.px(27 + v * 4, 3, M.vatten[0]); P.px(27 + v * 5, 6, 0xffffff); } for (let i = -4; i <= 4; i++) P.px(27 + i * 5, 32 - Math.abs(i) * 1.2, M.sten[3]); }, { skugga: [27, 26] });
const parasoll = (s) => sprite(`parasoll${s % 3}`, 30, 32, (P) => { const R = [M.rod, M.bla, M.gul][s % 3]; P.rect(14, 10, 2, 22, M.vit[1]); P.rect(15, 10, 1, 22, M.vit[3]); for (let y = 0; y < 11; y++) { const b = Math.round(Math.sqrt(1 - ((10 - y) / 11) ** 2) * 14); for (let x = -b; x <= b; x++) { const fl = Math.floor(((x / Math.max(1, b)) + 1) * 3.5) % 2; P.px(15 + x, 1 + y, fl ? (x > b * 0.4 ? M.vit[2] : M.vit[0]) : x > b * 0.4 ? R[2] : x < -b * 0.4 ? R[0] : R[1]); } } for (let x = 1; x < 30; x += 4) P.rect(x, 12, 2, 1, R[2]); P.rect(15, 0, 1, 1, R[3]); }, { skugga: [15, 13] });
const handduk = (s) => sprite(`handduk${s % 3}`, 13, 21, (P) => { const R = [M.bla, M.rosa, M.gron][s % 3]; for (let y = 0; y < 21; y++) P.rect(0, y, 13, 1, y % 6 < 3 ? R[1] : M.vit[0]); P.rect(0, 0, 1, 21, R[0]); P.rect(12, 0, 1, 21, R[2]); });
const badboll = () => sprite('badboll', 11, 11, (P) => { for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) { const dx = x - 5, dy = y - 5; if (dx * dx + dy * dy > 28) continue; const v = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * 6); P.px(x, y, [0xe4564a, 0xfffaf0, 0x5a94e0, 0xfffaf0, 0xf6cc3e, 0xfffaf0][v % 6]); } P.px(3, 2, 0xffffff); }, { skugga: [5, 5] });
const malmvagn = () => sprite('malmvagn', 30, 25, (P) => { for (let i = 0; i < 6; i++) { P.ellips(5 + i * 4, 6 - (i % 2) * 2, 3, 3, i % 3 === 1 ? M.gul[2] : M.gra[2]); P.px(4 + i * 4, 4 - (i % 2) * 2, i % 3 === 1 ? M.gul[0] : M.gra[0]); } for (let y = 0; y < 11; y++) { const a = Math.round(y * 0.35); P.rect(1 + a, 8 + y, 28 - 2 * a, 1, y === 0 ? M.jarn[0] : y > 8 ? M.jarn[3] : M.jarn[2]); } for (const x of [8, 15, 22]) P.rect(x, 9, 1, 9, M.jarn[1]); for (const x of [8, 21]) { P.ellips(x, 21, 3, 3, M.jarn[4]); P.ellips(x, 21, 1, 1, M.jarn[0]); } }, { skugga: [15, 13] });
const pollare = () => sprite('pollare', 7, 10, (P) => { P.rect(1, 2, 5, 8, M.jarn[3]); P.rect(1, 2, 1, 8, M.jarn[1]); P.rect(0, 0, 7, 3, M.jarn[2]); P.rect(0, 0, 7, 1, M.jarn[0]); });
const urna = (s) => sprite(`urna${s % 3}`, 16, 20, (P) => { P.rect(3, 11, 10, 7, M.sten[1]); P.rect(3, 11, 2, 7, M.sten[0]); P.rect(11, 11, 2, 7, M.sten[3]); P.rect(2, 9, 12, 2, M.sten[0]); P.rect(4, 18, 8, 2, M.sten[2]); P.ellips(8, 5, 6, 4, M.gron[2]); P.ellips(7, 4, 4, 3, M.gron[1]); for (const [x, y] of [[4, 4], [8, 2], [11, 5], [7, 6], [3, 7], [12, 7]]) { P.rect(x, y, 2, 2, [0xe8604c, 0xf47a8c, 0xc48ce8][s % 3]); P.px(x, y, 0xffd4dc); } }, { skugga: [8, 7] });

function damm(P, cx, cy, rx, ry, is) {   // liten damm med stenkant (eller isbana)
  P.ellips(cx, cy, rx + 3, ry + 2, is ? M.sno[3] : M.sten[3]); P.ellips(cx, cy, rx + 2, ry + 1, is ? M.sno[2] : M.sten[1]);
  if (!is) for (let a = 0; a < 40; a++) { const v = (a / 40) * Math.PI * 2; if (a % 3 === 0) P.rect(cx + Math.cos(v) * (rx + 2), cy + Math.sin(v) * (ry + 1), 2, 1, a % 2 ? M.sten[0] : M.sten[2]); }
  P.ellips(cx, cy, rx, ry, is ? 0xa8d4ec : M.vatten[3]); P.ellips(cx, cy + 1, rx - 1, ry - 1, is ? 0xc4e6f6 : M.vatten[2]);
  for (const [a, b, n] of [[-0.5, -0.3, 6], [0.2, 0.1, 7], [-0.2, 0.55, 5], [0.4, -0.55, 4]]) { if (is) P.linje(cx + a * rx, cy + b * ry, cx + a * rx + n + 3, cy + b * ry - 2, 0xf0fbff); else P.rect(cx + a * rx, cy + b * ry, n, 1, M.vatten[0]); }
}

export function torgBild(tema, W, H, L, vyY, platserBank) {
  return minns(`t${tema}.${W}.${H}.${L.x}.${L.y}.${L.w}.${L.h}.${vyY}.${platserBank}`, () => {
    const P = A().Pix(W, H), typ = MARK[tema] || 'gras', vy0 = vyY, ty = vy0 + 44, bas = vy0 - 3, slutY = L.y + L.h;
    himmel(P, tema, W, bas);
    // marken nedanför trottoaren
    if (typ === 'vatten') vatten(P, 0, L.y, W, H - L.y); else if (typ === 'sten') gatsten(P, 0, L.y, W, H - L.y, [0xd8ccc0, 0xc4b8ac, 0xb8aca2, 0xa2968e, 0x8c827c], 0); else mark(P, 0, L.y, W, H - L.y, typ, tema.length);
    // vägen: asfalt i två toner, brunnslock, mittlinje och en gul hållplatsficka
    P.rect(0, bas, W, 3, M.sten[1]); P.rect(0, bas, W, 1, M.sten[0]); P.rect(0, vy0 - 1, W, 1, M.sten[3]);
    P.rect(0, vy0, W, 44, 0x6c6468); P.rect(0, vy0, W, 2, 0x5a5258);
    for (let k = 0; k < W / 9; k++) { const x = Math.floor(slump(k, 1, 13) * W), y = vy0 + 3 + Math.floor(slump(k, 2, 13) * 38); P.rect(x, y, 3 + Math.floor(slump(k, 3, 13) * 6), 1, k % 3 ? 0x746c70 : 0x625a5e); }
    if (tema === 'sno') for (let x = 0; x < W; x++) { const n = 2 + Math.floor(slump(x >> 2, 4, 2) * 3); P.rect(x, vy0, 1, n, M.sno[2]); P.px(x, vy0 + n, M.sno[3]); }
    for (let x = 3; x < W; x += 14) { P.rect(x, vy0 + 39, 8, 1, 0xf4e8d0); P.rect(x, vy0 + 40, 8, 1, 0xd0c4b0); }
    P.ellips(Math.round(W * 0.2), vy0 + 33, 5, 2, 0x564e54); P.ellips(Math.round(W * 0.2), vy0 + 33, 3, 1, 0x7c7478);
    // trottoaren vid hållplatsen: ljusa plattor med taktila räfflor närmast vägen
    P.rect(0, ty, W, L.y - ty, 0xd0c2ac);
    for (let y = ty + 5; y < L.y; y++) for (let x = 0; x < W; x++) { const j = (y - ty - 5) % 9, rad = Math.floor((y - ty - 5) / 9), i = (x + (rad % 2) * 8) % 16, t = slump(Math.floor((x + (rad % 2) * 8) / 16), rad, 23); P.px(x, y, j === 8 || i === 15 ? 0xb4a48e : j === 0 || i === 0 ? 0xdccfba : t < 0.2 ? 0xc8b9a2 : t > 0.85 ? 0xd8cab4 : 0xd0c2ac); }
    P.rect(0, ty, W, 1, 0xf0e6d2); P.rect(0, ty + 1, W, 1, 0xc0b09a); P.rect(0, ty + 2, W, 3, M.gul[1]); for (let x = 1; x < W; x += 3) P.rect(x, ty + 2, 1, 3, M.gul[2]); P.rect(0, ty + 4, W, 1, M.gul[2]);
    P.rect(0, L.y - 2, W, 1, 0xb4a48e); P.rect(0, L.y - 1, W, 2, 0x8e8070);
    // torgets kant
    if (typ === 'vatten') {   // kajen: plankor runt torget, pålar i vattnet
      const kx = Math.max(2, L.x - 15), kw = W - 2 * kx; P.rect(kx, L.y, kw, L.h + 15, M.tra[2]);
      for (let y = 0; y < L.h + 15; y++) for (let x = 0; x < kw; x++) { const j = y % 5, t = slump(y >> 2, (x + (Math.floor(y / 5) % 3) * 11) >> 5, 6); P.px(kx + x, L.y + y, j === 4 ? M.tra[3] : j === 0 ? M.tra[0] : (x + (Math.floor(y / 5) % 3) * 11) % 32 === 0 ? M.tra[3] : t < 0.3 ? 0xbd8650 : M.tra[1]); }
      P.rect(kx, L.y + L.h + 15, kw, 5, M.tra[3]); P.rect(kx, L.y + L.h + 15, kw, 1, M.tra[4]); for (let x = 3; x < kw; x += 16) { P.rect(kx + x, L.y + L.h + 15, 4, 10, M.tra[3]); P.rect(kx + x, L.y + L.h + 15, 1, 10, M.tra[2]); P.rect(kx + x - 1, L.y + L.h + 24, 6, 1, M.vatten[0]); } P.rect(kx - 1, L.y, 1, L.h + 19, M.tra[4]); P.rect(kx + kw, L.y, 1, L.h + 19, M.tra[4]);
    } else for (let y = 0; y < 3; y++) P.rect(L.x - 3, slutY + 4 + y, L.w + 8, 1, 0x1e1a14, y ? 0.12 : 0.26);
    const KA = typ === 'sno' ? [M.sno[0], M.sno[2], M.sno[3]] : [M.sten[0], M.sten[1], M.sten[3]];
    P.rect(L.x - 4, L.y, L.w + 8, L.h + 5, KA[2]); P.rect(L.x - 3, L.y, L.w + 6, L.h + 3, KA[1]); P.rect(L.x - 3, L.y, 1, L.h + 3, KA[0]); P.rect(L.x - 3, slutY, L.w + 6, 1, KA[0]);
    for (let x = 0; x < L.w + 6; x += 10) P.rect(L.x - 3 + x, slutY, 1, 3, KA[2]); for (let y = 6; y < L.h; y += 10) { P.rect(L.x - 3, L.y + y, 3, 1, KA[2]); P.rect(L.x + L.w, L.y + y, 3, 1, KA[2]); }
    gatsten(P, L.x, L.y, L.w, L.h);
    P.rect(L.x, L.y - 2, L.w, 3, 0xdccfba); P.rect(L.x, L.y + 1, L.w, 1, 0xc0b09a);
    // marksaker: stig, damm, räls, hav
    const y0 = slutY + 9, y1 = Math.max(y0, H - 108), hojd = y1 - y0, mitt = Math.round(W / 2), S = [], taget = [];
    const ta = (x, y, w, h) => { taget.push([x - w / 2, y - h, w, h]); };
    const lagg = (c, x, y, w = c.width, h = Math.min(c.height, 20)) => { S.push([y, c, x]); ta(x, y, w, h); };
    const ledig = (x, y, w, h) => x - w / 2 > -6 && x + w / 2 < W + 6 && !(x + w / 2 > L.x - 7 && x - w / 2 < L.x + L.w + 7 && y - h < slutY + 6) && !taget.some(([a, b, c, d]) => x - w / 2 < a + c && x + w / 2 > a && y - h < b + d && y > b);
    const gangvag = (c) => { for (let y = slutY + 5; y < H; y++) { const v = Math.round(Math.sin((y - slutY) / 26) * 5), a = mitt - 9 + v; for (let x = 0; x < 18; x++) { const t = slump(x + y * 3, y, 3); P.px(a + x, y, x === 0 || x === 17 ? c[3] : t < 0.1 ? c[2] : t > 0.93 ? c[0] : c[1]); } } taget.push([mitt - 16, slutY, 32, H]); };
    if (tema === 'lindby') { gangvag([0xf6e4b8, 0xe6cc98, 0xd4b47c, 0xb8925c]); if (hojd > 46) { damm(P, Math.round(W * 0.78), y0 + 30, 26, 12); ta(W * 0.78, y0 + 46, 62, 32); S.push([y0 + 28, anka(0), W * 0.74], [y0 + 34, anka(1), W * 0.85]); lagg(parkbank(), W * 0.22, y0 + 24); lagg(rabatt(26, 1), W * 0.22, y0 + 44); } }
    else if (tema === 'marknad') { gangvag([0xf0dcc0, 0xdcc4a0, 0xc8ac86, 0xa88a64]); if (hojd > 46) { lagg(marknadsstand(0), W * 0.22, y0 + 38, 42, 40); lagg(marknadsstand(1), W * 0.78, y0 + 38, 42, 40); if (hojd > 92) lagg(marknadsstand(2), W * 0.22, y0 + 84, 42, 40); } }
    else if (tema === 'klock') { gangvag([0xeed8b4, 0xd8bc90, 0xc4a478, 0xa08058]); if (hojd > 46) { lagg(solur(), W * 0.78, y0 + 40, 30, 26); lagg(parkbank(), W * 0.22, y0 + 26); lagg(rabatt(26, 3), W * 0.22, y0 + 46); } for (let k = 0; k < W * 0.5; k++) { const x = slump(k, 1, 61) * W, y = L.y + 6 + slump(k, 2, 61) * (H - L.y); if (x > L.x - 6 && x < L.x + L.w + 5 && y < slutY + 7) continue; const c = LOV.host[1 + (k % 3)]; P.px(x, y, c); P.px(x + 1, y, LOV.host[2 + (k % 3)]); } }
    else if (tema === 'sno') { if (hojd > 46) { damm(P, Math.round(W * 0.36), y0 + 32, 42, 16, true); ta(W * 0.36, y0 + 54, 96, 44); lagg(snogubbe(), W * 0.78, y0 + 36, 26, 30); S.push([y0 + 34, resenar(1, 3, 1, { hud: 0 }), W * 0.3], [y0 + 41, resenar(0, 2, 1, { hud: 3 }), W * 0.47]); } }
    else if (tema === 'hamn') { lagg(pollare(), L.x - 9, L.y + 40); lagg(pollare(), L.x + L.w + 9, L.y + 40); lagg(pollare(), L.x - 9, slutY); lagg(pollare(), L.x + L.w + 9, slutY); if (hojd > 40) { lagg(fiskebat(), W * 0.3, y0 + 58, 54, 40); lagg(bat(0), W * 0.78, y0 + 54, 34, 34); if (hojd > 95) lagg(bat(1), W * 0.55, y0 + 98, 34, 34); } taget.push([L.x - 18, L.y, L.w + 36, L.h + 40]); }
    else if (tema === 'tunnel') { const ry = y0 + Math.min(34, Math.max(14, hojd * 0.4)); for (let x = -4; x < W; x += 8) { P.rect(x, ry - 3, 4, 11, M.brun[2]); P.rect(x, ry - 3, 4, 1, M.brun[1]); P.rect(x + 3, ry - 3, 1, 11, M.brun[3]); } for (const y of [ry - 1, ry + 5]) { P.rect(0, y, W, 2, M.jarn[1]); P.rect(0, y, W, 1, M.jarn[0]); P.rect(0, y + 2, W, 1, 0x1e1a14, 0.3); } taget.push([-9, ry - 8, W + 18, 20]); S.push([ry + 5, malmvagn(), W * 0.32], [ry + 5, malmvagn(), W * 0.32 + 31]); }
    else if (tema === 'sol') { const hy = Math.max(y0 + 34, H - 118); for (let x = 0; x < W; x++) { const v = Math.round(Math.sin(x / 13) * 3 + Math.sin(x / 5)); P.rect(x, hy + v - 5, 1, 5, 0xd8b878); P.rect(x, hy + v, 1, H, M.vatten[1]); P.rect(x, hy + v, 1, 2, 0xffffff); P.rect(x, hy + v + 9, 1, H, M.vatten[2]); P.px(x, hy + v + 6, x % 9 < 5 ? 0xffffff : M.vatten[0]); } for (let y = hy + 18; y < H; y += 6) for (let x = (y * 5) % 17; x < W; x += 19) P.rect(x, y, 5, 1, y % 4 ? M.vatten[1] : M.vatten[0]); taget.push([-9, hy - 6, W + 18, H]); if (hy - y0 > 44) { lagg(parasoll(0), W * 0.24, y0 + 34, 32, 26); lagg(handduk(0), W * 0.36, y0 + 42); lagg(parasoll(1), W * 0.7, y0 + 38, 32, 26); lagg(handduk(1), W * 0.82, y0 + 40); lagg(badboll(), W * 0.52, y0 + 30); } }
    else if (tema === 'stor') { if (hojd > 44) { lagg(fontan(), mitt, y0 + 42, 62, 44); lagg(parkbank(), W * 0.17, y0 + 34); lagg(parkbank(1), W * 0.83, y0 + 34); } }
    // träd, buskar och blommor där det finns plats: först längs torgets sidor, sedan nedanför
    const T = { lindby: ['gron', 'ljus'], marknad: ['ljus', 'gron'], klock: ['host', 'rod'], stor: ['gron', 'ljus'] }[tema], sno = typ === 'sno';
    const stort = (k) => (sno ? gran(true, k) : tema === 'tunnel' ? gran(false, k) : tema === 'sol' ? palm(k) : trad(T[k % 2], k));
    const litet = (k) => { const t = k % 4; if (sno) return t === 0 ? gran(true, k, false) : t === 1 ? buske('gran', k, false, true) : t === 2 ? sten(k, false, true) : sten(k, true, true); if (tema === 'tunnel') return t === 0 ? gran(false, k, false) : t === 1 ? sten(k, true) : t === 2 ? sten(k) : buske('gran', k); if (tema === 'sol') return t === 0 ? parasoll(k >> 2) : t === 1 ? handduk(k >> 2) : t === 2 ? sten(k) : buske('ljus', k, true); if (tema === 'stor') return t === 0 ? smatrad('gron', k) : t === 1 ? urna(k) : t === 2 ? rabatt(26, k) : urna(k + 1); return t === 0 ? smatrad(T[1], k) : t === 1 ? rabatt(20, k) : buske(T[0], k, t === 2 && tema !== 'klock'); };
    if (typ === 'vatten') { let n = 0; for (let k = 0; k < 90 && n < W * H / 5200; k++) { const x = 8 + slump(k, 1, 77) * (W - 16), y = L.y + 30 + slump(k, 2, 77) * (y1 - L.y + 10), c = k % 5 === 0 && W > 260 ? bat(k) : k % 3 === 0 ? boj(k) : anka(k); if (ledig(x, y, c.width + 4, c.height)) { lagg(c, x, y); n++; } } }
    else {
      const kant = L.x - 6; if (kant > 15) for (let sida = 0; sida < 2; sida++) for (let kol = 0; kol < Math.max(1, Math.floor(kant / 40)); kol++) { const bw = Math.min(40, kant), cx = sida ? L.x + L.w + 6 + bw * (kol + 0.5) : kant - bw * (kol + 0.5); let y = L.y + 34 + (sida + kol) % 2 * 14; for (let k = 0; y < slutY + 4; k++) { const c = (k + sida + kol) % 2 ? litet(k + sida * 2 + kol * 3) : stort(k + sida + kol), sm = c.width > bw + 6; if (!sm && ledig(cx, y, c.width - 4, Math.min(20, c.height))) lagg(c, cx + (slump(k, sida, 4) - 0.5) * 3, y, c.width - 4); y += (k + sida + kol) % 2 ? 34 : 24; } }
      for (let k = 0; k < W * 1.2; k++) { const x = 6 + slump(k, 5, 41) * (W - 12), y = y0 + 16 + slump(k, 6, 41) * (hojd + 4), c = k < W * 0.3 ? stort(k) : litet(k); if (k >= W * 0.3 && c.width > 24 && k % 5) continue; if (y < y1 + 12 && ledig(x, y, c.width + 1, Math.min(c.height, c.height > 30 ? 24 : 18))) lagg(c, x, y, c.width - 2, Math.min(c.height, 22)); }
    }
    if (L.x > 14) { S.push([L.y + 14, gatlykta(28), L.x - 9], [L.y + 14, gatlykta(28), L.x + L.w + 9]); }
    const bg = P.canvas(), g = bg.getContext('2d'); g.imageSmoothingEnabled = false;
    // husen bakom vägen hamnar ovanpå himlen, men vägen ligger framför
    g.save(); g.beginPath(); g.rect(0, 0, W, bas + 1); g.clip(); gata(g, tema, W, bas + 1); g.restore();
    S.sort((a, b) => a[0] - b[0]); for (const [y, c, x] of S) if (c.fot) stall(g, c, x, y); else g.drawImage(c, Math.round(x) - RES_X, Math.round(y) - RES_Y);
    stall(g, hallplats(), W - 9, ty + 9);
    return bg;
  });
}
const hallplats = () => sprite('hallplats', 13, 36, (P) => { P.rect(5, 13, 2, 23, M.jarn[2]); P.rect(5, 13, 1, 23, M.jarn[0]); P.rect(3, 34, 6, 2, M.jarn[3]); P.ellips(6, 6, 6, 6, M.gul[1]); P.ellips(6, 6, 5, 5, 0x3f6cbc); P.ellips(5, 5, 3, 3, 0x5a94e0); P.rect(4, 3, 1, 7, 0xffffff); P.rect(8, 3, 1, 7, 0xffffff); P.rect(5, 6, 3, 1, 0xffffff); P.rect(2, 15, 8, 8, 0xfff8ec); P.rect(2, 15, 8, 2, 0xe4564a); for (const y of [18, 20]) P.rect(3, y, 5, 1, 0xb0a498); }, { skugga: [5, 4] });

// ---------- hinder på torget (16×16 + utrymme för konturen) ----------
export function hinderBild(typ, n = 0, oppen = false) {
  return minns(`h${typ}.${n}.${oppen}`, () => {
    const P = A().Pix(18, 20), J = M.jarn;
    if (typ === 'lykta') {
      P.rect(5, 15, 8, 3, M.sten[2]); P.rect(5, 15, 8, 1, M.sten[0]); P.rect(8, 8, 3, 8, J[3]); P.rect(8, 8, 1, 8, J[1]); P.rect(6, 11, 7, 1, J[2]);
      P.rect(6, 0, 7, 1, J[1]); P.rect(4, 1, 11, 2, J[3]); P.rect(4, 1, 11, 1, J[1]); P.rect(5, 3, 9, 5, M.lyse[1]); P.rect(5, 3, 3, 5, M.lyse[0]); P.rect(12, 3, 2, 5, M.lyse[2]); P.rect(9, 3, 1, 5, J[2]); P.rect(6, 8, 7, 1, J[3]);
    } else if (typ === 'blom') {
      P.rect(1, 10, 16, 7, M.tra[1]); P.rect(1, 10, 16, 1, M.tra[0]); P.rect(1, 13, 16, 1, M.tra[3]); P.rect(1, 16, 16, 1, M.tra[3]); for (const x of [1, 15]) { P.rect(x, 10, 2, 7, M.tra[2]); P.rect(x, 10, 2, 1, M.tra[0]); }
      P.ellips(5, 7, 4, 4, M.gron[2]); P.ellips(12, 7, 4, 4, M.gron[3]); P.ellips(9, 6, 4, 4, M.gron[2]); P.ellips(8, 5, 2, 2, M.gron[1]);
      for (const [x, y, c, l] of [[2, 5, 0xe8604c, 0xffb4a0], [6, 2, 0xf8d050, 0xfff6c0], [10, 1, 0xf47a8c, 0xffd4dc], [13, 5, 0xc48ce8, 0xf0d8ff], [4, 8, 0xfff8ec, 0xffffff], [9, 6, 0xe8604c, 0xffb4a0], [12, 8, 0xf8d050, 0xfff6c0]]) { P.rect(x, y, 3, 2, c); P.px(x + 1, y - 1 + (y % 2) * 3, c); P.px(x, y, l); P.px(x + 1, y + 1, 0xa8582c); }
    } else if (typ === 'grind') {
      const st = (x) => { P.rect(x, 3, 3, 14, M.tegel[2]); P.rect(x, 3, 1, 14, M.tegel[0]); for (let y = 6; y < 17; y += 3) P.rect(x, y, 3, 1, M.tegel[3]); P.rect(x - (x > 5 ? 0 : 0), 1, 3, 2, M.sten[0]); };
      if (oppen) { st(1); st(14); P.rect(4, 8, 1, 8, J[2]); P.rect(13, 8, 1, 8, J[2]); }
      else {
        for (let x = 4; x < 14; x += 2) { P.rect(x, 4, 1, 12, J[2]); P.px(x, 3, J[0]); } P.rect(4, 6, 10, 1, J[3]); P.rect(4, 14, 10, 1, J[3]); st(1); st(14);
        P.rect(5, 6, 8, 9, M.gul[3]); P.rect(5, 6, 8, 8, 0xfff4dc); P.rect(5, 6, 8, 1, 0xffffff);
      }
    } else if (typ === 'tunnel') {
      vagg(P, 0, 2, 18, 16, 'sten', M.gra, 3); P.rect(0, 1, 18, 2, M.gra[0]); P.rect(0, 3, 18, 1, M.gra[3]);
      for (let y = 5; y < 18; y++) for (let x = 2; x < 16; x++) { const d = Math.hypot(x - 8.5, Math.max(0, 11 - y) * 1.15); if (d < 7) P.px(x, y, d > 5.6 ? M.sten[(x + y) % 3 === 0 ? 2 : 0] : y > 15 && x > 4 && x < 13 ? 0x4a3e40 : 0x2a2024); }
      P.px(4, 9, 0xffdc74); P.px(13, 9, 0xffdc74);
    }
    P.kontur();
    if (!oppen) for (let x = 2; x < 17; x++) for (let y = 17; y < 20; y++) if (P.get(x, y) < 0) P.px(x, y, 0x1e1a14, 0.24);
    return P.canvas();
  });
}

// ---------- chauffören Molly (guiden), 22×26 ----------
export function molly(f = 0, glad = false) {
  const blink = f % 7 === 3, vink = f % 2;
  return minns(`molly${blink ? 1 : 0}${vink}${glad ? 1 : 0}`, () => {
    const P = A().Pix(24, 28), H = HUD[1], B = [0x86b4ec, 0x4e80c8, 0x365e9e, 0x26406e], F = [0xb8743e, 0x8a4c2c, 0x5e3222];
    P.rect(4, 11, 15, 8, F[1]); P.rect(3, 13, 3, 7, F[1]); P.rect(17, 13, 3, 7, F[2]); P.rect(3, 13, 1, 6, F[0]);                             // håret
    P.rect(4, 19, 15, 8, B[1]); P.rect(3, 21, 17, 6, B[1]); P.rect(4, 19, 3, 8, B[0]); P.rect(16, 20, 4, 7, B[2]); P.rect(9, 19, 5, 7, 0xfffaf0); P.rect(11, 20, 2, 6, 0xe4564a); P.px(11, 20, 0xffa890); P.rect(7, 19, 2, 3, B[2]); P.rect(14, 19, 2, 3, B[2]); P.px(8, 24, M.gul[0]); P.px(15, 24, M.gul[0]);
    P.rect(6, 7, 11, 11, H[1]); P.rect(7, 18, 9, 1, H[2]); P.rect(6, 7, 1, 9, H[0]); P.rect(16, 8, 1, 9, H[2]); P.rect(6, 7, 3, 2, F[0]); P.rect(14, 7, 3, 2, F[1]);
    P.rect(4, 3, 15, 4, B[1]); P.rect(5, 1, 13, 2, B[1]); P.rect(5, 1, 6, 1, B[0]); P.rect(4, 3, 3, 2, B[0]); P.rect(15, 2, 4, 4, B[2]); P.rect(3, 6, 17, 2, 0x26304e); P.rect(4, 6, 9, 1, 0x4a5a86); P.rect(9, 2, 5, 3, M.gul[1]); P.rect(9, 2, 2, 1, M.gul[0]); P.px(11, 3, 0xe4564a);   // mössan
    if (blink) { P.rect(8, 12, 3, 1, MORK); P.rect(13, 12, 3, 1, MORK); } else for (const x of [9, 13]) { P.rect(x, 10, 2, 3, MORK); P.px(x, 10, 0xffffff); }
    P.rect(7, 14, 2, 1, 0xf08a7a); P.rect(14, 14, 2, 1, 0xf08a7a); P.px(12, 13, H[2]);
    if (glad) { P.rect(10, 15, 4, 1, 0x8c2636); P.rect(10, 16, 4, 1, 0xf08a8a); P.rect(10, 15, 4, 1, 0xfffaf0); P.px(9, 15, 0x8c2636); P.px(14, 15, 0x8c2636); } else P.rect(10, 15, 4, 1, 0x8c2636);
    if (vink) { P.rect(20, 15, 2, 7, B[1]); P.rect(20, 11, 3, 4, H[1]); P.rect(20, 11, 1, 4, H[0]); P.px(22, 10, H[1]); P.px(20, 10, H[1]); }
    P.kontur();
    return P.canvas();
  });
}
// en bit av torget i en träram: bakgrunden när en ny regel visas
export function plats(w, h) { return minns(`plats${w}x${h}`, () => { const P = A().Pix(w, h), T = M.tra; gatsten(P, 0, 0, w, h); P.rect(2, 2, w - 4, 2, 0x8e7e6c, 0.4); for (let i = 0; i < 2; i++) { P.rect(i, i, w - 2 * i, 1, T[i ? 2 : 0]); P.rect(i, h - 1 - i, w - 2 * i, 1, T[i ? 2 : 3]); P.rect(i, i, 1, h - 2 * i, T[i ? 2 : 0]); P.rect(w - 1 - i, i, 1, h - 2 * i, T[i ? 2 : 3]); } return P.canvas(); }); }
