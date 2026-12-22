// Pixelport runt parkeringen: asfalten med målade rutor, ringvägen som bilarna kör ut på, gatornas egna miljöer
// (stranden, hamnen, gamla stan, flygfältet, bergen), hindren, bommarna, tåget och katten Gus i reflexväst.
// Allt ritas med ARK.Pix i bildpunkter: platta ytor, ljus uppifrån vänster, sel-out runt föremål, ingen kontur på mark.
const A = () => window.ARK;
const CACHE = new Map();
const minns = (k, f) => { if (!CACHE.has(k)) CACHE.set(k, f()); return CACHE.get(k); };

export const ASFALT = [0x9c9188, 0x887d74, 0x766b63, 0x5e544e];
const VAG = [0x7a7068, 0x6a6058, 0x585049];
const KANT = [0xe8e0d0, 0xc8bea8, 0x9c9282];
const FARG = { rod: 0xe8604c, bla: 0x5a90dc, gul: 0xf6d050, gron: 0x86c04a, lila: 0xa874d0, orange: 0xf08a3c };

// ---------- markytor (sömlösa, utan kontur) ----------
function mark(P, x0, y0, w, h, tema, seed) {
  const { hash, PAL } = A();
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const r = hash(x, y, seed);
    let c;
    if (tema === 'strand') c = r < 0.03 ? PAL.sand[2] : r < 0.06 ? PAL.sand[0] : PAL.sand[1];
    else if (tema === 'gamla') { const bx = (x + ((y >> 3) & 1) * 4) & 7, by = y & 7; c = bx === 0 || by === 0 ? PAL.sten[3] : by === 1 || bx === 1 ? PAL.sten[1] : PAL.sten[2]; }
    else if (tema === 'hamn') { const by = y % 6; c = by === 0 ? PAL.tra[3] : by === 1 ? PAL.tra[0] : (x + (y / 6 | 0) * 11) % 23 === 0 ? PAL.tra[3] : PAL.tra[1]; }
    else c = r < 0.035 ? PAL.gras[0] : r < 0.07 ? PAL.gras[3] : r < 0.075 ? 0xfff8ec : r < 0.08 ? PAL.gul[1] : PAL.gras[2];
    P.px(x, y, c);
  }
}
function vatten(P, x0, y0, w, h, seed) {
  const { hash, PAL } = A();
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const r = hash(x >> 2, y, seed + 3);
    P.px(x, y, r < 0.05 ? PAL.vatten[0] : y - y0 > h * 0.6 ? PAL.vatten[3] : PAL.vatten[2]);
  }
}

