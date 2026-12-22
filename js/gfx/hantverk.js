// Hantverket bakom busslinjens grafik: material (puts, panel, sten, tegel), tak, fönster, dörrar, träd och mark.
// Allt ritas i 1 bildpunkt = 2×2 på skärmen, med ljuset uppifrån vänster, 4–5 toner per material och sel-out-kontur.
// Föremålen är egna små bilder med foten i nederkant (sprite), så att de får kontur och skugga även när de står tätt.
const A = () => window.ARK;
const CACHE = new Map();
export const minns = (k, f) => { if (!CACHE.has(k)) CACHE.set(k, f()); return CACHE.get(k); };
export const mix = (a, b, t) => A().mix(a, b, t);
export const slump = (x, y, s) => A().hash(x, y, s);
export const MORK = 0x2a1c1e;

export const M = {
  tra: [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e],
  brun: [0xb8804e, 0x8e5a36, 0x6e422a, 0x50301f, 0x382018],
  puts: [0xfff6e0, 0xf6e6c4, 0xe6d0a4, 0xcaaa7c, 0x9c7c54],
  vit: [0xfffaf0, 0xf2e8d4, 0xdccdb2, 0xbaa68a, 0x8c7a64],
  rod: [0xec7c62, 0xd0503f, 0xa93a36, 0x852c30, 0x5c1f28],
  gul: [0xfbe48c, 0xf0c25a, 0xd69c40, 0xae7630, 0x7e5224],
  tegel: [0xf49470, 0xdc674c, 0xb84a3a, 0x8e3530, 0x602428],
  skiffer: [0xa4c2d0, 0x7a9cb2, 0x5a7a94, 0x405a72, 0x2c3e52],
  gron: [0xaad66c, 0x7cb450, 0x5a9240, 0x417238, 0x2c502e],
  halm: [0xfae08c, 0xe8c060, 0xc89a44, 0xa07430, 0x744e24],
  sten: [0xeadfc8, 0xcfbea2, 0xb09c84, 0x877666, 0x5e504a],
  gra: [0xdcd6cc, 0xb6aea4, 0x8e867e, 0x68605c, 0x463e3e],
  bla: [0xb4d8f4, 0x78aae0, 0x4e80c0, 0x365e98, 0x26406c],
  rosa: [0xffd4c4, 0xf2aa98, 0xd88478, 0xb0605c, 0x7e4244],
  glas: [0xdcf4fc, 0xa2d8ee, 0x62a8d4, 0x3c7cb0, 0x2a5480],
  lyse: [0xfff6c0, 0xffdc74, 0xf2ae48, 0xc87c34, 0x8c5228],
  jarn: [0xaaa4a4, 0x7c7678, 0x5a5458, 0x403a40, 0x2c262a],
  vatten: [0xc4f0f4, 0x84d0e6, 0x56b0d8, 0x3a8cc4, 0x2a689e],
  lila: [0xecc6f6, 0xb27cda, 0x8252b2, 0x573482, 0x3c245c],
  sno: [0xffffff, 0xf4f4f6, 0xdfe6f2, 0xbccae0, 0x92a4c4],
};
export const LOV = {
  gron: [0xc8ea6c, 0x98d054, 0x6cb044, 0x4a8e3c, 0x336f38, 0x245034],
  ljus: [0xe0f284, 0xb6de60, 0x86c24c, 0x60a042, 0x427e3c, 0x2c5e36],
  host: [0xffe07a, 0xf8b444, 0xe68234, 0xc0582e, 0x8e3a2a, 0x602626],
  rod: [0xffb47c, 0xf0804c, 0xd05438, 0xa43c34, 0x782c30, 0x501f2a],
  gran: [0x9cd89c, 0x62b47c, 0x3e9468, 0x2c7458, 0x20584a, 0x173e3a],
};
const BLOM = [0xf47a8c, 0xf8d050, 0xfff8ec, 0xe8604c, 0xc48ce8];
export const blomma = (i) => BLOM[((i % 5) + 5) % 5];

