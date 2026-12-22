// Busstorget i Drömgården-stilen, ritat i kod med kit.js: resenärerna (mössa och rock i sin färg, liten väska,
// gång i fyra riktningar), bussarna sedda från sidan (runda framlyktor, chauffören som vinkar, resenärernas mössor i
// fönstren), väntbänken under taket, kullerstenstorget med kantsten, lyktstolpar, blomlådor, grindar och tunnlar,
// och chauffören Molly som guidar. 1 bildpunkt = 1 punkt på duken (= 2×2 på skärmen). En ruta är 16 bildpunkter.
import { RAMP } from './ui.js';

const A = () => window.ARK;
const CACHE = new Map();
const minns = (k, f) => { if (!CACHE.has(k)) { CACHE.set(k, f()); if (CACHE.size > 600) CACHE.delete(CACHE.keys().next().value); } return CACHE.get(k); };
export const RUTA = 16;
// färgerna på mössor, rockar och bussar (ljus, bas, skugga, mörk)
export const FARG = [
  [0xff9a84, 0xe0584a, 0xb83a36, 0x842634],   // röd
  [0x9cc8f4, 0x5a90dc, 0x3d6cb8, 0x284a88],   // blå
  [0xfff0a0, 0xf2c83a, 0xd08c2a, 0x9c6420],   // gul
  [0xb4dc6a, 0x74b048, 0x52903a, 0x336a2c],   // grön
  [0xe8c0f4, 0xb07ad6, 0x7f50ae, 0x55327e],   // lila
  [0xffc890, 0xf08a3c, 0xc8642a, 0x8c4020],   // orange
];
export const FARGHEX = FARG.map((r) => '#' + r[1].toString(16).padStart(6, '0'));
// färgblindläget (s2): varje färg har en egen form, på mössan och på bussen. 3×3, rad för rad.
export const SYMB = ['.#.#.#.#.', '.#.###.#.', '####.####', '#.#.#.#.#', '.#.#.####', '###...###'];   // ring, plus, ruta, kryss, triangel, likamed
let symbPa = false;
export const symbOn = () => symbPa;
export function setSymb(b) { symbPa = !!b; }
export function symbol(P, x, y, f, c) { const m = SYMB[f]; if (m) for (let i = 0; i < 9; i++) if (m[i] === '#') P.px(x + (i % 3), y + Math.floor(i / 3), c); }
const HUD = [[0xffe0c0, 0xf4c098, 0xd8986e], [0xf0b880, 0xd8945c, 0xb0703c], [0xc88a5c, 0xa86a40, 0x804c2c], [0xffe8d8, 0xf6d2c0, 0xdaa898], [0x8c5a3c, 0x6c4028, 0x4c2c1c]];
const GRA = [0xd8d0c0, 0xb0a898, 0x8a8278, 0x645e58];

