// Genomspelning med Playwright som en ny spelare: node tools/prov.mjs [sv|en|…] [bredd höjd]
// Guiden (bana 1, garaget, bana 2), sedan varje skärm och ruta. En skärmbild per steg i shots/<språk>-NN-<namn>.png.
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
await pg.route('**/seatsort.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[{"kod":"222333","namn":"Zippy Parker 42","rang":12,"streak":4,"inne":true}]}' }));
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
async function losBanan() {
  const ordning = await ev(() => window.__test.los());
  for (const id of ordning) { if (await ev((id) => window.__spel.P.B.fordon[id].ute, id)) continue; await tryck('bil-' + id, 120); }
  await pg.waitForFunction(() => window.__G.modal === 'klar', null, { timeout: 8000 });
}
fs.mkdirSync('shots', { recursive: true });
await shot('bana1-guide');
await tryck('bil-0', 600);
await shot('bana1-tryck-resten');
await losBanan();
await pg.waitForTimeout(1300);
await shot('resultat-guide');
await tryck('res-garage');
await shot('garage-guide');
await tryck('upp-linjer');
await shot('garage-linjer');
await tryck('tab-spela', 600);
await shot('bana2-buss');
await tryck('bil-0', 400);
await shot('bana2-tips');
await tryck('tips', 300);
await shot('bana2-guiden-klar');
await losBanan();
await pg.waitForTimeout(1300);
await shot('resultat');
await tryck('res-nasta', 400);
await shot('notisfragan');
if (await ev(() => window.__G.modal === 'notis')) await tryck('notis-ja', 400);
await shot('bana3');
// en krock med flit: tryck på en bil som inte kan köra ut
const fast = await ev(() => window.__test.fast());
await ev(() => { window.__spel.P.B.krock = 2; });
if (fast != null) { await tryck('bil-' + fast, 200); await shot('krock'); await pg.waitForTimeout(900); await shot('krockarna-slut'); }
if (await ev(() => window.__G.modal === 'fast')) await tryck('fast-om', 300);
await tryck('paus'); await shot('paus');
await tryck('paus-hem', 400); await shot('kartan');
await tryck('kort-gava'); await shot('gava'); await tryck('gava-ta', 400);
await tryck('gata-0'); await shot('gatan'); await tryck('stang');
await tryck('tab-garage'); await shot('garaget');
await ev(() => { window.__S.mynt = 50000; });
await tryck('upp-blommor'); await tryck('upp-blommor'); await tryck('upp-lyktor'); await tryck('hamta');
await shot('garaget-uppgraderat');
await tryck('tab-butik'); await shot('butik');
await tryck('installningar'); await shot('installningar');
await tryck('inst-sprak'); await shot('sprak'); await tryck('stang');
await tryck('stang');
await tryck('vanner'); await shot('kompisar'); await tryck('stang');
await ev(() => window.__test.oppna('flerspel')); await pg.waitForTimeout(600); await shot('fler-spel'); await tryck('stang');
await ev(() => window.__test.oppna('kop', { k: 'nyckel' })); await shot('kop-nyckel'); await tryck('stang');
await ev(() => { window.__S.erbjud.visad = Date.now(); window.__test.oppna('erbjudande'); }); await shot('erbjudande'); await tryck('stang');
await ev(() => window.__test.spela('bana', 10)); await shot('bana10-boss');
await ev(() => window.__test.spela('bana', 45)); await shot('bana45-gamla');
await ev(() => window.__test.spela('bana', 64)); await shot('bana64-flyg');
await ev(() => window.__test.spela('bana', 90)); await shot('bana90-berg');
await ev(() => window.__test.spela('bana', 25)); await shot('bana25-hamn');
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'Inga fel');
await br.close(); srv.close();
process.exit(fel.length ? 1 : 0);