// ---------- en egen liten bild: ritaren får en pixelbuffert med 1 punkts marginal, foten på rad h−1 ----------
// o.skugga = [mitten x, halva bredden] under foten, o.sno = lägg snö på allt som har luft ovanför sig, o.kontur = false för marksaker
export function sprite(nyckel, w, h, rita, o = {}) {
  return minns('s:' + nyckel, () => {
    const P = A().Pix(w + 2, h + 5), Q = vy(P, 1, 1);
    rita(Q);
    if (o.sno) snotacke(Q, w, h);
    if (o.kontur !== false) P.kontur();
    if (o.skugga) { const [cx, rx] = o.skugga; for (let y = -2; y <= 2; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.5) + (y * y) / 4.5 <= 1 && Q.get(cx + x, h + y) < 0) Q.px(cx + x, h + y, 0x1e1a14, 0.26); }
    const c = P.canvas(); c.fot = h + 1; c.mitt = Math.round(w / 2) + 1;
    return c;
  });
}
// förskjutet fönster in i en pixelbuffert
export function vy(P, ox, oy) {
  return {
    px: (x, y, c, a) => P.px(ox + x, oy + y, c, a), get: (x, y) => P.get(ox + Math.floor(x), oy + Math.floor(y)),
    rect: (x, y, w, h, c, a) => P.rect(ox + x, oy + y, w, h, c, a), linje: (a, b, c, d, f) => P.linje(ox + a, oy + b, ox + c, oy + d, f),
    ellips: (x, y, rx, ry, c, a) => P.ellips(ox + x, oy + y, rx, ry, c, a), ram: (x, y, w, h, c) => P.ram(ox + x, oy + y, w, h, c),
  };
}
// ställ en bild med foten mitt på (x, y)
export const stall = (g, c, x, y) => g.drawImage(c, Math.round(x) - c.mitt, Math.round(y) - c.fot);
function snotacke(Q, w, h) {
  const topp = [];
  for (let x = 0; x < w; x++) for (let y = 0; y < h - 2; y++) if (Q.get(x, y) >= 0 && Q.get(x, y - 1) < 0) topp.push([x, y]);
  for (const [x, y] of topp) { const t = slump(x, y, 71); Q.px(x, y, M.sno[0]); Q.px(x, y + 1, t < 0.7 ? M.sno[1] : M.sno[2]); if (t < 0.35) Q.px(x, y + 2, M.sno[2]); }
}

