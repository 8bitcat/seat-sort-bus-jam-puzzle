// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de…|alla] [iphone69|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868) och ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap → app/store/iap/granskning.jpg (butiken med köpen)
// En spelare som kommit en bit (bana 47, Gamla stan): 1 bana 45 med en bil på väg ut, 2 turistbussen (bana 30),
// 3 kartan över Pixelport, 4 garaget uppgraderat, 5 tåget i Flygfältet (bana 64), 6 tre stjärnor efter en bana.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IAP = process.argv[2] === 'iap';
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'ipad'];

function spar() {
  const nu = Date.now(), d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const stj = {}; for (let i = 1; i < 47; i++) stj[i] = i % 7 === 3 ? 2 : 3;
  return {
    v: 1, mynt: 12450, bogser: 3, angra: 4, bana: 47, stj,
    gar: { upp: { linjer: 3, blommor: 2, lyktor: 2, automat: 1, kiosk: 1 }, t: nu - 3 * 36e5, kassa: 0 },
    gava: { kort: 5, datum: idag }, svit: { n: 6, datum: idag }, dag: { datum: idag, klar: true, n: 9 }, vecka: { v: 0, klara: 0 },
    kop: { own: {}, tx: [] }, guide: { klar: true, steg: 9 }, nick: 'Zippy Parker 42', skapad: nu - 12 * 864e5,
    speldagar: [idag], sessioner: 30, glada: 40, erbjud: { visad: nu - 5 * 864e5, slut: 0 }, ljud: { musik: false, eff: false },
    skin: 'vanlig', forstaAngra: true, sedd: {},
  };
}

const fel = [];
const srv = await startServer(0), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/seatsort.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  await pg.addInitScript((s) => {
    if (!sessionStorage.getItem('lagd')) { localStorage.setItem('seatsort.spar', JSON.stringify(s)); localStorage.setItem('seatsort.notis', JSON.stringify({ asked: true, on: false })); sessionStorage.setItem('lagd', '1'); }
  }, spar());
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch=1' : ''}`);
  await pg.waitForFunction(() => window.__G && window.__zon, null, { timeout: 30000 });
  const ev = (f, a) => pg.evaluate(f, a);
  await pg.waitForTimeout(600);
  await ev(() => { while (window.__G.modal) window.__test.stang(); });
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  if (IAP) {
    await ev(() => window.__test.till('butik'));
    await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    await pg.close(); continue;
  }
  let n = 0;
  const bild = async (vanta = 500) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };
  const tryck = async (id) => {
    const p = await ev((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
    if (p) await pg.mouse.click(p[0], p[1]);
    return !!p;
  };
  // kör ut de första bilarna i lösningen, och fånga en bil mitt i farten
  const korUt = async (antal, fanga) => {
    const ordning = await ev(() => window.__test.los());
    for (let i = 0; i < Math.min(antal, ordning.length); i++) { await tryck('bil-' + ordning[i]); await pg.waitForTimeout(i === antal - 1 && fanga ? fanga : 700); }
  };
  // 1 bana 45 i Gamla stan med en bil på väg ut
  await ev(() => window.__test.spela('bana', 45)); await pg.waitForTimeout(500);
  await korUt(3, 230); await bild(0);
  // 2 turistbussen (bossbana 30)
  await ev(() => window.__test.spela('bana', 30)); await pg.waitForTimeout(500);
  await korUt(2); await bild();
  // 3 kartan över Pixelport
  await ev(() => window.__test.till('start')); await bild(700);
  // 4 garaget, uppgraderat
  await ev(() => window.__test.till('garage')); await bild(700);
  // 5 tåget i Flygfältet (bana 64)
  await ev(() => window.__test.spela('bana', 64)); await pg.waitForTimeout(500);
  await korUt(2); await bild();
  // 6 tre stjärnor efter en bana
  await ev(() => window.__test.spela('bana', 47)); await pg.waitForTimeout(500);
  await korUt(99); await pg.waitForFunction(() => window.__G.modal === 'klar', null, { timeout: 15000 }).catch(() => {});
  await bild(1600);
  await pg.close();
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
}
await br.close(); srv.close();
if (fel.length) { console.log('FEL:\n' + fel.join('\n')); process.exit(1); }