// ---------- föremål i miljön (egen Pix med kontur, ritas in i scenen) ----------
// föremålen ritas färdiga (med kontur och halvgenomskinlig markskugga) som egna canvas och läggs på scenen sist
function med(w, h, rita, skugga = true) {
  const { Pix } = A(), Q = Pix(w, h);
  rita(Q); Q.kontur();
  if (skugga) { const S = Pix(w, h); S.skugga(w / 2, h - 3, Math.max(2, w / 2 - 2), 2, 0.26); const c = S.canvas(); c.getContext('2d').drawImage(Q.canvas(), 0, 0); c.w = w; c.h = h; return c; }
  const c = Q.canvas(); c.w = w; c.h = h; return c;
}
export const PROP = {
  palm: () => minns('palm', () => med(20, 28, (Q) => {
    const { PAL } = A();
    for (let y = 9; y < 26; y++) { const x = 9 + Math.round(Math.sin(y / 5) * 1.5); Q.rect(x, y, 2, 1, (y & 1) ? PAL.tra[2] : PAL.tra[1]); Q.px(x, y, PAL.tra[1]); }
    const blad = [[-8, 2], [8, 2], [-6, -2], [6, -2], [0, -4]];
    for (const [dx, dy] of blad) for (let i = 0; i <= 8; i++) { const x = 10 + Math.round(dx * i / 8), y = 9 + Math.round(dy * i / 8 + (i * i) / 22); Q.rect(x, y, 2, 2, i < 4 ? PAL.gras[1] : PAL.gras[2]); Q.px(x, y, PAL.gras[0]); }
    Q.rect(9, 9, 3, 2, PAL.jord[3]); Q.px(9, 9, PAL.jord[1]);
  })),
  kiosk: () => minns('kiosk', () => med(28, 26, (Q) => {
    const { PAL } = A();
    Q.rect(3, 11, 22, 12, PAL.tra[1]); Q.rect(3, 11, 22, 1, PAL.tra[0]); Q.rect(3, 22, 22, 1, PAL.tra[3]);
    for (let x = 4; x < 24; x += 4) Q.rect(x, 12, 1, 10, PAL.tra[2]);
    Q.rect(7, 14, 14, 5, PAL.vatten[0]); Q.rect(7, 18, 14, 1, PAL.tra[3]);
    for (let x = 1; x < 27; x++) { const c = ((x - 1) >> 2) & 1 ? 0xfff8ec : PAL.rod[1]; Q.rect(x, 4, 1, 6, c); Q.px(x, 10, (x & 1) ? c : -1); }
    Q.rect(1, 4, 26, 1, PAL.rod[0]);
    Q.rect(11, 1, 6, 3, PAL.gul[1]); Q.px(12, 1, PAL.gul[0]);
  })),
  parasoll: () => minns('parasoll', () => med(18, 18, (Q) => {
    const { PAL } = A();
    Q.rect(8, 8, 2, 8, PAL.tra[2]);
    Q.ellips(9, 7, 8, 5, PAL.bla[1]); for (let x = 1; x < 17; x += 4) Q.rect(x, 3, 2, 9, 0xfff8ec, 0.9);
    Q.ellips(7, 5, 3, 2, PAL.bla[0]);
  })),
  fyr: () => minns('fyr', () => med(18, 44, (Q) => {
    const { PAL } = A();
    for (let y = 10; y < 40; y++) { const w = 8 + Math.floor((y - 10) / 6); const c = ((y - 10) / 6 | 0) % 2 ? 0xfff8ec : PAL.rod[1]; Q.rect(9 - (w >> 1), y, w, 1, c); Q.px(9 - (w >> 1), y, ((y - 10) / 6 | 0) % 2 ? 0xfff8ec : PAL.rod[0]); }
    Q.rect(5, 6, 8, 4, PAL.gul[0]); Q.rect(5, 6, 8, 1, 0xfff8ec); Q.rect(4, 4, 10, 2, PAL.tak[2]); Q.rect(7, 2, 4, 2, PAL.tak[3]);
    Q.rect(4, 10, 10, 1, PAL.sten[3]);
  })),
  bat: () => minns('bat', () => med(26, 14, (Q) => {
    const { PAL } = A();
    for (let x = 1; x < 25; x++) { const t = Math.min(x, 24 - x); Q.rect(x, 6 - Math.min(2, t >> 1), 1, 4 + Math.min(2, t >> 1), x < 22 ? 0xfff8ec : PAL.sten[1]); }
    Q.rect(3, 9, 20, 2, PAL.bla[2]); Q.rect(9, 2, 7, 4, PAL.tra[1]); Q.rect(10, 3, 5, 1, PAL.vatten[0]);
  }, false)),
  pollare: () => minns('pollare', () => med(8, 10, (Q) => { const { PAL } = A(); Q.rect(2, 2, 4, 6, PAL.sten[3]); Q.rect(1, 1, 6, 2, PAL.sten[2]); Q.px(2, 1, PAL.sten[0]); })),
  hus: (k) => minns('hus' + k, () => med(30, 30, (Q) => {
    const { PAL } = A(), vagg = [[0xfff0c8, 0xe8d4a0], [0xffd0b0, 0xe8a888], [0xd8e8ff, 0xb0c4e0]][k % 3];
    Q.rect(3, 12, 24, 15, vagg[0]); Q.rect(3, 12, 1, 15, 0xfff8ec); Q.rect(26, 12, 1, 15, vagg[1]);
    for (let y = 0; y < 11; y++) Q.rect(2 + (10 - y) * 0 , 2 + y, 26, 1, y % 3 === 0 ? PAL.tak[0] : y % 3 === 1 ? PAL.tak[1] : PAL.tak[2]);
    Q.rect(2, 12, 26, 1, PAL.tak[3]);
    for (const x of [6, 19]) { Q.rect(x, 15, 5, 5, PAL.vatten[0]); Q.rect(x, 15, 5, 1, PAL.tra[3]); Q.px(x + 2, 17, PAL.tra[3]); Q.rect(x - 1, 20, 7, 2, PAL.tra[1]); Q.px(x, 20, PAL.rod[1]); Q.px(x + 3, 20, PAL.gul[1]); }
    Q.rect(13, 19, 4, 8, PAL.tra[2]); Q.px(16, 23, PAL.gul[1]);
    Q.rect(21, 3, 3, 5, PAL.sten[2]);
  })),
  tall: () => minns('tall', () => med(18, 26, (Q) => {
    const { PAL } = A();
    Q.rect(8, 19, 2, 5, PAL.tra[3]);
    for (let i = 0; i < 3; i++) for (let y = 0; y < 8; y++) { const w = 2 + y + i; Q.rect(9 - (w >> 1), 2 + i * 6 + y, w, 1, y < 2 ? PAL.gras[2] : PAL.gras[3]); Q.px(9 - (w >> 1), 2 + i * 6 + y, PAL.gras[1]); }
  })),
  sten: () => minns('stenblock', () => med(14, 10, (Q) => { const { PAL } = A(); Q.ellips(7, 5, 6, 3, PAL.sten[2]); Q.ellips(5, 4, 3, 2, PAL.sten[1]); Q.px(4, 3, PAL.sten[0]); })),
  hangar: () => minns('hangar', () => med(40, 28, (Q) => {
    const { PAL } = A();
    for (let y = 2; y < 26; y++) { const t = y < 10 ? Math.round(Math.sqrt(64 - (10 - y) * (10 - y)) * 2.4) : 19; Q.rect(20 - t, y, t * 2, 1, y % 3 ? PAL.skiffer[1] : PAL.skiffer[0]); }
    Q.rect(12, 14, 16, 12, PAL.skiffer[3]); for (let x = 13; x < 28; x += 3) Q.rect(x, 14, 1, 12, PAL.skiffer[2]);
  })),
  vimpel: () => minns('vimpel', () => med(16, 22, (Q) => { const { PAL } = A(); Q.rect(3, 4, 1, 16, PAL.sten[2]); for (let i = 0; i < 10; i++) Q.rect(4 + i, 4 + (i >> 2), 1, 4 - (i >> 2), (i >> 1) & 1 ? 0xfff8ec : PAL.rod[1]); })),
  skylt: () => minns('skylt-utfart', () => med(24, 22, (Q) => {
    const { PAL } = A();
    Q.rect(11, 12, 2, 9, PAL.sten[2]);
    Q.rect(1, 1, 22, 12, PAL.gras[3]); Q.rect(2, 2, 20, 10, PAL.gras[2]); Q.rect(1, 1, 22, 1, PAL.gras[1]);
    for (let i = 0; i < 5; i++) Q.rect(6 + i, 7 - i, 1, 1 + 2 * i > 9 ? 9 : 1, 0xfff8ec);
    Q.rect(6, 6, 12, 2, 0xfff8ec); for (let i = 0; i < 4; i++) Q.rect(14 + i, 3 + i, 1, 7 - 2 * i, 0xfff8ec);
  })),
};