// ---------- byggdelar ----------
export const stolpe = (P, x, y, w, h, r) => { P.rect(x, y, w, h, r[1]); P.rect(x, y, 1, h, r[0]); if (w > 1) P.rect(x + w - 1, y, 1, h, r[3]); };
export const bjalke = (P, x, y, w, h, r) => { P.rect(x, y, w, h, r[1]); P.rect(x, y, w, 1, r[0]); if (h > 1) P.rect(x, y + h - 1, w, 1, r[3]); };
// väggytan: 'puts' | 'ligg' (liggande panel) | 'sta' (stående panel) | 'sten' | 'tegel' | 'slat'
export function vagg(P, x, y, w, h, typ, r, s = 0, inne) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (inne && !inne(x + i, y + j)) continue;
    let c = r[1];
    if (typ === 'puts') { const t = slump((x + i) >> 1, y + j, s); c = t < 0.05 ? r[2] : t > 0.95 ? r[0] : r[1]; }
    else if (typ === 'ligg') c = j % 4 === 3 ? r[2] : j % 4 === 0 ? r[0] : r[1];
    else if (typ === 'sta') c = i % 4 === 3 ? r[3] : i % 4 === 0 ? r[0] : r[1];
    else if (typ === 'sten' || typ === 'tegel') {
      const hh = typ === 'sten' ? 5 : 3, bb = typ === 'sten' ? 8 : 6, rad = Math.floor(j / hh), ii = i + (rad % 2) * (bb >> 1), t = slump(Math.floor(ii / bb), rad, s);
      const bas = t < 0.25 ? r[2] : t > 0.8 ? r[0] : r[1];
      c = j % hh === hh - 1 || ii % bb === bb - 1 ? r[typ === 'sten' ? 3 : 2] : j % hh === 0 ? mix(bas, r[0], 0.5) : bas;
    }
    if (i >= w - 2) c = mix(c, r[3], 0.45); else if (i === 0) c = r[0];
    P.px(x + i, y + j, c);
  }
}
// en takpanna i rad j, kolumn i
const panna = (r, i, j, s) => {
  const rad = j >> 2, q = i + (rad % 2) * 3, t = slump(Math.floor(q / 6), rad, s + 20);
  if (j % 4 === 3) return r[3];
  if (q % 6 === 0) return r[2];
  if (j % 4 === 0) return t < 0.25 ? r[1] : r[0];
  return t < 0.2 ? r[2] : r[1];
};
// takfallet framifrån: vågrät nock, sidorna drar in sig med lut per rad
export function tak(P, x, y, w, h, r, s = 0, lut = 0.5) {
  for (let j = 0; j < h; j++) { const a = Math.round((h - 1 - j) * lut); for (let i = a; i < w - a; i++) P.px(x + i, y + j, j === h - 1 ? r[4] : i > w - a - 4 ? mix(panna(r, i, j, s), r[3], 0.4) : panna(r, i, j, s)); }
  const a = Math.round((h - 1) * lut); P.rect(x + a - 1, y - 1, w - 2 * a + 2, 1, r[0]); P.rect(x + a, y, w - 2 * a, 1, r[2]);
}
// gaveltak: två fall mot en spets, med vindskivor i trim. topp (cx, y), hw = halva bredden, lut = rader per kolumn, d = takets djup
export function gaveltak(P, cx, y, hw, lut, d, r, trim, s = 0) {
  for (let dx = -hw; dx <= hw; dx++) {
    const g = y + Math.round(Math.abs(dx) * lut);
    for (let j = 0; j < d; j++) P.px(cx + dx, g - d + j, dx > 0 ? mix(panna(r, j, hw - dx, s), r[4], 0.25) : panna(r, j, hw + dx, s));
    P.px(cx + dx, g, trim[dx > 0 ? 2 : 0]); P.px(cx + dx, g + 1, trim[3]);
  }
}
export function fonster(P, x, y, w, h, o = {}) {
  const k = o.karm || M.vit, gl = o.lyse ? M.lyse : M.glas;
  if (o.luckor) for (const lx of [x - 3, x + w]) { P.rect(lx, y, 3, h, o.luckor[1]); P.rect(lx, y, 1, h, o.luckor[0]); P.rect(lx + 2, y, 1, h, o.luckor[3]); for (let j = 2; j < h - 1; j += 2) P.px(lx + 1, y + j, o.luckor[2]); }
  P.rect(x, y, w, h, k[3]); P.rect(x, y, w - 1, h - 1, k[0]);
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) P.px(x + i, y + j, i + j < (w + h) * 0.3 ? gl[0] : i + j < (w + h) * 0.55 ? gl[1] : gl[2]);
  if (w >= 6) P.rect(x + (w >> 1), y + 1, 1, h - 2, k[1]);
  if (h >= 8) P.rect(x + 1, y + (h >> 1), w - 2, 1, k[1]);
  P.rect(x - 1, y + h, w + 2, 1, k[2]);
  if (o.lada) { P.rect(x - 1, y + h, w + 2, 2, M.brun[1]); P.rect(x - 1, y + h + 1, w + 2, 1, M.brun[3]); for (let i = -1; i <= w; i++) P.px(x + i, y + h - 1, (i + 9) % 2 ? M.gron[2] : blomma(((i + 9) >> 1) + o.lada)); }
}
export function dorr(P, x, y, w, h, r, o = {}) {
  P.rect(x - 1, y - 1, w + 2, h + 1, (o.karm || M.vit)[2]); P.rect(x - 1, y - 1, w + 2, 1, (o.karm || M.vit)[0]);
  P.rect(x, y, w, h, r[2]); P.rect(x, y, 1, h, r[1]); P.rect(x, y, w, 1, r[1]); P.rect(x + w - 1, y, 1, h, r[3]);
  for (let i = 3; i < w - 1; i += 3) P.rect(x + i, y + 1, 1, h - 1, r[3]);
  if (h > 9) { P.rect(x + 2, y + 2, w - 4, 4, M.lyse[1]); P.rect(x + 2, y + 2, w - 4, 1, M.lyse[0]); }
  P.px(x + w - 2, y + (h >> 1) + 1, M.gul[0]);
}
// randig markis med våg nertill
export function markis(P, x, y, w, h, r) {
  for (let i = 0; i < w; i++) { const rand = Math.floor(i / 4) % 2, c = rand ? M.vit : r; for (let j = 0; j < h; j++) P.px(x + i, y + j, j === 0 ? c[0] : j === h - 1 ? c[3] : j > h - 3 ? c[2] : c[1]); if (i % 4 === 1 || i % 4 === 2) P.px(x + i, y + h, c[2]); }
}
export function skorsten(P, x, y, w, h, r = M.tegel) { vagg(P, x, y, w, h, 'tegel', r, 4); P.rect(x - 1, y - 2, w + 2, 2, r[3]); P.rect(x - 1, y - 2, w + 2, 1, r[0]); }

