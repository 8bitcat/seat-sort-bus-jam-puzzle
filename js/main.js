// Car Parking Puzzle: Unblock – startar spelet och håller ihop skärmarna: kartan (start), spelet, garaget, butiken
// och rutorna (dagens gåva, pausen, inställningar, kompisar, Fler spel, köpen, resultatet). Allt ritas på en canvas.
import { V, g, anpassa, rect, bild, text, textW, wrap, stycke, zon, nollaZoner, startaTryck, rullZon, nedtryckt, tona } from './skarm.js';
import { knappa, ikonKnapp, myntPill, rubrik, ruta, prick, bricka, MORK } from './meny.js';
import { knapp, skylt, biljett, rad, ikon, storStjarna } from './gfx/ui.js';
import { kartaBild, kartNoder, garageBild, gus } from './gfx/stad.js';
import { fordonBild } from './gfx/fordon.js';
import * as spel from './spel.js';
import { los, karta, friUt } from './pussel.js';
import * as guide from './guide.js';
import { GATOR, PER_GATA, gataFor, SISTA, arBoss, veckansFordon } from './banor.js';
import { S, spara, befintlig, startaDag, svitNu, speldagar, idag, harNyckel, harVeteran, ge, timme, kassa, hamtaKassa, fryskassa, gataNu, nollstall } from './spar.js';
import { KOP, KOP_ORDNING, UPP, GAVOR, FORTSATT_PRIS, BORTA_MAX_H, DAGENS_MYNT } from './data.js';
import { T, tal, SPRAK, SPRAKLISTA, sprakNamn, bytSprak, klock } from './sprak.js';
import { ljud, musik, vacka, satLjud } from './ljud.js';
import { canBuy, buy, restore, startShop, priceText } from './shop.js';
import { startNotify, askOnce, canAsk, declineAsk, notisOn, setNotis, tellServer } from './notify.js';
import { gladStund } from './rate.js';
import { vanner } from './vanner.js';
import { bjudIn } from './share.js';
import { startaAppuppdatering, appinfo } from './appupdate.js';
import { VERSION, APP_STORE_ID, BUNDLE, STATS_APP, WEB } from './config.js';

const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
const G = { scen: 'start', modal: null, data: null, rull: 0, toast: null, toastT: 0, kopar: false, info: null, flera: null };
window.__G = G; window.__S = S; window.__spel = spel;
const oppna = (typ, data = null) => { G.modal = typ; G.data = data; G.rull = 0; ljud.oppna(); if (typ === 'butik' || typ === 'kop') st8(typ === 'butik' ? 'butik_oppnad' : 'erbjudande_visat'); };
const stang = () => { G.modal = null; G.data = null; };
const till = (scen) => { G.scen = scen; G.modal = null; G.rull = 0; if (scen === 'start' || scen === 'garage' || scen === 'butik') musik(5); if (scen === 'butik') st8('butik_oppnad'); };
const toast = (s) => { G.toast = s; G.toastT = performance.now() + 2200; };

spel.koppla({
  modal: (typ, d) => oppna(typ, d),
  till,
  toast,
  guideHandelse: (namn, f) => {
    if (namn === 'ut') guide.handelse('ut');
    if (namn === 'klar') guide.handelse('klar');
  },
});
const spela = (typ = 'bana', nr = S.bana, k = 0) => { spel.startaBana(typ, nr, k); G.scen = 'spel'; G.modal = null; };

// ---------- gemensamt: flikraden längst ner (Spela, Garaget, Butik) ----------
function flikar() {
  const h = 34, y = V.H - V.bot - h, w = Math.floor((V.W - 8) / 3);
  rect(0, y - 4, V.W, V.H - y + 4, '#2a1c1e');
  const F = [['tab-spela', 'karta', T(['PLAY', 'SPELA']), 'start'], ['tab-garage', 'garage', T(['GARAGE', 'GARAGET']), 'garage'], ['tab-butik', 'butik', T(['SHOP', 'BUTIK']), 'butik']];
  F.forEach(([id, ik, namn, sc], i) => {
    const x = 4 + i * w, val = G.scen === sc;
    knappa(id, x, y, w - 2, h - 4, namn, () => till(sc), { farg: val ? 'gul' : 'bla', ikon: ik, prick: (sc === 'garage' && kassa() >= Math.max(50, timme() * 2) && !val) || (sc === 'butik' && erbjudandeAktivt() && !val) });
  });
  return y;
}
function topp(titel) {
  const y = V.top;
  rect(0, 0, V.W, y + 20, '#2a1c1e');
  const w = myntPill(6, y + 2, S.mynt, 'mynt', () => till('butik'));
  const sv = svitNu();
  if (sv > 0) { bild(ikon('flamma'), 10 + w, y + 2); text(String(sv), 25 + w, y + 6, { color: '#f6d050' }); }
  ikonKnapp('installningar', V.W - 28, y - 1, 'kugg', () => oppna('installningar'), { s: 22 });
  ikonKnapp('vanner', V.W - 54, y - 1, 'vanner', () => oppna('vanner'), { s: 22, farg: 'gron' });
  if (titel) text(titel, V.W / 2 + 6, y + 6, { color: '#fff8ec', align: 'c' });
}