// ---------- hindren på parkeringen ----------
export function hinderBild(typ, c) {
  return minns(`hinder${typ}${c}`, () => med(c, c, (Q) => {
    const { PAL } = A(), m = c >> 1;
    if (typ === 'kon') {
      for (let y = 0; y < c - 8; y++) { const w = 2 + Math.floor((y * (c - 10)) / (c - 8)); Q.rect(m - (w >> 1), 3 + y, w, 1, ((y / 3) | 0) % 2 ? 0xfff8ec : PAL.rod[1]); Q.px(m - (w >> 1), 3 + y, ((y / 3) | 0) % 2 ? 0xfff8ec : PAL.rod[0]); }
      Q.rect(4, c - 5, c - 8, 2, PAL.rod[2]);
    } else {
      Q.rect(3, 8, c - 6, c - 12, PAL.tra[1]); Q.rect(3, 8, c - 6, 1, PAL.tra[0]); Q.rect(3, c - 5, c - 6, 1, PAL.tra[3]);
      for (let i = 0; i < 4; i++) { const x = 5 + ((i * (c - 10)) / 3) | 0, y = 5 + (i & 1) * 2; Q.ellips(x, y, 2, 2, PAL.gras[2]); Q.px(x - 1, y - 1, PAL.gras[0]); Q.px(x, y - 2, [PAL.rod[1], PAL.gul[1], 0xfff8ec, PAL.lila[1]][i]); }
    }
  }));
}
// bommen: en randig arm över rutan, i nyckelbilens färg. Öppen = armen uppfälld åt sidan
export function bomBild(farg, c, oppen) {
  return minns(`bom${farg}${c}${oppen}`, () => med(c, c, (Q) => {
    const { PAL } = A(), f = FARG[farg] || PAL.rod[1];
    Q.rect(2, 2, 4, 4, PAL.sten[2]); Q.px(2, 2, PAL.sten[0]); Q.rect(3, 3, 2, 2, f);
    if (oppen) { for (let y = 6; y < c - 3; y++) Q.rect(3, y, 2, 1, ((y >> 2) & 1) ? 0xfff8ec : f); }
    else { for (let x = 6; x < c - 2; x++) Q.rect(x, 3, 1, 2, ((x >> 2) & 1) ? 0xfff8ec : f); Q.rect(c - 5, 2, 3, 4, f); }
    // en liten nyckelsymbol i färgen så att det syns vilken bil som öppnar
    if (!oppen) { Q.ellips(c >> 1, (c >> 1) + 3, 3, 3, f); Q.ellips(c >> 1, (c >> 1) + 3, 1, 1, 0xfff8ec); Q.rect((c >> 1) - 1, (c >> 1) + 6, 2, 4, f); }
  }, false));
}
// tåget över en hel rad: lok + vagnar
export function tagBild(w, c) {
  return minns(`tag${w}${c}`, () => med(w, c, (Q) => {
    const { PAL } = A(), h = c - 6;
    Q.rect(0, 3 + h - 2, w, 2, PAL.tra[3]);
    for (let x = 0, i = 0; x < w - 2; x += c * 2, i++) {
      const bw = Math.min(c * 2 - 3, w - x - 1);
      const col = i === 0 ? [0x86c04a, 0x4c8a36] : [[PAL.bla[1], PAL.bla[2]], [PAL.gul[1], PAL.gul[2]], [PAL.rod[1], PAL.rod[2]]][i % 3];
      Q.rect(x + 1, 3, bw, h, col[0]); Q.rect(x + 1, 3, bw, 1, 0xfff8ec); Q.rect(x + 1, 3 + h - 1, bw, 1, col[1]);
      if (i === 0) { Q.rect(x + 3, 5, 5, h - 4, PAL.vatten[0]); Q.rect(x + bw - 4, 1, 3, 3, PAL.sten[3]); }
      else for (let k = x + 4; k < x + bw - 3; k += 5) Q.rect(k, 5, 3, h - 5, PAL.vatten[1]);
    }
  }));
}

