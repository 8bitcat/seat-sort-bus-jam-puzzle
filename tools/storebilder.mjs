// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, med en rubrik överst
// i spelets egen pixelstil (K27: varje bild har en rubrik, och den första visar kärnmomentet).
//   node tools/storebilder.mjs [en|sv|de…|alla] [iphone69|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868) och ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap → app/store/iap/granskning.jpg (butiken med köpen)
// En spelare som kommit en bit (bana 47 i Hamnstad): 1 resenärer på väg till bussen, 2 bänken och dubbeldäckaren i Klocktorp,
// 3 kartan över busslinjen, 4 stationen med byggena, 5 tunnlarna i Tunnelbäck, 6 tre stjärnor efter en bana.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IAP = process.argv[2] === 'iap';
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3, ut: [1320, 2868] }, ipad: { vp: [1032, 1376], dpr: 2, ut: [2064, 2752] }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'ipad'];

// rubrikerna, en per bild och språk
const RUBRIK = {
  en: ['Send every traveller to the bus in their colour', 'Don\'t let the bench fill up!', 'Build a bus line through 8 towns', 'Build stations for more coins', 'New buses and rules in every town', 'Clear the square for three stars'],
  sv: ['Skicka varje resenär till bussen i sin färg', 'Låt inte bänken bli full!', 'Bygg en busslinje genom 8 städer', 'Bygg stationer för fler mynt', 'Nya bussar och regler i varje stad', 'Töm torget för tre stjärnor'],
  de: ['Schick jeden Fahrgast in den Bus seiner Farbe', 'Lass die Bank nicht voll werden!', 'Bau eine Buslinie durch 8 Städte', 'Bau Stationen für mehr Münzen', 'Neue Busse und Regeln in jeder Stadt', 'Räum den Platz für drei Sterne'],
  fr: ['Envoie chaque voyageur dans le bus de sa couleur', 'Ne laisse pas le banc se remplir !', 'Construis une ligne de bus à travers 8 villes', 'Construis des gares pour plus de pièces', 'Nouveaux bus et nouvelles règles dans chaque ville', 'Vide la place pour trois étoiles'],
  es: ['Lleva a cada viajero al autobús de su color', '¡Que no se llene el banco!', 'Crea una línea de autobús por 8 pueblos', 'Construye estaciones para más monedas', 'Nuevos autobuses y reglas en cada pueblo', 'Vacía la plaza para tres estrellas'],
  it: ['Manda ogni viaggiatore sul bus del suo colore', 'Non far riempire la panchina!', 'Costruisci una linea di bus in 8 città', 'Costruisci stazioni per più monete', 'Nuovi bus e regole in ogni città', 'Svuota la piazza per tre stelle'],
  pt: ['Leve cada viajante ao ônibus da sua cor', 'Não deixe o banco encher!', 'Crie uma linha de ônibus por 8 cidades', 'Construa estações para ganhar mais moedas', 'Novos ônibus e regras em cada cidade', 'Esvazie a praça e ganhe três estrelas'],
  nl: ['Stuur elke reiziger naar de bus in zijn kleur', 'Laat het bankje niet vol raken!', 'Bouw een buslijn door 8 dorpen', 'Bouw stations voor meer munten', 'Nieuwe bussen en regels in elk dorp', 'Maak het plein leeg voor drie sterren'],
  da: ['Send hver passager til bussen i sin farve', 'Lad ikke bænken blive fuld!', 'Byg en buslinje gennem 8 byer', 'Byg stationer for flere mønter', 'Nye busser og regler i hver by', 'Tøm torvet for tre stjerner'],
  nb: ['Send hver passasjer til bussen i sin farge', 'Ikke la benken bli full!', 'Bygg en busslinje gjennom 8 byer', 'Bygg stasjoner for flere mynter', 'Nye busser og regler i hver by', 'Tøm torget for tre stjerner'],
  fi: ['Lähetä jokainen matkustaja oman värinsä bussiin', 'Älä anna penkin täyttyä!', 'Rakenna bussilinja 8 kaupungin läpi', 'Rakenna asemia, saat enemmän kolikoita', 'Uudet bussit ja säännöt joka kaupungissa', 'Tyhjennä tori ja saat kolme tähteä'],
  pl: ['Wyślij każdego pasażera do autobusu w jego kolorze', 'Nie daj ławce się zapełnić!', 'Zbuduj linię autobusową przez 8 miast', 'Buduj stacje, zdobywaj więcej monet', 'Nowe autobusy i zasady w każdym mieście', 'Opróżnij plac i zdobądź trzy gwiazdki'],
  tr: ['Her yolcuyu kendi rengindeki otobüse gönder', 'Bankın dolmasına izin verme!', '8 kasabadan geçen bir otobüs hattı kur', 'Daha çok altın için istasyon kur', 'Her kasabada yeni otobüsler ve kurallar', 'Meydanı boşalt, üç yıldız kazan'],
  id: ['Kirim setiap penumpang ke bus sesuai warnanya', 'Jangan biarkan bangku penuh!', 'Bangun jalur bus melewati 8 kota', 'Bangun stasiun untuk lebih banyak koin', 'Bus dan aturan baru di setiap kota', 'Kosongkan alun-alun untuk tiga bintang'],
  ms: ['Hantar setiap penumpang ke bas mengikut warnanya', 'Jangan biarkan bangku penuh!', 'Bina laluan bas melalui 8 bandar', 'Bina stesen untuk lebih banyak syiling', 'Bas dan peraturan baharu di setiap bandar', 'Kosongkan dataran untuk tiga bintang'],
};