// ---------- startskärmen: stadskartan ----------
const erbjudandeAktivt = () => !S.kop.own.start && S.erbjud.visad && Date.now() < S.erbjud.visad + 72 * 36e5;
function start(nu) {
  rect(0, 0, V.W, V.H, '#2a1c1e');
  const fy = V.H - V.bot - 34, ky0 = V.top + 22, kortH = 44, spelaH = 38;
  const ky1 = fy - 8 - spelaH - 6 - kortH - 6;
  const kw = V.kw - 8, kx = V.kx + 4, kh = Math.max(120, ky1 - ky0);
  bild(kartaBild(kw, kh), kx, ky0);
  // gatorna på kartan
  const N = kartNoder(kw, kh - 14), gNu = gataFor(Math.min(SISTA, S.bana));
  GATOR.forEach((gt, i) => {
    const [nx, ny] = N[i], x = kx + nx, y = ky0 + ny, last = i > gNu;
    const namn = T(gt.namn), w = textW(namn) + 14;
    bild(skylt(w, 17, last ? 'gra' : i === gNu ? 'gron' : 'bla'), x - (w >> 1) - 1, y - 9);
    text(namn, x, y - 3, { color: last ? '#3a2e2a' : '#fff8ec', align: 'c' });
    if (last) bild(ikon('las'), x - (w >> 1) - 10, y - 8);
    else {
      let stj = 0; for (let n = i * PER_GATA + 1; n <= (i + 1) * PER_GATA; n++) stj += S.stj[n] || 0;
      text(`${stj}/60`, x, y + 10, { color: '#fff8ec', align: 'c', outline: '#2a1c1e' });
      zon('gata-' + i, x - (w >> 1), y - 9, w, 24, () => { ljud.klick(); oppna('gata', i); });
    }
    if (i === gNu) bild(gus(Math.floor(nu / 400) % 2), x + (w >> 1) + 2, y - 14);
  });
  // mätaren till nästa gata
  const i = (Math.min(S.bana, SISTA) - 1) % PER_GATA, nastaG = GATOR[gNu + 1];
  const mw = kw - 16, mx = kx + 8, my = ky0 + kh - 14;
  rect(mx - 1, my - 1, mw + 2, 10, '#2a1c1e'); rect(mx, my, mw, 8, '#5e544e'); rect(mx, my, Math.round((mw * i) / PER_GATA), 8, '#86c04a'); rect(mx, my, Math.round((mw * i) / PER_GATA), 1, '#a8d65a');
  text(nastaG ? T(['{0}/20 to {1}', '{0}/20 till {1}'], i, T(nastaG.namn)) : T(['Hill Road: level {0}', 'Bergsvägen: bana {0}'], S.bana), mx + mw / 2, my, { color: '#fff8ec', align: 'c', outline: '#2a1c1e' });
  // korten: dagens gåva, dagens stockning, veckans fordon
  const cy = ky1 + kh - (ky1 - ky0) + 6, cw = Math.floor((kw - 8) / 3);
  const kortY = ky0 + kh + 6;
  const gava = S.gava.datum !== idag(), dagKlar = S.dag.datum === idag() && S.dag.klar;
  const kort = [
    ['kort-gava', 'gava', T(['GIFT', 'GÅVA']), gava ? T(['Ready!', 'Redo!']) : T(['Tomorrow', 'I morgon']), () => oppna('gava'), gava, 'rod'],
    ['kort-dag', 'kalender', T(['DAILY', 'DAGENS']), dagKlar ? T(['Done', 'Klar']) : `+${DAGENS_MYNT}`, () => (S.bana >= 4 ? spela('dag') : toast(T(['Opens at level 4', 'Öppnas vid bana 4']))), !dagKlar && S.bana >= 4, 'orange'],
    ['kort-vecka', 'bil', veckansFordon() === 'jul' ? T(['XMAS BUS', 'JULBUSS']) : T(['FIRE TRUCK', 'BRANDBIL']), `${S.vecka.klara}/5`, () => (S.bana >= 6 ? (S.vecka.klara < 5 ? spela('vecka', S.bana, S.vecka.klara) : toast(T(['All done this week!', 'Allt klart den här veckan!']))) : toast(T(['Opens at level 6', 'Öppnas vid bana 6']))), S.vecka.klara < 5 && S.bana >= 6, 'lila'],
  ];
  kort.forEach(([id, ik, namn, under, fn, pr, farg], k) => {
    const x = kx + k * (cw + 4);
    knappa(id, x, kortY, cw, kortH, namn, fn, { farg, ikon: ik, undertext: under, prick: pr });
  });
  // SPELA
  const sy = kortY + kortH + 6;
  knappa('spela', kx, sy, kw, spelaH, arBoss(S.bana) ? T(['PLAY  BOSS {0}', 'SPELA  BOSS {0}'], S.bana) : T(['PLAY  LEVEL {0}', 'SPELA  BANA {0}'], S.bana), () => spela(), { farg: 'gron', ikon: 'pil' });
  topp();
  flikar();
}