// ---------- katten Gus i reflexväst (17 × 18), två bilder: vinkar ----------
export function gus(bildnr = 0, glad = false) {
  return minns(`gus${bildnr}${glad}`, () => med(19, 20, (Q) => {
    const { PAL } = A(), PAL_K = [0xf6c890, 0xe8a05c, 0xc07a3c, 0x8c5228];
    Q.ellips(9, 15, 5, 4, PAL_K[1]); Q.rect(4, 15, 2, 1, PAL_K[0]);                     // kroppen
    Q.rect(5, 12, 9, 6, PAL.gul[1]); Q.rect(5, 14, 9, 1, 0xfff8ec); Q.rect(5, 16, 9, 1, PAL.gul[2]);   // reflexvästen
    Q.rect(5, 12, 1, 6, PAL.gul[0]);
    Q.ellips(9, 7, 5, 4, PAL_K[1]); Q.ellips(8, 6, 3, 2, PAL_K[0]);                    // huvudet
    Q.rect(4, 2, 2, 3, PAL_K[1]); Q.px(4, 1, PAL_K[2]); Q.rect(12, 2, 2, 3, PAL_K[1]); Q.px(13, 1, PAL_K[2]); Q.px(5, 3, PAL.rod[0]); Q.px(12, 3, PAL.rod[0]);
    for (const x of [7, 11]) { Q.rect(x, 6, 1, 2, 0x2a1c1e); if (!glad) Q.px(x, 6, 0xfff8ec); }
    if (glad) { Q.px(6, 7, 0x2a1c1e); Q.px(8, 7, 0x2a1c1e); Q.px(10, 7, 0x2a1c1e); Q.px(12, 7, 0x2a1c1e); }
    Q.px(9, 8, PAL.rod[1]); Q.px(6, 9, PAL.rod[0]); Q.px(12, 9, PAL.rod[0]);
    Q.rect(4, 6, 1, 1, PAL_K[2]); Q.rect(14, 6, 1, 1, PAL_K[2]);
    Q.rect(15, 14, 3, 2, PAL_K[1]); Q.px(17, 13, PAL_K[2]);                             // svansen
    // armen: nere eller vinkande
    if (bildnr === 0) { Q.rect(14, 8, 2, 5, PAL_K[1]); Q.px(15, 7, PAL_K[0]); } else { Q.rect(15, 6, 2, 5, PAL_K[1]); Q.rect(16, 4, 2, 2, PAL_K[0]); }
    Q.rect(3, 12, 2, 4, PAL_K[1]);
  }));
}

