// Prov av 1.1.2-balansen: stationens steg, erbjudandena (ett per pass, i rätt ordning), speldagarna och en sparfil från 1.1.1.
//   node tools/prov-balans.mjs [sv 390 844]     GAMMAL=<mapp med 1.1.1> jämför också sparfilen mot den gamla versionen
import { chromium } from 'playwright'; import { startServer } from './serve.mjs'; import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const [lang = 'sv', W = 390, H = 844] = process.argv.slice(2), fel = [], ok = (v, s) => { console.log(v ? '  ok ' : '  FEL', s); if (!v) fel.push(s); };
const srv = await startServer(0), NY = `http://127.0.0.1:${srv.address().port}`, br = await chromium.launch({ args: ['--use-angle=d3d11', '--mute-audio'] });
fs.mkdirSync('shots', { recursive: true });
async function sida(bas, spar) {
  const cx = await br.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: 2, hasTouch: true }), pg = await cx.newPage();
  pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) fel.push(m.text()); }); pg.on('pageerror', (e) => fel.push('PAGEERROR ' + e.message));
  await pg.route(/8bitcat\.io/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
  if (spar) await pg.addInitScript((s) => { if (!localStorage.getItem('seatsort.spar')) localStorage.setItem('seatsort.spar', s); }, JSON.stringify(spar));
  await pg.goto(`${bas}/?lang=${lang}&notch=1&testkop=1`); await pg.waitForFunction(() => window.__G && window.__zon && window.__test); await pg.waitForTimeout(400);
  pg.shot = async (n) => { await pg.waitForTimeout(450); await pg.screenshot({ path: `shots/bal-${lang}-${W}-${n}.png` }); };
  pg.tryck = async (id, vanta = 900) => { const p = await pg.evaluate((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id); if (!p) { fel.push('hittar inte ' + id); return; } await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(vanta); };
  return pg;
}
const d = (n) => { const x = new Date(Date.now() - n * 864e5); return x.toLocaleDateString('sv-SE'); }, stj = (n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, 1 + (i % 3)]));
const bas = { v: 1, mynt: 2345, bana: 96, stj: stj(95), guide: { klar: true, steg: 9 }, hj: { bank: 2, blanda: 1, magnet: 3, angra: 4 }, station: { 0: { vantsal: true, kiosk: true, klocka: true, park: true, perrong: true }, 1: { vantsal: true, kiosk: true }, 3: { vantsal: true } }, dekor: ['fontan'], kistor: { 0.1: 1 }, speldagar: [d(9), d(8), d(7), d(6), d(2)], svit: { n: 1, datum: d(2), frys: '', milstolpar: [3] }, gava: { kort: 5, datum: d(2) }, kop: { own: { linjekort: true }, tx: ['1'] }, tips: { pass: 1, stad91: 1, bank: 1, hjalp: 1 }, sessioner: 9, lack: 'guld', nick: 'Prov 1' };

console.log('stationen i steg');
{ const pg = await sida(NY, { ...bas, mynt: 9000 }); await pg.evaluate(() => window.__test.till('station')); await pg.shot('station-fore');
  const m = () => pg.evaluate(() => ({ mynt: __S.mynt, steg: JSON.stringify(__S.steg), st: JSON.stringify(__S.station[3]) }));
  const a = await m(); await pg.tryck('bygg-kiosk', 300); await pg.screenshot({ path: `shots/bal-${lang}-${W}-steg-anim.png` }); await pg.waitForTimeout(700); await pg.tryck('bygg-kiosk'); await pg.tryck('bygg-park'); await pg.tryck('bygg-klocka'); await pg.tryck('bygg-klocka'); await pg.tryck('bygg-perrong'); const b = await m(); await pg.waitForTimeout(2500); await pg.shot('station-steg'); ok(b.mynt < a.mynt && /"kiosk":2/.test(b.steg), `två steg på kiosken: ${a.mynt} → ${b.mynt} mynt, ${b.steg}`);
  await pg.reload(); await pg.waitForFunction(() => window.__test); ok((await m()).steg === b.steg && (await m()).mynt === b.mynt, 'stegen finns kvar efter omstart');
  await pg.evaluate(() => { __S.mynt = 99999; window.__test.till('station'); }); await pg.waitForFunction(() => window.__zon('bygg-kiosk')); for (let i = 0; i < 14 && await pg.evaluate(() => !!window.__zon('bygg-kiosk')); i++) await pg.tryck('bygg-kiosk', 800); ok(/"kiosk":true/.test((await m()).st), 'kiosken blir klar: ' + (await m()).st); await pg.waitForTimeout(1500); await pg.shot('station-klar'); await pg.context().close(); }

console.log('speldagarna och butiken');
{ const pg = await sida(NY, bas), s = await pg.evaluate(() => ({ n: __S.svit.n })); ok(s.n === 6, `fem gamla speldagar + i dag efter en missad dag = ${s.n}`); await pg.evaluate(() => window.__test.oppna('gava')); await pg.shot('gava'); await pg.evaluate(() => window.__test.oppna('svit', 7)); await pg.shot('svit'); await pg.evaluate(() => { window.__test.stang(); window.__test.till('butik'); }); await pg.shot('butik'); await pg.context().close(); }