// ---------- husen längs gatan: en egen bild per hus ----------
// o: { w, h (vägghöjd), form: sadel|gavel|trapp|platt|kupol, vagg, vr, tak, rh, karm, luckor, dorr, lada, lyse, markis, skorsten, sno, skylt, s }
export function hus(o) {
  const rh = o.rh ?? 12, W = o.w + 6, H = o.h + rh + 5, k = o.karm || M.vit, s = o.s || 0;
  return sprite(`hus${JSON.stringify([o.w, o.h, o.form, o.vagg, o.vr[1], o.tak?.[1], rh, k[1], o.luckor?.[1], o.dorr?.[1], o.lada, o.lyse, o.markis?.[1], o.skorsten, o.sno, o.skylt, s])}`, W, H, (P) => {
    const x = 3, y = H - o.h, w = o.w, h = o.h, cx = x + (w >> 1);
    if (o.skorsten && o.form !== 'gavel') skorsten(P, x + w - 11, y - rh - 2, 5, rh);
    if (o.form === 'gavel') {
      const lut = rh / (w / 2 + 2);
      vagg(P, x, y - rh, w, h + rh, o.vagg, o.vr, s, (X, Y) => Y >= y - rh + 2 + Math.abs(X - cx) * lut);
      gaveltak(P, cx, y - rh + 1, (w >> 1) + 2, lut, 4, o.tak, k, s);
      fonster(P, cx - 2, y - Math.round(rh * 0.4), 5, 5, { karm: k, lyse: true });
    } else if (o.form === 'trapp') {
      const n = Math.max(3, Math.floor(w / 8)), bw = w / (2 * n);
      for (let i = 0; i < n; i++) { const a = Math.round(i * bw), hh = Math.round((i + 1) * rh / n); vagg(P, x + a, y - hh, w - 2 * a, Math.round(rh / n) + 1, o.vagg, o.vr, s); P.rect(x + a, y - hh, Math.round(bw), 1, k[0]); P.rect(x + w - a - Math.round(bw), y - hh, Math.round(bw), 1, k[0]); }
      P.rect(cx - 3, y - rh, 7, 1, k[0]); fonster(P, cx - 2, y - (rh >> 1), 5, 6, { karm: k, lyse: true }); vagg(P, x, y, w, h, o.vagg, o.vr, s);
    } else {
      vagg(P, x, y, w, h, o.vagg, o.vr, s);
      if (o.form === 'platt') { P.rect(x - 1, y - 3, w + 2, 4, k[1]); P.rect(x - 1, y - 3, w + 2, 1, k[0]); P.rect(x - 1, y, w + 2, 1, k[3]); for (let i = 2; i < w; i += 4) P.px(x + i, y - 1, k[2]); if (o.kupol) { P.ellips(cx, y - 4, 9, 8, M.bla[2]); P.ellips(cx - 1, y - 5, 7, 6, M.bla[1]); P.ellips(cx - 3, y - 8, 2, 2, M.bla[0]); P.rect(x - 1, y - 3, w + 2, 4, k[1]); P.rect(x - 1, y - 3, w + 2, 1, k[0]); P.rect(cx, y - 14, 1, 3, M.gul[1]); } }
      else tak(P, x - 3, y - rh, w + 6, rh, o.tak, s, 0.45);
    }
    P.rect(x, y + 1, w, 1, MORK, o.form === 'gavel' || o.form === 'trapp' ? 0 : 0.28);
    P.rect(x, H - 3, w, 3, M.sten[2]); P.rect(x, H - 3, w, 1, M.sten[1]);
    // fönstren i rader om 14, dörren på bottenvåningen
    const van = Math.max(1, Math.floor((h - 2) / 14)), ant = Math.max(1, Math.floor((w - 2) / 13)), st = w / ant, dk = o.dorr ? Math.floor(slump(s, 3, 9) * ant) : -1;
    for (let v = 0; v < van; v++) for (let i = 0; i < ant; i++) {
      const fx = Math.round(x + st * (i + 0.5) - 3), fy = y + 4 + v * 14;
      if (v === van - 1 && i === dk) { dorr(P, fx, H - 13, 7, 13, o.dorr, { karm: k }); continue; }
      fonster(P, fx, fy, 7, 8, { karm: k, luckor: o.luckor && st >= 14 ? o.luckor : null, lada: o.lada && v < van ? 1 + i + s : 0, lyse: slump(i, v, s + 5) < (o.lyse || 0.2) });
    }
    if (o.markis) markis(P, x - 1, H - 17, w + 2, 6, o.markis);
    if (o.skylt) { P.rect(cx - 9, H - 22, 18, 5, M.brun[1]); P.rect(cx - 9, H - 22, 18, 1, M.brun[0]); for (let i = 0; i < 6; i++) P.px(cx - 7 + i * 3, H - 20, M.gul[0]); }
  }, { sno: o.sno });
}