// ---------- hela scenen bakom en bana ----------
// L = { x, y, w, h } är parkeringen i bildpunkter, c rutstorleken, r ringvägens bredd
export function scen(tema, W, H, L, c, r, seed = 1) {
  return minns(`scen${tema}${W}${H}${L.x},${L.y},${L.w},${L.h}${c}${seed}`, () => {
    const { Pix, PAL, rng } = A(), P = Pix(W, H), rnd = rng(seed);
    const grund = tema === 'flyg' || tema === 'berg' ? 'gras' : tema;
    mark(P, 0, 0, W, H, grund, seed);
    if (tema === 'strand') vatten(P, 0, 0, W, Math.max(0, L.y - r - 22), seed);
    if (tema === 'hamn') { vatten(P, 0, L.y + L.h + r + 18, W, H, seed); }
    if (tema === 'flyg') {                                                            // landningsbanan nere
      const y0 = L.y + L.h + r + 20;
      P.rect(0, y0, W, 22, PAL.sten[3]); P.rect(0, y0, W, 1, PAL.sten[2]);
      for (let x = 4; x < W; x += 16) P.rect(x, y0 + 10, 8, 2, 0xfff8ec);
    }
    // ringvägen med trottoarkant och mittlinje
    const rx = L.x - r, ry = L.y - r, rw = L.w + 2 * r, rh = L.h + 2 * r;
    P.rect(rx - 2, ry - 2, rw + 4, rh + 4, KANT[1]); P.rect(rx - 2, ry - 2, rw + 4, 1, KANT[0]); P.rect(rx - 2, ry - 2, 1, rh + 4, KANT[0]);
    P.rect(rx - 1, ry + rh + 1, rw + 2, 1, KANT[2]);
    P.rect(rx, ry, rw, rh, VAG[1]);
    for (let x = rx + 3; x < rx + rw - 3; x += 6) { P.rect(x, ry + (r >> 1) - 1, 3, 1, PAL.gul[1]); P.rect(x, ry + rh - (r >> 1), 3, 1, PAL.gul[1]); }
    for (let y = ry + 3; y < ry + rh - 3; y += 6) { P.rect(rx + (r >> 1) - 1, y, 1, 3, PAL.gul[1]); P.rect(rx + rw - (r >> 1), y, 1, 3, PAL.gul[1]); }
    // själva parkeringen: varm asfalt, målade rutor och en kantlinje
    P.rect(L.x, L.y, L.w, L.h, ASFALT[1]);
    for (let y = L.y; y < L.y + L.h; y++) for (let x = L.x; x < L.x + L.w; x++) { const h = A().hash(x, y, 77); if (h < 0.02) P.px(x, y, ASFALT[2]); else if (h < 0.03) P.px(x, y, ASFALT[0]); }
    for (let x = L.x; x <= L.x + L.w; x += c) for (let y = L.y; y <= L.y + L.h; y += c) {
      for (let k = -2; k <= 2; k++) { P.px(x + k - (x === L.x + L.w ? 1 : 0), y - (y === L.y + L.h ? 1 : 0), PAL.vitt[1]); P.px(x - (x === L.x + L.w ? 1 : 0), y + k - (y === L.y + L.h ? 1 : 0), PAL.vitt[1]); }
    }
    P.rect(L.x, L.y, L.w, 1, PAL.vitt[0]); P.rect(L.x, L.y + L.h - 1, L.w, 1, PAL.vitt[2]); P.rect(L.x, L.y, 1, L.h, PAL.vitt[0]); P.rect(L.x + L.w - 1, L.y, 1, L.h, PAL.vitt[2]);
    // miljöns föremål ovanför och under ringvägen
    const lista = {
      strand: [PROP.palm, PROP.parasoll, PROP.kiosk, PROP.palm, PROP.parasoll],
      hamn: [PROP.fyr, PROP.pollare, PROP.bat, PROP.pollare, PROP.kiosk],
      gamla: [() => PROP.hus(0), () => PROP.hus(1), () => PROP.hus(2), PROP.parasoll],
      flyg: [PROP.hangar, PROP.vimpel, PROP.sten, PROP.tall],
      berg: [PROP.tall, PROP.sten, PROP.tall, PROP.tall, PROP.sten],
    }[tema] || [PROP.palm];
    const pa = [], stamp = (_, Q, x, y) => pa.push([Q, x, y]);
    const zon = [[0, Math.max(0, ry - 2 - 6), ry - 4], [ry + rh + 4, H, H]];
    for (const [y0, y1] of zon) {
      if (y1 - y0 < 14) continue;
      let x = 2 + Math.floor(rnd() * 10);
      while (x < W - 10) {
        const Q = lista[Math.floor(rnd() * lista.length)]();
        const y = y0 === 0 ? Math.max(0, y1 - Q.h - Math.floor(rnd() * Math.max(1, y1 - Q.h - 2))) : y0 + 2 + Math.floor(rnd() * Math.max(1, Math.min(30, y1 - y0 - Q.h - 2)));
        if (tema === 'hamn' && y0 > 0 && Q === PROP.bat()) { x += Q.w + 6; continue; }
        if (x + Q.w <= W) stamp(P, Q, x, y);
        x += Q.w + 4 + Math.floor(rnd() * 14);
      }
    }
    if (tema === 'hamn') { const b = PROP.bat(); stamp(P, b, 10 + Math.floor(rnd() * Math.max(1, W - 40)), Math.min(H - b.h - 2, L.y + L.h + r + 26)); }
    // utfartsskyltar vid ringvägen
    const s = PROP.skylt();
    stamp(P, s, rx + rw - s.w - 4, Math.max(0, ry - s.h - 3));
    const ut = P.canvas(), ug = ut.getContext('2d');
    for (const [Q, x, y] of pa) ug.drawImage(Q, x, y);
    return ut;
  });
}