// ---------- resenären: 12×16, fötterna på rad 15. riktning 0 ner, 1 upp, 2 vänster, 3 höger. steg 0/1 = gångcykel ----------
export function resenar(f, rikt = 0, steg = 0, o = {}) {
  const k = `r${f}.${rikt}.${steg}.${o.dold ? 1 : 0}.${o.sitt ? 1 : 0}.${o.hud ?? 0}.${o.glad ? 1 : 0}.${o.bar ? 1 : 0}.${symbPa ? 1 : 0}`;
  return minns(k, () => {
    const { Pix } = A(), P = Pix(14, 18), C = o.dold ? GRA : FARG[f], H = HUD[(o.hud ?? 0) % HUD.length], ox = 1, oy = 1;
    const px = (x, y, c) => P.px(ox + x, oy + y, c), rc = (x, y, w, h, c) => P.rect(ox + x, oy + y, w, h, c);
    const sid = rikt >= 2, spegel = rikt === 3;
    const X = (x, w = 1) => (spegel ? 11 - x - (w - 1) : x);
    const R = (x, y, w, h, c) => rc(X(x, w), y, w, h, c), Px = (x, y, c) => px(X(x), y, c);
    if (!o.sitt) {
      // ben (växlar i gången) och skor
      const l = steg ? 1 : 0;
      R(4, 12 - l, 2, 3 + l, 0x5a4a44); R(7, 12 - (1 - l), 2, 3 + (1 - l), 0x5a4a44);
      R(3, 14, 3, 1, 0x3a2a26); R(7, 14, 3, 1, 0x3a2a26);
    }
    // rocken: kropp 8×6 med ljus vänsterkant och mörk högerkant
    const by = o.sitt ? 9 : 7 + (steg && !o.sitt ? 1 : 0) - (steg ? 1 : 0);
    R(2, by, 8, 6, C[1]); R(2, by, 1, 6, C[0]); R(9, by, 1, 6, C[2]); R(2, by + 5, 8, 1, C[2]);
    if (symbPa && !o.dold) { const m = SYMB[f]; R(3, by, 6, 5, C[3]); for (let i = 0; i < 9; i++) Px(4 + (i % 3), by + 1 + Math.floor(i / 3), m[i] === '#' ? 0xfff8ec : C[3]); }   // färgblindläget: formen på rocken
    else if (!sid && rikt === 0) { R(5, by + 1, 2, 4, C[2]); Px(6, by + 2, C[0]); }        // knappar/dragkedja
    // väskan (liten brun) på ena sidan
    if (rikt !== 1) { R(sid ? 8 : 10, by + 2, 2, 3, 0xa0683f); R(sid ? 8 : 10, by + 2, 2, 1, 0xc98e52); }
    // armar
    if (o.glad) { R(1, by - 3, 1, 4, C[1]); R(10, by - 3, 1, 4, C[1]); Px(1, by - 4, H[1]); Px(10, by - 4, H[1]); }
    else if (!sid) { R(1, by + 1, 1, 4, C[2]); R(10, by + 1, 1, 4, C[2]); Px(1, by + 5, H[1]); Px(10, by + 5, H[1]); }
    // huvudet 6×5
    const hy = by - 5;
    R(3, hy, 6, 5, H[1]); R(3, hy, 1, 5, H[0]); R(8, hy, 1, 5, H[2]);
    if (rikt === 0) { Px(4, hy + 2, 0x2a1c1e); Px(7, hy + 2, 0x2a1c1e); Px(4, hy + 1, 0xfff8ec); Px(3, hy + 3, 0xf49a8a); Px(8, hy + 3, 0xf49a8a); if (o.glad) R(5, hy + 3, 2, 1, 0x8c2636); }
    if (sid) { Px(7, hy + 2, 0x2a1c1e); Px(8, hy + 3, 0xf49a8a); }
    // mössan: går utanför huvudet, med tofs och en ljus kant (bar: mössan har flugit av, håret syns – Blanda)
    if (o.bar && !o.dold) { R(3, hy - 1, 6, 2, 0x5a3a2a); R(4, hy - 1, 3, 1, 0x7a5236); P.kontur(); return P.canvas(); }
    R(2, hy - 3, 8, 3, C[1]); R(2, hy - 1, 8, 1, C[2]); R(3, hy - 3, 6, 1, C[0]); R(5, hy - 4, 2, 1, C[0]);
    if (rikt === 1) R(2, hy, 8, 3, C[1]);                                               // bakifrån: mössan täcker mer
    if (o.dold) { R(2, hy - 3, 8, 6, GRA[1]); R(3, hy - 2, 6, 1, GRA[0]); Px(5, hy - 1, 0x645e58); Px(6, hy - 1, 0x645e58); Px(6, hy, 0x645e58); Px(6, hy + 2, 0x645e58); }
    P.kontur();
    return P.canvas();
  });
}
export const RES_W = 14, RES_H = 18;