// ---------- träd och växter ----------
function krona(P, klumpar, bak, R, s) {
  const [mx, my, rx, ry] = bak;
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) < 1 - slump(x, y, s) * 0.25) P.px(mx + x, my + y, R[4]);
  for (const [cx, cy, r] of klumpar) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    if (x * x + y * y > r * r + (slump(cx + x, cy + y, s) - 0.5) * r) continue;
    const l = (x * 0.55 + y * 0.8) / r + ((cx - mx) / rx) * 0.25 + ((cy - my) / ry) * 0.45 + (slump((cx + x) >> 1, cy + y, s + 3) - 0.5) * 0.3;
    P.px(cx + x, cy + y, R[l < -0.72 ? 0 : l < -0.3 ? 1 : l < 0.15 ? 2 : l < 0.6 ? 3 : l < 1 ? 4 : 5]);
  }
}
const stam = (P, cx, y0, y1, w) => { P.rect(cx - (w >> 1), y0, w, y1 - y0, M.tra[2]); P.rect(cx - (w >> 1), y0, 1, y1 - y0, M.tra[1]); P.rect(cx - (w >> 1) + w - 1, y0, 1, y1 - y0, M.tra[4]); for (let y = y0 + 2; y < y1; y += 3) P.px(cx, y, M.tra[3]); P.px(cx - (w >> 1) - 1, y1 - 1, M.tra[3]); P.px(cx - (w >> 1) + w, y1 - 1, M.tra[4]); };
export function trad(sort = 'gron', s = 0) {   // lövträdet 28×36
  return sprite(`trad${sort}${s % 4}`, 28, 36, (P) => {
    stam(P, 14, 22, 36, 5);
    krona(P, [[14, 8, 7], [7, 12, 6], [21, 12, 6], [5, 18, 5], [23, 18, 5], [14, 17, 7], [9, 22, 5], [19, 22, 5]], [14, 15, 13, 12], LOV[sort], 5 + (s % 4) * 7);
    if (s % 4 === 1 && sort !== 'host') for (const [x, y] of [[8, 13], [19, 10], [13, 20], [22, 19], [6, 19]]) { P.rect(x, y, 2, 2, M.rod[1]); P.px(x, y, M.rod[0]); }
  }, { skugga: [14, 11] });
}
export function smatrad(sort = 'gron', s = 0) { return sprite(`smat${sort}${s % 3}`, 18, 24, (P) => { stam(P, 9, 15, 24, 3); krona(P, [[9, 6, 5], [5, 10, 4], [13, 10, 4], [9, 13, 5]], [9, 9, 8, 8], LOV[sort], 9 + (s % 3) * 5); }, { skugga: [9, 7] }); }
export function gran(sno, s = 0, stor = true) {
  const h = stor ? 36 : 25, w = stor ? 24 : 17;
  return sprite(`gran${sno ? 1 : 0}${s % 3}${stor ? 1 : 0}`, w, h, (P) => {
    const cx = w >> 1, R = LOV.gran, van = stor ? 4 : 3; stam(P, cx, h - 6, h, 3);
    for (let v = van - 1; v >= 0; v--) {
      const y0 = v * (stor ? 7 : 6), hh = stor ? 11 : 9, bw = 3 + (v + 1) * ((w - 5) / 2 / van);
      for (let j = 0; j < hh; j++) { const b = Math.round((j / (hh - 1)) * bw + (j === hh - 1 ? 0 : slump(j, v, s) * 0.9)); for (let i = -b; i <= b; i++) { if (j === hh - 1 && (i + v + 40) % 3 === 0) continue; const t = i / Math.max(1, b) + (slump(i, j + v * 9, s) - 0.5) * 0.5; P.px(cx + i, y0 + j, j >= hh - 2 ? R[4] : t < -0.55 ? R[1] : t < 0 ? R[2] : t < 0.6 ? R[3] : R[4]); } }
      if (sno) for (let i = -Math.round(bw * 0.8); i <= bw * 0.55; i++) { const y = y0 + Math.round((Math.abs(i) / bw) * (hh - 2)); P.px(cx + i, y, M.sno[0]); P.px(cx + i, y + 1, i < 0 ? M.sno[1] : M.sno[2]); if (slump(i, v, s) < 0.4) P.px(cx + i, y + 2, M.sno[3]); }
    }
  }, { skugga: [w >> 1, (w >> 1) - 2] });
}
export function palm(s = 0) {
  return sprite(`palm${s % 2}`, 30, 38, (P) => {
    for (let y = 10; y < 38; y++) { const x = 13 + Math.round(Math.sin((38 - y) / 15) * (s % 2 ? -3 : 3)); P.rect(x, y, 3, 1, y % 3 ? M.tra[2] : M.tra[4]); P.px(x, y, M.tra[1]); P.px(x + 2, y, M.tra[3]); }
    const tx = 14 + Math.round(Math.sin(28 / 15) * (s % 2 ? -3 : 3)), G = LOV.ljus;
    for (const [vx, vy, n, d] of [[-1, 0.25, 13, 2], [1, 0.25, 13, 3], [-1, -0.4, 11, 1], [1, -0.4, 11, 2], [-0.6, 0.8, 11, 3], [0.7, 0.8, 11, 4], [0.1, -0.9, 7, 1]]) for (let i = 0; i < n; i++) { const x = Math.round(tx + vx * i), y = Math.round(9 + vy * i * 0.6 + (i * i) / 26); P.px(x, y, G[d - 1]); P.px(x, y + 1, G[d]); if (i % 2 && i > 1) P.px(x, y + 2, G[d + 1]); }
    P.rect(tx - 2, 11, 2, 2, M.brun[2]); P.rect(tx + 1, 11, 2, 2, M.brun[3]); P.px(tx - 2, 11, M.brun[0]);
  }, { skugga: [14, 8] });
}
export function buske(sort = 'gron', s = 0, blom = false, sno = false) {
  return sprite(`buske${sort}${s % 4}${blom ? 1 : 0}${sno ? 1 : 0}`, 16, 12, (P) => {
    krona(P, [[5, 7, 4], [11, 7, 4], [8, 5, 4]], [8, 7, 7, 4], LOV[sort], 3 + s % 4);
    if (blom) for (const [x, y] of [[4, 5], [8, 3], [12, 6], [7, 8], [10, 9], [3, 9]]) { P.px(x, y, blomma(s)); P.px(x + 1, y, mix(blomma(s), 0xffffff, 0.4)); }
  }, { skugga: [8, 8], sno });
}
export function rabatt(w = 26, s = 0) {   // blomrabatt med stenkant
  return sprite(`rabatt${w}${s % 5}`, w, 12, (P) => {
    P.rect(0, 5, w, 7, M.sten[2]); for (let i = 0; i < w; i += 5) { P.rect(i, 9, 4, 3, M.sten[1]); P.rect(i, 9, 4, 1, M.sten[0]); }
    P.rect(1, 5, w - 2, 4, 0x6a4430);
    for (let i = 0; i < Math.floor((w - 2) / 3); i++) { const x = 1 + i * 3, y = 2 + (i % 2) * 2; P.rect(x, y + 2, 3, 3, M.gron[2]); P.px(x, y + 3, M.gron[1]); P.px(x + 2, y + 4, M.gron[3]); P.rect(x, y, 2, 2, blomma(i % 3 + s)); P.px(x, y, mix(blomma(i % 3 + s), 0xffffff, 0.45)); }
  }, { skugga: [w >> 1, w >> 1] });
}
export function parkbank(s = 0) {
  return sprite(`parkbank${s % 2}`, 22, 13, (P) => { for (const y of [0, 3]) bjalke(P, 1, y, 20, 2, M.tra); bjalke(P, 0, 7, 22, 2, M.tra); for (const x of [2, 18]) { P.rect(x, 0, 2, 13, M.jarn[2]); P.rect(x, 0, 1, 13, M.jarn[1]); } }, { skugga: [11, 10] });
}
export function sten(s = 0, stor = false, sno = false) {
  const w = stor ? 22 : 13, h = stor ? 16 : 9;
  return sprite(`sten${s % 3}${stor ? 1 : 0}${sno ? 1 : 0}`, w, h, (P) => {
    const cx = w / 2 - 0.5;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const nx = (x - cx) / (w / 2), ny = (y - h * 0.62) / (h * 0.62); if (nx * nx + ny * ny * (y > h * 0.62 ? 0.5 : 1) > 1) continue; const l = nx * 0.7 + ny * 0.7 + (slump(x >> 2, y >> 1, s) - 0.5) * 0.5; P.px(x, y, M.gra[l < -0.55 ? 0 : l < 0 ? 1 : l < 0.55 ? 2 : 3]); }
    if (!sno && s % 3 !== 1) for (let x = 2; x < w - 4; x++) if (slump(x, s, 8) < 0.6) { const y0 = [...Array(h).keys()].find((y) => P.get(x, y) >= 0); if (y0 != null) { P.px(x, y0, M.gron[1]); P.px(x, y0 + 1, M.gron[2]); } }
  }, { skugga: [w >> 1, (w >> 1) + 1], sno });
}
export function gatlykta(h = 30) {
  return sprite(`gatlykta${h}`, 11, h, (P) => {
    P.rect(4, 9, 3, h - 9, M.jarn[3]); P.rect(4, 9, 1, h - 9, M.jarn[1]); P.rect(2, h - 3, 7, 3, M.jarn[3]); P.rect(2, h - 3, 7, 1, M.jarn[1]); P.rect(3, h - 12, 5, 1, M.jarn[2]);
    P.rect(3, 0, 5, 1, M.jarn[2]); P.rect(1, 1, 9, 2, M.jarn[3]); P.rect(1, 1, 9, 1, M.jarn[1]); P.rect(2, 3, 7, 5, M.lyse[1]); P.rect(2, 3, 2, 5, M.lyse[0]); P.rect(8, 3, 1, 5, M.lyse[2]); P.rect(5, 3, 1, 5, M.jarn[2]); P.rect(3, 8, 5, 1, M.jarn[3]);
  }, { skugga: [5, 5] });
}