// ---------- stadskartan på startskärmen: fem band nerifrån och upp, en väg som slingrar mellan gatorna ----------
export function kartNoder(W, H) {
  const xs = [0.3, 0.7, 0.32, 0.68, 0.5];
  return xs.map((x, i) => [Math.round(x * W), Math.round(H - (i + 0.5) * (H / 5))]);
}
export function kartaBild(W, H) {
  return minns(`karta${W}x${H}`, () => {
    const { Pix, PAL } = A(), P = Pix(W, H), band = H / 5, pa = [];
    const teman = ['strand', 'hamn', 'gamla', 'flyg', 'berg'];
    teman.forEach((t, i) => {
      const y1 = Math.round(H - i * band), y0 = Math.round(H - (i + 1) * band);
      mark(P, 0, y0, W, y1 - y0, t === 'flyg' || t === 'berg' ? 'gras' : t, 11 + i);
      if (t === 'strand') vatten(P, 0, y0 + Math.round(band * 0.55), Math.round(W * 0.18), y1 - y0, 4);
      if (t === 'hamn') vatten(P, Math.round(W * 0.84), y0, W, y1 - y0, 5);
      if (t === 'flyg') { P.rect(0, y0 + 6, W, 10, PAL.sten[3]); for (let x = 4; x < W; x += 14) P.rect(x, y0 + 10, 7, 2, 0xfff8ec); }
      if (t === 'berg') for (let k = 0; k < 4; k++) { const cx = 10 + k * Math.round(W / 4), top = y0 + 2; for (let y = 0; y < 18; y++) P.rect(cx - y, top + y, 2 * y + 1, 1, y < 4 ? 0xfff8ec : y < 10 ? PAL.sten[2] : PAL.sten[3]); }
    });
    // vägen mellan noderna
    const N = kartNoder(W, H - 14);
    for (let i = 0; i < N.length - 1; i++) {
      const [x0, y0] = N[i], [x1, y1] = N[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let k = 0; k <= n; k++) { const t = k / n, e = t * t * (3 - 2 * t), x = Math.round(x0 + (x1 - x0) * e), y = Math.round(y0 + (y1 - y0) * t); P.rect(x - 5, y - 5, 11, 11, KANT[1]); }
      for (let k = 0; k <= n; k++) { const t = k / n, e = t * t * (3 - 2 * t), x = Math.round(x0 + (x1 - x0) * e), y = Math.round(y0 + (y1 - y0) * t); P.rect(x - 4, y - 4, 9, 9, VAG[1]); if (k % 6 < 3) P.px(x, y, PAL.gul[1]); }
    }
    // föremål per band (utanför vägen)
    const props = [[PROP.palm, PROP.parasoll, PROP.kiosk], [PROP.fyr, PROP.pollare, PROP.bat], [() => PROP.hus(0), () => PROP.hus(1), () => PROP.hus(2)], [PROP.hangar, PROP.vimpel], [PROP.tall, PROP.tall, PROP.sten]];
    props.forEach((lista, i) => {
      const yb = Math.round(H - 14 - (i + 1) * (H - 14) / 5), nx = N[i][0];
      lista.forEach((f, k) => {
        const Q = f(), vanster = nx > W / 2, x = vanster ? 4 + k * (Q.w + 2) : W - 4 - (k + 1) * (Q.w + 2);
        if (x < 0 || x + Q.w > W) return;
        pa.push([Q, x, Math.max(yb, Math.round(yb + band - Q.h - 3 - (k % 2) * 6))]);
      });
    });
    const ut = P.canvas(), ug = ut.getContext('2d');
    for (const [Q, x, y] of pa.sort((a, b) => a[2] + a[0].h - b[2] - b[0].h)) ug.drawImage(Q, x, y);
    return ut;
  });
}