// ---------- bussen (sidan, front åt höger): 3 säten = enkel, 6 = dubbeldäckare ----------
// platser: färgerna på de som redan sitter (för mössorna i fönstren). lack (s5): standard | rutig | blom | stjarn | guld
// (Linjekortets guldbuss) | natt | regn. Lacken ändrar randen, hjulnaven och fönstren, aldrig bussens färg.
export function bussBild(f, s, o = {}) {
  const dubbel = s > 3, lack = o.lack || (o.guld ? 'guld' : 'standard');
  return minns(`b${f}.${s}.${lack}.${o.vink ? 1 : 0}.${symbPa ? 1 : 0}`, () => {
    const { Pix } = A(), C = FARG[f], W = 60, H = dubbel ? 38 : 28, P = Pix(W + 2, H + 3);
    const G = RAMP.gul, ox = 1, oy = 1;
    P.skugga(ox + 30, oy + H - 1, 29, 2, 0.3);
    // karossen med rundade hörn
    const kx = ox + 1, ky = oy, kw = W - 2, kh = H - 6;
    P.rect(kx + 1, ky, kw - 2, kh, C[1]); P.rect(kx, ky + 1, kw, kh - 2, C[1]);
    P.rect(kx + 1, ky, kw - 3, 1, C[0]); P.rect(kx, ky + 1, 1, kh - 3, C[0]);
    P.rect(kx, ky + kh - 3, kw, 2, C[2]); P.rect(kx + 1, ky + kh - 1, kw - 2, 1, C[3]);
    // randen under fönstren: lackens mönster
    const ry = ky + kh - 7, natt = lack === 'natt';
    if (lack === 'guld') { P.rect(kx, ry, kw, 2, G[1]); P.rect(kx, ry + 1, kw, 1, G[2]); }
    else if (natt) { P.rect(kx, ry, kw, 2, 0x6ae4f0); P.rect(kx, ry + 1, kw, 1, 0x3aa8c8); }
    else if (lack === 'vinter') { P.rect(kx, ry, kw, 2, 0x8cc0e0); P.rect(kx, ry + 1, kw, 1, 0x4a8ac0); for (let x = 2; x < kw - 1; x += 4) P.px(kx + x, ry + ((x >> 2) % 2), 0xfff8ec); }
    else if (lack === 'var') { P.rect(kx, ry, kw, 2, 0xb4dc6a); P.rect(kx, ry + 1, kw, 1, 0x74b048); for (let x = 3; x < kw - 1; x += 6) { P.px(kx + x, ry, (x / 6) % 2 < 1 ? 0xf6d050 : 0xf49ab8); } }
    else if (lack === 'sommar') { P.rect(kx, ry, kw, 2, 0xf6d050); P.rect(kx, ry + 1, kw, 1, 0x4aa0d8); for (let x = 0; x < kw; x += 4) P.rect(kx + x, ry + 1, 2, 1, 0x8cc0e0); }
    else if (lack === 'host') { P.rect(kx, ry, kw, 2, 0xe08a3c); P.rect(kx, ry + 1, kw, 1, 0xb85a2a); for (let x = 2; x < kw - 1; x += 5) P.px(kx + x, ry + ((x / 5) % 2 < 1 ? 0 : 1), (x / 5) % 3 < 1 ? 0xb83a36 : 0xf6d050); }
    else if (lack === 'regn') { const ord = [0, 5, 2, 3, 1, 4], sl = kw / 6; ord.forEach((c, i) => { const x0 = Math.round(kx + i * sl), x1 = Math.round(kx + (i + 1) * sl); P.rect(x0, ry, x1 - x0, 1, FARG[c][1]); P.rect(x0, ry + 1, x1 - x0, 1, FARG[c][2]); }); }
    else {
      P.rect(kx, ry, kw, 2, 0xfff8ec); P.rect(kx, ry + 1, kw, 1, 0xf0e4cc);
      if (lack === 'rutig') for (let x = 0; x < kw; x += 2) P.rect(kx + x, ry + ((x >> 1) % 2), 2, 1, 0x2a1c1e);
      if (lack === 'blom') for (let x = 2; x < kw - 1; x += 5) { P.px(kx + x, ry, (x / 5) % 2 < 1 ? 0xf49ab8 : G[1]); P.px(kx + x, ry + 1, 0x74b048); }
      if (lack === 'stjarn') for (let x = 3; x < kw - 2; x += 7) { P.rect(kx + x, ry, 2, 2, G[1]); P.px(kx + x, ry, G[0]); }
    }
    // fönster: 3 per våning + chaufförens framruta (nattbussen: mörka rutor med tänd lampa)
    const fonster = (y) => { for (let i = 0; i < 3; i++) { const x = kx + 4 + i * 12; P.rect(x, y, 10, 7, natt ? 0x24344c : 0x3e6a8a); P.rect(x, y, 10, 1, natt ? 0x6ae4f0 : 0x8cc0e0); P.rect(x + (natt ? 4 : 0), y + 1, 2, 2, natt ? 0xf6d050 : 0xa8e4f0); } };
    if (dubbel) { fonster(ky + 3); fonster(ky + 13); } else fonster(ky + 4);
    // dörren mellan fönstren och fronten
    const dx = kx + 40, dy = ky + (dubbel ? 12 : 3);
    P.rect(dx, dy, 6, kh - (dubbel ? 13 : 4), 0x2a4a64); P.rect(dx, dy, 6, 1, 0x8cc0e0); P.rect(dx + 2, dy + 1, 1, kh - (dubbel ? 15 : 6), 0x6a9ab8);
    // framrutan med chauffören
    const fx = kx + kw - 11, fy = ky + (dubbel ? 12 : 3);
    P.rect(fx, fy, 9, 9, 0x3e6a8a); P.rect(fx, fy, 9, 1, 0x8cc0e0);
    P.rect(fx + 3, fy + 3, 4, 4, HUD[0][1]); P.rect(fx + 2, fy + 2, 6, 2, 0x284a88); P.px(fx + 6, fy + 4, 0x2a1c1e);
    if (o.vink) { P.rect(fx + 7, fy + 1, 1, 3, HUD[0][1]); P.px(fx + 7, fy, HUD[0][0]); }
    // framlykta (rund) och baklykta
    P.ellips(kx + kw - 2, ky + kh - 5, 2, 2, G[0]); P.px(kx + kw - 2, ky + kh - 6, 0xfff8ec);
    P.rect(kx, ky + kh - 5, 2, 2, RAMP.rod[1]);
    // hjulen
    for (const hx of [kx + 10, kx + kw - 14]) { P.ellips(hx, ky + kh + 1, 4, 4, 0x3a302e); P.ellips(hx, ky + kh + 1, 2, 2, lack === 'guld' ? G[1] : natt ? 0x6ae4f0 : GRA[1]); P.px(hx - 1, ky + kh, 0xfff8ec); }
    // linjeskylten på taket
    P.rect(kx + 20, ky - 0, 14, 2, 0x2a1c1e); P.rect(kx + 21, ky, 12, 1, G[1]);
    // färgblindläget: bussens form på en ljus skylt på sidan, mellan fönstren och hjulen
    if (symbPa) { const sy = ky + kh - 9; P.rect(kx + 22, sy, 7, 7, C[3]); P.rect(kx + 23, sy + 1, 5, 5, 0xfff8ec); symbol(P, kx + 24, sy + 2, f, C[3]); }
    P.kontur();
    return P.canvas();
  });
}
export const BUSS_W = 62;
export const bussH = (s) => (s > 3 ? 41 : 31);
// var i bussbilden en sittande resenärs mössa syns (fönster k av s)
export function fonsterPos(s, k) { const dubbel = s > 3, rad = dubbel ? Math.floor(k / 3) : 0, i = k % 3; return [2 + 4 + i * 12 + 2, 1 + (dubbel ? 3 + rad * 10 : 4) + 1]; }
// en liten mössa i fönstret (6×4)
export function mossa(f) {
  return minns(`m${f}`, () => { const { Pix } = A(), C = FARG[f], P = Pix(8, 7); P.rect(1, 1, 6, 3, C[1]); P.rect(2, 1, 4, 1, C[0]); P.rect(1, 3, 6, 1, C[2]); P.rect(2, 4, 4, 2, HUD[0][1]); P.px(3, 5, 0x2a1c1e); P.px(5, 5, 0x2a1c1e); P.kontur(); return P.canvas(); });
}

