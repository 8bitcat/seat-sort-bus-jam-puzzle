// Före- och efterbilder till omritningen (OMRITNING.md): node tools/omritning.mjs <fore|efter> [filter]
// Varje scen körs på en egen sida, elva åt gången. Bilderna hamnar i tools/out/omritning/<scen>-<fore|efter>.png.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const slut = process.argv[2] || 'efter', filter = process.argv[3] ? new RegExp(process.argv[3]) : null;
const W = +(process.env.W || 390), H = +(process.env.H || 844), LANG = process.env.L || 'sv';
const UT = process.env.UT || 'tools/out/omritning'; fs.mkdirSync(UT, { recursive: true });
const idag = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
function spar(o = {}) {
  const nu = Date.now(), stj = {}, bana = o.bana || 47; for (let i = 1; i < bana; i++) stj[i] = i % 7 === 3 ? 2 : 3;
  return { v: 1, mynt: 2450, hj: { bank: 3, blanda: 2, magnet: 2, angra: 1 }, bana, stj, liv: { n: 5, t: nu, slut: [], obegr: 0 }, station: o.station || { 0: { vantsal: true, kiosk: true, klocka: true, park: true, perrong: true }, 1: { vantsal: true, kiosk: true } }, dekor: o.dekor || [],
    gava: { kort: 4, datum: '' }, svit: { n: 6, datum: idag, frys: '', milstolpar: [3] }, dag: { datum: '', klar: false, n: 9, stj: 3 }, rusning: { v: 0, klara: 0 }, gratis: { datum: idag }, kop: { own: {}, tx: [] }, guide: { klar: true, steg: 9 },
    tips: { bank: 1, full: 1, fast: 1, hinder: 1, dold: 1, grind: 1, tunnel: 1, dubbel: 1, hjalp: 1, par: 1, vip: 1, is: 1, pass: 1, stad31: 1 }, nick: 'Happy Rider 42', skapad: nu - 12 * 864e5, speldagar: [idag], sessioner: 5, glada: 40, erbjud: { visad: 0 }, ljud: { musik: false, eff: false }, ...(o.symb ? { symb: true } : {}), ...(o.lack ? { lack: o.lack } : {}) };
}
const full = { vantsal: true, kiosk: true, klocka: true, park: true, perrong: true };
const alla8 = Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i, full]));
const S = [];
const bana = (id, nr, tryck, o = {}) => S.push({ id, spar: spar({ bana: Math.max(47, nr), ...o }), kor: { typ: o.typ || 'bana', nr }, tryck, vanta: o.vanta ?? 900 });
const ruta = (id, m, data = null, o = {}) => S.push({ id, spar: spar(o), ruta: m, data, vanta: 700 });
S.push({ id: 'guide-start', spar: null, vanta: 900 });
bana('bana-12-lindby', 12, 4); bana('bana-27-lindby', 27, 6); bana('bana-47-hamn', 47, 4, { vanta: 380 }); bana('bana-56-hamn', 56, 7);
bana('bana-75-sno', 75, 5); bana('bana-88-sno', 88, 3); bana('bana-105-marknad', 105, 5); bana('bana-116-marknad', 116, 3); bana('bana-128-klock', 128, 6, { vanta: 700 }); bana('bana-140-klock', 140, 4);
bana('bana-158-tunnel', 158, 3, { vanta: 400 }); bana('bana-172-tunnel', 172, 5); bana('bana-190-sol', 190, 5); bana('bana-205-sol', 205, 3); bana('bana-218-stor', 218, 5); bana('bana-236-stor', 236, 6);
bana('dagens', 47, 4, { typ: 'dag' }); bana('rusning', 47, 4, { typ: 'rusning' }); bana('fargsymboler', 47, 4, { symb: true });
S.push({ id: 'karta-bana-3', spar: spar({ bana: 3, station: {} }), scen: 'start', vanta: 900 }, { id: 'karta-bana-47', spar: spar(), scen: 'start', vanta: 900 }, { id: 'karta-bana-215', spar: spar({ bana: 215, station: alla8 }), scen: 'start', vanta: 900 });
['lindby', 'hamnstad', 'snoberg', 'marknadsby', 'klocktorp', 'tunnelback', 'solvik', 'storstaden'].forEach((n, i) => S.push({ id: 'station-' + (i + 1) + '-' + n, spar: spar({ bana: 236, station: alla8, dekor: i === 7 ? ['fontan', 'kiosk2', 'staty', 'gran', 'karusell', 'flagga'] : [] }), stad: i, scen: 'station', vanta: 700 }));
S.push({ id: 'station-byggplats', spar: spar({ station: { 0: full, 1: { vantsal: true } } }), scen: 'station', vanta: 700 }, { id: 'butik', spar: spar(), scen: 'butik', vanta: 700 });
for (const [m, d] of [['paus'], ['installningar'], ['gava'], ['svit', 7], ['liv'], ['hjalp', { k: 'magnet' }], ['mynt'], ['erbjudande'], ['vanner'], ['stad', 1], ['sprak'], ['stationKlar', 0], ['notis'], ['pass'], ['full'], ['forlust']]) ruta('ruta-' + m.toLowerCase(), m, d);
ruta('ruta-busslack', 'lack', {}, { bana: 100 });
for (const [i, n] of [[1, 'hamnstad'], [2, 'snoberg'], [3, 'marknadsby'], [4, 'klocktorp'], [5, 'tunnelback'], [6, 'solvik'], [7, 'storstaden']]) ruta('nystad-' + n, 'nyStad', i, { bana: i * 30 + 1 });
S.push({ id: 'resultat', spar: spar(), kor: { typ: 'bana', nr: 12 }, tryck: 99, klar: true, vanta: 2200 });
S.push({ id: 'gavan-oppnas', spar: spar(), ruta: 'gava', klick: 'gava-ta', vanta: 700 });

