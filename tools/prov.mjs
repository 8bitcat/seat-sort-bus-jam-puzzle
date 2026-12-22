// Genomspelning med Playwright som en ny spelare: node tools/prov.mjs [sv|en|…] [bredd höjd]
// Guiden (bana 1, stationen, bana 2), sedan varje skärm och ruta. En skärmbild per steg i shots/<språk>-NN-<namn>.png.
// Avslutar med fel om konsolen visar fel.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 390), H = +(process.argv[4] || 844);
const srv = await startServer(0), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true });
const fel = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push(m.text()); });
pg.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/seatsort.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[{"kod":"222333","namn":"Busy Rider 42","rang":12,"streak":4,"inne":true}]}' }));
await pg.addInitScript(() => { window.__betygTest = { requestReview: async () => {} }; });
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1&testkop=1&testnotis=1`);
await pg.waitForFunction(() => window.__G && window.__zon, null, { timeout: 30000 });
const n = { i: 0 }, ev = (f, a) => pg.evaluate(f, a);
const shot = async (namn) => { await pg.waitForTimeout(450); await pg.screenshot({ path: `shots/${lang}-${String(++n.i).padStart(2, '0')}-${namn}.png` }); };
async function tryck(id, vanta = 250) {
  for (let f = 0; f < 80; f++) {
    const p = await ev((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
    if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(vanta); return true; }
    await pg.waitForTimeout(100);
  }
  throw new Error('hittar inte ' + id + ' (guide ' + await ev(() => window.__guide()) + ', zoner ' + (await ev(() => window.__zoner())).join(',') + ')');
}
// lös banan: lösaren ger ordningen, vänta tills varje resenär går att trycka på
async function losBanan() {
  const ordning = await ev(() => window.__test.los());
  if (!ordning) throw new Error('lösaren hittar ingen väg');
  for (const id of ordning) {
    await pg.waitForFunction(() => !window.__spel.P.ko.length || window.__spel.P.ko.length < 3, null, { timeout: 8000 });
    await tryck('pers-' + id, 160);
  }
  await pg.waitForFunction(() => window.__G.modal === 'klar', null, { timeout: 15000 });
}
fs.mkdirSync('shots', { recursive: true });
await shot('bana1-guide');
await tryck('pers-0', 700);
await shot('bana1-efter-forsta');
await losBanan();
await pg.waitForTimeout(1500);
await shot('resultat-guide');
await tryck('res-station', 600);
await shot('station-guide');
await tryck('bygg-vantsal', 900);
await shot('station-byggd');
await tryck('tab-spela', 700);
await shot('bana2');
await losBanan();
await pg.waitForTimeout(1500);
await shot('resultat');
await tryck('res-nasta', 500);
await shot('notisfragan');
if (await ev(() => window.__G.modal === 'notis')) await tryck('notis-ja', 500);
await shot('bana3');
// kör fast med flit: fyll bänken
await ev(() => { const P = window.__spel.P; P.B.bankMax = P.B.bank.length; });
const fel1 = await ev(() => { const B = window.__spel.P.B; const p = B.pers.find((q) => q.var === 'torg' && q.f !== B.bussar[B.bi]?.f); return p ? p.id : null; });
if (fel1 != null) { await tryck('pers-' + fel1, 900); }
await shot('bank-full');
await ev(() => { window.__test.oppna('full'); });
await shot('ruta-full');
await ev(() => { window.__test.stang(); window.__spel.borjaOm(); });
await pg.waitForTimeout(600);
await tryck('paus', 600);
await shot('paus');
await tryck('paus-installningar', 400);
await shot('installningar');
await ev(() => window.__test.stang());
await pg.waitForTimeout(400);
await tryck('paus', 500);
console.log('efter paus', await ev(() => [window.__G.modal, window.__G.scen, window.__zoner().join(',')]));
await tryck('paus-hem', 900);
await shot('kartan');
for (const [m, namn] of [['gava', 'gava'], ['svit', 'svit'], ['liv', 'liv'], ['hjalp', 'hjalp'], ['mynt', 'mynt'], ['erbjudande', 'erbjudande'], ['vanner', 'vanner'], ['flerspel', 'flerspel'], ['stad', 'stad'], ['sprak', 'sprak'], ['stationKlar', 'station-klar']]) {
  try { await ev((m) => window.__test.oppna(m, m === 'hjalp' ? { k: 'bank' } : m === 'stad' ? 0 : m === 'svit' ? 3 : m === 'stationKlar' ? 0 : null), m); await shot('ruta-' + namn); await ev(() => window.__test.stang()); } catch (e) { fel.push('ruta ' + m + ': ' + e.message); }
}
await tryck('tab-station', 700);
await shot('station');
await tryck('tab-butik', 700);
await shot('butik');
await pg.mouse.wheel(0, 600); await shot('butik-ner');
await tryck('tab-spela', 700);
// dagens och rusningen
await ev(() => { window.__S.bana = 12; });
await tryck('kort-dag', 900);
await shot('dagens');
await ev(() => window.__test.till('start'));
await shot('kartan-bana12');
console.log('FEL', JSON.stringify(fel, null, 1));
await br.close(); srv.close();
process.exit(fel.length ? 1 : 0);
