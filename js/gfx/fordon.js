// Fordonen ovanifrån i Drömgården-stilen: platta färgfält, ljus uppifrån vänster, sel-out-kontur och markskugga.
// Varje fordon ritas först «framåt uppåt» i egna koordinater (u tvärs över, v längs med, v = 0 är fronten) och
// läggs sedan i rätt riktning. Ljuset sätts EFTER vridningen (ljus kant uppe/vänster, skugga nere/höger), så att
// ljuset alltid kommer uppifrån vänster oavsett åt vilket håll bilen pekar. Bilden cachas per utseende.
const A = () => window.ARK;
const CACHE = new Map();

export const FARG = {
  rod: [0xff9a84, 0xe8604c, 0xc23e3a, 0x8c2636],
  bla: [0xb8d8ff, 0x5a90dc, 0x3d6cb8, 0x284a88],
  gul: [0xfff0a0, 0xf6d050, 0xd8a030, 0xa87020],
  gron: [0xc8e87a, 0x86c04a, 0x4c8a36, 0x386c2e],
  lila: [0xe0b8f0, 0xa874d0, 0x7a4ca8, 0x52307c],
  orange: [0xffc890, 0xf08a3c, 0xc8642a, 0x8c4020],
  vit: [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xa89880],
  rosa: [0xffd0dc, 0xf49ab4, 0xd06888, 0x9c4462],
  mork: [0x8a8278, 0x645e58, 0x443e3c, 0x2e2826],
};
const GLAS = [0xd8f0ff, 0x8cb0c0, 0x4e6e86];
const KROM = [0xfff8ec, 0xd8d0c0, 0x8a8278];
const DACK = 0x3a302e;