const srv = await startServer(0), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const fel = [], jobb = S.filter((s) => !filter || filter.test(s.id));
async function kor(s) {
  const ctx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true }), pg = await ctx.newPage();
  pg.on('pageerror', (e) => fel.push(`${s.id}: ${e.message}`));
  pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) fel.push(`${s.id}: ${m.text()}`); });
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' })); await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/seatsort.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Busy Rider 42","rang":12,"streak":4,"inne":true}]}' }));
  await pg.addInitScript((sp) => { window.__betygTest = { requestReview: async () => {} }; if (sp) { localStorage.setItem('seatsort.spar', JSON.stringify(sp)); localStorage.setItem('seatsort.notis', JSON.stringify({ asked: true, on: false })); } }, s.spar);
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${LANG}&notch=1&testkop=1&testnotis=1`);
  await pg.waitForFunction(() => window.__G && window.__zon, null, { timeout: 30000 });
  const ev = (f, a) => pg.evaluate(f, a);
  const tryck = async (id) => { const p = await ev((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id); if (p) await pg.mouse.click(...p); return !!p; };
  await pg.waitForTimeout(300);
  if (s.spar) await ev(() => { for (let i = 0; i < 9 && window.__G.modal; i++) window.__test.stang(); });
  if (s.stad != null) await ev((i) => { window.__test.G.stad = i; }, s.stad);
  if (s.scen) await ev((x) => window.__test.till(x), s.scen);
  if (s.stad != null) await ev((i) => { window.__test.G.stad = i; }, s.stad);
  if (s.kor) {
    await ev(({ typ, nr }) => window.__test.spela(typ, nr), s.kor); await pg.waitForTimeout(700);
    const o = (await ev(() => window.__test.los())) || [];
    for (let i = 0; i < Math.min(s.tryck, o.length); i++) { await pg.waitForFunction(() => window.__spel.P.ko.length < 3, null, { timeout: 8000 }).catch(() => {}); await tryck('pers-' + o[i]); await pg.waitForTimeout(230); }
    if (s.klar) await pg.waitForFunction(() => window.__G.modal === 'klar', null, { timeout: 20000 });
  }
  if (s.ruta) { if (s.ruta === 'paus' || s.ruta === 'full' || s.ruta === 'forlust') { await ev(() => window.__test.spela('bana', 47)); await pg.waitForTimeout(700); } await ev(([m, d]) => window.__test.oppna(m, d), [s.ruta, s.data]); }
  if (s.klick) { await pg.waitForTimeout(400); if (!await tryck(s.klick)) fel.push(s.id + ': ingen ' + s.klick + ' ' + (await ev(() => window.__zoner().join(',')))); }
  await pg.waitForTimeout(s.vanta);
  await pg.screenshot({ path: `${UT}/${s.id}-${slut}.png` });
  await ctx.close();
}
const ko = [...jobb]; await Promise.all(Array.from({ length: +(process.env.N || 11) }, async () => { while (ko.length) { const s = ko.shift(); try { await kor(s); } catch (e) { fel.push(`${s.id}: ${e.message}`); } } }));
console.log(`${jobb.length} scener`, 'FEL', JSON.stringify(fel)); await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
