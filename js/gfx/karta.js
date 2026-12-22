// Busslinjens karta (startskärmen) och stationen som byggs med mynt, i Drömgården-stilen. Kartan är en slingrande väg
// nerifrån och upp genom åtta små städer: Lindby med ängar, Hamnstad vid vattnet, Snöberg i snön och så vidare.
// Stationen har tre byggen per stad (väntsal, kiosk, klocktorn) och veckornas dekorationer från Rusningstimmen.
const A = () => window.ARK;
const CACHE = new Map();
const minns = (k, f) => { if (!CACHE.has(k)) CACHE.set(k, f()); return CACHE.get(k); };

// stadernas platser på kartan (0…1), nerifrån och upp
const NOD = [[0.28, 0.93], [0.7, 0.81], [0.32, 0.68], [0.72, 0.56], [0.3, 0.44], [0.7, 0.32], [0.32, 0.19], [0.66, 0.07]];
export const kartNoder = (w, h) => NOD.map(([x, y]) => [Math.round(x * w), Math.round(y * h)]);
const STADFARG = [[0xe8705a, 0xfbeed2], [0x6a8ea4, 0xfff8ec], [0x8c2636, 0xf0e4cc], [0xf2b53a, 0xe8604c], [0xa46a3a, 0xd8d0c0], [0x8a8278, 0xe8b878], [0xfff8ec, 0x6cc4e4], [0xb0a898, 0x5a90dc]];

export function kartaBild(w, h) {
  return minns(`k${w}x${h}`, () => {
    const { Pix, PAL, hash } = A(), N = kartNoder(w, h);
    let P = Pix(w, h);
    // ängen
    P.rect(0, 0, w, h, PAL.gras[1]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const r = hash(x >> 1, y >> 1, 4); if (r < 0.05) P.px(x, y, PAL.gras[0]); else if (r < 0.1) P.px(x, y, PAL.gras[2]); }
    // snön kring Snöberg och sanden vid Solvik, havet vid Hamnstad
    P.ellips(N[2][0], N[2][1], 46, 20, 0xf0e4cc); P.ellips(N[2][0], N[2][1], 42, 17, 0xfff8ec);
    P.ellips(N[6][0], N[6][1], 44, 18, PAL.sand[1]); P.ellips(w + 10, N[6][1], 40, 30, PAL.vatten[2]);
    P.ellips(w + 6, N[1][1], 36, 22, PAL.vatten[2]); P.ellips(w + 6, N[1][1], 33, 19, PAL.vatten[1]);
    for (let k = 0; k < 6; k++) P.rect(w - 26 + k * 4, N[1][1] - 8 + (k % 3) * 6, 3, 1, PAL.vatten[0]);
    // floden
    for (let y = 0; y < h; y++) { const x = Math.round(w * 0.08 + Math.sin(y / 23) * 6); P.rect(x, y, 5, 1, PAL.vatten[2]); P.px(x + 1, y, PAL.vatten[1]); }
    // vägen (busslinjen) mellan städerna
    const vag = [];
    for (let i = 0; i < N.length - 1; i++) { const [x0, y0] = N[i], [x1, y1] = N[i + 1]; for (let t = 0; t <= 1; t += 0.01) { const s = t * t * (3 - 2 * t); vag.push([Math.round(x0 + (x1 - x0) * s), Math.round(y0 + (y1 - y0) * t)]); } }
    for (const [x, y] of vag) P.rect(x - 4, y - 3, 9, 7, PAL.sten[3]);
    for (const [x, y] of vag) P.rect(x - 3, y - 2, 7, 5, 0x6a625e);
    vag.forEach(([x, y], i) => { if (i % 6 < 3) P.px(x, y, 0xf0e4cc); });
    const bg = P.canvas(); P = Pix(w, h);   // träd och hus i ett eget lager med kontur
    // träd
    for (let k = 0; k < Math.floor((w * h) / 900); k++) {
      const x = Math.floor(hash(k, 9, 2) * w), y = Math.floor(hash(k, 8, 2) * h);
      if (N.some(([nx, ny]) => Math.abs(nx - x) < 30 && Math.abs(ny - y) < 18) || vag.some(([vx, vy]) => Math.abs(vx - x) < 9 && Math.abs(vy - y) < 9)) continue;
      P.skugga(x + 1, y + 5, 4, 1, 0.22); P.rect(x, y + 2, 1, 3, PAL.tra[3]); P.ellips(x, y, 3, 3, PAL.gras[3]); P.ellips(x - 1, y - 1, 2, 2, PAL.gras[2]); P.px(x - 2, y - 2, PAL.gras[1]);
    }
    // städerna: små hus kring en plats
    N.forEach(([x, y], i) => {
      const [c1, c2] = STADFARG[i];
      P.ellips(x, y, 20, 9, PAL.sten[1]); P.ellips(x, y, 18, 7, PAL.sten[0]);
      for (const [dx, dy, c] of [[-16, -8, c1], [8, -9, c2], [-4, -12, c1], [14, -2, c1]]) {
        const hx = x + dx, hy = y + dy; P.skugga(hx + 4, hy + 7, 5, 1, 0.22);
        P.rect(hx, hy, 9, 7, c); P.rect(hx, hy, 1, 7, A().mix(c, 0xffffff, 0.3)); P.rect(hx - 1, hy - 3, 11, 3, PAL.tak[i % 2 ? 2 : 1]); P.rect(hx - 1, hy - 3, 11, 1, PAL.tak[0]);
        P.rect(hx + 3, hy + 3, 3, 4, PAL.tra[3]); P.px(hx + 7, hy + 2, 0xa8e4f0);
      }
      if (i === 4) { P.rect(x - 1, y - 24, 5, 12, PAL.sten[2]); P.rect(x - 2, y - 27, 7, 3, PAL.tak[2]); P.ellips(x + 1, y - 19, 1, 1, 0xfff8ec); }   // klocktornet
      if (i === 5) { P.ellips(x - 22, y - 2, 7, 8, PAL.sten[3]); P.ellips(x - 22, y + 1, 4, 5, 0x2a1c1e); }                                           // tunneln
    });
    P.kontur(); bg.getContext('2d').drawImage(P.canvas(), 0, 0);
    return bg;
  });
}

