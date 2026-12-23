// Busslinjens karta (startskärmen) och stationen som byggs med mynt. Kartan är en slingrande väg nerifrån och upp genom
// åtta små städer med var sitt landskap: Lindby med ängar och damm, Hamnstad vid vattnet, Snöberg i snön och så vidare.
// Stationen har fem byggen per stad (väntsal, kiosk, klocktorn, park, perrongtak) och dekorationer från Rusningstimmen.
import { M, LOV, MORK, mix, slump, sprite, stall, minns, vagg, tak, fonster, dorr, markis, stolpe, bjalke, trad, smatrad, gran, palm, buske, rabatt, sten, mark, hus, skorsten, gatlykta } from './hantverk.js';
import { himmel, klocktorn } from './torg.js';
const A = () => window.ARK;

// stadernas platser på kartan (0…1), nerifrån och upp
const NOD = [[0.3, 0.875], [0.68, 0.775], [0.3, 0.665], [0.7, 0.56], [0.3, 0.45], [0.7, 0.345], [0.34, 0.24], [0.71, 0.135]];
export const kartNoder = (w, h) => NOD.map(([x, y]) => [Math.round(x * w), Math.round(y * h)]);

// en kartstuga: 11–13 bred med tak, dörr och ett tänt fönster
const stuga = (v, t, s = 0, o = {}) => sprite(`stuga${v[1]}${t[1]}${s % 3}${o.sno ? 1 : 0}${o.hog || 0}`, 13, 16 + (o.hog || 0), (P) => {
  const h = 7 + (o.hog || 0), y = 16 + (o.hog || 0) - h;
  if (s % 3 !== 1) { P.rect(9, y - 9, 2, 5, M.tegel[2]); P.rect(9, y - 9, 2, 1, M.sten[0]); }
  P.rect(1, y, 11, h, v[1]); P.rect(1, y, 1, h, v[0]); P.rect(10, y, 2, h, v[2]); P.rect(1, y, 11, 1, v[3]);
  for (let j = 0; j < 6; j++) { const a = Math.round((5 - j) * 0.6); for (let x = a; x < 13 - a; x++) P.px(x, y - 6 + j, j === 5 ? t[4] : j === 0 ? t[0] : j === 3 ? t[3] : x > 9 ? t[2] : t[1]); }
  P.rect(3, y + h - 5, 3, 5, M.brun[2]); P.rect(3, y + h - 5, 1, 5, M.brun[1]); P.rect(7, y + 2, 3, 3, M.lyse[1]); P.px(7, y + 2, M.lyse[0]);
  for (let k = 7; k < h - 2; k += 4) for (const x of [3, 7]) { P.rect(x, y + h - k - 2, 2, 2, M.lyse[1]); P.px(x, y + h - k - 2, M.lyse[0]); }
}, { skugga: [7, 6], sno: o.sno });
const minitrad = (R, s) => sprite(`minitrad${R[2]}${s % 3}`, 11, 14, (P) => { P.rect(5, 9, 2, 5, M.tra[3]); for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) { const nx = (x - 5) / 5.4, ny = (y - 5) / 5.4; if (nx * nx + ny * ny > 1 - slump(x, y, s) * 0.18) continue; const l = nx * 0.6 + ny * 0.8 + (slump(x >> 1, y >> 1, s + 2) - 0.5) * 0.5; P.px(x, y, R[l < -0.6 ? 0 : l < -0.15 ? 1 : l < 0.35 ? 2 : l < 0.75 ? 3 : 4]); } }, { skugga: [6, 5] });
const minigran = (sno, s) => sprite(`minigran${sno ? 1 : 0}${s % 2}`, 11, 16, (P) => { P.rect(5, 13, 2, 3, M.tra[3]); for (let v = 2; v >= 0; v--) for (let j = 0; j < 6; j++) { const b = Math.round((j / 5) * (2 + v * 1.4)); for (let i = -b; i <= b; i++) P.px(5 + i, v * 4 + j, j === 5 ? LOV.gran[4] : i < -b * 0.3 ? LOV.gran[1] : i > b * 0.3 ? LOV.gran[3] : LOV.gran[2]); if (sno && j > 0 && j < 4) P.rect(5 - b, v * 4 + j, b + 1, 1, j < 3 ? M.sno[0] : M.sno[2]); } }, { skugga: [5, 4] });
const minipalm = () => sprite('minipalm', 13, 15, (P) => { for (let y = 4; y < 15; y++) P.rect(6 + (y > 9 ? 0 : 1), y, 1, 1, y % 3 ? M.tra[1] : M.tra[3]); for (const [dx, dy] of [[-1, 0.3], [1, 0.3], [-1, -0.3], [1, -0.3], [-0.6, 0.8], [0.6, 0.8]]) for (let i = 0; i < 6; i++) { P.px(7 + dx * i, 4 + dy * i + (i * i) / 14, LOV.ljus[dx < 0 ? 1 : 3]); P.px(7 + dx * i, 5 + dy * i + (i * i) / 14, LOV.ljus[3]); } });
const minitalt = (R) => sprite(`minitalt${R[1]}`, 15, 12, (P) => { P.rect(1, 6, 13, 6, M.tra[1]); P.rect(1, 6, 13, 1, M.tra[3]); P.rect(1, 9, 13, 1, M.tra[3]); for (let i = 0; i < 5; i++) { P.rect(2 + i * 2.5, 7, 2, 2, [0xe4564a, 0xf6cc3e, 0x74b64a, 0xf28a3a, 0xe4564a][i]); } markis(P, 0, 0, 15, 5, R); }, { skugga: [7, 7] });
const segel = (R) => sprite(`segel${R[1]}`, 13, 14, (P) => { P.rect(1, 10, 11, 2, R[1]); P.rect(1, 10, 11, 1, R[0]); P.rect(3, 12, 7, 1, R[3]); P.rect(6, 0, 1, 10, M.brun[2]); for (let y = 0; y < 8; y++) { P.rect(7, 1 + y, 1 + (y >> 1), 1, y > 5 ? M.vit[2] : 0xffffff); if (y > 2) P.rect(6 - (y >> 1), 1 + y, y >> 1, 1, M.vit[1]); } });
const minifyr = () => sprite('minifyr', 9, 24, (P) => { for (let y = 6; y < 24; y++) { const b = y > 16 ? 3 : 2; P.rect(4 - b, y, b * 2 + 1, 1, Math.floor((y - 6) / 4) % 2 ? 0xe4564a : 0xfffaf0); P.px(4 + b, y, Math.floor((y - 6) / 4) % 2 ? 0xb83a3c : M.vit[2]); } P.rect(2, 2, 5, 4, M.lyse[1]); P.rect(2, 2, 2, 4, M.lyse[0]); P.rect(1, 5, 7, 1, M.jarn[3]); P.rect(2, 1, 5, 1, M.rod[2]); P.rect(3, 0, 3, 1, M.rod[1]); }, { skugga: [4, 5] });
const berg = (w, h, sno) => sprite(`berg${w}${h}${sno ? 1 : 0}`, w, h, (P) => { for (let x = 0; x < w; x++) { const u = Math.abs(x - w * 0.46) / (w * (x < w * 0.46 ? 0.46 : 0.54)), t = Math.round(h * u * 0.96 + (slump(x >> 1, w, 3) - 0.5) * 3); for (let y = Math.max(0, t); y < h; y++) { const hoger = x > w * 0.46 + (slump(y >> 1, 2, w) - 0.5) * 5, r = slump((x + y) >> 2, y >> 1, 4); let c = hoger ? M.gra[r < 0.3 ? 3 : 2] : M.gra[r < 0.25 ? 0 : 1]; if (y - Math.max(0, t) < (sno ? h * 0.42 : 5) - u * h * 0.3 + slump(x >> 1, 9, 5) * 4 && (sno || u < 0.3)) c = hoger ? M.sno[3] : M.sno[0]; if (y > h - 4 && !sno) c = mix(c, 0x6cac42, 0.45); P.px(x, y, c); } } });

