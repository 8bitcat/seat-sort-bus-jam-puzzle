// En ny spelares första tio minuter i verklig tid: node tools/prov-tio-min.mjs [minuter]. Banorna löses av lösaren med TANK s per tryck, köp och ruta för ruta som en spelare.
import { chromium } from 'playwright'; import { startServer } from './serve.mjs'; import fs from 'node:fs';
const MIN = +(process.argv[2] || 10), TANK = 1300, srv = await startServer(0), br = await chromium.launch({ args: ['--use-angle=d3d11', '--mute-audio'] });
const pg = await (await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })).newPage(), fel = []; fs.mkdirSync('shots', { recursive: true });
pg.on('pageerror', (e) => fel.push(e.message)); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) fel.push(m.text()); });
await pg.route(/8bitcat\.io/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${srv.address().port}/?lang=sv&notch=1&testkop=1`); await pg.waitForFunction(() => window.__G && window.__zon && window.__spel?.P?.B); const t0 = Date.now(), sek = () => Math.round((Date.now() - t0) / 1000);
const zoner = () => pg.evaluate(() => window.__zoner()), lage = () => pg.evaluate(() => ({ modal: window.__G.modal, scen: window.__G.scen, bana: window.__S.bana, mynt: window.__S.mynt, steg: JSON.stringify(window.__S.steg), st: JSON.stringify(window.__S.station), fas: !!window.__spel.P?.B }));
async function tryck(id, v = 300) { const p = await pg.evaluate((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id); if (!p) return false; await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(v); return true; }
let bana = 0, start = 0, forst = {}, stat = 0, plan = null, nr = ''; const logg = [], hand = (s) => { console.log(`${String(sek()).padStart(4)} s  ${s}`); logg.push([sek(), s]); };
let pank = 0, fast = 0, sist = '';
while (sek() < MIN * 60 && fast < 40) {
  const l = await lage(), z = await zoner(), nyck = JSON.stringify([l, z.length]); fast = nyck === sist ? fast + 1 : 0; sist = nyck;
  if (l.modal === 'klar') {
    if (start) { hand(`bana ${bana} klar på ${sek() - start} s, ${l.mynt} mynt`); start = 0; plan = null; await pg.waitForTimeout(2500); }
    if (z.includes('res-station') && (stat < 1 || bana % 2 === 0)) { stat++; await tryck('res-station', 900); continue; }
    for (const id of ['res-nasta', 'res-station']) if (z.includes(id)) { await tryck(id, 700); break; } continue;
  }
  if (l.modal) { if (!forst[l.modal]) { forst[l.modal] = 1; hand('ruta: ' + l.modal); await pg.screenshot({ path: `shots/tio-${l.modal}.png` }); } if (l.modal === 'mynt') pank = l.bana; const id = z.find((x) => /ta$|hamta|oppna$/.test(x) && !/butik|installn/.test(x)) || z.find((x) => /stang|kryss|nej|^x$|senare/.test(x)); await pg.waitForTimeout(1500); if (!id || !await tryck(id, 700)) await pg.evaluate(() => window.__test.stang()); continue; }
  if (l.scen === 'station') { const id = z.find((x) => x.startsWith('bygg-')), fore = [l.mynt, l.steg, l.st].join(); if (id && pank !== l.bana) { await pg.waitForTimeout(1200); await tryck(id, 900); const e = await lage(); if ([e.mynt, e.steg, e.st].join() !== fore) { hand(`bygger (${id}): ${l.mynt} → ${e.mynt} mynt ${e.steg}`); continue; } } await tryck('tab-spela', 900); continue; }
  if (l.scen === 'spel' || z.some((x) => x.startsWith('pers-'))) {
    const n = await pg.evaluate(() => window.__spel.P.n ?? window.__S.bana); if (!start) { start = sek(); bana = n; plan = null; }
    if (!plan) { await pg.waitForTimeout(1200); plan = await pg.evaluate(() => window.__test.los()); if (!plan) { hand('ingen lösning'); break; } }
    if (!plan.length) { await pg.waitForTimeout(300); continue; }
    if (await tryck('pers-' + plan[0], 0)) { plan.shift(); await pg.waitForTimeout(TANK); } else await pg.waitForTimeout(150); continue;
  }
  if (l.mynt >= 80 && stat < 60 && l.bana % 3 === 0 && forst.st !== l.bana) { forst.st = l.bana; if (await tryck('tab-station', 900)) continue; }
  if (!await tryck('spela', 900) && !await tryck(z.find((x) => /spela/.test(x)) || '', 900)) await pg.waitForTimeout(400);
}
if (fast >= 40) { fel.push('fastnade: ' + sist + ' ' + (await zoner()).join(',')); }
await pg.screenshot({ path: 'shots/tio-slut.png' }); console.log(fel.length ? '✗ ' + fel.join('\n') : '✓ inga fel'); await br.close(); srv.close(); process.exit(fel.length ? 1 : 0);