// mask + färger i egna koordinater: ritfunktionen får s(u, v, färg) och fyller ett W×L-fält
function ritaKanon(typ, W, L, f, vet) {
  const R = FARG[f.farg] || FARG.rod, bild = new Int32Array(W * L).fill(-1);
  const s = (u, v, c) => { u |= 0; v |= 0; if (u >= 0 && v >= 0 && u < W && v < L) bild[v * W + u] = c; };
  const fyll = (u0, v0, w, h, c) => { for (let v = v0; v < v0 + h; v++) for (let u = u0; u < u0 + w; u++) s(u, v, c); };
  const kropp = (u0, v0, w, h, c, hörn = 2) => {
    for (let v = v0; v < v0 + h; v++) for (let u = u0; u < u0 + w; u++) {
      const dv = Math.min(v - v0, v0 + h - 1 - v), du = Math.min(u - u0, u0 + w - 1 - u);
      if (dv + du < hörn) continue;
      s(u, v, c);
    }
  };
  const pil = (v0, dubbel, c = 0xfff8ec) => {
    const m = (W / 2) | 0, h = Math.max(3, Math.min(5, ((W - 4) / 2) | 0));
    for (let i = 0; i < h; i++) for (let u = m - i; u <= m + i - (W % 2 ? 0 : 1); u++) s(u, v0 + i, c);
    fyll(m - 1, v0 + h, W % 2 ? 3 : 2, h - 1, c);
    if (dubbel) { const b = v0 + 2 * h - 1 + h; for (let i = 0; i < h; i++) for (let u = m - i; u <= m + i - (W % 2 ? 0 : 1); u++) s(u, b - i, c); }
  };
  // hjulen tittar fram på sidorna
  const hjul = (v) => { fyll(0, v, 1, 3, DACK); fyll(W - 1, v, 1, 3, DACK); };
  const vv = (t) => Math.round(t * L);

  if (typ === 'buss' || typ === 'turist' || typ === 'jul' || typ === 'brand') {
    const huvud = typ === 'turist' ? FARG.orange : typ === 'jul' ? FARG.rod : typ === 'brand' ? FARG.rod : R;
    hjul(3); hjul(L - 6);
    kropp(1, 0, W - 2, L, huvud[1], 2);
    fyll(2, 1, W - 4, 2, GLAS[1]); fyll(3, 1, 2, 1, GLAS[0]);                     // vindrutan
    s(1, 0, 0xfff0a0); s(W - 2, 0, 0xfff0a0);                                        // lyktor
    fyll(2, 4, W - 4, L - 6, huvud[0]);                                              // taket
    if (typ === 'brand') {                                                           // stegen
      for (let v = 5; v < L - 3; v++) { s(3, v, KROM[1]); s(W - 4, v, KROM[1]); if (v % 3 === 0) fyll(3, v, W - 6, 1, KROM[1]); }
      s(W / 2, 3, 0x5a90dc); s(W / 2 - 1, 3, 0xe8604c);
    } else if (typ === 'jul') {                                                      // girlang med lampor
      for (let v = 5; v < L - 2; v += 2) { s(2, v, 0x4c8a36); s(W - 3, v, 0x4c8a36); s(2, v + 1, v % 4 ? 0xf6d050 : 0xe8604c); s(W - 3, v + 1, v % 4 ? 0xe8604c : 0xf6d050); }
      fyll(W / 2 - 1, L - 6, 3, 3, 0x4c8a36); s(W / 2, L - 5, 0xe8604c);
    } else {
      for (let v = 5; v < L - 4; v += 3) { fyll(1, v, 1, 2, GLAS[1]); fyll(W - 2, v, 1, 2, GLAS[2]); }   // sidofönster
      fyll(2, 4, 1, L - 7, huvud[2]); fyll(W - 3, 4, 1, L - 7, huvud[2]);              // takkanten
      fyll(3, L - 6, W - 6, 3, huvud[2]); fyll(4, L - 5, W - 8, 1, huvud[3]);         // luftkonditioneringen
      fyll(2, 3, W - 4, 1, huvud[3]); fyll(3, 3, W - 6, 1, 0xf6d050);              // destinationsskylten
      if (typ === 'turist') { fyll(2, 6, W - 4, 1, 0xfff8ec); const v2 = [FARG.bla, FARG.gron, FARG.rod, FARG.lila]; for (let v = 9, i = 0; v < L - 9; v += 6, i++) { const c = v2[i % 4]; fyll(3, v, W - 6, 4, c[1]); fyll(3, v, W - 6, 1, c[0]); s((W / 2) | 0, v + 1, 0x56321e); s((W / 2) | 0, v + 2, 0x56321e); } }   // resväskor på taket
    }
    s(1, L - 1, 0xc23e3a); s(W - 2, L - 1, 0xc23e3a);
    pil(vv(0.36), false);
  } else if (typ === 'traktor') {
    fyll(0, L - 9, 2, 6, DACK); fyll(W - 2, L - 9, 2, 6, DACK); fyll(1, 2, 1, 3, DACK); fyll(W - 2, 2, 1, 3, DACK);
    kropp(2, 0, W - 4, vv(0.55), FARG.gron[1], 2);                                   // motorhuven
    for (let v = 2; v < vv(0.5); v += 2) fyll(3, v, W - 6, 1, FARG.gron[2]);
    kropp(2, vv(0.5), W - 4, L - vv(0.5), FARG.gron[2], 1);
    fyll(3, vv(0.55), W - 6, vv(0.3), 0xfff8ec); fyll(4, vv(0.6), W - 8, vv(0.18), GLAS[1]);   // hytten
    s(W / 2, 1, 0x443e3c);                                                            // avgasröret
    pil(vv(0.12), false, 0xfff0a0);
  } else {
    // personbil, taxi, glassbil: kaross med huv, vindruta, tak med kant, bakruta, speglar, lyktor och stötfångare
    const kaross = typ === 'taxi' ? FARG.gul : typ === 'glass' ? FARG.vit : R;
    hjul(2); hjul(L - 6);
    kropp(1, 0, W - 2, L, kaross[1], vet ? 3 : 2);
    const vr = Math.max(3, vv(0.22)), tak = vv(0.36), bak = vv(0.72), bakEnd = Math.min(L - 3, bak + Math.max(2, vv(0.09)));
    fyll(2, vr - 1, W - 4, 1, kaross[2]);                                             // huvens bakkant
    for (let v = 2; v < vr - 2; v++) s((W / 2) | 0, v, kaross[0]);                     // ljus rygg på huven
    // vindrutan smalnar av mot taket, med en reflex
    for (let v = vr; v < tak; v++) { const in_ = 2 + ((v - vr) >> 1 > 0 ? 1 : 0); fyll(in_, v, W - 2 * in_, 1, GLAS[1]); }
    s(3, vr, GLAS[0]); s(4, vr, GLAS[0]); s(3, vr + 1, GLAS[0]);
    // taket med mörk kant runt om
    const takF = vet ? 0xfff8ec : typ === 'glass' ? FARG.rosa[1] : kaross[0];
    fyll(3, tak, W - 6, bak - tak, takF); fyll(2, tak, 1, bak - tak, kaross[2]); fyll(W - 3, tak, 1, bak - tak, kaross[2]);
    fyll(2, bak, W - 4, bakEnd - bak, GLAS[2]); s(3, bak, GLAS[1]);                   // bakrutan
    fyll(2, L - 2, W - 4, 1, kaross[2]);                                               // stötfångaren bak
    s(0, vr, kaross[2]); s(W - 1, vr, kaross[2]);                                      // backspeglarna
    s(2, 0, 0xfff0a0); s(3, 0, 0xfff8ec); s(W - 3, 0, 0xfff0a0); s(W - 4, 0, 0xfff8ec); // strålkastarna
    s(2, L - 1, 0xc23e3a); s(W - 3, L - 1, 0xc23e3a);                                  // bakljusen
    if (vet) { fyll(2, 0, W - 4, 1, KROM[0]); s(2, 0, 0xfff0a0); s(W - 3, 0, 0xfff0a0); fyll(2, L - 1, W - 4, 1, KROM[1]); fyll(1, 3, 1, 3, KROM[1]); fyll(W - 2, 3, 1, 3, KROM[1]); fyll(1, L - 7, 1, 3, KROM[1]); fyll(W - 2, L - 7, 1, 3, KROM[1]); }
    if (typ === 'taxi') {                                                              // taxiskylten och rutor på sidan
      const m = (W / 2) | 0; fyll(m - 2, tak + 1, 4, 2, 0xfff8ec); s(m - 2, tak + 1, 0x2a1c1e); s(m, tak + 1, 0x2a1c1e); s(m - 1, tak + 2, 0x2a1c1e); s(m + 1, tak + 2, 0x2a1c1e);
      for (let v = tak; v < bak; v += 2) { s(1, v, 0x2a1c1e); s(W - 2, v + 1, 0x2a1c1e); }
      pil(tak + 4, false, 0x2a1c1e);
    } else if (typ === 'glass') {                                                      // glassen på taket och pil åt båda hållen
      const m = (W / 2) | 0; fyll(m - 1, tak + 1, 3, 2, 0xfff8ec); s(m - 1, tak + 1, FARG.rosa[0]); s(m + 1, tak + 2, FARG.gul[1]);
      for (let v = tak; v < bak; v += 3) { s(1, v, FARG.rosa[1]); s(W - 2, v, FARG.rosa[1]); }
      pil(tak + 3, true);
    } else pil(tak + 1, false);
  }
  return bild;
}