export function kartaBild(w, h) {
  return minns(`k${w}x${h}`, () => {
    const P = A().Pix(w, h), N = kartNoder(w, h - 16).map(([x, y]) => [x, y + 8]), S = [];
    mark(P, 0, 0, w, h, 'gras', 4);
    // landskapen under städerna, med ojämna kanter
    const flack = (cx, cy, rx, ry, fn) => { for (let y = -ry - 3; y <= ry + 3; y++) for (let x = -rx - 3; x <= rx + 3; x++) { const X = Math.round(cx + x), Y = Math.round(cy + y), d = (x * x) / (rx * rx) + (y * y) / (ry * ry) + (slump(X >> 2, Y >> 1, 9) - 0.5) * 0.2; if (d < 1 && X >= 0 && Y >= 0 && X < w && Y < h) fn(X, Y, d); } };
    const sno = (x, y, d) => P.px(x, y, d > 0.86 ? M.sno[2] : slump(x, y, 3) < 0.05 ? M.sno[3] : slump(x >> 2, y >> 1, 3) < 0.2 ? 0xeaeef6 : M.sno[1]);
    const hav = (x, y, d) => P.px(x, y, d > 0.93 ? 0xf6e8c0 : d > 0.86 ? 0xffffff : d > 0.68 ? M.vatten[1] : slump(x >> 2, y, 3) < 0.08 ? M.vatten[0] : M.vatten[2]);
    const sand = (x, y, d) => P.px(x, y, d > 0.9 ? 0xe0c888 : slump(x, y, 3) < 0.08 ? 0xe4cc90 : 0xf2dca4);
    flack(N[2][0] - 4, N[2][1] - 9, w * 0.3, 21, sno);
    flack(N[4][0], N[4][1] - 8, w * 0.27, 17, (x, y, d) => { if (d < 0.9 || slump(x, y, 4) < 0.5) P.px(x, y, slump(x >> 1, y >> 1, 3) < 0.3 ? 0xd8bc5c : slump(x, y, 6) < 0.08 ? 0xf0a040 : 0xc4b858); });
    flack(N[6][0] - 8, N[6][1] - 8, w * 0.31, 19, sand); flack(-4, N[6][1] - 4, w * 0.2, 19, hav);
    flack(w + 6, N[1][1] - 8, w * 0.24, 26, hav);
    flack(N[7][0], N[7][1] - 6, w * 0.25, 15, (x, y, d) => P.px(x, y, d > 0.88 ? M.sten[3] : (x + (y >> 2) * 3) % 6 === 0 || y % 4 === 0 ? M.sten[2] : M.sten[1]));
    // bäcken från Snöberg ner till dammen vid Lindby
    for (let y = N[2][1] + 8; y < h; y++) { const x = Math.round(w * 0.1 + Math.sin(y / 11) * 4); P.rect(x - 1, y, 7, 1, 0x7a9a4a); P.rect(x, y, 5, 1, M.vatten[2]); P.px(x + 1 + (y % 3), y, y % 4 ? M.vatten[2] : M.vatten[0]); P.px(x + 4, y, M.vatten[3]); }
    // vägen med kant, mittlinje och en skugga nedåt
    const vag = []; for (let i = 0; i < 7; i++) { const [x0, y0] = N[i], [x1, y1] = N[i + 1]; for (let t = 0; t <= 1; t += 0.006) { const s = t * t * (3 - 2 * t); vag.push([x0 + (x1 - x0) * s, y0 - 2 + (y1 - y0) * t]); } }
    const penna = (r, dy, c) => { for (const [x, y] of vag) P.rect(Math.round(x) - r, Math.round(y) - Math.round(r * 0.7) + dy, r * 2 + 1, Math.round(r * 1.4) + 1, c); };
    penna(6, 1, 0x5c8a3c); penna(5, 0, 0xe4d4b4); penna(4, 0, 0x6c6468); for (let i = 0; i < vag.length; i++) if (i % 14 < 6) P.px(Math.round(vag[i][0]), Math.round(vag[i][1]), 0xf8ecd0);
    // städernas hus: [dx, dy, bild] kring noden, foten ovanför skylten
    const T = M.tegel, B = [
      [[-24, -9, stuga(M.puts, T, 0)], [-11, -13, stuga(M.rod, M.skiffer, 1)], [3, -11, stuga(M.gul, T, 2)], [17, -9, stuga(M.vit, T, 0)], [29, -8, minitrad(LOV.gron, 1)], [-35, -8, minitrad(LOV.ljus, 2)]],
      [[-22, -9, stuga(M.bla, M.skiffer, 1)], [-9, -12, stuga(M.gul, T, 0, { hog: 3 })], [4, -11, stuga(M.rosa, T, 1, { hog: 2 })], [18, -10, minifyr()], [w * 0.27, -15, segel(M.rod)], [w * 0.24, 2, segel(M.bla)]],
      [[-20, -22, berg(38, 27, true)], [-30, -8, minigran(true, 0)], [-17, -9, stuga(M.brun, M.brun, 0, { sno: 1 })], [-3, -12, stuga(M.rod, M.brun, 1, { sno: 1 })], [11, -9, stuga(M.tra, M.skiffer, 2, { sno: 1 })], [23, -9, minigran(true, 1)], [33, -12, minigran(true, 0)]],
      [[-24, -11, stuga(M.gul, T, 1, { hog: 2 })], [-11, -13, stuga(M.gron, M.skiffer, 0)], [19, -13, stuga(M.rosa, T, 2)], [-16, -7, minitalt(M.rod)], [1, -8, minitalt(M.gron)], [17, -7, minitalt(M.bla)], [31, -9, minitrad(LOV.ljus, 0)]],
      [[-26, -9, stuga(M.tegel, M.skiffer, 0)], [-13, -11, stuga(M.sten, M.brun, 1)], [1, -9, klocktorn(false, 12, 20, M.skiffer)], [15, -11, stuga(M.tegel, T, 2)], [28, -8, minitrad(LOV.host, 0)], [-37, -10, minitrad(LOV.rod, 1)]],
      [[6, -14, berg(50, 27, false)], [6, -8, tunnelhal()], [-20, -9, stuga(M.gra, M.brun, 0)], [27, -8, stuga(M.brun, M.gron, 1)], [38, -10, minigran(false, 0)], [-31, -8, minigran(false, 1)]],
      [[-20, -9, stuga(M.vit, M.bla, 1)], [-7, -11, stuga(M.rosa, T, 1)], [7, -10, stuga(M.vit, M.bla, 1, { hog: 2 })], [20, -8, minipalm()], [-31, -7, minipalm()], [-46, -2, segel(M.gul)]],
      [[-26, -8, stuga(M.tegel, M.skiffer, 1, { hog: 6 })], [-13, -10, stuga(M.sten, M.gra, 1, { hog: 11 })], [0, -9, stuga(M.bla, M.skiffer, 1, { hog: 8 })], [13, -10, stuga(M.gul, T, 1, { hog: 10 })], [26, -8, stuga(M.gra, M.skiffer, 1, { hog: 5 })]],
    ];
    B.forEach((L, i) => L.forEach(([dx, dy, c]) => S.push([N[i][1] + dy, c, N[i][0] + dx])));
    // träd längs linjen där inget annat står
    const tagna = S.map(([y, c, x]) => [x, y, c.width]);
    for (let k = 0; k < (w * h) / 230; k++) {
      const x = 5 + slump(k, 9, 2) * (w - 10), y = 14 + slump(k, 8, 2) * (h - 16);
      if (N.some(([nx, ny]) => Math.abs(nx - x) < 40 && y > ny - 32 && y < ny + 22) || vag.some(([a, b]) => Math.abs(a - x) < 12 && y > b - 5 && y < b + 18) || tagna.some(([a, b]) => Math.abs(a - x) < 11 && Math.abs(b - y) < 9)) continue;
      if (Math.abs(x - w * 0.1) < 9 && y > N[2][1]) continue; if (x > w * 0.78 && Math.abs(y - N[1][1] + 6) < 32) continue; if (x < w * 0.2 && Math.abs(y - N[6][1] + 6) < 26) continue;
      const z = y / h, c = z < 0.2 ? minitrad(LOV.gron, k) : z < 0.42 ? minigran(false, k) : z < 0.55 ? minitrad(k % 2 ? LOV.host : LOV.rod, k) : z < 0.62 ? minitrad(LOV.ljus, k) : z < 0.74 && x < w * 0.6 ? minigran(true, k) : minitrad(k % 2 ? LOV.gron : LOV.ljus, k);
      S.push([y, c, x]); tagna.push([x, y, 11]);
    }
    const bg = P.canvas(), g = bg.getContext('2d'); g.imageSmoothingEnabled = false;
    S.sort((a, b) => a[0] - b[0]); for (const [y, c, x] of S) stall(g, c, x, y);
    // ram: mörkt trä med ljus överkant inåt
    g.fillStyle = '#7c4a2a'; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); g.fillRect(0, 0, 2, h); g.fillRect(w - 2, 0, 2, h); g.fillStyle = '#c98e52'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); g.fillStyle = '#56321e'; g.fillRect(2, 2, w - 4, 1); g.fillRect(0, h - 1, w, 1);
    return bg;
  });
}
const tunnelhal = () => sprite('tunnelhal', 17, 13, (P) => { P.ellips(8, 8, 8, 8, M.sten[1]); P.rect(0, 8, 17, 5, M.sten[1]); P.ellips(8, 9, 6, 6, 0x2a2024); P.rect(2, 9, 13, 4, 0x2a2024); for (const [x, y] of [[1, 6], [3, 2], [8, 0], [13, 2], [15, 6]]) P.px(x, y, M.sten[3]); });