// ---------- garaget: spelarens egen parkering, som växer med uppgraderingarna ----------
export function garageBild(W, H, upp, gata) {
  const key = `gar${W}x${H}${JSON.stringify(upp)}${gata}`;
  return minns(key, () => {
    const { Pix, PAL, rng } = A(), P = Pix(W, H), rnd = rng(5), pa = [];
    mark(P, 0, 0, W, H, 'gras', 21);
    const platser = 6 + gata * 2, kol = Math.min(platser, 8), rader = Math.ceil(platser / kol);
    const bw = Math.min(20, Math.floor((W - 24) / kol)), lx = Math.round((W - kol * bw) / 2) - 2, ly = 22, lh = rader * 30 + 16;
    P.rect(lx - 6, ly - 6, kol * bw + 12, lh + 12, KANT[1]);
    P.rect(lx - 4, ly - 4, kol * bw + 8, lh + 8, ASFALT[1]);
    const linje = (upp.linjer || 0) ? [PAL.vitt[0], 0xfff0a0, 0xfff8ec][Math.min(2, upp.linjer - 1)] : PAL.vitt[2];
    for (let r = 0; r < rader; r++) for (let k = 0; k <= kol; k++) P.rect(lx + k * bw, ly + r * (30 + 16), 1, 24, linje);
    if ((upp.linjer || 0) >= 2) for (let r = 0; r < rader; r++) for (let k = 0; k < kol; k++) P.rect(lx + k * bw + (bw >> 1) - 1, ly + r * 46 + 18, 3, 3, PAL.vitt[1]);
    // in- och utfart med bom
    P.rect(W - 18, ly + lh - 8, 18, 12, VAG[1]); P.rect(W - 16, ly + lh - 3, 14, 1, PAL.gul[1]);
    // solcellstaket över första raden
    const tak = upp.tak || 0;
    // parkerade bilar: fler ju högre avgifterna
    let n = Math.min(platser, 2 + Object.values(upp).reduce((s, v) => s + v, 0));
    const farger = ['rod', 'bla', 'gul', 'gron', 'lila', 'orange'];
    for (let i = 0; i < platser && n > 0; i++) {
      if (rnd() < 0.25) continue;
      n--;
      const r = Math.floor(i / kol), k = i % kol;
      pa.push(['bil', { typ: i % 5 === 3 ? 'taxi' : 'bil', farg: farger[Math.floor(rnd() * 6)], len: 2, dir: r % 2 ? 0 : 2, x: 0, y: 0 }, lx + k * bw + ((bw - 16) >> 1) - 2, ly + r * 46 - 3]);
    }
    if (tak) for (let k = 0; k < kol; k++) { P.rect(lx + k * bw + 1, ly - 2, bw - 2, 10 + tak * 3, PAL.skiffer[2]); for (let y = 0; y < 10 + tak * 3; y += 3) P.rect(lx + k * bw + 1, ly - 2 + y, bw - 2, 1, PAL.skiffer[0]); }
    // blomlådor längs kanten
    for (let i = 0; i < (upp.blommor || 0) * 3; i++) pa.push(['blom', null, 4 + (i % 3) * 14 + (i >= 3 ? 0 : 0), 4 + Math.floor(i / 3) * 16 + (i % 2) * 2]);
    for (let i = 0; i < (upp.lyktor || 0) * 2; i++) pa.push(['lykta', null, lx - 10 + i * Math.round((kol * bw + 12) / Math.max(1, (upp.lyktor || 0) * 2 - 1)), ly + lh + 2]);
    if (upp.automat) pa.push(['automat', null, W - 28, ly + lh - 24]);
    if (upp.kiosk) pa.push(['kiosk', null, 2, ly + lh - 18]);
    if (upp.laddare) for (let i = 0; i < upp.laddare * 2; i++) pa.push(['ladd', null, lx + i * bw + 2, ly + lh - 14]);
    const ut = P.canvas(), ug = ut.getContext('2d');
    for (const [typ, f, x, y] of pa) {
      if (typ === 'bil') continue;
      const Q = typ === 'blom' ? hinderBild('blomlada', 16) : typ === 'lykta' ? lykta() : typ === 'automat' ? automat() : typ === 'kiosk' ? PROP.kiosk() : laddare();
      ug.drawImage(Q, x, y);
    }
    ut.bilar = pa.filter((p) => p[0] === 'bil').map((p) => ({ f: p[1], x: p[2], y: p[3] }));
    return ut;
  });
}
const lykta = () => minns('lykta', () => med(8, 22, (Q) => { const { PAL } = A(); Q.rect(3, 6, 2, 14, PAL.sten[3]); Q.rect(1, 1, 6, 5, PAL.sten[3]); Q.rect(2, 2, 4, 3, PAL.gul[0]); Q.px(2, 2, 0xfff8ec); }));
const automat = () => minns('automat', () => med(14, 22, (Q) => { const { PAL } = A(); Q.rect(2, 2, 10, 18, PAL.bla[2]); Q.rect(2, 2, 10, 1, PAL.bla[1]); Q.rect(4, 4, 6, 4, PAL.vatten[0]); Q.rect(4, 10, 6, 1, 0x2a1c1e); Q.rect(4, 13, 2, 2, PAL.gul[1]); Q.rect(7, 13, 2, 2, PAL.rod[1]); }));
const laddare = () => minns('laddare', () => med(8, 14, (Q) => { const { PAL } = A(); Q.rect(2, 2, 4, 10, PAL.gras[3]); Q.rect(2, 2, 4, 1, PAL.gras[1]); Q.px(3, 5, PAL.gul[0]); Q.px(4, 6, PAL.gul[0]); Q.px(3, 7, PAL.gul[0]); }));