// ---------- garaget ----------
function garage(nu) {
  rect(0, 0, V.W, V.H, '#2a1c1e');
  const y0 = V.top + 22, gw = V.kw - 8, gx = V.kx + 4, gh = 128;
  const gb = garageBild(gw, gh, S.gar.upp, gataNu());
  bild(gb, gx, y0);
  const vetNu = harVeteran() && S.skin === 'veteran';
  for (const b of gb.bilar || []) bild(fordonBild(b.f, 16, vetNu), gx + b.x, y0 + b.y);
  // en bil som kör in och ut på infarten
  const t = (nu / 4000) % 1, bx = gx + gw - Math.round(t * 60) + 20;
  g.save(); g.beginPath(); g.rect(gx, y0, gw, gh); g.clip(); bild(fordonBild({ typ: 'bil', farg: 'bla', len: 2, dir: 3 }, 16, vetNu), bx, y0 + gh - 22); g.restore();
  bild(gus(Math.floor(nu / 400) % 2), gx + 6, y0 + gh - 24);
  rubrik(T(['MY GARAGE', 'MITT GARAGE']), V.W / 2, y0 + 2);
  // kassan
  const ky = y0 + gh + 4, k = kassa();
  bild(rad(gw, 30), gx, ky);
  bild(ikon('mynt'), gx + 4, ky + 3);
  text(T(['{0} coins / hour', '{0} mynt / timme'], tal(timme())), gx + 20, ky + 5, { color: MORK });
  text(T(['Till: {0} (max {1} h)', 'Kassan: {0} (högst {1} h)'], tal(k), BORTA_MAX_H), gx + 20, ky + 17, { color: '#9c7a48' });
  knappa('hamta', gx + gw - 62, ky + 3, 58, 24, T(['COLLECT', 'HÄMTA']), () => { const m = hamtaKassa(); if (m > 0) { ljud.mynt(); toast(T(['+{0} coins', '+{0} mynt'], tal(m))); } }, { farg: k > 0 ? 'gron' : 'gra', inaktiv: k <= 0 });
  // uppgraderingarna (rullas)
  const ly = ky + 36, fy = V.H - V.bot - 38, lh = fy - ly, radH = 30;
  const rader = [...UPP.map((u) => ['upp', u]), ['vet']];
  const max = Math.max(0, rader.length * radH - lh);
  G.rull = Math.max(0, Math.min(max, G.rull));
  g.save(); g.beginPath(); g.rect(0, ly, V.W, lh); g.clip();
  rader.forEach(([typ, u], i) => {
    const y = ly + i * radH - G.rull;
    if (y + radH < ly || y > fy) return;
    bild(rad(gw, radH - 3), gx, y);
    if (typ === 'vet') {
      bild(ikon('veteran'), gx + 4, y + 6);
      text(T(KOP.veteran.namn), gx + 22, y + 4, { color: MORK });
      text(T(['Vintage look and horn', 'Veteranutseende och tut']), gx + 22, y + 15, { color: '#9c7a48' });
      if (harVeteran()) knappa('vet-val', gx + gw - 62, y + 3, 58, 21, S.skin === 'veteran' ? T(['ON', 'PÅ']) : T(['OFF', 'AV']), () => { S.skin = S.skin === 'veteran' ? 'vanlig' : 'veteran'; spara(); }, { farg: S.skin === 'veteran' ? 'gron' : 'gra' });
      else knappa('vet-kop', gx + gw - 62, y + 3, 58, 21, priceText('veteran'), () => oppna('kop', { k: 'veteran' }), { farg: 'lila' });
      return;
    }
    const niva = S.gar.upp[u.id] || 0, maxN = u.pris.length, last = u.krav > gataNu();
    bild(ikon(['garage', 'gava', 'klocka', 'kalender', 'butik', 'tips', 'nyckel'][UPP.indexOf(u)]), gx + 4, y + 6);
    text(T(u.namn), gx + 22, y + 4, { color: last ? '#9c7a48' : MORK });
    for (let d = 0; d < maxN; d++) rect(gx + 22 + textW(T(u.namn)) + 4 + d * 5, y + 6, 3, 3, d < niva ? '#86c04a' : '#d8c8ac');
    text(last ? T(['Opens in {0}', 'Öppnas i {0}'], T(GATOR[u.krav].namn)) : `+${tal(u.timme)} / ${T(['hour', 'timme'])}`, gx + 22, y + 15, { color: '#9c7a48' });
    if (niva >= maxN) { bild(ikon('bock'), gx + gw - 40, y + 6); return; }
    const pris = u.pris[niva];
    knappa('upp-' + u.id, gx + gw - 62, y + 3, 58, 21, tal(pris), () => {
      if (last) { toast(T(['Unlock {0} first', 'Lås upp {0} först'], T(GATOR[u.krav].namn))); return; }
      if (S.mynt < pris) { if (guide.aktiv()) S.mynt = pris; else { toast(T(['Not enough coins', 'Inte tillräckligt med mynt'])); oppna('kop', { k: 'kista' }); return; } }
      fryskassa(); S.mynt -= pris; S.gar.upp[u.id] = niva + 1; spara(true); ljud.kop(); st8('garage_kop');
      toast(T(['{0} built!', '{0} byggd!'], T(u.namn)));
    }, { farg: last ? 'gra' : S.mynt >= pris ? 'gron' : 'orange', ikon: 'mynt', inaktiv: last });
  });
  g.restore();
  rullZon(0, ly, V.W, lh, () => G.rull, (v) => { G.rull = v; });
  topp();
  flikar();
}

// ---------- butiken ----------
function butik(nu) {
  rect(0, 0, V.W, V.H, '#2a1c1e');
  const y0 = V.top + 22, w = V.kw - 8, x = V.kx + 4;
  rubrik(T(['SHOP', 'BUTIK']), V.W / 2, y0 + 2, 'rod');
  const lista = KOP_ORDNING.filter((k) => k !== 'start' || erbjudandeAktivt() || S.kop.own.start);
  const ly = y0 + 26, fy = V.H - V.bot - 38;
  // radens höjd efter beskrivningens längd (långa språk får fler rader), minst 50
  const hojd = lista.map((k) => Math.max(50, 14 + wrap(T(KOP[k].text), w - 98, 1).length * 9 + 10));
  const top = hojd.reduce((a, h, i) => (a.push(a[i] + h), a), [0]);
  const totalt = top[lista.length] + 50, max = Math.max(0, totalt - (fy - ly));
  G.rull = Math.max(0, Math.min(max, G.rull));
  g.save(); g.beginPath(); g.rect(0, ly, V.W, fy - ly); g.clip();
  lista.forEach((k, i) => {
    const K = KOP[k], radH = hojd[i], y = ly + top[i] - G.rull, own = !K.forbruk && S.kop.own[k];
    const farg = K.allt ? 'gul' : K.erbjudande ? 'orange' : 'papper';
    bild(rad(w, radH - 4, farg), x, y);
    bild(ikon(K.ikon), x + 5, y + 10);
    text(T(K.namn), x + 24, y + 4, { color: MORK });
    const marke = K.popular ? [T(['POPULAR', 'POPULÄRAST']), '#c23e3a'] : K.allt ? [T(['BEST VALUE', 'BÄST VÄRDE']), '#4c8a36'] : null;
    if (marke) { const mw = textW(marke[0]) + 6; rect(x + w - 6 - mw, y + radH - 17, mw, 10, '#2a1c1e'); rect(x + w - 5 - mw, y + radH - 16, mw - 2, 8, marke[1]); text(marke[0], x + w - 6 - mw / 2, y + radH - 16, { color: '#fff8ec', align: 'c' }); }
    stycke(T(K.text), x + 24, y + 14, w - 98, { color: '#7c4a2a', lh: 9 });
    if (K.erbjudande && !own) text(klock((S.erbjud.visad + 72 * 36e5 - Date.now()) / 1000), x + w - 36, y + radH - 16, { color: '#c23e3a', align: 'c' });
    if (own) { bild(ikon('bock'), x + w - 44, y + 10); text(T(['OWNED', 'UPPLÅST']), x + w - 30, y + 14, { color: '#4c8a36' }); }
    else knappa('kop-' + k, x + w - 66, y + 6, 60, 22, priceText(k), () => kopa(k), { farg: K.allt ? 'rod' : 'gron' });
  });
  const ry = ly + top[lista.length] - G.rull;
  knappa('aterstall', x + 20, ry + 2, w - 40, 22, T(['RESTORE PURCHASES', 'ÅTERSTÄLL KÖP']), async () => { const n = await restore(false); toast(n === 'web' ? T(['Purchases are made in the app', 'Köpen görs i appen']) : n === 'error' ? T(['Could not reach the App Store', 'Kunde inte nå App Store']) : T(['{0} purchases restored', '{0} köp återställda'], n)); }, { farg: 'bla' });
  stycke(T(['One-time purchases, no subscriptions. Purchases follow your Apple account. Every level can be solved without buying anything.', 'Engångsköp, inga prenumerationer. Köpen följer ditt Apple-konto. Alla banor går att klara utan att köpa något.']), x + 4, ry + 28, w - 8, { color: '#d8c8ac', lh: 9, align: 'c' });
  g.restore();
  rullZon(0, ly, V.W, fy - ly, () => G.rull, (v) => { G.rull = v; });
  topp();
  flikar();
}
async function kopa(k) {
  if (G.kopar) return;
  if (!canBuy()) { toast(T(['Purchases are made in the iPhone app', 'Köpen görs i iPhone-appen'])); return; }
  G.kopar = true;
  const r = await buy(k);
  G.kopar = false;
  if (r === 'ok') { ljud.kop(); toast(T(['Thank you! {0} is yours.', 'Tack! {0} är din.'], T(KOP[k].namn))); if (G.modal === 'kop' || G.modal === 'fast') { if (G.modal === 'kop') stang(); } }
  else if (r === 'pending') toast(T(['Waiting for approval', 'Väntar på godkännande']));
  else if (r === 'error') toast(T(['The purchase did not go through', 'Köpet gick inte igenom']));
}