// ---------- stationen ----------
import { BYGGEN } from '../data.js';
export { BYGGEN };
// byggda: { vantsal, kiosk, klocka, park, perrong } (true/false), dekor: id:n för Rusningstimmens dekorationer
// var byggena står i bilden (x, y, bredd, höjd), samma ordning som BYGGEN – används också av byggets animation
// (parken står bakom och perrongtaket framför, i mitten mellan väntsalen och kiosken)
export const byggRuta = (w, h) => { const py = h - 30, mid = Math.round((66 + w - 60) / 2); return [[1, py - 60, 69, 65], [w - 64, py - 34, 40, 39], [w - 31, py - 70, 30, 75], [mid - 20, py - 60, 40, 48], [mid - 21, py - 26, 42, 32]]; };
const STIL = [   // väggar, tak och färg per stad: [vägg, ramp, tak, accent]
  ['puts', M.puts, M.tegel, M.rod], ['ligg', M.bla, M.skiffer, M.vit], ['ligg', M.brun, M.brun, M.rod], ['puts', M.gul, M.tegel, M.gron], ['tegel', M.tegel, M.skiffer, M.gul], ['sten', M.gra, M.brun, M.tra], ['puts', M.vit, M.bla, M.bla], ['sten', M.sten, M.skiffer, M.rod]];