// ---------- bänken under taket ----------
export function bankBild(platser) {
  return minns(`bank${platser}`, () => {
    const { Pix, PAL } = A(), w = platser * 15 + 8, h = 30, P = Pix(w + 2, h + 2), T = PAL.tak, Tr = PAL.tra;
    P.skugga(1 + w / 2, h - 1, w / 2, 2, 0.25);
    // taket (tegel i rader)
    P.rect(1, 1, w, 5, T[1]); P.rect(1, 1, w, 1, T[0]); P.rect(1, 5, w, 1, T[3]);
    for (let x = 3; x < w; x += 4) P.px(x, 3, T[2]);
    // stolparna
    P.rect(3, 6, 2, h - 8, Tr[2]); P.rect(w - 4, 6, 2, h - 8, Tr[2]); P.rect(3, 6, 1, h - 8, Tr[1]);
    // ryggstöd och sits
    P.rect(5, 14, w - 9, 3, Tr[1]); P.rect(5, 14, w - 9, 1, Tr[0]);
    P.rect(5, 21, w - 9, 3, Tr[1]); P.rect(5, 21, w - 9, 1, Tr[0]); P.rect(5, 23, w - 9, 1, Tr[3]);
    for (let i = 0; i < platser; i++) { const x = 6 + i * 15; P.rect(x + 1, 24, 1, 4, Tr[3]); P.rect(x + 12, 24, 1, 4, Tr[3]); P.px(x + 6, 22, Tr[2]); P.px(x + 7, 22, Tr[2]); }
    P.kontur();
    return P.canvas();
  });
}
export const bankPlats = (i) => [5 + i * 15, 4];   // var resenär i sitter (överkanten på figuren) i bänkbilden