// ---------- rutorna ----------
function rutaGava(nu) {
  const R = ruta(T(['DAILY GIFT', 'DAGENS GÅVA']), 220, 200, 'rod', stang);
  const redo = S.gava.datum !== idag(), dagNr = S.gava.kort % 7, sv = svitNu();
  stycke(T(['A gift for every day you play. Days in a row give up to double coins.', 'En gåva för varje dag du spelar. Dagar i rad ger upp till dubbla mynt.']), R.x, R.y, R.w, { color: MORK, lh: 10 });
  const cw = Math.floor((R.w - 9) / 4), ch = 44;
  GAVOR.forEach((gv, i) => {
    const x = R.x + (i % 4) * (cw + 3) + (i >= 4 ? Math.round((cw + 3) / 2) : 0), y = R.y + 24 + Math.floor(i / 4) * (ch + 4);
    const tagen = i < dagNr || (i === dagNr && !redo), nuKort = i === dagNr && redo;
    bild(rad(cw, ch, nuKort ? 'gul' : tagen ? 'gra' : 'papper'), x, y);
    text(T(['Day {0}', 'Dag {0}'], i + 1), x + cw / 2, y + 3, { color: MORK, align: 'c' });
    bild(ikon(gv.overrask ? 'gava' : gv.stor ? 'kista' : gv.bogser && !gv.mynt ? 'bogsera' : 'mynt'), x + (cw >> 1) - 7, y + 13);
    text(gv.overrask ? '?' : gv.mynt ? tal(Math.round(gv.mynt * (1 + Math.min(1, sv * 0.1)))) : `x${gv.bogser}`, x + cw / 2, y + 31, { color: MORK, align: 'c' });
    if (tagen) bild(ikon('bock'), x + cw - 13, y + ch - 13);
  });
  const by = R.y + R.h - 26;
  if (sv > 1) text(T(['{0} days in a row: +{1}%', '{0} dagar i rad: +{1} %'], sv, Math.min(100, sv * 10)), R.x + R.w / 2, by - 12, { color: '#c8642a', align: 'c' });
  knappa('gava-ta', R.x + 20, by, R.w - 40, 24, redo ? T(['TAKE GIFT', 'TA EMOT']) : T(['COME BACK TOMORROW', 'KOM TILLBAKA I MORGON']), () => {
    if (!redo) { stang(); return; }
    const gv = GAVOR[dagNr], f = 1 + Math.min(1, sv * 0.1);
    ge({ mynt: Math.round((gv.mynt || 0) * f), bogser: gv.bogser || 0, angra: gv.angra || 0 });
    S.gava.kort++; S.gava.datum = idag(); spara(true); ljud.fanfar(); st8('gava');
    toast(T(['Gift received!', 'Gåvan är din!'])); stang();
  }, { farg: redo ? 'gron' : 'bla' });
}
function rutaPaus() {
  const R = ruta(T(['PAUSE', 'PAUS']), 180, 150, 'bla', stang);
  knappa('paus-fortsatt', R.x, R.y + 4, R.w, 26, T(['CONTINUE', 'FORTSÄTT']), stang, { farg: 'gron', ikon: 'pil' });
  knappa('paus-om', R.x, R.y + 36, R.w, 26, T(['RESTART', 'BÖRJA OM']), () => { spel.borjaOm(); stang(); }, { farg: 'orange', ikon: 'angra' });
  knappa('paus-installningar', R.x, R.y + 68, R.w, 26, T(['SETTINGS', 'INSTÄLLNINGAR']), () => oppna('installningar', 'paus'), { farg: 'bla', ikon: 'kugg' });
  knappa('paus-hem', R.x, R.y + 100, R.w, 26, T(['TO THE MAP', 'TILL KARTAN']), () => till('start'), { farg: 'gra', ikon: 'hem' });
}
function rutaInstallningar() {
  const R = ruta(T(['SETTINGS', 'INSTÄLLNINGAR']), 210, 300, 'bla', () => (G.data === 'paus' ? oppna('paus') : stang()));
  const rd = (id, y, ik, namn, varde, fn, farg = 'gron') => { bild(ikon(ik), R.x, y + 4); text(namn, R.x + 18, y + 8, { color: MORK }); knappa(id, R.x + R.w - 60, y + 2, 60, 20, varde, fn, { farg }); };
  let y = R.y + 2;
  rd('inst-musik', y, 'musik', T(['Music', 'Musik']), S.ljud.musik ? T(['ON', 'PÅ']) : T(['OFF', 'AV']), () => satLjud('musik', !S.ljud.musik), S.ljud.musik ? 'gron' : 'gra'); y += 25;
  rd('inst-ljud', y, 'ljud', T(['Sounds', 'Ljud']), S.ljud.eff ? T(['ON', 'PÅ']) : T(['OFF', 'AV']), () => satLjud('eff', !S.ljud.eff), S.ljud.eff ? 'gron' : 'gra'); y += 25;
  rd('inst-notis', y, 'klocka', T(['Notifications', 'Notiser']), notisOn() ? T(['ON', 'PÅ']) : T(['OFF', 'AV']), () => setNotis(!notisOn()), notisOn() ? 'gron' : 'gra'); y += 25;
  rd('inst-sprak', y, 'karta', T(['Language', 'Språk']), SPRAK.toUpperCase(), () => oppna('sprak'), 'bla'); y += 25;
  rd('inst-guide', y, 'tips', T(['Guide with Gus', 'Guiden med Gus']), T(['AGAIN', 'IGEN']), () => { guide.omstart(); spela('bana', 1); }, 'gul'); y += 25;
  rd('inst-aterstall', y, 'butik', T(['Purchases', 'Köp']), T(['RESTORE', 'ÅTERSTÄLL']), async () => { const n = await restore(false); toast(typeof n === 'number' ? T(['{0} purchases restored', '{0} köp återställda'], n) : T(['Purchases are made in the app', 'Köpen görs i appen'])); }, 'bla'); y += 25;
  rd('inst-betyg', y, 'stjarna', T(['Rate the game', 'Betygsätt spelet']), T(['RATE', 'BETYG']), () => oppnaLank(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`), 'gul'); y += 25;
  rd('inst-fler', y, 'spel', T(['More games', 'Fler spel']), T(['SHOW', 'VISA']), () => oppna('flerspel'), 'lila'); y += 25;
  rd('inst-integritet', y, 'las', T(['Privacy & support', 'Integritet och support']), T(['OPEN', 'ÖPPNA']), () => oppnaLank(WEB + 'privacy.html'), 'bla'); y += 28;
  text(`${T(['Version', 'Version'])} ${VERSION}${G.info?.paket && G.info.paket !== 'builtin' ? ' · ' + G.info.paket : ''}`, R.x + R.w / 2, y, { color: '#9c7a48', align: 'c' });
}
function rutaSprak() {
  const R = ruta(T(['LANGUAGE', 'SPRÅK']), 200, 290, 'bla', () => oppna('installningar'));
  SPRAKLISTA.forEach(([k, namn], i) => {
    const x = R.x + (i % 2) * ((R.w >> 1) + 2), y = R.y + Math.floor(i / 2) * 32;
    knappa('sprak-' + k, x, y, (R.w >> 1) - 2, 28, namn, () => bytSprak(k), { farg: k === SPRAK ? 'gul' : 'bla' });
  });
}
function rutaGata() {
  const gi = G.data, R = ruta(T(GATOR[gi].namn).toUpperCase(), 216, 250, 'orange', stang);
  stycke(T(GATOR[gi].nytt), R.x, R.y, R.w, { color: MORK, lh: 10, align: 'c' });
  const cw = Math.floor((R.w - 12) / 4);
  for (let k = 0; k < PER_GATA; k++) {
    const n = gi * PER_GATA + k + 1, x = R.x + (k % 4) * (cw + 4), y = R.y + 24 + Math.floor(k / 4) * 38, oppen = n <= S.bana;
    knappa('bana-' + n, x, y, cw, 34, String(n), () => { if (oppen) spela('bana', n); }, { farg: !oppen ? 'gra' : arBoss(n) ? 'rod' : S.stj[n] ? 'gron' : 'gul', inaktiv: !oppen });
    const st = S.stj[n] || 0;
    for (let s = 0; s < 3; s++) rect(x + (cw >> 1) - 8 + s * 6, y + 25, 4, 3, s < st ? '#f6d050' : '#5e544e');
  }
}
function rutaKlar(nu) {
  const r = G.data || spel.P.resultat || { stj: 3, mynt: 0 };
  const R = ruta(r.nyGata ? T(['NEW STREET OPEN!', 'NY GATA ÖPPEN!']) : T(['JAM CLEARED!', 'STOCKNINGEN LÖST!']), 210, 220, 'gron');
  const t0 = G.klarT || (G.klarT = nu);
  for (let i = 0; i < 3; i++) {
    const visas = nu - t0 > 250 + i * 300;
    if (visas && !G['stj' + i]) { G['stj' + i] = 1; if (i < r.stj) ljud.stjarna(i); }
    bild(storStjarna(visas && i < r.stj), R.x + R.w / 2 - 41 + i * 28, R.y + 4 - (i === 1 ? 4 : 0));
  }
  bild(ikon('mynt'), R.x + R.w / 2 - 30, R.y + 36);
  text(`+${tal(r.mynt)}`, R.x + R.w / 2 - 14, R.y + 40, { color: MORK });
  if (harNyckel()) text('x2', R.x + R.w / 2 + 26, R.y + 40, { color: '#d8a030' });
  let y = R.y + 56;
  if (spel.P.typ === 'bana') {
    const n = spel.P.nr, gi = gataFor(n), nastaG = GATOR[gi + 1];
    if (r.nyGata && GATOR[gataFor(n + 1)]) stycke(T(['{0}: {1}', '{0}: {1}'], T(GATOR[gataFor(n + 1)].namn), T(GATOR[gataFor(n + 1)].nytt)), R.x, y, R.w, { color: '#4c8a36', lh: 10, align: 'c' });
    else if (nastaG) text(T(['{0}/20 to {1}', '{0}/20 till {1}'], n % PER_GATA, T(nastaG.namn)), R.x + R.w / 2, y, { color: '#7c4a2a', align: 'c' });
    y += 24;
    knappa('res-nasta', R.x, y, R.w, 28, T(['NEXT LEVEL', 'NÄSTA BANA']), () => { G.klarT = 0; G.stj0 = G.stj1 = G.stj2 = 0; efterBana(() => spela('bana', S.bana)); }, { farg: 'gron', ikon: 'pil' });
  } else {
    y += 24;
    knappa('res-nasta', R.x, y, R.w, 28, T(['TO THE MAP', 'TILL KARTAN']), () => { G.klarT = 0; G.stj0 = G.stj1 = G.stj2 = 0; efterBana(() => till('start')); }, { farg: 'gron', ikon: 'hem' });
  }
  knappa('res-garage', R.x, y + 34, (R.w >> 1) - 2, 26, T(['GARAGE', 'GARAGET']), () => { G.klarT = 0; G.stj0 = G.stj1 = G.stj2 = 0; efterBana(() => till('garage')); }, { farg: 'bla', ikon: 'garage' });
  knappa('res-igen', R.x + (R.w >> 1) + 2, y + 34, (R.w >> 1) - 2, 26, T(['AGAIN', 'IGEN']), () => { G.klarT = 0; G.stj0 = G.stj1 = G.stj2 = 0; spel.borjaOm(); stang(); }, { farg: 'orange', ikon: 'angra' });
}
// efter en klarad bana: notisfrågan, betygsfrågan och erbjudandena, en sak i taget
function efterBana(sedan) {
  const r = spel.P.resultat || {};
  if (spel.P.typ === 'bana' && spel.P.nr >= 2 && canAsk() && guide.aktiv() === false) { G.flera = sedan; oppna('notis'); return; }
  if (spel.P.visaNyckel && !harNyckel()) { spel.P.visaNyckel = false; G.flera = sedan; oppna('kop', { k: 'nyckel', erbjud: true }); return; }
  if (r.stj === 3 || r.nyGata || spel.P.typ === 'dag') gladStund(r.nyGata ? 'gata' : spel.P.typ === 'dag' ? 'dagens' : 'tre', speldagar());
  stang(); sedan();
}
function rutaFast() {
  const B = spel.P.B, kv = B.fordon.filter((f) => !f.ute).length;
  const R = ruta(T(['OUT OF CRASHES', 'KROCKARNA ÄR SLUT']), 210, kv < 5 && S.bogser === 0 ? 240 : 206, 'rod');
  stycke(kv < 5 ? T(['Only {0} cars left! One more try and the stars are yours.', 'Bara {0} bilar kvar! Ett försök till så är stjärnorna dina.'], kv) : T(['Three crashes. Take one back, or start the jam again for free.', 'Tre krockar. Ta tillbaka en, eller börja om stockningen gratis.']), R.x, R.y, R.w, { color: MORK, lh: 10, align: 'c' });
  let y = R.y + 26;
  const angraKan = harNyckel() || S.angra > 0;
  knappa('fast-angra', R.x, y, R.w, 26, T(['UNDO THE CRASH ({0})', 'ÅNGRA KROCKEN ({0})'], harNyckel() ? 'oo' : S.angra), () => { if (spel.anvandAngra()) { spel.P.lage = 'spel'; stang(); } else oppna('kop', { k: 'nyckel', tillbaka: 'fast' }); }, { farg: angraKan ? 'bla' : 'gra', ikon: 'angra' }); y += 31;
  knappa('fast-mynt', R.x, y, R.w, 26, T(['ONE MORE CRASH  {0}', 'EN KROCK TILL  {0}'], FORTSATT_PRIS), () => { if (spel.fortsattForMynt(FORTSATT_PRIS)) stang(); else oppna('kop', { k: 'kista', tillbaka: 'fast' }); }, { farg: S.mynt >= FORTSATT_PRIS ? 'gron' : 'gra', ikon: 'mynt' }); y += 31;
  if (S.bogser > 0) { knappa('fast-bogsera', R.x, y, R.w, 26, T(['TOW A CAR ({0})', 'BOGSERA EN BIL ({0})'], S.bogser), () => { spel.P.B.krock = 2; spel.startaBogsera(); stang(); }, { farg: 'orange', ikon: 'bogsera' }); y += 31; }
  else if (kv < 5) {
    bild(rad(R.w, 30, 'gul'), R.x, y);
    text(T(KOP.bogser.namn), R.x + 6, y + 4, { color: MORK }); text(T(KOP.bogser.text), R.x + 6, y + 16, { color: '#7c4a2a' });
    knappa('fast-kop-bogser', R.x + R.w - 56, y + 4, 52, 20, priceText('bogser'), async () => { await kopa('bogser'); if (S.bogser > 0) { spel.P.B.krock = 2; spel.startaBogsera(); stang(); } }, { farg: 'rod' }); y += 35;
  }
  knappa('fast-om', R.x, y, R.w, 26, T(['START AGAIN (FREE)', 'BÖRJA OM (GRATIS)']), () => { spel.borjaOm(); stang(); }, { farg: 'gra', ikon: 'hem' });
}
function rutaKop() {
  const k = G.data?.k || 'bogser', K = KOP[k];
  const tillbaka = () => (G.data?.tillbaka ? oppna(G.data.tillbaka) : G.flera ? (() => { const f = G.flera; G.flera = null; stang(); f(); })() : stang());
  const R = ruta(T(K.namn).toUpperCase(), 200, 160, K.allt ? 'gul' : 'lila', tillbaka);
  bild(ikon(K.ikon), R.x + R.w / 2 - 7, R.y + 2);
  stycke(T(K.text), R.x, R.y + 22, R.w, { color: MORK, lh: 10, align: 'c' });
  if (k === 'nyckel') stycke(T(['Your coins from every jam are doubled, and Undo never runs out.', 'Mynten från varje stockning dubblas, och Ångra tar aldrig slut.']), R.x, R.y + 46, R.w, { color: '#7c4a2a', lh: 10, align: 'c' });
  const own = !K.forbruk && S.kop.own[k];
  knappa('kop-ruta', R.x + 10, R.y + R.h - 34, R.w - 20, 28, own ? T(['OWNED', 'UPPLÅST']) : priceText(k), async () => { if (own) { tillbaka(); return; } await kopa(k); if (!K.forbruk && S.kop.own[k]) tillbaka(); else if (K.forbruk && G.modal === 'kop') tillbaka(); }, { farg: own ? 'gra' : 'gron' });
}
function rutaErbjudande() {
  const R = ruta(T(['NEW GARAGE OFFER', 'ERBJUDANDE: NYA GARAGET']), 210, 190, 'orange', stang);
  bild(ikon('garage'), R.x + R.w / 2 - 7, R.y + 2);
  stycke(T(KOP.start.text), R.x, R.y + 20, R.w, { color: MORK, lh: 10, align: 'c' });
  stycke(T(['Only once, for 72 hours. Worth more than three times the price.', 'Bara en gång, i 72 timmar. Värt mer än tre gånger priset.']), R.x, R.y + 52, R.w, { color: '#c8642a', lh: 10, align: 'c' });
  text(klock((S.erbjud.visad + 72 * 36e5 - Date.now()) / 1000), R.x + R.w / 2, R.y + 84, { color: '#c23e3a', align: 'c' });
  knappa('erbj-kop', R.x + 10, R.y + R.h - 34, R.w - 20, 28, priceText('start'), async () => { await kopa('start'); if (S.kop.own.start) stang(); }, { farg: 'gron' });
}
function rutaNotis() {
  const sedan = () => { const f = G.flera; G.flera = null; stang(); f?.(); };
  const R = ruta(T(['NOTIFICATIONS', 'NOTISER']), 210, 170, 'gul', () => { declineAsk(); sedan(); });
  bild(gus(1, true), R.x + R.w / 2 - 9, R.y + 2);
  stycke(T(['Can Gus tell you when the daily jam is ready and when your garage till is full? No ads, just the game.', 'Får Gus säga till när dagens stockning är redo och när garagets kassa är full? Ingen reklam, bara spelet.']), R.x, R.y + 26, R.w, { color: MORK, lh: 10, align: 'c' });
  knappa('notis-ja', R.x + 4, R.y + R.h - 32, (R.w >> 1) - 6, 26, T(['YES', 'JA']), () => { askOnce(); sedan(); }, { farg: 'gron' });
  knappa('notis-nej', R.x + (R.w >> 1) + 2, R.y + R.h - 32, (R.w >> 1) - 6, 26, T(['NOT NOW', 'INTE NU']), () => { declineAsk(); sedan(); }, { farg: 'gra' });
}
function rutaVanner() {
  const R = ruta(T(['FRIENDS', 'KOMPISAR']), 216, 280, 'gron', stang);
  const kod = vanner.kod(), lista = vanner.cachad()?.vanner || [];
  text(T(['My code', 'Min kod']), R.x, R.y + 2, { color: MORK });
  text(kod || '------', R.x + R.w - 4, R.y + 2, { color: '#4c8a36', align: 'r' });
  knappa('van-bjud', R.x, R.y + 14, (R.w >> 1) - 2, 24, T(['INVITE', 'BJUD IN']), () => bjudIn(kod), { farg: 'gron', ikon: 'dela' });
  knappa('van-lagg', R.x + (R.w >> 1) + 2, R.y + 14, (R.w >> 1) - 2, 24, T(['ADD CODE', 'LÄGG TILL']), async () => {
    const s = window.prompt(T(['Your friend\'s six-digit code', 'Kompisens sexsiffriga kod']));
    const k2 = vanner.kodUrLank(s || ''); if (!k2) return;
    const r = await vanner.laggTill(k2); toast(r?.ok ? T(['Friend added!', 'Kompis tillagd!']) : T(['Could not add that code', 'Kunde inte lägga till koden']));
    vanner.lista().catch(() => {});
  }, { farg: 'bla' });
  let y = R.y + 46;
  if (!lista.length) stycke(T(['No friends yet. Share your code and see who clears the most streets of Pixelport.', 'Inga kompisar än. Dela din kod och se vem som klarar flest gator i Pixelport.']), R.x, y, R.w, { color: '#7c4a2a', lh: 10, align: 'c' });
  lista.slice(0, 7).forEach((v, i) => {
    bild(rad(R.w, 22), R.x, y + i * 25);
    if (v.inne) rect(R.x + 5, y + i * 25 + 8, 4, 4, '#86c04a');
    text(v.namn || v.kod, R.x + 14, y + i * 25 + 7, { color: MORK });
    text(T(['Level {0}', 'Bana {0}'], v.rang || 1), R.x + R.w - 6, y + i * 25 + 7, { color: '#7c4a2a', align: 'r' });
  });
  // Ny kod: raderar allt om installationen på kompisservern (två tryck, integritetspolicyn hänvisar hit)
  const fraga = G.nyKod && Date.now() - G.nyKod < 4000;
  knappa('van-nykod', R.x + (R.w >> 2), R.y + R.h - 22, R.w >> 1, 20, fraga ? T(['TAP AGAIN', 'TRYCK IGEN']) : T(['NEW CODE', 'NY KOD']), async () => {
    if (!fraga) { G.nyKod = Date.now(); toast(T(['Tap again to erase everything on the friend server', 'Tryck igen för att radera allt på kompisservern'])); return; }
    G.nyKod = 0;
    const r = await vanner.nollstall();
    toast(r.ok ? T(['New code: {0}', 'Ny kod: {0}'], r.kod || '------') : T(['No connection', 'Inget nät']));
  }, { farg: fraga ? 'rod' : 'gra' });
}
// «Fler spel»: listan från appar.8bitcat.io (flerspel8), den inbyggda med ikonerna i img/more/ när nätet saknas
const INBYGGDA = {
  6818844405: 'Pixelcity: Life Sim', 6844266864: 'Add & Conquer', 6845627013: 'Kurvkungen', 6845551031: 'Survive the Sea',
  6843474604: 'Moon Dust Inc', 6843512242: 'Last Fire: Survive the Night', 6839119728: 'Smartphone Empire: Tycoon',
  6840295031: 'Imperium: Laws & Nations', 6843678986: '2011 Jupiter Incident Lite',
};
const butiksLank = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=parking-flerspel&mt=8`;
let FLER = null;
function laddaFler() {
  const reserv = Object.entries(INBYGGDA).map(([id, namn]) => ({ id, namn, ikon: `img/more/${id}.jpg` }));
  const satt = (l) => { FLER = l.filter((a) => `${a.id}` !== APP_STORE_ID).map((a) => { const b = new Image(); b.src = a.ikon || `img/more/${a.id}.jpg`; return { ...a, url: butiksLank(a.id), ikonBild: b }; }); };
  satt(reserv);
  try { window.flerspel8?.hamta({ app: STATS_APP, bundle: BUNDLE, reserv }).then((l) => { if (l?.length) satt(l); }).catch(() => {}); } catch { /* reserven duger */ }
}
function rutaFler() {
  const R = ruta(T(['MORE GAMES FROM 8BITCAT', 'FLER SPEL FRÅN 8BITCAT']), 216, 300, 'lila', stang);
  if (!FLER) laddaFler();
  if (!FLER.length) { stycke(T(['Loading the list…', 'Hämtar listan …']), R.x, R.y + 20, R.w, { color: MORK, align: 'c' }); return; }
  const max = Math.max(0, FLER.length * 28 - (R.h - 4));
  G.rull = Math.max(0, Math.min(max, G.rull));
  g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip();
  FLER.forEach((a, i) => {
    const y = R.y + i * 28 - G.rull;
    bild(rad(R.w, 25), R.x, y);
    if (a.ikonBild?.complete && a.ikonBild.naturalWidth) { g.imageSmoothingEnabled = true; g.drawImage(a.ikonBild, R.x + 3, y + 2, 20, 20); g.imageSmoothingEnabled = false; }
    text(String(a.namn || '').slice(0, 30), R.x + 28, y + 8, { color: MORK });
    zon('fler-' + i, R.x, Math.max(R.y, y), R.w, 25, () => { ljud.klick(); oppnaLank(a.url); });
  });
  g.restore();
  rullZon(R.x, R.y, R.w, R.h, () => G.rull, (v) => { G.rull = v; });
}
function oppnaLank(url) {
  try { const B = window.Capacitor?.Plugins?.Browser; if (B?.open) { B.open({ url }); return; } } catch { /* ok */ }
  try { window.open(url, '_blank'); } catch { location.href = url; }
}

// ---------- loopen ----------
function ruta_(nu) {
  const m = G.modal;
  if (m === 'gava') rutaGava(nu); else if (m === 'paus') rutaPaus(); else if (m === 'installningar') rutaInstallningar();
  else if (m === 'sprak') rutaSprak(); else if (m === 'gata') rutaGata(); else if (m === 'klar') rutaKlar(nu); else if (m === 'fast') rutaFast();
  else if (m === 'kop') rutaKop(); else if (m === 'erbjudande') rutaErbjudande(); else if (m === 'notis') rutaNotis();
  else if (m === 'vanner') rutaVanner(); else if (m === 'flerspel') rutaFler(); else if (m === 'butik') { stang(); till('butik'); }
}
function ritaAllt() {
  const nu = performance.now();
  nollaZoner();
  g.imageSmoothingEnabled = false;
  if (G.scen === 'spel') spel.rita(nu); else if (G.scen === 'garage') garage(nu); else if (G.scen === 'butik') butik(nu); else start(nu);
  if (G.modal) ruta_(nu);
  if (G.toast && nu < G.toastT) {
    const w = Math.min(V.W - 20, textW(G.toast) + 16), x = Math.round((V.W - w) / 2), y = V.H - V.bot - 70;
    rect(x - 1, y - 1, w + 2, 18, '#2a1c1e'); rect(x, y, w, 16, '#fff4dc'); rect(x, y + 14, w, 2, '#e0c890');
    text(G.toast, V.W / 2, y + 4, { color: MORK, align: 'c' });
  }
  // guiden ritas sist: i spelet, på resultatet, i garaget och på kartan
  const gs = G.modal === 'klar' ? 'klar' : G.modal ? null : G.scen;
  if (gs) guide.rita(gs, nu); else if (guide.aktiv()) guide.rita('–', nu);
  requestAnimationFrame(ritaAllt);
}

// ---------- start ----------
function kolla() {
  // erbjudandet Nya garaget: en gång, från session 3 och efter de första framgångarna (bana 6), i 72 timmar
  if (!S.kop.own.start && !S.erbjud.visad && S.sessioner >= 3 && S.bana > 6 && !guide.aktiv() && G.scen === 'start' && !G.modal) { S.erbjud.visad = Date.now(); spara(true); oppna('erbjudande'); }
}
anpassa();
window.addEventListener('resize', anpassa);
startaTryck((id) => {
  vacka();
  const forut = guide.steg()?.mal;
  guide.tryckt(id);
  // guidens steg «Spela» i garaget går direkt till nästa bana (bana 2 med turistbussen)
  if (forut === 'tab-spela' && id === 'tab-spela') setTimeout(() => spela('bana', S.bana), 0);
});
startaDag();
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig }); } catch { /* ingen statistik */ }
startaAppuppdatering();
appinfo().then((i) => { G.info = i; }).catch(() => {});
startShop(() => {});
startNotify((djup) => { if (djup === 'kassa') till('garage'); else if (djup === 'vanner') oppna('vanner'); else oppna('gava'); });
vanner.lista().catch(() => {});
if (!S.nick) { const a = ['Swift', 'Sunny', 'Lucky', 'Happy', 'Brave', 'Jolly', 'Zippy', 'Cosy'], b = ['Driver', 'Parker', 'Honker', 'Cabbie', 'Cruiser', 'Racer']; S.nick = `${a[Math.floor(Math.random() * a.length)]} ${b[Math.floor(Math.random() * b.length)]} ${10 + Math.floor(Math.random() * 90)}`; spara(true); }
// första starten går rakt in i bana 1 med Gus (Spelet först)
if (guide.aktiv() && S.bana === 1) spela('bana', 1); else till('start');
setInterval(kolla, 1500);
requestAnimationFrame(ritaAllt);
// testerna: hoppa direkt till en bana eller skärm
window.__test = { spela, till, oppna, stang, G, S, guide, los: () => los(spel.P.B).ordning.flat(), fast: () => { const B = spel.P.B, K = karta(B); const f = B.fordon.find((f) => !f.ute && friUt(B, f, K) < 0); return f ? f.id : null; } };
window.__guide = () => S.guide.steg + (S.guide.klar ? ' klar' : '');