// ---------- stationen ----------
export { BYGGEN } from '../data.js';
// byggda: { vantsal, kiosk, klocka, park, perrong } (true/false), dekor: id:n för Rusningstimmens dekorationer
// var byggena står i bilden (x, y, bredd, höjd), samma ordning som BYGGEN – används också av byggets animation
// (parken står bakom och perrongtaket framför, i mitten mellan väntsalen och kiosken)
export const byggRuta = (w, h) => { const py = h - 30, mid = Math.round((66 + w - 60) / 2); return [[4, py - 58, 64, 61], [w - 62, py - 32, 38, 35], [w - 28, py - 72, 26, 75], [mid - 16, py - 58, 32, 39], [mid - 19, py - 24, 38, 29]]; };
export function stationBild(stad, byggda, dekor, w, h) {
  return minns(`st${stad}.${['vantsal', 'kiosk', 'klocka', 'park', 'perrong'].map((b) => (byggda[b] ? 1 : 0)).join('')}.${dekor.join(',')}.${w}x${h}`, () => {
    const { Pix, PAL, hash } = A(), [c1, c2] = STADFARG[stad % 8];
    let P = Pix(w, h);
    // himmel, ängen och plattformen
    P.rect(0, 0, w, h, PAL.gras[1]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const r = hash(x >> 1, y >> 1, 11); if (r < 0.05) P.px(x, y, PAL.gras[0]); else if (r < 0.09) P.px(x, y, PAL.gras[2]); }
    if (stad === 2) { P.rect(0, 0, w, h, 0xfff8ec); for (let k = 0; k < 60; k++) P.px(hash(k, 1, 5) * w, hash(k, 2, 5) * h, 0xd8e4ec); }
    const py = h - 30;
    P.rect(0, py, w, 30, PAL.sten[1]); P.rect(0, py, w, 1, PAL.sten[0]);
    for (let y = py + 4; y < h; y += 5) for (let x = (y % 10); x < w; x += 10) P.rect(x, y, 9, 1, PAL.sten[2]);
    P.rect(0, h - 10, w, 10, 0x6a625e); for (let x = 3; x < w; x += 12) P.rect(x, h - 5, 6, 1, 0xf0e4cc);
    const bg = P.canvas(); P = Pix(w, h);   // byggena ritas i ett eget lager som får sel-out-konturen
    const bygg = (x, y, bw, bh, fn, klar) => {
      if (!klar) {   // byggplatsen: streckad ram, en skylt och ett par plankor
        for (let i = 0; i < bw; i += 3) { P.px(x + i, y + bh - 1, PAL.tra[2]); P.px(x + i, y + bh - 14, PAL.tra[2]); }
        for (let j = 0; j < 14; j += 3) { P.px(x, y + bh - 14 + j, PAL.tra[2]); P.px(x + bw - 1, y + bh - 14 + j, PAL.tra[2]); }
        P.rect(x + 4, y + bh - 8, 10, 2, PAL.tra[1]); P.rect(x + 6, y + bh - 6, 10, 2, PAL.tra[2]);
        P.rect(x + bw - 12, y + bh - 20, 1, 12, PAL.tra[3]); P.rect(x + bw - 17, y + bh - 24, 11, 6, PAL.gul[1]); P.rect(x + bw - 16, y + bh - 22, 9, 1, PAL.tra[3]);
        return;
      }
      P.skugga(x + bw / 2, y + bh, bw / 2 + 2, 2, 0.26); fn(x, y, bw, bh);
    };
    // väntsalen
    bygg(8, py - 40, 56, 42, (x, y, bw, bh) => {
      P.rect(x, y + 10, bw, bh - 10, c2); P.rect(x, y + 10, 1, bh - 10, 0xfff8ec); P.rect(x + bw - 1, y + 10, 1, bh - 10, A().mul(c2, 0.8));
      for (let k = 0; k < 4; k++) P.rect(x - 2 + k, y + 10 - (k + 1) * 3, bw + 4 - 2 * k, 3, PAL.tak[k % 2 ? 2 : 1]);
      P.rect(x - 2, y + 7, bw + 4, 1, PAL.tak[0]);
      P.rect(x + 22, y + bh - 16, 12, 16, PAL.tra[2]); P.rect(x + 22, y + bh - 16, 12, 1, PAL.tra[0]); P.px(x + 31, y + bh - 8, PAL.gul[1]);
      for (const fx of [x + 5, x + bw - 16]) { P.rect(fx, y + 17, 11, 9, 0x3e6a8a); P.rect(fx, y + 17, 11, 1, 0xa8e4f0); P.rect(fx + 5, y + 17, 1, 9, c2); P.rect(fx - 1, y + 26, 13, 2, PAL.gras[2]); P.px(fx + 2, y + 25, PAL.rod[1]); P.px(fx + 8, y + 25, PAL.gul[1]); }
      P.rect(x + 14, y + 12, 28, 4, c1); P.rect(x + 15, y + 13, 26, 2, 0xfff8ec);
    }, byggda.vantsal);
    // kiosken med randig markis
    bygg(w - 58, py - 26, 30, 28, (x, y, bw, bh) => {
      P.rect(x, y + 8, bw, bh - 8, PAL.tra[1]); P.rect(x, y + 8, bw, 1, PAL.tra[0]);
      for (let i = 0; i < bw + 4; i++) P.rect(x - 2 + i, y + 2, 1, 6, Math.floor(i / 4) % 2 ? 0xfff8ec : c1 === 0xfff8ec ? PAL.rod[1] : c1);
      P.rect(x + 4, y + 12, bw - 8, 7, 0x3e6a8a); P.rect(x + 4, y + 12, bw - 8, 1, 0xa8e4f0); P.rect(x + 2, y + 19, bw - 4, 2, PAL.tra[0]);
      P.rect(x + 6, y + 16, 3, 3, PAL.rod[1]); P.rect(x + 12, y + 16, 3, 3, PAL.gul[1]); P.rect(x + 18, y + 16, 3, 3, PAL.gron?.[1] || 0x86c04a);
    }, byggda.kiosk);
    // klocktornet
    bygg(w - 24, py - 58, 18, 60, (x, y, bw, bh) => {
      P.rect(x + 2, y + 12, bw - 4, bh - 12, PAL.sten[1]); P.rect(x + 2, y + 12, 1, bh - 12, PAL.sten[0]); P.rect(x + bw - 3, y + 12, 1, bh - 12, PAL.sten[3]);
      for (let k = 0; k < 6; k++) P.rect(x + k, y + 12 - k * 2, bw - 2 * k, 2, PAL.tak[k % 2 ? 1 : 2]);
      P.ellips(x + bw / 2, y + 20, 5, 5, PAL.sten[3]); P.ellips(x + bw / 2, y + 20, 4, 4, 0xfff8ec); P.rect(x + bw / 2, y + 17, 1, 3, 0x2a1c1e); P.rect(x + bw / 2, y + 20, 3, 1, 0x2a1c1e);
      P.rect(x + 6, y + bh - 10, 6, 10, PAL.tra[2]);
    }, byggda.klocka);
    // den lilla parken (s7): ett lövträd, en parkbänk och en blomrabatt
    const [, , , [pkx], [prx]] = byggRuta(w, h);
    bygg(pkx + 2, py - 56, 28, 34, (x, y, bw, bh) => {
      P.rect(x + 6, y + bh - 14, 3, 14, PAL.tra[2]); P.rect(x + 6, y + bh - 14, 1, 14, PAL.tra[1]);
      P.ellips(x + 8, y + 10, 8, 8, PAL.gras[2]); P.ellips(x + 7, y + 8, 6, 6, PAL.gras[1]); P.ellips(x + 5, y + 6, 3, 3, PAL.gras[0]); P.px(x + 11, y + 7, PAL.rod[1]); P.px(x + 4, y + 12, PAL.rod[1]);
      P.rect(x + 14, y + bh - 9, 13, 2, PAL.tra[1]); P.rect(x + 14, y + bh - 12, 13, 2, PAL.tra[2]); P.rect(x + 15, y + bh - 7, 1, 7, PAL.tra[3]); P.rect(x + 25, y + bh - 7, 1, 7, PAL.tra[3]);
      P.rect(x + 1, y + bh - 3, 26, 3, PAL.tra[3]); for (let i = 0; i < 6; i++) P.px(x + 3 + i * 4, y + bh - 4, i % 2 ? PAL.gul[1] : 0xf49ab8);
    }, byggda.park);
    // perrongtaket (s7): ett tak på två stolpar med en bänk under, på plattformen
    bygg(prx + 2, py - 22, 34, 24, (x, y, bw, bh) => {
      P.rect(x + 3, y + 5, 2, bh - 5, PAL.sten[3]); P.rect(x + bw - 5, y + 5, 2, bh - 5, PAL.sten[3]);
      P.rect(x, y + 2, bw, 4, c1 === 0xfff8ec ? PAL.rod[1] : c1); P.rect(x, y + 2, bw, 1, 0xfff8ec); P.rect(x + 1, y + 6, bw - 2, 1, A().mul(c1 === 0xfff8ec ? PAL.rod[1] : c1, 0.7));
      P.rect(x + 8, y + bh - 8, bw - 16, 2, PAL.tra[1]); P.rect(x + 9, y + bh - 6, 1, 6, PAL.tra[3]); P.rect(x + bw - 10, y + bh - 6, 1, 6, PAL.tra[3]);
      P.rect(x + bw / 2 - 4, y + 8, 8, 5, 0xfff8ec); P.rect(x + bw / 2 - 3, y + 9, 6, 1, 0x3e6a8a); P.rect(x + bw / 2 - 3, y + 11, 4, 1, 0x3e6a8a);
    }, byggda.perrong);
    // Rusningstimmens dekorationer framför stationen
    dekor.slice(0, 6).forEach((id, i) => {
      const x = 14 + i * Math.floor((w - 30) / 6), y = h - 16;
      P.skugga(x + 4, y + 3, 5, 1, 0.25);
      if (id === 'fontan') { P.ellips(x + 4, y, 6, 3, PAL.sten[2]); P.ellips(x + 4, y - 1, 5, 2, PAL.vatten[1]); P.rect(x + 3, y - 7, 2, 6, PAL.sten[1]); P.px(x + 2, y - 8, PAL.vatten[0]); P.px(x + 5, y - 8, PAL.vatten[0]); }
      else if (id === 'kiosk2') { P.rect(x, y - 6, 9, 6, PAL.tra[1]); P.rect(x - 1, y - 8, 11, 2, PAL.rod[1]); P.px(x + 2, y - 4, PAL.gul[1]); P.px(x + 5, y - 4, 0xe0b8f0); }
      else if (id === 'staty') { P.rect(x, y - 3, 9, 3, PAL.sten[2]); P.rect(x + 1, y - 9, 7, 6, PAL.gul[2]); P.rect(x + 2, y - 8, 5, 2, PAL.gul[1]); }
      else if (id === 'gran') { for (let k = 0; k < 4; k++) P.rect(x + 4 - k, y - 12 + k * 3, 1 + 2 * k, 3, PAL.gras[3]); P.rect(x + 4, y, 1, 2, PAL.tra[3]); P.px(x + 3, y - 6, PAL.gul[0]); P.px(x + 5, y - 3, PAL.rod[1]); }
      else if (id === 'karusell') { P.ellips(x + 4, y - 1, 6, 2, PAL.lila[1]); P.rect(x + 4, y - 10, 1, 9, PAL.sten[3]); P.rect(x - 1, y - 11, 11, 2, PAL.rod[1]); }
      else { P.rect(x + 1, y - 14, 1, 14, PAL.sten[3]); P.rect(x + 2, y - 14, 7, 4, PAL.bla[1]); P.rect(x + 2, y - 12, 7, 1, PAL.gul[1]); }
    });
    P.kontur(); bg.getContext('2d').drawImage(P.canvas(), 0, 0);
    return bg;
  });
}