// ---------- torget ----------
// tema: mark runt torget och husen bakom vägen. L = torgets ruta i bildpunkter { x, y, w, h }, vy = vägens överkant
const TEMA = {
  lindby: { kant: 'gras', hus: [0xe8705a, 0xfbeed2, 0xf2dca0] },
  hamn: { kant: 'vatten', hus: [0x6a8ea4, 0xfff8ec, 0xe8b878] },
  sno: { kant: 'sno', hus: [0x8c2636, 0xf0e4cc, 0x7c4a2a] },
  marknad: { kant: 'gras', hus: [0xf2b53a, 0xe8604c, 0x86c04a] },
  klock: { kant: 'gras', hus: [0xa46a3a, 0xd8d0c0, 0x5a90dc] },
  tunnel: { kant: 'berg', hus: [0x8a8278, 0xe8b878, 0x67a63e] },
  sol: { kant: 'sand', hus: [0xfff8ec, 0x6cc4e4, 0xf08a3c] },
  stor: { kant: 'sten', hus: [0xb0a898, 0x5a90dc, 0xe8705a] },
};
export function torgBild(tema, W, H, L, vy, platserBank) {
  return minns(`t${tema}.${W}.${H}.${L.x}.${L.y}.${L.w}.${L.h}.${vy}.${platserBank}`, () => {
    const { Pix, PAL, hash } = A(), T = TEMA[tema] || TEMA.lindby;
    let P = Pix(W, H);
    // marken runt om
    const kantFarg = { gras: PAL.gras, vatten: PAL.vatten, sno: [0xfff8ec, 0xf0e4cc, 0xd8e4ec, 0xb8c8d4, 0x98a8b8], sand: PAL.sand, berg: PAL.sten, sten: [0xc8bca8, 0xb0a490, 0x948a78, 0x786e60] }[T.kant];
    P.rect(0, 0, W, H, kantFarg[1]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const r = hash(x, y, 7); if (r < 0.04) P.px(x, y, kantFarg[0]); else if (r < 0.08) P.px(x, y, kantFarg[2]); }
    if (T.kant === 'vatten') for (let y = 4; y < H; y += 7) for (let x = (y * 3) % 11; x < W; x += 13) P.rect(x, y, 4, 1, PAL.vatten[0]);
    if (T.kant === 'gras' || T.kant === 'sand') for (let k = 0; k < W * H / 140; k++) { const x = Math.floor(hash(k, 1, 3) * W), y = Math.floor(hash(k, 2, 3) * H); P.px(x, y, k % 3 ? 0xfff8ec : 0xf6d050); }
    // trottoaren och vägen där bussarna kör
    P.rect(0, vy - 3, W, 3, PAL.sten[1]); P.rect(0, vy - 3, W, 1, PAL.sten[0]);
    P.rect(0, vy, W, 44, 0x6a625e); P.rect(0, vy, W, 1, 0x847a74);
    for (let x = 2; x < W; x += 12) P.rect(x, vy + 37, 6, 1, 0xf0e4cc);
    // trottoaren vid hållplatsen (där bänken står)
    const ty = vy + 44;
    P.rect(0, ty, W, L.y - ty, PAL.sten[1]); P.rect(0, ty, W, 1, PAL.sten[0]); P.rect(0, ty + 1, W, 1, PAL.sten[3]);
    for (let y = ty + 4; y < L.y - 2; y += 6) for (let x = (y % 12) / 2; x < W; x += 12) P.rect(x, y, 11, 1, PAL.sten[2]);
    // torget: kullersten i rutor, kantsten runt om
    P.rect(L.x - 3, L.y - 1, L.w + 6, L.h + 4, PAL.sten[3]); P.rect(L.x - 2, L.y - 1, L.w + 4, L.h + 3, PAL.sten[1]);
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const gx = x % 4, gy = (y + (Math.floor(x / 4) % 2) * 2) % 4, sten = gx === 0 || gy === 0;
      P.px(L.x + x, L.y + y, sten ? 0xa89c8c : hash(L.x + x >> 2, L.y + y >> 2, 9) < 0.5 ? 0xcabda8 : 0xd8ccb6);
    }
    for (let y = 0; y < L.h; y += RUTA) for (let x = 0; x < L.w; x += RUTA) P.px(L.x + x + 8, L.y + y + 8, 0xe8dcc6);
    // utgången från torget upp mot hållplatsen
    P.rect(L.x, L.y - 1, L.w, 1, 0xd8ccb6);
    const bg = P.canvas(); P = Pix(W, H);   // husen, skylten och lyktorna får sel-out-konturen
    // husen bakom vägen
    for (let x = -4, i = 0; x < W; i++) {
      const hw = 26 + Math.floor(hash(i, 5, 1) * 14), hh = 16 + Math.floor(hash(i, 6, 1) * 10), c = T.hus[i % 3], y0 = vy - 3 - hh;
      if (y0 + hh > 0) {
        P.rect(x, y0, hw, hh, c); P.rect(x, y0, 1, hh, A().mix(c, 0xffffff, 0.25)); P.rect(x + hw - 1, y0, 1, hh, A().mul(c, 0.8));
        P.rect(x - 1, y0 - 4, hw + 2, 4, PAL.tak[i % 2 ? 1 : 2]); P.rect(x - 1, y0 - 4, hw + 2, 1, PAL.tak[0]);
        for (let fx = x + 4; fx < x + hw - 6; fx += 8) { P.rect(fx, y0 + 4, 4, 5, 0x3e6a8a); P.rect(fx, y0 + 4, 4, 1, 0xa8e4f0); P.rect(fx - 1, y0 + 9, 6, 1, PAL.gras[2]); }
      }
      x += hw + 3;
    }
    // hållplatsskylten
    const sx = W - 14, sy = ty - 24;
    P.rect(sx + 3, sy + 8, 1, 22, PAL.sten[3]); P.ellips(sx + 3, sy + 5, 5, 5, 0xf2b53a); P.ellips(sx + 3, sy + 5, 4, 4, 0x3d6cb8);
    P.rect(sx + 1, sy + 3, 1, 5, 0xfff8ec); P.rect(sx + 5, sy + 3, 1, 5, 0xfff8ec); P.rect(sx + 2, sy + 5, 3, 1, 0xfff8ec);
    // lyktstolpar och blomlådor i hörnen (dekor)
    for (const [x, y] of [[L.x - 10, L.y + 6], [L.x + L.w + 3, L.y + 6]]) if (x > 2 && x < W - 8) { P.rect(x + 2, y, 1, 12, 0x443e3c); P.rect(x, y - 3, 5, 4, 0x443e3c); P.rect(x + 1, y - 2, 3, 2, 0xf6d050); }
    // parken runt torget: träd, buskar och blomrabatter (fyller gräset så att torget står i en liten stad)
    const SK = Pix(W, H), upptagen = [];
    const ledig = (x, y, w, h) => !upptagen.some(([a, b, c, d]) => x < a + c + 3 && x + w + 3 > a && y < b + d + 3 && y + h + 3 > b);
    const y0p = L.y + 10, y1p = H - 78;
    for (let k = 0; k < 160 && upptagen.length < 26; k++) {
      const typ = Math.floor(hash(k, 11, L.w + L.h) * 4), w = [14, 10, 16, 8][typ], h = [20, 9, 9, 7][typ];
      const x = Math.floor(hash(k, 12, L.w) * (W - w - 4)) + 2, y = Math.floor(y0p + hash(k, 13, L.h) * (y1p - y0p - h));
      if (x + w > L.x - 6 && x < L.x + L.w + 6 && y < L.y + L.h + 8) continue;   // inte på torget
      if (!ledig(x, y, w, h)) continue;
      upptagen.push([x, y, w, h]);
      SK.skugga(x + (w >> 1), y + h, (w >> 1) + 1, 2, 0.3);
      if (T.kant === 'vatten') {   // i hamnen: segelbåtar, bojar och ankor på vattnet
        if (typ === 0 || typ === 2) { P.rect(x + 1, y + 14, 12, 3, PAL.tra[2]); P.rect(x + 2, y + 17, 10, 2, PAL.tra[3]); P.rect(x + 1, y + 14, 12, 1, PAL.tra[1]); P.rect(x + 6, y + 2, 1, 12, PAL.tra[3]); for (let r = 0; r < 10; r++) P.rect(x + 7, y + 3 + r, 1 + (r >> 1), 1, r % 4 === 3 ? PAL.rod[1] : 0xfff8ec); }
        else if (typ === 1) { P.ellips(x + 4, y + 5, 3, 3, PAL.rod[1]); P.rect(x + 1, y + 4, 7, 2, 0xfff8ec); P.rect(x + 4, y, 1, 3, 0x443e3c); }
        else { P.ellips(x + 4, y + 4, 3, 2, 0xfff8ec); P.rect(x + 5, y + 1, 2, 2, PAL.gras[3]); P.rect(x + 7, y + 2, 1, 1, PAL.gul[2]); }
        continue;
      }
      if (typ === 0) {   // träd: stam och krona (gran i snön, palm vid stranden)
        if (T.kant === 'sno' || T.kant === 'berg') {
          P.rect(x + 6, y + 15, 2, 5, PAL.tra[3]);
          for (let r = 0; r < 15; r++) { const bw = 2 + Math.floor(r * 0.75); P.rect(x + 7 - (bw >> 1), y + r, bw, 1, r % 5 === 4 ? PAL.gras[4] : r < 3 ? PAL.gras[2] : PAL.gras[3]); }
          if (T.kant === 'sno') { P.rect(x + 6, y, 2, 2, 0xfff8ec); P.rect(x + 4, y + 5, 3, 1, 0xfff8ec); P.rect(x + 8, y + 10, 3, 1, 0xfff8ec); }
        } else if (T.kant === 'sand') {
          for (let r = 0; r < 12; r++) P.rect(x + 6 + (r > 8 ? 1 : 0), y + 8 + r, 2, 1, r % 3 ? PAL.tra[2] : PAL.tra[3]);
          P.rect(x + 1, y + 5, 12, 2, PAL.gras[2]); P.rect(x + 3, y + 3, 8, 2, PAL.gras[1]); P.rect(x, y + 7, 3, 2, PAL.gras[3]); P.rect(x + 11, y + 7, 3, 2, PAL.gras[3]); P.rect(x + 5, y + 7, 4, 2, PAL.tra[3]);
        } else {
          P.rect(x + 6, y + 14, 2, 6, PAL.tra[3]); P.rect(x + 6, y + 14, 1, 6, PAL.tra[2]);
          P.ellips(x + 7, y + 8, 7, 7, PAL.gras[3]); P.ellips(x + 6, y + 7, 6, 6, PAL.gras[2]); P.ellips(x + 5, y + 5, 3, 3, PAL.gras[1]); P.rect(x + 4, y + 3, 2, 1, PAL.gras[0]);
          if (hash(k, 14, 1) < 0.4) for (const [ax, ay] of [[3, 8], [9, 6], [7, 11]]) P.rect(x + ax, y + ay, 1, 1, PAL.rod[1]);
        }
      } else if (typ === 1) {   // buske eller sten
        if (T.kant === 'sten' || T.kant === 'berg') { P.ellips(x + 5, y + 5, 5, 4, PAL.sten[2]); P.ellips(x + 4, y + 4, 3, 2, PAL.sten[1]); P.rect(x + 3, y + 2, 2, 1, PAL.sten[0]); }
        else { P.ellips(x + 5, y + 5, 5, 4, PAL.gras[3]); P.ellips(x + 4, y + 4, 3, 3, PAL.gras[2]); P.rect(x + 3, y + 2, 2, 1, PAL.gras[1]); }
      } else if (typ === 2) {   // blomrabatt i träram
        P.rect(x, y + 3, w, 6, PAL.tra[2]); P.rect(x, y + 3, w, 1, PAL.tra[1]); P.rect(x + 1, y + 4, w - 2, 3, PAL.jord[3]);
        const bl = [PAL.rod[1], PAL.gul[1], 0xfff8ec, PAL.lila[1]];
        for (let i = 0; i < 5; i++) { const fx = x + 2 + i * 3; P.rect(fx, y + 2, 1, 2, PAL.gras[3]); P.rect(fx, y + 1, 2, 2, bl[(i + k) % 4]); }
      } else {   // liten parkbänk
        P.rect(x, y + 2, 8, 2, PAL.tra[1]); P.rect(x, y + 2, 8, 1, PAL.tra[0]); P.rect(x, y + 5, 8, 1, PAL.tra[2]); P.rect(x + 1, y + 6, 1, 1, 0x443e3c); P.rect(x + 6, y + 6, 1, 1, 0x443e3c);
      }
    }
    P.kontur(); bg.getContext('2d').drawImage(SK.canvas(), 0, 0); bg.getContext('2d').drawImage(P.canvas(), 0, 0);
    return bg;
  });
}