// vridning: egna koordinater (u, v) → bildpunkter i riktningen d
function vrid(W, L, d, u, v) {
  if (d === 0) return [u, v];
  if (d === 2) return [W - 1 - u, L - 1 - v];
  if (d === 1) return [L - 1 - v, u];
  return [v, W - 1 - u];
}

// fordonet som en canvas: storlek (len*c − 2) × (c − 2) bildpunkter + 2 runt om för kontur och skugga
export function fordonBild(f, c, vet = false) {
  const key = `${f.typ}|${f.farg}|${f.len}|${f.dir}|${c}|${vet ? 1 : 0}`;
  if (CACHE.has(key)) return CACHE.get(key);
  const W = c - 4, L = f.len * c - 4, ax = f.dir === 1 || f.dir === 3;
  const bw = ax ? L : W, bh = ax ? W : L, P = A().Pix(bw + 4, bh + 5);
  const kanon = ritaKanon(f.typ, W, L, f, vet);
  const ut = new Int32Array(bw * bh).fill(-1);
  for (let v = 0; v < L; v++) for (let u = 0; u < W; u++) { const col = kanon[v * W + u]; if (col < 0) continue; const [x, y] = vrid(W, L, f.dir, u, v); ut[y * bw + x] = col; }
  // ljuset: kanten uppe/vänster ljusare, nere/höger mörkare (bara på karossens egen färg, inte glas och lyktor)
  const mix = A().mix, mul = A().mul, tom = (x, y) => x < 0 || y < 0 || x >= bw || y >= bh || ut[y * bw + x] < 0;
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    let col = ut[y * bw + x];
    if (col < 0) continue;
    if (tom(x, y - 1) || tom(x - 1, y)) col = mix(col, 0xfff8ec, 0.38);
    else if (tom(x, y + 1) || tom(x + 1, y)) col = mul(col, 0.74);
    P.px(x + 2, y + 2, col);
  }
  P.kontur();
  // markskugga efter konturen: siluetten förskjuten nedåt höger, bara där inget annat är ritat
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (ut[y * bw + x] >= 0 && P.get(x + 3, y + 4) < 0) P.px(x + 3, y + 4, 0x1e1a14, 0.26);
  const cvs = P.canvas();
  CACHE.set(key, cvs);
  return cvs;
}