// ---------- marken: rutor om 4×4 med strån, så att ytan lever utan brus ----------
export function mark(P, x0, y0, w, h, typ, s = 0) {
  const ramp = { gras: [0xacd85e, 0x8cc44e, 0x80ba48, 0x6cac42, 0x56963a], hed: [0xc6cc78, 0xa4b45c, 0x96a854, 0x809448, 0x687c3e], sno: M.sno, sand: [0xfaeab8, 0xf0d89c, 0xe6ca8a, 0xd4b272, 0xb8945a] }[typ];
  const bas = typ === 'sno' ? M.sno[1] : ramp[1];
  P.rect(x0, y0, w, h, bas);
  // stora mjuka fläckar i en närliggande ton
  for (let k = 0; k < (w * h) / 900; k++) { const cx = x0 + slump(k, 1, s + 31) * w, cy = y0 + slump(k, 2, s + 31) * h, rx = 5 + Math.floor(slump(k, 3, s) * 9), ry = 2 + Math.floor(slump(k, 4, s) * 3); for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) < 0.75 + slump(cx + x, cy + y, 5) * 0.25 && inom(cx + x, cy + y)) P.px(cx + x, cy + y, typ === 'sno' ? 0xeaeef6 : ramp[2]); }
  function inom(x, y) { return x >= x0 && y >= y0 && x < x0 + w && y < y0 + h; }
  const satt = (x, y, c) => { if (inom(x, y)) P.px(x, y, c); };
  for (let cy = 0; cy < h; cy += 5) for (let cx = 0; cx < w; cx += 5) {
    const t = slump(cx, cy, s + 11), x = x0 + cx + Math.floor(slump(cx, cy, s + 12) * 5), y = y0 + cy + Math.floor(slump(cx, cy, s + 13) * 5);
    if (typ === 'gras' || typ === 'hed') {
      if (t < 0.16) { satt(x, y, ramp[0]); satt(x, y + 1, ramp[3]); } else if (t < 0.28) { satt(x - 1, y, ramp[0]); satt(x + 1, y - 1, ramp[0]); satt(x, y + 1, ramp[3]); }
      else if (t < 0.36) { satt(x, y, ramp[3]); satt(x + 1, y, ramp[3]); }
      else if (t < 0.385) { satt(x - 1, y, ramp[3]); satt(x, y - 2, ramp[0]); satt(x, y - 1, ramp[0]); satt(x, y, ramp[4]); satt(x + 1, y - 1, ramp[0]); satt(x + 1, y, ramp[3]); satt(x + 2, y, ramp[4]); }
      else if (t > 0.985) { const b = blomma(Math.floor(t * 5000)); satt(x, y - 1, b); satt(x - 1, y, b); satt(x + 1, y, b); satt(x, y + 1, b); satt(x, y, b === 0xf8d050 ? 0xfff8ec : 0xf8d050); }
    } else if (typ === 'sno') { if (t < 0.05) { satt(x, y, M.sno[2]); satt(x + 1, y, M.sno[2]); satt(x + 2, y + 1, M.sno[2]); } else if (t > 0.975) satt(x, y, M.sno[0]), satt(x + 1, y + 1, M.sno[3]); }
    else if (t < 0.1) { for (let i = 0; i < 4; i++) satt(x + i, y + (i % 3 ? 0 : 1), ramp[3]); } else if (t < 0.16) satt(x, y, ramp[0]); else if (t > 0.992) { satt(x, y, 0xf49a8a); satt(x + 1, y, 0xffd4c4); satt(x, y + 1, 0xd88478); }
  }
}
export function vatten(P, x0, y0, w, h, s = 0) {
  P.rect(x0, y0, w, h, M.vatten[2]);
  for (let y = 0; y < h; y += 5) for (let x = 0; x < w; x += 14) { const t = slump(x, y, s + 3), X = x0 + x + Math.floor(t * 10), Y = y0 + y + (Math.floor(t * 7) % 4), n = 3 + Math.floor(t * 5); if (Y >= y0 + h) continue; const c = t < 0.45 ? M.vatten[1] : t < 0.6 ? M.vatten[0] : t < 0.85 ? 0x4aa2d0 : null; if (c) for (let i = 0; i < n && X + i < x0 + w; i++) P.px(X + i, Y - (i === 0 || i === n - 1 ? 0 : t < 0.45 ? 1 : 0) + (t < 0.45 && Y > y0 ? 0 : 0), c); }
}
// gatsten i små rundade stenar, rutorna om 16 skiftar svagt så att spelplanen går att läsa
export function gatsten(P, x0, y0, w, h, ramp = [0xe6dac4, 0xd6c8b0, 0xcabaa2, 0xb8a890, 0xa29280], ruta = 16) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const rad = y >> 2, q = x + (rad % 2) * 3, sx = Math.floor(q / 6), i = q % 6, j = y % 4, t = slump(sx + x0, rad + y0, 17), jamn = ruta && ((Math.floor(x / ruta) + Math.floor(y / ruta)) % 2);
    let c = t < 0.22 ? ramp[2] : t > 0.85 ? ramp[0] : ramp[1];
    if (jamn) c = mix(c, ramp[3], 0.2);
    if (i === 5 || j === 3) c = i === 5 && j === 3 ? ramp[4] : ramp[3]; else if (j === 0 && i < 4) c = mix(c, ramp[0], 0.55);
    P.px(x0 + x, y0 + y, c);
  }
}