// ---------- hinder på torget (16×16 + utrymme för konturen) ----------
export function hinderBild(typ, n = 0, oppen = false) {
  return minns(`h${typ}.${n}.${oppen}`, () => {
    const { Pix, PAL } = A(), P = Pix(18, 20);
    if (typ === 'lykta') {
      P.skugga(9, 17, 5, 2); P.rect(7, 15, 5, 2, 0x443e3c); P.rect(8, 5, 3, 11, 0x4a4442); P.rect(8, 5, 1, 11, 0x6a625e);
      P.rect(5, 1, 9, 6, 0x443e3c); P.rect(6, 2, 7, 4, 0xf6d050); P.rect(6, 2, 3, 2, 0xfff0a0); P.rect(7, 0, 5, 1, 0x443e3c);
    } else if (typ === 'blom') {
      P.skugga(9, 16, 7, 2); P.rect(2, 9, 14, 7, PAL.tra[1]); P.rect(2, 9, 14, 1, PAL.tra[0]); P.rect(2, 15, 14, 1, PAL.tra[3]); P.rect(2, 12, 14, 1, PAL.tra[2]);
      P.rect(3, 5, 12, 4, PAL.gras[2]); P.rect(3, 5, 12, 1, PAL.gras[1]);
      for (const [x, y, c] of [[4, 4, PAL.rod[1]], [8, 3, PAL.gul[1]], [12, 4, 0xe0b8f0], [6, 6, 0xfff8ec], [11, 6, PAL.rod[0]]]) { P.rect(x, y, 2, 2, c); }
    } else if (typ === 'grind') {
      if (oppen) { P.rect(1, 3, 2, 14, 0x645e58); P.rect(15, 3, 2, 14, 0x645e58); }
      else {
        P.skugga(9, 17, 7, 2);
        P.rect(1, 3, 2, 14, 0x443e3c); P.rect(15, 3, 2, 14, 0x443e3c); P.rect(3, 5, 12, 1, 0x645e58); P.rect(3, 13, 12, 1, 0x645e58);
        for (let x = 4; x < 15; x += 3) P.rect(x, 5, 1, 9, 0x645e58);
        P.ellips(9, 9, 5, 4, 0xfff8ec); P.ellips(9, 9, 4, 3, 0xf2b53a);
      }
    } else if (typ === 'tunnel') {
      P.rect(0, 2, 18, 16, PAL.sten[2]); P.rect(0, 2, 18, 1, PAL.sten[1]);
      for (let y = 4; y < 17; y += 4) for (let x = (y % 8) / 2; x < 18; x += 6) P.rect(x, y, 5, 1, PAL.sten[3]);
      P.ellips(9, 14, 6, 9, 0x2a1c1e); P.rect(3, 14, 13, 4, 0x2a1c1e); P.ellips(9, 13, 4, 6, 0x3a2e2a);
    }
    if (typ !== 'tunnel') P.kontur();
    return P.canvas();
  });
}