const TEMAN = ['lindby', 'hamn', 'sno', 'marknad', 'klock', 'tunnel', 'sol', 'stor'];
export function stationBild(stad, byggda, dekor, w, h) {
  return minns(`st${stad}.${['vantsal', 'kiosk', 'klocka', 'park', 'perrong'].map((b) => (byggda[b] ? 1 : 0)).join('')}.${dekor.join(',')}.${w}x${h}`, () => {
    const i = stad % 8, [vt, vr, tk, ac] = STIL[i], tema = TEMAN[i], sno = i === 2, P = A().Pix(w, h), py = h - 30, hz = py - 16;
    himmel(P, tema, w, hz);
    mark(P, 0, hz, w, py - hz, sno ? 'sno' : i === 6 ? 'sand' : i === 5 ? 'hed' : 'gras', 3); P.rect(0, hz, w, 1, sno ? M.sno[0] : i === 6 ? 0xfaeab8 : 0xacd85e);
    // perrongen: plattor, gul säkerhetslinje och en kant ner mot vägen
    P.rect(0, py, w, 20, 0xd0c2ac); for (let y = 0; y < 14; y++) for (let x = 0; x < w; x++) { const r = Math.floor(y / 5), q = (x + (r % 2) * 7) % 14; if (y % 5 === 4 || q === 13) P.px(x, py + y, 0xb4a48e); else if (y % 5 === 0 || q === 0) P.px(x, py + y, 0xdccfba); }
    P.rect(0, py, w, 1, 0xeee4d0); P.rect(0, py + 14, w, 2, M.gul[1]); P.rect(0, py + 16, w, 1, 0xe8dcc4); P.rect(0, py + 17, w, 3, 0x8e8070);
    P.rect(0, py + 20, w, 10, 0x6c6468); P.rect(0, py + 20, w, 1, 0x4e464c); for (let x = 3; x < w; x += 14) P.rect(x, py + 26, 8, 1, 0xf4e8d0);
    const bg = P.canvas(), g = bg.getContext('2d'); g.imageSmoothingEnabled = false;
    const mid = Math.round((66 + w - 60) / 2), T = [LOV.gron, LOV.gron, 0, LOV.ljus, LOV.host, 0, 0, LOV.gron][i];
    for (const x of [mid - 26, mid + 22, 3, w - 4]) stall(g, sno || i === 5 ? minigran(sno, x) : i === 6 ? minipalm() : minitrad(T, x), x, hz + 5);
    const tomt = (cx, y, bw) => stall(g, sprite(`tomt${bw}`, bw, 22, (Q) => {   // byggplatsen: grusplan, avspärrning och skylt
      for (let y2 = 17; y2 < 22; y2++) for (let x = Math.abs(19 - y2); x < bw - Math.abs(19 - y2); x++) Q.px(x, y2, slump(x, y2, 3) < 0.2 ? M.tra[2] : 0xc8a070);
      for (const x of [1, bw - 3]) stolpe(Q, x, 9, 2, 12, M.tra); for (let x = 1; x < bw - 1; x++) for (let y2 = 0; y2 < 3; y2++) Q.px(x, 11 + y2, Math.floor((x + y2) / 3) % 2 ? 0xfffaf0 : 0xe4564a);
      const m = bw >> 1; stolpe(Q, m - 1, 7, 2, 12, M.tra); for (let j = 0; j < 9; j++) Q.rect(m - 1 - (4 - Math.abs(4 - j)), j, 3 + 2 * (4 - Math.abs(4 - j)), 1, M.gul[1]); Q.rect(m, 2, 1, 3, MORK); Q.px(m, 6, MORK);
    }), cx, y);
    // parken: ett stort träd, blommor och en bänk
    if (byggda.park) { stall(g, sno ? gran(true, 0) : i === 5 ? gran(false, 1) : i === 6 ? palm(0) : trad(i === 4 ? 'host' : 'gron', 1), mid - 2, py - 14); stall(g, buske(i === 4 ? 'host' : 'gron', 2, !sno, sno), mid - 13, py - 13); stall(g, rabatt(20, i), mid + 9, py - 12); } else if (BYGGEN.includes('park')) tomt(mid, py - 12, 26);
    // väntsalen
    if (byggda.vantsal) stall(g, sprite(`vantsal${i}`, 66, 60, (Q) => {
      const x = 5, y = 22, bw = 56, bh = 38; skorsten(Q, 49, 4, 6, 14);
      vagg(Q, x, y, bw, bh, vt, vr, i); tak(Q, 0, 7, 66, 17, tk, i, 0.5); Q.rect(x, y + 2, bw, 2, MORK, 0.25);
      for (let j = 0; j < 14; j++) for (let a = -j; a <= j; a++) if (Math.abs(a) <= 13) Q.px(33 + a, 11 + j, vt === 'ligg' || vt === 'sta' ? (j % 4 === 3 ? vr[2] : vr[1]) : vr[1]);   // frontespisen med klocka
      for (let a = -15; a <= 15; a++) { const yy = 10 + Math.abs(a); if (yy < 25) { Q.rect(33 + a, yy, 1, 2, a < 0 ? M.vit[0] : M.vit[2]); Q.px(33 + a, yy + 2, vr[3]); } }
      Q.ellips(33, 19, 3, 3, M.brun[2]); Q.ellips(33, 19, 2, 2, 0xfffaf0); Q.px(33, 18, MORK); Q.px(33, 19, MORK); Q.px(34, 19, MORK);
      Q.rect(x, 57, bw, 3, M.sten[2]); Q.rect(x, 57, bw, 1, M.sten[0]);
      for (const fx of [9, 46]) fonster(Q, fx, 32, 11, 13, { karm: M.vit, luckor: i === 0 ? M.gron : i === 6 ? M.bla : i === 3 ? M.rod : null, lada: sno ? 0 : i + 1, lyse: sno || i === 4 || i === 7 });
      for (const dx of [26, 34]) dorr(Q, dx, 41, 7, 18, ac === M.vit ? M.rod : ac, {}); Q.rect(24, 28, 19, 8, M.brun[2]); Q.rect(25, 29, 17, 6, 0x3f6cbc); Q.rect(25, 29, 17, 1, 0x5a94e0); for (const [a, b] of [[28, 3], [32, 2], [35, 4]]) Q.rect(a, 31, b, 2, 0xfffaf0);   // stationsskylten
      Q.rect(22, 59, 23, 1, M.sten[0]);
    }, { skugga: [33, 31], sno }), 35, py + 3); else tomt(35, py + 3, 52);
    // klocktornet
    if (byggda.klocka) stall(g, klocktorn(sno, 18, 48, tk, i === 4 || i === 5 || i === 7 ? vr : M.sten), w - 16, py + 3); else tomt(w - 15, py + 3, 22);
    // kiosken med randig markis och disk
    if (byggda.kiosk) stall(g, sprite(`kiosk${i}`, 36, 32, (Q) => {
      vagg(Q, 3, 8, 30, 24, 'sta', i === 1 || i === 6 ? M.vit : M.tra, 2); Q.rect(3, 3, 30, 6, M.brun[1]); Q.rect(3, 3, 30, 1, M.brun[0]); for (let k = 0; k < 8; k++) Q.rect(7 + k * 3, 5, 2, 2, M.gul[0]);
      Q.rect(6, 15, 24, 9, 0x4a342c); Q.rect(6, 15, 24, 1, 0x2e2024); for (let k = 0; k < 4; k++) { const c = [0xe4564a, 0xf6cc3e, 0x74b64a, 0xf28a3a][k]; Q.rect(8 + k * 6, 17, 3, 2, c); Q.rect(7 + k * 5.6, 21, 4, 3, c); Q.px(7 + k * 5.6, 21, 0xfff0d0); } Q.rect(8, 19, 21, 1, M.tra[2]);
      Q.rect(4, 24, 28, 2, M.tra[0]); Q.rect(4, 26, 28, 1, M.tra[3]); markis(Q, 0, 9, 36, 6, ac === M.vit || ac === M.tra ? M.rod : ac); Q.rect(0, 9, 36, 1, 0xffffff);
    }, { skugga: [18, 16], sno }), w - 45, py + 3); else tomt(w - 45, py + 3, 28);
    // perrongtaket med bänk, tidtabell och lampor
    if (byggda.perrong) stall(g, sprite(`perrong${i}`, 40, 28, (Q) => {
      for (const x of [5, 32]) { stolpe(Q, x, 6, 3, 22, M.jarn); Q.linje(x + 3, 9, x + 6, 6, M.jarn[2]); Q.linje(x - 1, 9, x - 4, 6, M.jarn[2]); }
      for (let y = 0; y < 5; y++) for (let x = 0; x < 40; x++) Q.px(x, y + 1, y === 0 ? tk[0] : y === 4 ? tk[4] : (x + (y > 2 ? 2 : 0)) % 5 === 0 ? tk[2] : tk[1]); for (let x = 0; x < 40; x += 2) Q.px(x, 6, M.vit[0]);
      Q.rect(14, 8, 12, 7, 0xfffaf0); Q.rect(14, 8, 12, 2, 0x3f6cbc); for (const y of [11, 13]) Q.rect(16, y, 8, 1, M.gra[1]);
      bjalke(Q, 10, 17, 20, 2, M.tra); bjalke(Q, 9, 21, 22, 3, M.tra); for (const x of [11, 27]) Q.rect(x, 24, 2, 4, M.jarn[3]);
    }, { skugga: [20, 17], sno }), mid, py + 5); else if (BYGGEN.includes('perrong')) tomt(mid, py + 5, 32);
    // Rusningstimmens dekorationer framför stationen
    dekor.slice(0, 6).forEach((id, k) => stall(g, dekorBild(id), 16 + k * Math.floor((w - 32) / 5), h - 14));
    // väggen: tunn träram runt scenen
    g.fillStyle = '#56321e'; g.fillRect(0, 0, w, 1); g.fillRect(0, h - 1, w, 1); g.fillRect(0, 0, 1, h); g.fillRect(w - 1, 0, 1, h);
    return bg;
  });
}
function dekorBild(id) {
  if (id === 'fontan') return sprite('d-fontan', 19, 17, (P) => { P.ellips(9, 12, 9, 4, M.sten[3]); P.ellips(9, 11, 9, 4, M.sten[1]); P.ellips(9, 11, 7, 3, M.vatten[2]); P.rect(5, 11, 3, 1, M.vatten[0]); P.rect(8, 4, 3, 7, M.sten[1]); P.rect(8, 4, 1, 7, M.sten[0]); P.ellips(9, 4, 4, 1, M.sten[0]); P.rect(9, 0, 1, 4, M.vatten[0]); for (const v of [-1, 1]) { P.px(9 + v * 2, 1, M.vatten[0]); P.px(9 + v * 4, 6, M.vatten[1]); P.px(9 + v * 5, 8, M.vatten[0]); } }, { skugga: [9, 9] });
  if (id === 'kiosk2') return sprite('d-kiosk', 19, 19, (P) => { vagg(P, 2, 6, 15, 13, 'sta', M.tra, 1); P.rect(1, 12, 17, 2, M.tra[0]); for (const [x, c] of [[3, 0xe4564a], [7, 0xf6cc3e], [11, 0xc48ce8], [14, 0xf47a8c]]) { P.rect(x, 9, 2, 3, c); P.px(x, 9, 0xfff4dc); P.rect(x, 11, 2, 1, M.gron[2]); } markis(P, 0, 1, 19, 6, M.rod); }, { skugga: [9, 9] });
  if (id === 'staty') return sprite('d-staty', 13, 22, (P) => { P.rect(1, 17, 11, 5, M.sten[2]); P.rect(1, 17, 11, 1, M.sten[0]); P.rect(3, 14, 7, 3, M.sten[1]); P.rect(1, 6, 11, 7, M.gul[2]); P.rect(1, 6, 11, 1, M.gul[0]); for (const x of [2, 5, 8]) P.rect(x, 8, 2, 2, M.gul[3]); P.rect(2, 13, 2, 1, M.gul[3]); P.rect(9, 13, 2, 1, M.gul[3]); P.rect(5, 1, 3, 5, M.gul[1]); P.px(5, 1, 0xfffbe0); P.rect(4, 2, 5, 1, M.gul[1]); }, { skugga: [6, 6] });
  if (id === 'gran') return sprite('d-gran', 17, 25, (P) => { P.rect(7, 21, 3, 4, M.tra[3]); for (let v = 3; v >= 0; v--) for (let j = 0; j < 8; j++) { const b = Math.round((j / 7) * (2 + v * 1.8)); for (let x = -b; x <= b; x++) P.px(8 + x, 2 + v * 5 + j - (v > 2 ? 2 : 0), j === 7 ? LOV.gran[4] : x < -b * 0.3 ? LOV.gran[1] : x > b * 0.35 ? LOV.gran[3] : LOV.gran[2]); } for (const [x, y, c] of [[7, 7, 0xe4564a], [10, 11, 0xf6cc3e], [5, 13, 0x5a94e0], [11, 17, 0xe4564a], [7, 17, 0xf6cc3e], [3, 18, 0xe4564a]]) { P.rect(x, y, 2, 2, c); P.px(x, y, 0xffffff); } P.rect(8, 0, 1, 4, M.gul[0]); P.rect(6, 1, 5, 1, M.gul[1]); }, { skugga: [8, 7] });
  if (id === 'karusell') return sprite('d-karusell', 23, 24, (P) => { P.ellips(11, 20, 11, 3, M.lila ? M.lila[2] : 0x7a4ca8); P.ellips(11, 19, 11, 3, 0xb27cda); for (const [x, c] of [[4, 0xfffaf0], [10, 0xf6cc3e], [16, 0xfffaf0]]) { P.rect(x + 1, 7, 1, 12, M.gul[1]); P.rect(x - 1, 13, 5, 3, c); P.rect(x + 3, 11, 2, 3, c); P.px(x, 16, M.gra[2]); P.px(x + 3, 16, M.gra[2]); P.rect(x + 1, 12, 2, 1, 0xe4564a); } for (let y = 0; y < 7; y++) for (let x = -Math.round(y * 1.8); x <= y * 1.8; x++) P.px(11 + x, 1 + y, Math.floor((x + 20) / 4) % 2 ? 0xfffaf0 : 0xe4564a); P.rect(0, 8, 23, 1, M.gul[1]); P.rect(11, -1, 1, 2, M.gul[0]); }, { skugga: [11, 10] });
  return sprite('d-flagga', 17, 29, (P) => { P.rect(3, 26, 6, 3, M.sten[1]); P.rect(5, 1, 1, 25, 0xfffaf0); P.rect(6, 1, 1, 25, M.gra[1]); P.px(5, 0, M.gul[1]); for (let x = 0; x < 11; x++) { const v = Math.round(Math.sin(x / 2.2)); P.rect(7 + x, 3 + v, 1, 8, x === 3 || x === 4 ? 0xf6cc3e : 0x5a94e0); P.rect(7 + x, 6 + v, 1, 2, 0xf6cc3e); P.px(7 + x, 10 + v, x === 3 || x === 4 ? 0xd6922e : 0x3f6cbc); } }, { skugga: [6, 5] });
}