function spar() {
  const nu = Date.now(), d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const stj = {}; for (let i = 1; i < 47; i++) stj[i] = i % 7 === 3 ? 2 : 3;
  return {
    v: 1, mynt: 2450, hj: { bank: 3, blanda: 2, magnet: 2 }, bana: 47, stj,
    liv: { n: 5, t: nu, slut: [], obegr: 0 }, station: { 0: { vantsal: true, kiosk: true, klocka: true }, 1: { vantsal: true, kiosk: true } }, dekor: [],
    gava: { kort: 5, datum: idag }, svit: { n: 6, datum: idag, frys: '', milstolpar: [3] }, dag: { datum: idag, klar: true, n: 9, stj: 3 },
    rusning: { v: 0, klara: 0 }, gratis: { datum: idag }, kop: { own: {}, tx: [] }, guide: { klar: true, steg: 9 }, tips: { bank: 1, full: 1, fast: 1, hinder: 1, dold: 1, grind: 1, tunnel: 1, dubbel: 1, par: 1, vip: 1, is: 1, pass: 1, hjalp: 1 },
    nick: 'Happy Rider 42', skapad: nu - 12 * 864e5, speldagar: [idag], sessioner: 30, glada: 40, erbjud: { visad: nu - 5 * 864e5 }, ljud: { musik: false, eff: false }, guld: true,
  };
}