// ---------- chauffören Molly (guiden), 20×24 ----------
export function molly(f = 0, glad = false) {
  return minns(`molly${f}${glad}`, () => {
    const { Pix } = A(), P = Pix(22, 26), H = HUD[1], B = RAMP.bla;
    P.rect(4, 14, 14, 10, B[2]); P.rect(4, 14, 1, 10, B[1]); P.rect(9, 15, 4, 8, 0xfff8ec); P.rect(10, 15, 2, 6, RAMP.rod[1]);   // kavaj och slips
    P.rect(5, 4, 12, 10, H[1]); P.rect(5, 4, 1, 10, H[0]); P.rect(16, 4, 1, 10, H[2]);
    P.rect(4, 7, 2, 7, 0x7c4a2a); P.rect(16, 7, 2, 7, 0x7c4a2a);                                                          // håret
    P.rect(3, 1, 16, 4, B[2]); P.rect(4, 0, 14, 2, B[1]); P.rect(3, 4, 17, 2, 0x2a1c1e); P.rect(9, 1, 4, 2, 0xf2b53a);     // mössan med märke
    const blink = f % 7 === 3;
    if (!blink) { P.rect(8, 8, 2, 2, 0x2a1c1e); P.rect(13, 8, 2, 2, 0x2a1c1e); P.px(8, 8, 0xfff8ec); P.px(13, 8, 0xfff8ec); } else { P.rect(8, 9, 2, 1, 0x2a1c1e); P.rect(13, 9, 2, 1, 0x2a1c1e); }
    P.rect(6, 10, 2, 1, 0xf49a8a); P.rect(15, 10, 2, 1, 0xf49a8a);
    if (glad) { P.rect(10, 11, 3, 1, 0x8c2636); P.px(9, 10, 0x8c2636); P.px(13, 10, 0x8c2636); } else P.rect(10, 11, 3, 1, 0x8c2636);
    if (f % 2) { P.rect(18, 9, 2, 6, B[2]); P.rect(18, 7, 3, 3, H[1]); }                                                  // vinkar
    P.kontur();
    return P.canvas();
  });
}
