// Provar självuppdateringens paket utan 1.1-innehållet: ROT=tools/out/w1 node tools/prov-innehall.mjs [sv 390 844]
// En spelare vid bana 131 med mynt och stjärnor: skärmbilder, inga fel, och inget av det nya får synas.
import { chromium } from 'playwright'; import { startServer } from './serve.mjs'; import fs from 'node:fs';
const [lang = 'sv', W = 390, H = 844] = process.argv.slice(2), MED = !!process.env.MED;
const srv = await startServer(0), br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2, hasTouch: true }), fel = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) fel.push(m.text()); }); pg.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message));
await pg.route(/8bitcat\.io/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[{"kod":"222333","namn":"Busy Rider 42","rang":12,"streak":4,"inne":true}]}' }));
const d = new Date().toLocaleDateString('sv-SE');
await pg.addInitScript((d) => { const stj = {}; for (let i = 1; i <= 130; i++) stj[i] = 3; localStorage.setItem('seatsort.spar', JSON.stringify({ v: 1, mynt: 90000, bana: 131, stj, guide: { klar: true, steg: 9 }, station: { 0: { vantsal: true, kiosk: true, klocka: true } }, kop: { own: { linjekort: true, start: true }, tx: [] }, gava: { kort: 1, datum: d }, tips: { stad121: 1 } })); }, d);
await pg.goto(`http://127.0.0.1:${srv.address().port}/?lang=${lang}&notch=1&testkop=1`); await pg.waitForFunction(() => window.__G && window.__zon);
fs.mkdirSync('shots', { recursive: true }); const zoner = new Set();
const shot = async (n) => { await pg.waitForTimeout(500); (await pg.evaluate(() => window.__zoner())).forEach((z) => zoner.add(z)); await pg.screenshot({ path: `shots/inn-${MED ? 'med' : 'utan'}-${lang}-${n}.png` }); };
await shot('karta');
for (const [m, a] of [['stad', 1], ['vanner', null], ['lack', {}], ['installningar', null], ['svit', 14], ['nyStad', 4]]) { await pg.evaluate(([m, a]) => window.__test.oppna(m, a), [m, a]); await shot(m); await pg.evaluate(() => window.__test.stang()); }
await pg.evaluate(() => window.__test.till('station')); await shot('station');
await pg.evaluate(() => window.__test.till('butik')); await shot('butik');
await pg.evaluate(() => window.__test.spela('bana', 131)); await shot('bana131');
const B = await pg.evaluate(() => { const B = window.__spel.P.B; return { nya: B.pers.filter((p) => p.is || p.vip || p.par != null).length, los: !!window.__test.los() }; });
const nytt = [...zoner].filter((z) => /^pass|^kista-|angra|^bygg-(park|perrong)|lack_|lack-(rutig|blom|stjarn|natt|regn|vinter)/.test(z));
console.log(lang, W, H, 'nytt innehåll synligt:', nytt.join(',') || 'inget', JSON.stringify(B), 'FEL', JSON.stringify(fel));
await br.close(); srv.close(); process.exit(fel.length || (!MED && (nytt.length || B.nya)) ? 1 : 0);