console.log('erbjudandena');
{ const pg = await sida(NY, { ...bas, kop: { own: {}, tx: [] }, hj: { bank: 0, blanda: 0, magnet: 0, angra: 0 }, mynt: 1000, lack: '' });
  const full = async () => { await pg.evaluate(() => { window.__test.spela('bana', 96); const B = window.__spel.P.B; B.pers.filter((p) => p.var === 'torg').slice(4).forEach((p) => { p.var = 'buss'; B.rut[p.y * B.C + p.x] = -1; }); window.__test.oppna('full'); }); await pg.waitForTimeout(500); return pg.evaluate(() => !!window.__zon('full-kop')); };
  ok(!(await full()), 'Räddningspaketet visas inte före startpaketet'); await pg.shot('full-utan'); await pg.tryck('full-bank', 500); ok(await pg.evaluate(() => !!window.__zon('full-kop')), 'den som trycker på +BÄNK utan att ha någon får se det'); await pg.shot('full-bett');
  await pg.evaluate(() => { __S.erbjud.visad = Date.now() - 80 * 36e5; __S.liv.n = 0; __S.liv.t = Date.now(); window.__test.till('start'); window.__test.spela('bana', 96); }); await pg.waitForTimeout(500); ok(await pg.evaluate(() => __G.modal === 'liv' && !!window.__zon('liv-kort')), 'Linjekortet visas när liven är slut'); await pg.shot('liv');
  await pg.evaluate(() => { __S.liv.n = 3; }); ok(!(await full()), 'inget andra erbjudande i samma pass'); await pg.evaluate(() => { window.__test.stang(); window.__test.oppna('hjalp', { k: 'bank' }); }); await pg.shot('hjalp');
  await pg.reload(); await pg.waitForFunction(() => window.__test); await pg.evaluate(() => { __S.hj.bank = 0; }); ok(await full(), 'nästa pass får Räddningspaketet visas'); await pg.shot('full-kop'); await pg.evaluate(() => { window.__test.oppna('forlust', { nr: 96, typ: 'bana' }); }); await pg.shot('forlust'); await pg.context().close(); }

if (process.env.GAMMAL) {
  console.log('sparfilen från 1.1.1');
  const T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' }, g = http.createServer((q, r) => { const f = path.join(process.env.GAMMAL, q.url.split('?')[0].replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); }); await new Promise((r) => g.listen(0, '127.0.0.1', r));
  const las = () => Promise.all(['data', 'spar', 'banor'].map((f) => import(new URL(`js/${f}.js`, location.href).href))).then(([D, SP]) => { const S = __S, pris = {}; for (let s = 0; s <= SP.stadNu(); s++) D.BYGGEN.forEach((b, k) => { if (!SP.byggd(s, b)) pris[s + b] = D.byggPris(s, k); }); return { spar: JSON.parse(JSON.stringify(S)), pris, byggen: SP.antalByggen(), faktor: SP.myntFaktor(), liv: SP.livNu(), svit: SP.svitNu(), lack: SP.lackNu() }; });
  const flera = { 'bana 96': bas, 'bana 12, inga köp': { ...bas, bana: 12, stj: stj(11), station: { 0: { vantsal: true } }, kop: { own: {}, tx: [] }, lack: '' }, 'bana 235, nästan allt': { ...bas, bana: 235, stj: stj(234), mynt: 60000, station: Object.fromEntries([0, 1, 2, 3, 4, 5].map((s) => [s, bas.station[0]])) }, 'bana 262, efter linjen': { ...bas, bana: 262, stj: stj(261) }, 'bana 700': { ...bas, bana: 700, stj: stj(699) } };
  for (const [namn, sp] of Object.entries(flera)) {
    const p1 = await sida(`http://127.0.0.1:${g.address().port}`, sp), a = await p1.evaluate(las), rad = await p1.evaluate(() => localStorage.getItem('seatsort.spar')); await p1.context().close();
    const p2 = await sida(NY, JSON.parse(rad)), b = await p2.evaluate(las);
    const lika = ['mynt', 'bana', 'stj', 'hj', 'station', 'dekor', 'kistor', 'kop', 'gava', 'lack', 'speldagar', 'dag', 'pass'].filter((k) => JSON.stringify(a.spar[k]) !== JSON.stringify(b.spar[k])); ok(!lika.length, `${namn}: mynt, banor, stjärnor, hjälp, byggen, dekor och köp är kvar${lika.length ? ' – skiljer: ' + lika.join(',') : ''}`);
    const dyrare = Object.keys(a.pris).filter((k) => b.pris[k] > a.pris[k]); ok(!dyrare.length, `${namn}: inget bygge i en öppen stad är dyrare (${Object.keys(a.pris).length} priser)`); ok(b.byggen === a.byggen && b.faktor === a.faktor && b.svit >= a.svit && b.lack === a.lack && b.liv >= a.liv, `${namn}: ${b.byggen} byggen, speldagar ${a.svit} → ${b.svit}`);
    await p2.evaluate((n) => window.__test.spela('bana', n), sp.bana); await p2.waitForTimeout(300); ok(await p2.evaluate(async () => !!(await window.__test.los())), `${namn}: bana ${sp.bana} startar och går att lösa`); await p2.context().close();
  }
  g.close();
}
await br.close(); srv.close(); console.log(fel.length ? `✗ ${fel.length} fel: ${fel.join(' | ')}` : '✓ inga fel'); process.exit(fel.length ? 1 : 0);