const fel = [];
const srv = await startServer(0), PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
// sidan som lägger rubriken ovanför spelbilden (texten med spelets eget typsnitt, förstorad med heltal)
const komp = await br.newPage({ viewport: { width: 400, height: 400 } });
await komp.goto(`http://127.0.0.1:${PORT}/tools/ikon.html`);
async function medRubrik(png, rubrik, W, H) {
  const data = await komp.evaluate(async ({ b64, rubrik, W, H }) => {
    const { text, wrap } = await import('/js/font.js');
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const k = document.createElement('canvas'); k.width = W; k.height = H; const c = k.getContext('2d');
    c.fillStyle = '#2a1c1e'; c.fillRect(0, 0, W, H);
    // rubriken: liten duk med typsnittet, förstorad ×s utan utjämning
    const s = Math.floor(W / (H / W < 1.6 ? 170 : 120)), lw = Math.floor(W / s) - 16, rader = wrap(rubrik, lw), bandH = Math.round(H * 0.15);
    const t = document.createElement('canvas'); t.width = Math.floor(W / s); t.height = Math.floor(bandH / s); const tc = t.getContext('2d');
    tc.fillStyle = '#f2b53a'; tc.fillRect(0, 0, t.width, t.height); tc.fillStyle = '#d08c2a'; tc.fillRect(0, t.height - 2, t.width, 2);
    const y0 = Math.round((t.height - rader.length * 12) / 2);
    rader.forEach((r, i) => text(tc, r, t.width / 2, y0 + i * 12, { align: 'c', color: '#2a1c1e' }));
    c.imageSmoothingEnabled = false; c.drawImage(t, 0, 0, t.width * s, t.height * s);
    // spelbilden under rubriken, nedskalad så att den får plats
    const ytaH = H - bandH - Math.round(H * 0.03), sk = Math.min(ytaH / img.height, (W * 0.92) / img.width);
    const w = Math.round(img.width * sk), h = Math.round(img.height * sk), x = Math.round((W - w) / 2), y = bandH + Math.round(H * 0.015);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.fillStyle = '#fbeed2'; c.fillRect(x - 6, y - 6, w + 12, h + 12);
    c.drawImage(img, x, y, w, h);
    return k.toDataURL('image/png').split(',')[1];
  }, { b64: png.toString('base64'), rubrik, W, H });
  return Buffer.from(data, 'base64');
}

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
  const bild = async (vanta = 500) => {
    await pg.waitForTimeout(vanta);
    const png = await pg.screenshot();
    fs.writeFileSync(path.join(mapp, `${enh}-${++n}.png`), await medRubrik(png, (RUBRIK[lang] || RUBRIK.en)[n - 1], E.ut[0], E.ut[1]));
  };
  const tryck = async (id) => {
    const p = await ev((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
    if (p) await pg.mouse.click(p[0], p[1]);
    return !!p;
  };
  // tryck fram de första resenärerna i lösningen och fånga den sista mitt i steget
  const skicka = async (antal, fanga) => {
    const ordning = (await ev(() => window.__test.los())) || [];
    for (let i = 0; i < Math.min(antal, ordning.length); i++) {
      await pg.waitForFunction(() => window.__spel.P.ko.length < 3, null, { timeout: 8000 }).catch(() => {});
      await tryck('pers-' + ordning[i]);
      await pg.waitForTimeout(i === antal - 1 && fanga ? fanga : 260);
    }
  };
  // 1 resenärer på väg till bussen (bana 47)
  await ev(() => window.__test.spela('bana', 47)); await pg.waitForTimeout(600);
  await skicka(4, 380); await bild(0);
  // 2 bänken och dubbeldäckaren (bana 128 i Klocktorp)
  await ev(() => window.__test.spela('bana', 128)); await pg.waitForTimeout(600);
  await skicka(6, 500); await bild(200);
  // 3 kartan över busslinjen
  await ev(() => window.__test.till('start')); await bild(700);
  // 4 stationen i Lindby med alla byggen
  await ev(() => { window.__test.G.stad = 0; window.__test.till('station'); }); await bild(800);
  // 5 tunnlarna i Tunnelbäck (bana 158)
  await ev(() => window.__test.spela('bana', 158)); await pg.waitForTimeout(600);
  await skicka(3, 400); await bild(0);
  // 6 tre stjärnor efter en bana
  await ev(() => window.__test.spela('bana', 44)); await pg.waitForTimeout(600);
  await skicka(99); await pg.waitForFunction(() => window.__G.modal === 'klar', null, { timeout: 20000 }).catch(() => {});
  await bild(1700);
  await pg.close();
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
}
await br.close(); srv.close();
if (fel.length) { console.log('FEL:\n' + fel.join('\n')); process.exit(1); }
