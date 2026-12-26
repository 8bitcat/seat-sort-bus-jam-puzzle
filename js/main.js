// Seat Sort: Pixel Bus Jam – startar spelet och håller ihop skärmarna: busslinjens karta (start), spelet, stationen,
// butiken och rutorna (dagens gåva, liven, pausen, inställningar, kompisar, Fler spel, köpen, resultatet). Allt ritas
// på en canvas. Rutorna går genom en kö (K9): högst en åt gången, och inget öppnas av sig självt på kartan.
import { V, g, anpassa, rect, bild, text, textW, wrap, stycke, zon, nollaZoner, startaTryck, rullZon, nedtryckt, tona } from './skarm.js';
import { knappa, ikonKnapp, myntPill, rubrik, ruta, prick, bricka, MORK, BRUN } from './meny.js';
import { skylt, rad, ikon, storStjarna, panel, matare, lada, lock, miniStj, lappBild, marke, damm } from './gfx/ui.js';
import { kartaBild, kartNoder, stationBild, BYGGEN, byggRuta } from './gfx/karta.js';
import { plats, molly, bussBild, kartBuss, resenar, hinderBild, setSymb } from './gfx/torg.js';
import * as spel from './spel.js';
import * as guide from './guide.js';
import { STADER, PER_STAD, stadFor, SISTA, arSvar, rusningOppen, veckansDekor, DEKOR } from './banor.js';
import { dagarKvar } from './spar.js';
import { S, spara, befintlig, startaDag, svitNu, speldagar, idag, veckoNr, ge, livNu, nastaLiv, tappaLiv, obegransat, harLinjekort, slutIdag, gratisIdag, stadNu, byggd, myntFaktor, nyMilstolpe, stegNu, byggEttSteg, antalByggen, farErbjuda, harErbjudit, lackNu, lackOppen, allaStj, klaraStationer } from './spar.js';
import { PASS_GRATIS, PASS_GULD } from './data.js';
import { KOP, KOP_ORDNING, HJALP, HJALPER, GAVOR, SVIT_GAVOR, LIV_MAX, LIV_PRIS, FORTSATT_PRIS, BYGGNAMN, stegPris, byggSteg, BYGG_BONUS, STATION_GAVA, DAGENS_MYNT, KISTOR, LACKER } from './data.js';
import { T, tal, SPRAK, SPRAKLISTA, bytSprak, klock } from './sprak.js';
import { ljud, musik, vacka, satLjud } from './ljud.js';
import { canBuy, buy, restore, startShop, priceText, kopFinns, pengar } from './shop.js';
import { startNotify, askOnce, canAsk, declineAsk, notisOn, setNotis } from './notify.js';
import { gladStund } from './rate.js';
import { vanner } from './vanner.js';
import { pass, passOppet, harGuld, steg, stamplarKvar, kanTa, antalRedo, ta, taAlla, sasong, PASS_STEG } from './pass.js';
import { bjudIn, delaDagens } from './share.js';
import { startaAppuppdatering, appinfo } from './appupdate.js';
import { INNEHALL, VERSION, APP_STORE_ID, BUNDLE, STATS_APP, WEB } from './config.js';

const st8 = (h, d) => { try { window.stats8?.h(h); if (d) window.stats8?.h(h + '_' + Object.values(d).join('_')); } catch { /* ingen statistik */ } };
const G = { scen: 'start', modal: null, data: null, rull: 0, toast: null, toastT: 0, kopar: false, info: null, sedan: null, modalT: 0, scenT: 0, visMynt: S.mynt, flyg: [], stad: null, bygg: null, fullErbj: {} };
window.__G = G; window.__S = S; window.__spel = spel;
const oppna = (typ, data = null) => { G.modal = typ; G.data = data; G.rull = 0; G.modalT = performance.now(); ljud.oppna(); if (typ === 'liv' && data?.auto) data.kort = livKort(); if (typ === 'kop' || typ === 'erbjudande') st8('erbjudande_visat', { k: data?.k || 'start' }); };
const stang = () => { if (G.oppnar) { G.oppnar = null; G.visMynt = S.mynt; } G.modal = null; G.data = null; };
const till = (scen, varifran) => { G.franSpel = scen === 'butik' && varifran === 'spel'; G.scen = scen; G.modal = null; G.rull = 0; G.scenT = performance.now(); if (scen !== 'spel') musik(6); if (scen === 'butik') st8('butik_oppnad', { fran: varifran || 'flik' }); };
const toast = (s, ms = 2400) => { G.toast = s; G.toastT = performance.now() + ms; };
const butiken = (fran) => till('butik', fran);

spel.koppla({
  modal: (typ, d) => {
    if (typ === 'klar' && spel.P.typ === 'dag' && spel.P.resultat?.poang) vanner.dagpoang(spel.P.resultat.poang, idag()).then(() => vanner.vecka()).catch(() => {});
    if (typ === 'klar' && spel.P.typ === 'dag') vanner.rapportera({ dag: idag(), stjarnor: spel.P.resultat?.stj || 0, tips: 0, ledtradar: 0, streak: svitNu(), rang: S.bana }).catch(() => {});
    return typ === 'butik' ? butiken('spel') : oppna(typ, d);
  },
  till, toast,
  guideHandelse: (namn) => guide.handelse(namn),
  molly: (s, ms, o) => (s ? guide.sag(s, ms, o) : guide.tystna()),
});
// starta en bana: liven räcker eller rutan Liv
function spela(typ = 'bana', nr = S.bana, k = 0) {
  if (!obegransat() && livNu() <= 0) { oppna('liv', { auto: 1 }); return; }
  spel.startaBana(typ, nr, k); G.scen = 'spel'; G.modal = null; G.scenT = performance.now();
  if (typ === 'bana' && nr > 1 && (nr - 1) % PER_STAD === 0 && !S.tips['stad' + nr]) { S.tips['stad' + nr] = 1; spara(); toast(`${T(STADER[stadFor(nr)].namn)}: ${T(STADER[stadFor(nr)].nytt)}`, 4200); }}

// ---------- flygande mynt (K17): från källan till räknaren, som räknar upp och studsar ----------
function flygMynt(x, y, antal, tx, ty) {
  const n = Math.min(10, Math.max(3, Math.round(antal / 20))), per = antal / n, nu = performance.now();
  for (let i = 0; i < n; i++) G.flyg.push({ x0: x + (i % 3) * 6 - 6, y0: y, tx, ty, t0: nu + i * 70, v: per });
}
function ritaFlyg(nu) {
  G.flyg = G.flyg.filter((f) => {
    const t = (nu - f.t0) / 650; if (t < 0) return true;
    if (t >= 1) { G.visMynt = Math.min(S.mynt, G.visMynt + f.v); G.studs = nu; ljud.mynt(); return false; }
    const x = f.x0 + (f.tx - f.x0) * t, y = f.y0 + (f.ty - f.y0) * t - Math.sin(t * Math.PI) * 40;
    bild(ikon('mynt'), Math.round(x) - 7, Math.round(y) - 7);
    return true;
  });
  if (!G.flyg.length) G.visMynt = S.mynt;
}
const visMynt = () => Math.round(G.flyg.length ? G.visMynt : S.mynt);

// ---------- överst: mynt, liv, svit, kompisar och meny (ord under ikonerna, K3) ----------
function topp() {
  const y = V.top;
  const studs = G.studs && performance.now() - G.studs < 160 ? -1 : 0;
  const w = myntPill(5, y + 2 + studs, visMynt(), 'mynt', () => butiken('mynt'));
  // liven: hjärta, antal och tid till nästa
  const lx = 10 + w, n = livNu();
  bild(ikon(n > 0 || obegransat() ? 'hjarta' : 'hjartaTom'), lx, y + 2);
  text(obegransat() ? 'oo' : `${n}`, lx + 15, y + 6, { color: '#fff8ec' });
  const livT = obegransat() || n >= LIV_MAX ? T(['FULL', 'FULLT']) : klock(nastaLiv());
  text(livT, lx + 1, y + 20, { color: '#e8d2a8' });
  zon('liv', lx - 2, y - 2, 34, 30, () => { ljud.klick(); oppna('liv'); });
  const sv = svitNu();
  if (sv > 0) { bild(ikon('flamma'), lx + 34, y + 2); text(String(sv), lx + 49, y + 6, { color: '#f6d050' }); if (textW(livT) < 30) text(T(['DAYS', 'DAGAR']), lx + 34, y + 20, { color: '#e8d2a8' }); }
  ikonKnapp('installningar', V.W - 26, y + 1, 'kugg', () => oppna('installningar'), { s: 22, ord: T(['MENU', 'MENY']), farg: 'tra' });
  ikonKnapp('vanner', V.W - 62, y + 1, 'vanner', () => oppna('vanner'), { s: 22, ord: T(['FRIENDS', 'VÄNNER']), farg: 'gron' });
}
// flikarna längst ner: Karta (spela), Station, Butik
function flikar() {
  const h = 34, y = V.H - V.bot - h, w = Math.floor((V.W - 8) / 3);
  rect(0, y - 4, V.W, V.H - y + 4, '#35211f'); rect(0, y - 5, V.W, 1, '#2a1c1e'); rect(0, y - 4, V.W, 1, '#c98e52'); rect(0, y - 3, V.W, 1, '#7c4a2a');
  const F = [['tab-spela', 'karta', T(['MAP', 'KARTA']), 'start'], ['tab-station', 'station', T(['STATION', 'STATION']), 'station'], ['tab-butik', 'butik', T(['SHOP', 'BUTIK']), 'butik']];
  // butiken öppnad från myntet i en bana: en knapp tillbaka till samma bana i stället för flikarna (banan står kvar)
  if (G.scen === 'butik' && G.franSpel) {
    knappa('butik-tillbaka', 4, y, V.W - 8, h - 4, T(['BACK TO LEVEL', 'TILLBAKA TILL BANAN']), () => { G.franSpel = false; G.scen = 'spel'; G.scenT = performance.now(); spel.spelMusik(); }, { farg: 'gron', ikon: 'pil' });
    return y;
  }
  F.forEach(([id, ik, namn, sc], i) => {
    const val = G.scen === sc;
    knappa(id, 4 + i * w, y, w - 2, h - 4, namn, () => till(sc, 'flik'), { farg: val ? 'gul' : 'tra', ikon: ik, prick: !val && ((sc === 'station' && kanBygga()) || (sc === 'butik' && erbjudandeAktivt())) });
  });
  return y;
}
const erbjudandeAktivt = () => !S.kop.own.start && S.erbjud.visad && Date.now() < S.erbjud.visad + 72 * 36e5;
const nastaBygge = (s = stadNu()) => BYGGEN.findIndex((b) => !byggd(s, b));
// stjärnkistorna (s3): kista k i stad s står vid bana s·30 + 10(k+1) och öppnas när banan är klar och staden har stjärnorna
const stjStad = (s) => { let n = 0; for (let b = s * PER_STAD + 1; b <= (s + 1) * PER_STAD; b++) n += S.stj[b] || 0; return n; };
const kistaBana = (s, k) => s * PER_STAD + 10 * (k + 1);
const kistaOppnad = (s, k) => !!S.kistor?.[`${s}.${k}`];
const kistaRedo = (s, k) => !!KISTOR[k] && !kistaOppnad(s, k) && (S.stj[kistaBana(s, k)] || 0) > 0 && stjStad(s) >= KISTOR[k].stj;
function kistaInnehall(s, k) {
  const K = KISTOR[k], gv = { bank: K.bank || 0, blanda: K.blanda || 0, magnet: K.magnet || 0, angra: K.angra || 0 };
  let m = Math.round((K.mynt * (1 + s * 0.5)) / 10) * 10, dek = null;
  if (K.dekor) { const ids = DEKOR.map((d) => d.id), forst = ids[(s * 2 + 1) % ids.length]; dek = !S.dekor.includes(forst) ? forst : ids.find((id) => !S.dekor.includes(id)) || null; if (!dek) m += 500; }
  return { gv, m, dek };
}
function kanBygga() { const s = stadNu(), k = nastaBygge(s); return k >= 0 && S.mynt >= stegPris(s, k, stegNu(s, BYGGEN[k])); }

// ---------- kartan (startskärmen) ----------
function start(nu) {
  bild(panel(V.W, V.H, V.top + 36), 0, 0);
  const fy = V.H - V.bot - 34, ky0 = V.top + 36, kortH = 40, spelaH = 36;
  const kw = V.kw - 8, kx = V.kx + 4, kh = Math.max(130, fy - 8 - spelaH - 6 - kortH - 6 - ky0);
  bild(kartaBild(kw, kh), kx, ky0);
  const N = kartNoder(kw, kh - 16), sRik = stadFor(Math.min(SISTA, S.bana));
  // en ny stad firas (efter bana 30, 60 …): bussen kör dit, skylten byter färg, sedan rutan med stadens nya regel
  const F = G.fira && G.fira.s === sRik ? G.fira : null, ft = F ? nu - F.t0 : 0, framme = !F || ft >= FIRA_KOR;
  const sNu = framme ? sRik : sRik - 1;
  if (F && ft >= FIRA_MS && !F.klar) { F.klar = 1; S.tips['stad' + ((sRik * PER_STAD) + 1)] = 1; spara(); oppna('nyStad', sRik); }
  STADER.forEach((st, i) => {
    const [nx, ny] = N[i], x = kx + nx, y = ky0 + ny + 8, last = i > sNu, namn = T(st.namn), w = textW(namn) + 12;
    bild(skylt(w, 14, last ? 'gra' : i === sNu ? 'gron' : 'bla'), x - (w >> 1) - 1, y - 8);
    text(namn, x, y - 4, { color: last ? '#3a2e2a' : '#fff8ec', align: 'c' });
    if (last) bild(ikon('las'), x - (w >> 1) - 12, y - 9);
    else {
      const stj = stjStad(i);
      text(`${stj}/90`, x, y + 8, { color: '#fff8ec', align: 'c', outline: '#2a1c1e' });
      const nb = BYGGEN.filter((b) => byggd(i, b)).length;   // stationens byggen som prickar (s7)
      const px = x - (BYGGEN.length * 5 >> 1); rect(px - 1, y + 16, BYGGEN.length * 5 + 2, 6, '#2a1c1e'); for (let k = 0; k < BYGGEN.length; k++) { rect(px + k * 5, y + 17, 4, 4, k < nb ? '#74b048' : '#6c6058'); rect(px + k * 5, y + 17, 4, 1, k < nb ? '#bce470' : '#8a7e72'); }
      if ([0, 1, 2].some((k) => kistaRedo(i, k))) { const hopp = Math.floor(nu / 250) % 2; bild(ikon('kista'), x + (textW(`${stj}/90`) >> 1) + 3, y + 5 - hopp); prick(x + (textW(`${stj}/90`) >> 1) + 15, y + 4 - hopp); }
    }
    zon('stad-' + i, x - (w >> 1) - 2, y - 10, w + 4, 30, () => { ljud.klick(); if (last) toast(T(['Clear {0} to open {1}', 'Klara {0} för att öppna {1}'], T(STADER[i - 1].namn), namn)); else oppna('stad', i); });
    if (i === sNu && framme) { const b = Math.floor(nu / 300) % 2; bild(kartBuss(lackNu()), x - 16, y - 28 - b); }
    if (F && i === sRik && framme && ft < FIRA_MS) {   // skylten tänds: gnistor runt den
      const u = (ft - FIRA_KOR) / (FIRA_MS - FIRA_KOR);
      for (let k = 0; k < 10; k++) { const v = (k / 10) * Math.PI * 2 + u * 2, d = (w >> 1) + 4 + u * 14; rect(Math.round(x + Math.cos(v) * d) - 1, Math.round(y - 2 + Math.sin(v) * d * 0.5) - 1, 2, 2, k % 2 ? '#f6d050' : '#fff8ec'); }
    }
  });
  if (F && !framme) {   // bussen kör från förra staden till den nya
    const [ax, ay] = N[sRik - 1], [bx2, by2] = N[sRik], u = ft / FIRA_KOR, e = u * u * (3 - 2 * u), hopp = Math.floor(nu / 90) % 2;
    const x = kx + ax + (bx2 - ax) * e, y = ky0 + ay + 8 + (by2 - ay) * e;
    bild(kartBuss(lackNu()), Math.round(x) - 16, Math.round(y) - 28 - hopp);
    if (!F.ljud) { F.ljud = 1; ljud.tuta(); }
  }
  // mätaren till nästa stad (K10)
  const i = (Math.min(S.bana, SISTA) - 1) % PER_STAD, nastaS = STADER[sNu + 1], mw = kw - 16, mx = kx + 8, my = ky0 + kh - 13;
  bild(matare(mw + 2, 13, i / PER_STAD), mx - 1, my - 2);
  text(nastaS ? T(['{0}/30 to {1}', '{0}/30 till {1}'], i, T(nastaS.namn)) : T(['Grand Central: level {0}', 'Storstaden: bana {0}'], S.bana), mx + mw / 2, my + 1, { color: '#fff8ec', align: 'c', outline: '#2a1c1e' });
  // säsongspasset (p6): biljetten uppe till vänster på kartan, med prick när en belöning väntar
  if (passOppet() && !F) {
    pass();
    const r = antalRedo();
    knappa('pass', kx + 4, ky0 + 4, 54, 24, `${steg()}/${PASS_STEG}`, oppnaPass, { farg: 'gul', ikon: 'pass', prick: r > 0 });
    if (!G.modal && !S.tips.pass) { S.tips.pass = 1; spara(); toast(T(['New: the Season Pass! Every level gives stamps for rewards.', 'Nytt: säsongspasset! Varje bana ger stämplar till belöningar.']), 4500); }
    else if (!G.modal && S.passKvar) { toast(T(['Pass rewards from last month are added: {0}', 'Förra månadens passbelöningar är tillagda: {0}'], S.passKvar), 4000); S.passKvar = 0; spara(); }
  }
  // korten: dagens gåva, dagens bana, Rusningstimmen
  const kortY = ky0 + kh + 6, cw = Math.floor((kw - 8) / 3);
  const gava = S.gava.datum !== idag(), dagKlar = S.dag.datum === idag() && S.dag.klar, oppen = rusningOppen();
  const kort = [
    ['kort-gava', 'gava', T(['GIFT', 'GÅVA']), gava ? T(['Ready!', 'Redo!']) : T(['Tomorrow', 'I morgon']), () => oppna('gava'), gava, 'bla'],
    ['kort-dag', S.bana < 5 ? 'las' : 'kalender', T(['DAILY', 'DAGENS']), S.bana < 5 ? T(['at level {0}', 'vid bana {0}'], 5) : dagKlar ? T(['Done', 'Klar']) : `+${DAGENS_MYNT}`, () => (S.bana >= 5 ? spela('dag') : toast(T(['The daily route opens at level 5', 'Dagens bana öppnas vid bana 5']))), !dagKlar && S.bana >= 5, S.bana < 5 ? 'gra' : 'gron'],
    ['kort-rusning', S.bana < 8 ? 'las' : 'klocka', T(['RUSH HOUR', 'RUSNING']), S.bana < 8 ? T(['at level {0}', 'vid bana {0}'], 8) : oppen ? `${S.rusning.klara}/5` : T(['Fri-Sun', 'Fre-sön']), () => {
      if (S.bana < 8) toast(T(['Rush Hour opens at level 8', 'Rusningstimmen öppnas vid bana 8']));
      else if (!oppen) toast(T(['Rush Hour runs every Friday to Sunday. Prize: {0} for your station', 'Rusningstimmen går varje fredag till söndag. Pris: {0} till stationen'], T(veckansDekor(veckoNr()).namn)), 3600);
      else if (S.rusning.klara < 5) spela('rusning', S.bana, S.rusning.klara); else toast(T(['All done this weekend!', 'Allt klart den här helgen!']));
    }, oppen && S.bana >= 8 && S.rusning.klara < 5, S.bana < 8 ? 'gra' : 'rod'],
  ];
  kort.forEach(([id, ik, namn, under, fn, pr, farg], k) => knappa(id, kx + k * (cw + 4), kortY, cw, kortH, namn, fn, { farg, ikon: ik, undertext: under, prick: pr }));
  const sy = kortY + kortH + 6;
  knappa('spela', kx, sy, kw, spelaH, arSvar(S.bana) ? T(['PLAY  HARD LEVEL {0}', 'SPELA  SVÅR BANA {0}'], S.bana) : T(['PLAY  LEVEL {0}', 'SPELA  BANA {0}'], S.bana), () => spela(), { farg: 'gron', ikon: 'pil' });
  topp();
  flikar();
}

// ---------- stationen ----------
// bygget växer fram (K18): byggställning i tre steg och dammoln, sedan står huset där, studsar och «+5 %» flyger upp
const BYGG_MS = 1600, BYGG_KLAR = 900;
function ritaBygget(nu, a, s, byggda, dek, x, y0, w, h) {
  const t = nu - a.t0, b = BYGGEN[a.k], py = h - 30;
  const ruta = byggRuta(w, h)[a.k];   // husets yta i bilden
  const fore = stationBild(s, { ...byggda, [b]: false }, dek, w, h);
  if (t < BYGG_KLAR) {
    bild(fore, x, y0);
    const [rx, ry, rw, rh] = ruta, steg = Math.min(3, 1 + Math.floor((t / BYGG_KLAR) * 3)), bas = y0 + ry + rh - 3;
    const stang = '#8a5a32', planka = '#c98e52', kant = '#5a3a1c';
    for (let i = 0; i <= 3; i++) { const sx = x + rx + 3 + Math.round((i * (rw - 8)) / 3); rect(sx - 1, bas - Math.round((rh - 8) * steg / 3), 3, Math.round((rh - 8) * steg / 3), kant); rect(sx, bas - Math.round((rh - 8) * steg / 3) + 1, 1, Math.round((rh - 8) * steg / 3) - 1, stang); }
    for (let n = 1; n <= steg; n++) { const py2 = bas - Math.round(((rh - 8) * n) / 3) + 2; rect(x + rx + 1, py2 - 1, rw - 4, 4, kant); rect(x + rx + 2, py2, rw - 6, 2, planka); }
    // dammoln i en mörkare ton, så att de syns mot gräset
    for (let i = 0; i < 7; i++) {
      const v = (i / 7) * Math.PI + Math.PI, d = 4 + (t / BYGG_KLAR) * 14, r = 3 + (i % 2);
      const cx = x + rx + rw / 2 + Math.cos(v) * (rw / 2 + d * 0.4), cy = bas + 2 + Math.sin(v) * d * 0.25 - (t / BYGG_KLAR) * 4;
      bild(damm(r + (Math.floor(t / 120) + i) % 2), Math.round(cx) - r - 1, Math.round(cy) - r - 1);
    }
    if (!a.ljud && t > 200) { a.ljud = 1; ljud.klick(); }
    return;
  }
  // huset står där: studs (upp 4, ner, upp 1) och «+5 %» som flyger upp och tonar bort
  const efter = stationBild(s, byggda, dek, w, h), u = (t - BYGG_KLAR) / (BYGG_MS - BYGG_KLAR);
  if (!a.klar) { a.klar = 1; ljud.bygg(); }
  bild(efter, x, y0);
  const studs = u < 0.5 ? Math.round(Math.sin((u / 0.5) * Math.PI) * 4) : Math.round(Math.sin(((u - 0.5) / 0.5) * Math.PI) * 1);
  if (studs) {
    const [rx, ry, rw, rh] = ruta;
    g.drawImage(fore, rx, ry, rw, rh, x + rx, y0 + ry, rw, rh);
    g.drawImage(efter, rx, ry, rw, rh, x + rx, y0 + ry - studs, rw, rh);
  }
  g.globalAlpha = Math.max(0, 1 - u * 0.8);
  text(T(['+{0}%', '+{0} %'], BYGG_BONUS * 100), x + ruta[0] + ruta[2] / 2, y0 + Math.max(24, ruta[1] + 10) + 14 - Math.round(u * 16), { color: '#f6d050', align: 'c', outline: '#2a1c1e' });
  g.globalAlpha = 1;
}
// ett påbörjat bygge (betalt i steg): huset syns nerifrån så långt det är betalt, med byggställning runt om. Medan ett nytt steg
// läggs växer det från förra höjden till den nya.
function ritaPaborjade(nu, a, s, byggda, dek, x, y0, w, h) {
  const rutor = byggRuta(w, h);
  [3, 0, 2, 1, 4].forEach((k) => {   // parken bakom, perrongtaket framför
    const b = BYGGEN[k]; if (!b || byggda[b]) return; const N = byggSteg(s, k);
    const ny = a && a.k === k && a.del, t = ny ? Math.min(1, (nu - a.t0) / DEL_MS) : 1, n = ny ? a.del - 1 + t : stegNu(s, b);
    if (n <= 0) return;
    const [rx, ry, rw, rh] = rutor[k], hojd = Math.round((rh * n) / N), efter = stationBild(s, { ...byggda, [b]: true }, dek, w, h);
    g.drawImage(efter, rx, ry + rh - hojd, rw, hojd, x + rx, y0 + ry + rh - hojd, rw, hojd);
    const bas = y0 + ry + rh - 3, topp = Math.min(rh - 6, hojd + 5), stang = '#8a5a32', planka = '#c98e52', kant = '#5a3a1c';
    for (const sx of [x + rx + 2, x + rx + rw - 5]) { rect(sx - 1, bas - topp, 3, topp, kant); rect(sx, bas - topp + 1, 1, topp - 1, stang); }
    const py = bas - Math.min(topp - 2, hojd); rect(x + rx + 1, py - 1, rw - 4, 4, kant); rect(x + rx + 2, py, rw - 6, 2, planka);
    if (ny && t < 1) {
      for (let i = 0; i < 5; i++) bild(damm(3 + ((Math.floor(nu / 120) + i) % 2)), Math.round(x + rx + 2 + ((rw - 10) * i) / 4), Math.round(bas - 4 - t * 4));
      text(`${a.del}/${N}`, x + rx + rw / 2, py - 12 - Math.round(t * 6), { color: '#f6d050', align: 'c', outline: '#2a1c1e' });
    }
  });
}
const DEL_MS = 700;
function station(nu) {
  bild(panel(V.W, V.H, V.top + 36), 0, 0);
  const s = G.stad ?? stadNu(), y0 = V.top + 36, w = V.kw - 8, x = V.kx + 4, h = 118;
  const byggda = Object.fromEntries(BYGGEN.map((b) => [b, byggd(s, b)])), dek = s === stadNu() ? S.dekor : [];
  const anim = G.bygg && G.bygg.s === s && nu - G.bygg.t0 < (G.bygg.del ? DEL_MS : BYGG_MS) ? G.bygg : null;
  // låga skärmar (t.ex. 375×667): bonusraden flyttar in i scenen och upp till 26 rader himmel skärs bort,
  // så att alla fem byggen får plats ovanför flikarna
  const fy = V.H - V.bot - 40, tat = fy - y0 - 4 - 26 - 96 < BYGGEN.length * 24;
  const hv = Math.max(tat ? 92 : 96, Math.min(h, fy - y0 - 4 - (tat ? 0 : 26) - BYGGEN.length * (tat ? 22 : 24))), skar = h - hv;
  g.save(); g.beginPath(); g.rect(x, y0, w, hv); g.clip();
  if (anim && !anim.del) ritaBygget(nu, anim, s, byggda, dek, x, y0 - skar, w, h);
  else { bild(stationBild(s, byggda, dek, w, h), x, y0 - skar); ritaPaborjade(nu, anim, s, byggda, dek, x, y0 - skar, w, h); }
  g.restore();
  rubrik(T(['{0} STATION', 'STATIONEN I {0}'], T(STADER[s].namn).toUpperCase()), V.W / 2, y0 + 3, 'gron');
  // bonusen
  const ky = y0 + hv + 4, bonus = T(['Coins from levels: +{0}%', 'Mynt från banorna: +{0} %'], Math.round((myntFaktor() - 1) * 100));
  const brett = stadNu() > 0 && textW(bonus) + (tat ? 28 : 26) <= w - 48;
  if (tat) {
    const bw = Math.min(brett ? w - 48 : w - 8, textW(bonus) + 28);
    bild(rad(bw, 22, 'gul'), x + ((w - bw) >> 1), y0 + hv - 25);
    bild(ikon('mynt'), x + ((w - bw) >> 1) + 6, y0 + hv - 21);
    text(bonus, x + ((w - bw) >> 1) + 22, y0 + hv - 18, { color: MORK });
  } else {
    const bx = brett ? x + 24 : x, bb = brett ? w - 48 : w;
    bild(rad(bb, 22, 'gul'), bx, ky);
    bild(ikon('mynt'), bx + 6, ky + 4);
    text(bonus, bx + 21, ky + 7, { color: MORK });
  }
  // pilarna mellan städerna står på var sin sida om bonusraden, så att inget bygge skyms; får de inte plats där ligger de i himlen
  const py = brett ? (tat ? y0 + hv - 26 : ky - 1) : y0 + 26;
  if (s > 0) knappa('stad-fore', x, py, 23, 24, '<', () => { G.stad = s - 1; }, { farg: 'tra' });
  if (s < stadNu()) knappa('stad-efter', x + w - 23, py, 23, 24, '>', () => { G.stad = s + 1; }, { farg: 'tra' });
  // byggena (s7: fem per stad). Raderna krymper så att listan får plats ovanför flikarna.
  const ly = tat ? ky : ky + 26, radH = Math.max(22, Math.min(34, Math.floor((fy - ly) / BYGGEN.length))), en = radH < 31;
  BYGGEN.forEach((b, k) => {
    const y = ly + k * radH, klar = byggd(s, b), N = byggSteg(s, k), gjort = stegNu(s, b), pris = stegPris(s, k, gjort), B = BYGGNAMN[b], rh = radH - 3;
    bild(rad(w, rh, klar ? 'gron' : 'papper'), x, y);
    bild(ikon(['station', 'butik', 'klocka', 'trad', 'perrong'][k]), x + 6, y + ((rh - 14) >> 1));
    if (en) text(klar ? `${T(B.namn)}  ·  ${T(['+{0}% coins', '+{0} % mynt'], BYGG_BONUS * 100)}` : `${T(B.namn)}${gjort ? `  ${gjort}/${N}` : ''}`, x + 24, y + ((rh - 7) >> 1), { color: MORK });
    else if (!klar && gjort) {   // påbörjat: en ruta per steg i stället för beskrivningen
      text(T(B.namn), x + 24, y + 5, { color: MORK });
      const cb = N > 9 ? 5 : N > 7 ? 6 : 8; rect(x + 24, y + 16, N * cb + 1, 8, '#5a3a1c'); for (let i = 0; i < N; i++) { rect(x + 25 + i * cb, y + 17, cb - 1, 6, i < gjort ? '#74b048' : '#c8b89c'); rect(x + 25 + i * cb, y + 17, cb - 1, 1, i < gjort ? '#bce470' : '#e8dcc6'); }
      text(`${gjort}/${N}`, x + 24 + N * cb + 4, y + 17, { color: BRUN });
    }
    else {   // beskrivningen bryts på två rader när den annars hamnar under prisknappen
      const bt = klar ? T(['Built: +{0}% coins', 'Byggd: +{0} % mynt'], BYGG_BONUS * 100) : T(B.text), br = wrap(bt, w - (klar ? 48 : 92)), tva = br.length > 1;
      text(T(B.namn), x + 24, y + (tva ? 2 : 5), { color: MORK });
      br.slice(0, 2).forEach((r, i) => text(r, x + 24, y + (tva ? 11 : 17) + i * 9, { color: BRUN }));
    }
    if (klar) { bild(ikon('bock'), x + w - 22, y + ((rh - 14) >> 1)); return; }
    const saknas = pris - S.mynt;
    const kh = Math.min(23, rh + 2);
    knappa('bygg-' + b, x + w - 64, y + ((rh - kh) >> 1), 60, kh, tal(pris), () => {
      const bjuds = guide.aktiv() && !antalByggen();   // guidens första bygge: Molly bjuder på alla steg
      if (guide.aktiv() && S.mynt < pris) S.mynt = pris;
      if (S.mynt < pris) { oppna('mynt', { saknas: pris - S.mynt, varfor: T(B.namn) }); st8('pengar_racker_inte', { var: 'station' }); return; }
      if (!bjuds) S.mynt -= pris; G.visMynt = S.mynt;
      let fardigt = byggEttSteg(s, b); while (bjuds && !fardigt) fardigt = byggEttSteg(s, b);
      if (!fardigt) { st8('station_steg'); ljud.bygg(); G.bygg = { k, s, t0: performance.now(), del: gjort + 1 }; toast(T(['{0}: step {1} of {2} is done', '{0}: steg {1} av {2} är klart'], T(B.namn), gjort + 1, N)); return; }
      st8('station_bygg'); G.bygg = { k, s, t0: performance.now() };
      if (BYGGEN.every((q) => byggd(s, q))) { ge(STATION_GAVA); setTimeout(() => oppna('stationKlar', s), BYGG_MS); }
      else if (guide.aktiv()) { guide.paus(BYGG_MS + 200); guide.sag(T(['+{0}% coins from every level!', '+{0} % mynt från varje bana!'], BYGG_BONUS * 100), BYGG_MS + 200, { scen: 'station' }); }
      else setTimeout(() => toast(T(['{0} built! +{1}% coins from every level', '{0} byggd! +{1} % mynt från varje bana'], T(B.namn), BYGG_BONUS * 100)), 900);
    }, { farg: S.mynt >= pris || guide.aktiv() ? 'gron' : 'orange', ikon: 'mynt' });
    if (saknas > 0 && !guide.aktiv() && !en) text(T(['{0} more', '{0} till'], tal(saknas)), x + w - 34, y + 29, { color: '#b83a36', align: 'c' });
  });
  const dy = ly + BYGGEN.length * radH + 2;
  if (fy - dy >= 22) stycke(T(['Every station building gives +5% coins forever. A finished station gives 2 of every helper.', 'Varje bygge ger +5 % mynt för alltid. En färdig station ger 2 av varje hjälp.']), x + 4, dy, w - 8, { color: '#e8d2a8', lh: 10, align: 'c' });
  topp();
  flikar();
}

// ---------- butiken ----------
function butik() {
  bild(panel(V.W, V.H, V.top + 36), 0, 0);
  const y0 = V.top + 36, w = V.kw - 8, x = V.kx + 4;
  rubrik(T(['TICKET OFFICE', 'BILJETTKONTORET']), V.W / 2, y0 + 2, 'rod');
  const lista = KOP_ORDNING.filter((k) => (k !== 'start' || erbjudandeAktivt() || S.kop.own.start) && (!KOP[k].lack || kopFinns(k) || S.kop.own[k]) && (k !== 'pass' || (kopFinns('pass') && passOppet() && !harGuld())));
  const ly = y0 + 26, fy = V.H - V.bot - 38;
  const hojd = lista.map((k) => Math.max(34, 14 + wrap(T(KOP[k].text), w - 96, 1).length * 9 + 9));
  const top = hojd.reduce((a, h, i) => (a.push(a[i] + h), a), [0]);
  const max = Math.max(0, top[lista.length] + 56 - (fy - ly));
  G.rull = Math.max(0, Math.min(max, G.rull));
  g.save(); g.beginPath(); g.rect(0, ly, V.W, fy - ly); g.clip();
  lista.forEach((k, i) => {
    const K = KOP[k], radH = hojd[i], y = ly + top[i] - G.rull, own = !K.forbruk && S.kop.own[k];
    bild(rad(w, radH - 4, K.bast ? 'gul' : K.erbjudande ? 'orange' : k === 'linjekort' ? 'lila' : 'papper'), x, y);
    bild(ikon(K.ikon), x + 7, y + Math.max(6, (radH >> 1) - 9));
    text(T(K.namn), x + 24, y + 4, { color: MORK });
    const nx = x + 24 + textW(T(K.namn)) + 5;
    stycke(T(K.text), x + 24, y + 15, w - 96, { color: BRUN, lh: 9 });
    if (K.erbjudande && !own) text(T(['{0} h left', '{0} h kvar'], Math.max(1, Math.ceil((S.erbjud.visad + 72 * 36e5 - Date.now()) / 36e5))), nx, y + 4, { color: '#b83a36' });
    if (own) { bild(ikon('bock'), x + w - 46, y + 10); text(T(['OWNED', 'DIN']), x + w - 30, y + 14, { color: '#52903a' }); }
    else knappa('kop-' + k, x + w - 66, y + Math.max(9, ((radH - 4) >> 1) - 10), 60, 22, priceText(k), () => kopa(k, 'butik'), { farg: K.bast ? 'rod' : 'gron' });
    const mk = K.bast ? [T(['BEST VALUE', 'BÄST VÄRDE']), 'gron'] : null;
    if (mk) { const mw = textW(mk[0]) + 6, mx = x + w - 36 - (mw >> 1); bild(marke(mw, mk[1]), mx - 1, y - 1); text(mk[0], mx + mw / 2, y + 1, { color: '#fff8ec', align: 'c' }); }
  });
  const ry = ly + top[lista.length] - G.rull;
  knappa('aterstall', x + 20, ry + 2, w - 40, 22, T(['RESTORE PURCHASES', 'ÅTERSTÄLL KÖP']), async () => { const n = await restore(false); toast(n === 'web' ? T(['Purchases are made in the app', 'Köpen görs i appen']) : n === 'error' ? T(['Could not reach the App Store', 'Kunde inte nå App Store']) : T(['Purchases restored: {0}', 'Återställda köp: {0}'], n)); }, { farg: 'bla' });
  stycke(T(['No ads. One-time purchases follow your Apple account. Every level can be cleared without buying anything.', 'Ingen reklam. Engångsköpen följer ditt Apple-konto. Alla banor går att klara utan att köpa något.']), x + 4, ry + 28, w - 8, { color: '#e8d2a8', lh: 9, align: 'c' });
  g.restore();
  if (max > 0 && G.rull < max - 4) { rect(x, fy - 15, w, 13, '#35211f'); rect(x, fy - 15, w, 1, '#7c4a2a'); text(T(['more below', 'fler nedanför']), V.W / 2, fy - 12, { color: '#f6d050', align: 'c' }); pilNer(V.W / 2 + 40, fy - 11); }
  rullZon(0, ly, V.W, fy - ly, () => G.rull, (v) => { G.rull = v; });
  topp();
  flikar();
}
async function kopa(k, fran = 'butik') {
  if (G.kopar) return 'upptagen';
  if (!canBuy()) { toast(T(['Purchases are made in the iPhone app', 'Köpen görs i iPhone-appen'])); return 'web'; }
  G.kopar = true; st8('kop_start', { k, fran });
  const r = await buy(k);
  G.kopar = false;
  if (r === 'ok') { ljud.kop(); G.visMynt = S.mynt; toast(T(['Thank you! {0} is yours.', 'Tack! {0} är din.'], T(KOP[k].namn))); }
  else if (r === 'pending') toast(T(['Waiting for approval', 'Väntar på godkännande']));
  else if (r === 'cancel') st8('kop_avbrutet', { k });
  else if (r === 'error') { st8('kop_fel', { k }); toast(T(['The purchase did not go through', 'Köpet gick inte igenom'])); }
  return r;
}

// ---------- rutorna ----------
// gåvan öppnas (a10): locket flyger av (0,35 s), innehållet visas en sekund, sedan flyger mynten till räknaren
function gavanOppnas(R) {
  const o = G.oppnar, t = performance.now() - o.t0, cx = Math.round(R.x + R.w / 2), cy = R.y + 112;
  rect(R.x, R.y, R.w, R.h, '#fcf0d6');
  // presenten (eller stjärnkistan) och locket som flyger av
  const byy = cy - 4, lu = Math.min(1, t / 350);
  if (t < 700) { g.globalAlpha = Math.max(0, 1 - Math.max(0, t - 350) / 350); bild(lock(o.kista), cx - 22 + Math.round(lu * 26), byy - 15 - Math.round(lu * 44)); g.globalAlpha = 1; }
  if (t > 300) {   // innehållet stiger upp ur kartongen
    const u = Math.min(1, (t - 300) / 300), y = byy - 6 - Math.round(u * 26), rader = [];
    if (o.m) rader.push(['mynt', `+${tal(o.m)}`]);
    for (const k of HJALPER) if (o.gv[k]) rader.push([HJALP[k].ikon, `+${o.gv[k]}`]);
    if (o.dek) rader.push([HJALP.bank && 'dekor', '+1']);   // (inte ett textpar för i18n)
    const bredd = (r) => r.reduce((a, [, s]) => a + 26 + textW(s) + 4, 0) - 4;   // varje sak på en egen lapp
    const linjer = [[]];   // fyll en rad i taget så länge den får plats
    for (const r of rader) { const sist = linjer[linjer.length - 1]; if (sist.length && bredd([...sist, r]) > R.w - 24) linjer.push([r]); else sist.push(r); }
    linjer.forEach((ln, j) => {
      let x = cx - Math.round(bredd(ln) / 2); const ly2 = y - (linjer.length - 1) * 24 + j * 24;
      for (const [ik, s] of ln) { const lb = 26 + textW(s); bild(rad(lb, 22, 'gul'), x, ly2 - 8); bild(ikon(ik), x + 6, ly2 - 4); text(s, x + 21, ly2 - 1, { color: MORK }); x += lb + 4; }
    });
    if (!o.ljud) { o.ljud = 1; ljud.fanfar(); }
  }
  bild(lada(o.kista), cx - 19, byy);
  if (t > 1350 && !o.klar) {
    o.klar = 1; G.oppnar = null;
    if (o.m) flygMynt(cx, byy - 26, o.m, 14, V.top + 9);
    if (o.kista) { toast(o.dek ? T(['{0} for your station!', '{0} till din station!'], T(DEKOR.find((d) => d.id === o.dek).namn)) : T(['The chest is yours!', 'Kistan är din!']), 3000); vidare(); return; }
    toast(T(['Gift received!', 'Gåvan är din!'])); stang();
    const ms = nyMilstolpe(); if (ms) setTimeout(() => oppna('svit', ms), 900);
  }
}
function rutaGava() {
  const brod = T(['A gift for every day you play. The more days, the more coins, and big gifts on day 3, 7, 14 and 30. Days off cost nothing.', 'En gåva för varje dag du spelar. Ju fler dagar, desto fler mynt, och stora gåvor dag 3, 7, 14 och 30. Lediga dagar kostar ingenting.']), bh = wrap(brod, Math.min(222, V.W - 8) - 12).length * 10;
  const R = ruta(T(['DAILY GIFT', 'DAGENS GÅVA']), 222, 184 + bh, 'bla', stang);
  const redo = S.gava.datum !== idag(), dagNr = S.gava.kort % 7, sv = svitNu();
  stycke(brod, R.x, R.y, R.w, { color: MORK, lh: 10 });
  const cw = Math.floor((R.w - 9) / 4), ch = 42;
  GAVOR.forEach((gv, i) => {
    const x = R.x + (i % 4) * (cw + 3) + (i >= 4 ? Math.round((cw + 3) / 2) : 0), y = R.y + bh + 2 + Math.floor(i / 4) * (ch + 4);
    const tagen = i < dagNr || (i === dagNr && !redo), nuKort = i === dagNr && redo, skak = nuKort ? Math.round(Math.sin(performance.now() / 80) * (Math.floor(performance.now() / 900) % 2)) : 0;
    bild(rad(cw, ch, nuKort ? 'gul' : tagen ? 'gra' : 'papper'), x + skak, y);
    text(T(['Day {0}', 'Dag {0}'], i + 1), x + cw / 2 + skak, y + 3, { color: MORK, align: 'c' });
    bild(ikon(gv.overrask ? 'gava' : gv.stor ? 'koffert' : gv.blanda && !gv.mynt ? 'blanda' : 'mynt'), x + (cw >> 1) - 7 + skak, y + 13);
    text(gv.overrask ? '?' : gv.mynt ? tal(Math.round(gv.mynt * (1 + Math.min(1, sv * 0.1)))) : `x${gv.blanda}`, x + cw / 2 + skak, y + 30, { color: MORK, align: 'c' });
    if (tagen) bild(ikon('bock'), x + cw - 14, y + 13);
  });
  const by = R.y + R.h - 26;
  if (G.oppnar) { gavanOppnas(R); return; }
  if (sv > 1) text(T(['Days played: {0} (+{1}%)', 'Speldagar: {0} (+{1} %)'], sv, Math.min(100, sv * 10)), R.x + R.w / 2, by - 12, { color: '#c8642a', align: 'c' });
  knappa('gava-ta', R.x + 20, by, R.w - 40, 24, redo ? T(['OPEN THE GIFT', 'ÖPPNA GÅVAN']) : T(['COME BACK TOMORROW', 'KOM TILLBAKA I MORGON']), () => {
    if (!redo) { stang(); return; }
    const gv = GAVOR[dagNr], f = 1 + Math.min(1, sv * 0.1), m = Math.round((gv.mynt || 0) * f);
    ge({ bank: gv.bank || 0, blanda: gv.blanda || 0, magnet: gv.magnet || 0, angra: gv.angra || 0 }); S.mynt += m;
    S.gava.kort++; S.gava.datum = idag(); spara(true); ljud.oppna(); st8('gava');
    G.oppnar = { t0: performance.now(), gv, m };   // locket flyger av, innehållet visas, sedan flyger mynten
  }, { farg: redo ? 'gron' : 'bla' });
}
function rutaSvit() {
  const m = G.data, gv = SVIT_GAVOR[m], R = ruta(T(['{0} DAYS PLAYED!', '{0} SPELDAGAR!'], m), 200, 126, 'orange');
  bild(ikon('flamma'), R.x + R.w / 2 - 7, R.y + 2);
  stycke(T(['Thank you for riding with us. A big gift for you:', 'Tack för att du åker med oss. En stor gåva till dig:']), R.x, R.y + 20, R.w, { color: MORK, lh: 10, align: 'c' });
  text(`${tal(gv.mynt)}  +${HJALPER.reduce((a, k) => a + (gv[k] || 0), 0)} ${T(['helpers', 'hjälp'])}`, R.x + R.w / 2, R.y + 50, { color: '#52903a', align: 'c' });
  knappa('svit-ta', R.x + 10, R.y + R.h - 32, R.w - 20, 26, T(['COLLECT', 'HÄMTA']), () => { S.svit.milstolpar.push(m); ge({ bank: gv.bank, blanda: gv.blanda, magnet: gv.magnet, angra: gv.angra }); S.mynt += gv.mynt; spara(true); flygMynt(V.W / 2, R.y + 50, gv.mynt, 14, V.top + 9); ljud.fanfar(); stang(); }, { farg: 'gron' });
}
function rutaPaus() {
  const R = ruta(T(['PAUSE', 'PAUS']), 190, 184, 'bla', stang);
  const h = 26, s = 31;
  knappa('paus-fortsatt', R.x, R.y + 4, R.w, h, T(['CONTINUE', 'FORTSÄTT']), stang, { farg: 'gron', ikon: 'pil' });
  knappa('paus-om', R.x, R.y + 4 + s, R.w, h, T(['RESTART', 'BÖRJA OM']), () => { spel.borjaOm(); stang(); }, { farg: 'orange' });
  knappa('paus-ljud', R.x, R.y + 4 + 2 * s, (R.w >> 1) - 2, h, S.ljud.eff ? T(['SOUND ON', 'LJUD PÅ']) : T(['SOUND OFF', 'LJUD AV']), () => satLjud('eff', !S.ljud.eff), { farg: S.ljud.eff ? 'bla' : 'gra', ikon: 'ljud' });
  knappa('paus-musik', R.x + (R.w >> 1) + 2, R.y + 4 + 2 * s, (R.w >> 1) - 2, h, S.ljud.musik ? T(['MUSIC ON', 'MUSIK PÅ']) : T(['MUSIC OFF', 'MUSIK AV']), () => satLjud('musik', !S.ljud.musik), { farg: S.ljud.musik ? 'bla' : 'gra', ikon: 'musik' });
  knappa('paus-installningar', R.x, R.y + 4 + 3 * s, R.w, h, T(['GUIDE, LANGUAGE, MORE', 'GUIDE, SPRÅK, MER']), () => oppna('installningar', 'paus'), { farg: 'tra', ikon: 'kugg' });
  knappa('paus-hem', R.x, R.y + 4 + 4 * s, R.w, h, T(['TO THE MAP', 'TILL KARTAN']), () => till('start'), { farg: 'gra', ikon: 'hem' });
}
function rutaInstallningar() {
  const R = ruta(T(['SETTINGS', 'INSTÄLLNINGAR']), 214, 338, 'bla', () => (G.data === 'paus' ? oppna('paus') : stang()));
  const st = Math.min(26, Math.floor((R.h - 14) / 11));   // radavståndet krymper på låga skärmar
  const rd = (id, y, ik, namn, varde, fn, farg = 'gron') => { bild(ikon(ik), R.x, y + 4); if (textW(namn) > R.w - 82) stycke(namn, R.x + 18, y + 3, R.w - 82, { color: MORK, lh: 9 }); else text(namn, R.x + 18, y + 8, { color: MORK }); knappa(id, R.x + R.w - 62, y + 1, 62, Math.min(22, st - 1), varde, fn, { farg }); };
  const pa = (b) => (b ? T(['ON', 'PÅ']) : T(['OFF', 'AV']));
  let y = R.y + 2;
  rd('inst-musik', y, 'musik', T(['Music', 'Musik']), pa(S.ljud.musik), () => satLjud('musik', !S.ljud.musik), S.ljud.musik ? 'gron' : 'gra'); y += st;
  rd('inst-ljud', y, 'ljud', T(['Sounds', 'Ljud']), pa(S.ljud.eff), () => satLjud('eff', !S.ljud.eff), S.ljud.eff ? 'gron' : 'gra'); y += st;
  rd('inst-notis', y, 'klocka', T(['Notifications', 'Notiser']), pa(notisOn()), () => setNotis(!notisOn()), notisOn() ? 'gron' : 'gra'); y += st;
  rd('inst-symb', y, 'oga', T(['Colour symbols', 'Färgsymboler']), pa(S.symb), () => { S.symb = !S.symb; spara(); st8('fargsymboler', { pa: S.symb }); }, S.symb ? 'gron' : 'gra'); y += st;
  rd('inst-sprak', y, 'karta', T(['Language', 'Språk']), SPRAK.toUpperCase(), () => oppna('sprak'), 'bla'); y += st;
  rd('inst-guide', y, 'tips', T(['Guide with Molly', 'Guiden med Molly']), T(['AGAIN', 'IGEN']), () => { guide.omstart(); spela('bana', 1); }, 'gul'); y += st;
  if (INNEHALL || harLinjekort()) { rd('inst-lack', y, 'buss', T(['Bus paint', 'Busslack']), T(['CHANGE', 'BYT']), () => oppna('lack', { tillbaka: 'installningar' }), 'rod'); y += st; }
  rd('inst-aterstall', y, 'butik', T(['Purchases', 'Köp']), T(['RESTORE', 'ÅTERSTÄLL']), async () => { const n = await restore(false); toast(typeof n === 'number' ? T(['Purchases restored: {0}', 'Återställda köp: {0}'], n) : T(['Purchases are made in the app', 'Köpen görs i appen'])); }, 'bla'); y += st;
  rd('inst-betyg', y, 'stjarna', T(['Rate the game', 'Betygsätt spelet']), T(['RATE', 'BETYG']), () => oppnaLank(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`), 'gul'); y += st;
  rd('inst-fler', y, 'spel', T(['More games', 'Fler spel']), T(['SHOW', 'VISA']), () => oppna('flerspel'), 'lila'); y += st;
  rd('inst-integritet', y, 'las', T(['Privacy & support', 'Integritet och support']), T(['OPEN', 'ÖPPNA']), () => oppnaLank(WEB + 'privacy.html'), 'bla'); y += st + 4;
  text(`${T(['Version', 'Version'])} ${VERSION}${G.info?.paket && G.info.paket !== 'builtin' ? ' · ' + G.info.paket : ''}`, R.x + R.w / 2, y, { color: '#9c7a48', align: 'c' });
}
function rutaSprak() {
  const R = ruta(T(['LANGUAGE', 'SPRÅK']), 204, 292, 'bla', () => oppna('installningar'));
  const sh = Math.min(32, Math.floor((R.h + 2) / Math.ceil(SPRAKLISTA.length / 2)));
  SPRAKLISTA.forEach(([k, namn], i) => {
    const x = R.x + (i % 2) * ((R.w >> 1) + 2), y = R.y + Math.floor(i / 2) * sh;
    knappa('sprak-' + k, x, y, (R.w >> 1) - 2, sh - 4, namn, () => bytSprak(k), { farg: k === SPRAK ? 'gul' : 'bla' });
  });
}
const FIRA_KOR = 1500, FIRA_MS = 2300;
function fira() { const s = stadFor(Math.min(SISTA, S.bana)); if (s < 1 || S.tips['stad' + (s * PER_STAD + 1)]) { till('start'); return; } till('start'); G.fira = { s, t0: performance.now() }; st8('ny_stad', { s }); }
// bilden av stadens nya regel: det som är nytt på torget
function regelBild(s, cx, y) {
  const id = STADER[s].id;
  if (id === 'hamn') { bild(hinderBild('lykta'), cx - 22, y); bild(hinderBild('blom'), cx + 4, y); }
  else if (id === 'sno') { bild(resenar(1, 0, 0, { dold: true, hud: 1 }), cx - 29, y); bild(ikon('pil'), cx - 7, y + 4); bild(resenar(1, 0, 0, { hud: 1 }), cx + 13, y); }
  else if (id === 'marknad') { bild(hinderBild('grind', 0, false), cx - 31, y); text('3', cx - 22, y + 7, { color: '#5a3a1c', align: 'c' }); bild(ikon('pil'), cx - 7, y + 4); bild(hinderBild('grind', 0, true), cx + 13, y); }
  else if (id === 'klock') bild(bussBild(3, 6), cx - 31, y - 12);
  else if (id === 'tunnel') { bild(hinderBild('tunnel'), cx - 20, y); bild(resenar(2, 0, 0, { hud: 2 }), cx + 4, y); bild(resenar(0, 0, 0, { hud: 3 }), cx + 20, y); }
  else if (id === 'sol') { bild(bussBild(4, 3), cx - 64, y - 4); bild(bussBild(5, 3), cx + 2, y - 4); }
  else { bild(hinderBild('grind', 0, false), cx - 48, y); text('2', cx - 39, y + 7, { color: '#5a3a1c', align: 'c' }); bild(hinderBild('tunnel'), cx - 22, y); bild(resenar(4, 0, 0, { dold: true, hud: 0 }), cx + 5, y); bild(hinderBild('lykta'), cx + 28, y); }
}
function rutaNyStad(nu) {
  const s = G.data, R = ruta(T(['NEW TOWN ON THE LINE!', 'NY STAD PÅ LINJEN!']), 214, 168, 'gron', stang);
  rubrik(T(STADER[s].namn).toUpperCase(), V.W / 2, R.y + 2, 'bla');
  const by = R.y + 40;
  bild(plats(R.w - 20, 46), R.x + 10, by - 16);
  regelBild(s, V.W / 2, by);
  stycke(T(STADER[s].nytt), R.x, by + 36, R.w, { color: MORK, lh: 10, align: 'c' });
  knappa('nystad-spela', R.x, R.y + R.h - 30, R.w, 28, T(['PLAY  LEVEL {0}', 'SPELA  BANA {0}'], S.bana), () => { stang(); G.fira = null; spela('bana', S.bana); }, { farg: 'gron', ikon: 'pil' });
}
function rutaStad() {
  const si = G.data, R = ruta(T(STADER[si].namn).toUpperCase(), 222, KISTOR.length ? 350 : 300, 'gron', stang), kistH = KISTOR.length ? 50 : 0;
  stycke(T(STADER[si].nytt), R.x, R.y, R.w, { color: MORK, lh: 10, align: 'c' });
  const cw = Math.floor((R.w - 20) / 5), rh = Math.min(38, Math.floor((R.h - 24 - kistH) / 6)), ch = rh - 4;   // låga skärmar: lägre banknappar
  for (let k = 0; k < PER_STAD; k++) {
    const n = si * PER_STAD + k + 1, x = R.x + (k % 5) * (cw + 5), y = R.y + 24 + Math.floor(k / 5) * rh, oppen = n <= S.bana;
    knappa('bana-' + n, x, y, cw, ch, String(n), () => { if (oppen) spela('bana', n); }, { undertext: rh < 38 ? ' ' : undefined, farg: !oppen ? 'gra' : arSvar(n) ? 'rod' : S.stj[n] ? 'gron' : 'gul', inaktiv: !oppen, nej: () => toast(T(['Clear level {0} first', 'Klara bana {0} först'], S.bana)) });
    const st = S.stj[n] || 0;
    for (let s = 0; s < 3; s++) bild(miniStj(s < st), x + (cw >> 1) - 10 + s * 7, y + ch - 11);
  }
  // stjärnkistorna
  const ky = R.y + 24 + 6 * rh + 2, kw = Math.floor((R.w - 8) / 3), stj = stjStad(si);
  if (kistH) text(T(['STAR CHESTS  {0}/90', 'STJÄRNKISTOR  {0}/90'], stj), R.x + R.w / 2, ky, { color: MORK, align: 'c' });
  KISTOR.forEach((K, k) => {
    const x = R.x + k * (kw + 4), y = ky + 11, oppnad = kistaOppnad(si, k), redo = kistaRedo(si, k), n = kistaBana(si, k);
    if (redo) { knappa('kista-' + si + '-' + k, x, y, kw, 36, T(['OPEN', 'ÖPPNA']), () => oppna('kista', { s: si, k }), { farg: 'gul', ikon: 'kista', undertext: `${K.stj}`, prick: true }); return; }
    bild(rad(kw, 36, oppnad ? 'gron' : 'papper'), x, y);
    bild(ikon(oppnad ? 'bock' : 'kista'), x + 4, y + 4);
    if (oppnad) { text(T(['Opened', 'Öppnad']), x + 19, y + 7, { color: MORK }); return; }
    text(`${K.stj}`, x + 23, y + 7, { color: MORK }); bild(ikon('stjarna'), x + 25 + textW(`${K.stj}`), y + 3);
    text( (S.stj[n] || 0) > 0 ? T(['{0} to go', '{0} kvar'], K.stj - stj) : T(['at level {0}', 'vid bana {0}'], n), x + kw / 2, y + 22, { color: BRUN, align: 'c' });
  });
}
// busslacken (s5): sju lackeringar, öppnas med stjärnor, stationer eller köp. Valet syns på alla bussar.
function rutaLack() {
  const d = G.data || {}, lista = LACKER.filter((L) => (!L.kop || L.kop === 'linjekort' || kopFinns(L.kop) || S.kop.own[L.kop]) && (!L.pass || lackOppen(L.id) || (L.id === sasong() && passOppet())));
  // rutan växer med lackarna; får de inte plats (låga skärmar, många säsongslackar) rullar listan
  const rader = Math.ceil(lista.length / 2), R = ruta(T(['BUS PAINT', 'BUSSLACK']), 222, 23 + rader * 74, 'rod', () => (d.tillbaka ? oppna(d.tillbaka) : vidare()));
  const max = Math.max(0, rader * 74 - 4 - R.h);
  G.rull = Math.min(max, Math.max(0, G.rull));
  g.save(); g.beginPath(); g.rect(R.x - 2, R.y, R.w + 4, R.h); g.clip();
  for (const L of LACKER) if (lackOppen(L.id) && !S.lackSedda.includes(L.id)) { S.lackSedda.push(L.id); spara(); }   // det öppna är sett
  const cw = (R.w - 4) >> 1, ch = 70, nu = lackNu();
  lista.forEach((L, i) => {
    const x = R.x + (i % 2) * (cw + 4), y = R.y + Math.floor(i / 2) * (ch + 4) - G.rull, oppen = lackOppen(L.id), vald = nu === L.id, ny = d.ny === L.id;
    bild(rad(cw, ch, vald ? 'gron' : ny ? 'gul' : 'papper'), x, y);
    bild(bussBild(i % 2 ? 1 : 0, 3, { lack: L.id }), x + ((cw - 62) >> 1), y + 2);
    text(T(L.namn), x + cw / 2, y + 37, { color: MORK, align: 'c' });
    const by = y + ch - 24, bw = cw - 12, syns = by >= R.y && by + 20 <= R.y + R.h;
    if (vald) { const tw = textW(T(['CHOSEN', 'VALD'])); bild(ikon('bock'), x + ((cw - tw - 16) >> 1), by + 4); text(T(['CHOSEN', 'VALD']), x + ((cw - tw - 16) >> 1) + 16, by + 7, { color: '#52903a' }); }
    else if (oppen) syns && knappa('lack-' + L.id, x + 6, by, bw, 20, T(['CHOOSE', 'VÄLJ']), () => { S.lack = L.id; spara(); ljud.kop(); st8('lack_vald', { id: L.id }); }, { farg: 'gron' });
    else if (L.kop === 'linjekort') syns && knappa('lack-' + L.id, x + 6, by, bw, 20, T(KOP.linjekort.namn), () => oppna('kop', { k: 'linjekort' }), { farg: 'lila' });
    else if (L.kop) syns && knappa('lack-' + L.id, x + 6, by, bw, 20, priceText(L.kop), () => kopa(L.kop, 'lack'), { farg: 'gron' });
    else if (L.pass) syns && knappa('lack-' + L.id, x + 6, by, bw, 20, T(['SEASON PASS', 'SÄSONGSPASS']), () => oppnaPass(), { farg: 'gul' });
    else { const tx = L.stj ? T(['{0}/{1} stars', '{0}/{1} stjärnor'], Math.min(allaStj(), L.stj), L.stj) : T(['{0}/{1} stations', '{0}/{1} stationer'], klaraStationer(), L.stationer), tw = textW(tx); bild(ikon('las'), x + ((cw - tw - 16) >> 1), by + 3); text(tx, x + ((cw - tw - 16) >> 1) + 16, by + 7, { color: BRUN }); }
  });
  g.restore();
  if (G.rull < max - 4) pilNer(R.x + R.w / 2, R.y + R.h - 6);
  rullZon(R.x, R.y, R.w, R.h, () => G.rull, (v) => { G.rull = v; });
}
// ---------- säsongspasset (p6) ----------
function oppnaPass() { st8('pass_oppnad'); oppna('pass'); G.rull = Math.max(0, (steg() - 2) * 24); }
function belDelar(B) {   // en belöning som ikoner med text
  const ut = [];
  if (B.mynt) ut.push(['mynt', '+' + tal(B.mynt)]);
  const hj = ['bank', 'blanda', 'magnet', 'angra'].filter((k) => B[k]);
  if (hj.length === 4) ut.push(['gava', T(['{0} of each', '{0} av varje'], B.bank)]);
  else for (const k of hj) ut.push([HJALP[k].ikon, '×' + B[k]]);
  if (B.dekor) ut.push(['dekor', T(['Decor', 'Dekor'])]);
  if (B.lack) ut.push(['buss', T(['Paint', 'Lack'])]);
  return ut;
}
function rutaPass() {
  const P = pass(), R = ruta(T(['SEASON PASS', 'SÄSONGSPASS']), 222, 420, 'gul', stang), nu = steg(), guld = harGuld();
  let y = R.y;
  stycke(T(['{0} days left this season. Every level gives stamps.', '{0} dagar kvar av säsongen. Varje bana ger stämplar.'], dagarKvar()), R.x, y, R.w, { color: BRUN, lh: 10, align: 'c' });
  y += 22;
  // stämplarna till nästa steg
  const del = nu >= PASS_STEG ? 1 : (P.st % 6) / 6;
  bild(matare(R.w, 14, del, 'orange'), R.x, y - 2);
  text(nu >= PASS_STEG ? T(['All steps done!', 'Alla steg klara!']) : T(['Step {0}/{1} · {2} stamps to the next', 'Steg {0}/{1} · {2} stämplar till nästa'], nu, PASS_STEG, stamplarKvar()), R.x + R.w / 2, y + 1, { color: '#fff8ec', align: 'c', outline: '#2a1c1e' });
  y += 16;
  if (!guld && kopFinns('pass')) {
    bild(rad(R.w, 36, 'gul'), R.x, y);
    bild(ikon('pass'), R.x + 6, y + 11);
    text(T(KOP.pass.namn), R.x + 22, y + 5, { color: MORK });
    stycke(T(['Opens all the gold rewards', 'Öppnar alla guldbelöningar']), R.x + 22, y + 16, R.w - 84, { color: BRUN, lh: 9 });
    knappa('pass-kop', R.x + R.w - 58, y + 6, 54, 22, priceText('pass'), () => kopa('pass', 'pass'), { farg: 'gron' });
    y += 40;
  }
  const redo = antalRedo();
  if (redo > 1) { knappa('pass-alla', R.x, y, R.w, 22, T(['COLLECT ALL ({0})', 'HÄMTA ALLA ({0})'], redo), () => { const l = taAlla(); const m = l.reduce((a, b) => a + (b.mynt || 0), 0); if (m) { G.visMynt = S.mynt - m; flygMynt(R.x + R.w / 2, y, m, V.W - 30, V.top + 10); } ljud.kop(); st8('pass_ta_alla'); if (l.some((b) => b.lack)) nyPassLack(); }, { farg: 'gron' }); y += 26; }
  // kolumnerna: steget, gratis och guld
  const nw = 18, cw = (R.w - nw - 4) >> 1, gx = R.x + nw + 2, ux = gx + cw + 2;
  text(T(['FREE', 'GRATIS']), gx + cw / 2, y, { color: BRUN, align: 'c' });
  text(T(['GOLD', 'GULD']), ux + cw / 2, y, { color: '#b07a10', align: 'c' });
  y += 11;
  const top = y, bot = R.y + R.h, rh = 24, max = Math.max(0, PASS_STEG * rh - (bot - top));
  G.rull = Math.min(max, Math.max(0, G.rull));
  g.save(); g.beginPath(); g.rect(R.x - 2, top, R.w + 4, bot - top); g.clip();
  for (let i = 0; i < PASS_STEG; i++) {
    const cy = top + i * rh - G.rull;
    if (cy + rh < top || cy > bot) continue;
    const nadd = i < nu;
    bricka(R.x + 1, cy + 6, String(i + 1));
    for (const gu of [false, true]) {
      const x = gu ? ux : gx, B = (gu ? PASS_GULD : PASS_GRATIS)[i], tagen = (gu ? P.gg : P.g).includes(i), kan = kanTa(i, gu), last = gu && !guld;
      if (!nadd) g.globalAlpha = 0.55;
      bild(rad(cw, rh - 3, kan ? 'gron' : gu ? 'gul' : 'papper'), x, cy);
      let ix = x + 5;
      for (const [ik, tx] of belDelar(B)) { bild(ikon(ik), ix, cy + 3); text(tx, ix + 14, cy + 7, { color: MORK }); ix += 16 + textW(tx); }
      if (tagen) bild(ikon('bock'), x + cw - 16, cy + 3);
      else if (last) bild(ikon('las'), x + cw - 15, cy + 3);
      g.globalAlpha = 1;
      if (kan) prick(x + cw - 4, cy + 3);
      const zy = Math.max(top, cy), zh = Math.min(bot, cy + rh - 3) - zy;
      if (zh > 4) zon(`pass-${gu ? 'guld' : 'gratis'}-${i}`, x, zy, cw, zh, () => {
        if (kan) {
          const b = ta(i, gu); ljud.kop(); st8('pass_ta', { g: gu ? 'guld' : 'gratis' });
          if (b.mynt) { G.visMynt = S.mynt - b.mynt; flygMynt(x + cw / 2, cy + 8, b.mynt, V.W - 30, V.top + 10); }
          if (b.lack) nyPassLack(); else if (b.dekor) toast(T(['New decor for your station!', 'Ny dekor till stationen!']));
        } else if (last) toast(T(['The Gold Pass opens the gold rewards', 'Guldpasset öppnar guldbelöningarna']));
        else if (!nadd) toast(T(['Collect stamps to reach step {0}', 'Samla stämplar för att nå steg {0}'], i + 1));
      });
    }
  }
  g.restore();
  if (G.rull < max - 4) pilNer(R.x + R.w / 2, bot - 6);
  rullZon(R.x, top, R.w, bot - top, () => G.rull, (v) => { G.rull = v; });
}
function nyPassLack() { const L = LACKER.find((q) => q.id === sasong()); toast(T(['New bus paint: {0}! Choose it under MENU > Bus paint', 'Ny busslack: {0}! Välj den under MENY > Busslack'], T(L.namn)), 4000); }
function rutaKista() {
  const { s, k } = G.data || { s: 0, k: 0 }, R = ruta(T(['STAR CHEST', 'STJÄRNKISTA']), 214, 196, 'gul', vidare);
  if (G.oppnar) { gavanOppnas(R); return; }
  const t = performance.now(), cx = Math.round(R.x + R.w / 2), skak = Math.floor(t / 900) % 2 ? Math.round(Math.sin(t / 60)) : 0;
  stycke(T(['{0} stars in {1}! The chest at level {2} is yours.', '{0} stjärnor i {1}! Kistan vid bana {2} är din.'], KISTOR[k].stj, T(STADER[s].namn), kistaBana(s, k)), R.x, R.y + 2, R.w, { color: MORK, lh: 10, align: 'c' });
  bild(lada(true), cx - 19 + skak, R.y + 58); bild(lock(true), cx - 22 + skak, R.y + 43 - (skak ? 2 : 0));
  for (let i = 0; i < 6; i++) { const v = t / 700 + (i * Math.PI) / 3; rect(Math.round(cx + Math.cos(v) * 40) - 1, Math.round(R.y + 66 + Math.sin(v) * 26) - 1, 2, 2, i % 2 ? '#f6d050' : '#fff8ec'); }
  knappa('kista-oppna', R.x + 10, R.y + R.h - 34, R.w - 20, 28, T(['OPEN THE CHEST', 'ÖPPNA KISTAN']), () => {
    const { gv, m, dek } = kistaInnehall(s, k);
    ge(gv); S.mynt += m; if (dek) S.dekor.push(dek);
    S.kistor = { ...(S.kistor || {}), [`${s}.${k}`]: 1 }; spara(true); ljud.oppna(); st8('kista', { k });
    G.oppnar = { t0: performance.now(), gv, m, kista: true, dek };
  }, { farg: 'gron', ikon: 'kista' });
}
function rutaKlar(nu) {
  const r = G.data || spel.P.resultat || { stj: 3, mynt: 0 };
  // en rad om stjärnorna (regeln stod ingenstans): räddad, eller hur många bänken hade
  const not = r.raddad ? T(['Rescued levels give one star. Clear it again for more!', 'Räddade banor ger en stjärna. Klara den igen för fler!'])
    : r.stj < 3 && r.bankTopp ? T(['The bench had {0}. Keep it at 3 or fewer for 3 stars!', 'Bänken hade {0}. Högst 3 där ger 3 stjärnor!'], r.bankTopp) : '';
  const notH = not ? wrap(not, Math.min(214, V.W - 8) - 12).length * 10 + 2 : 0, stProck = kanBygga(), byggH = stProck ? 10 : 0;
  const R = ruta(r.nyStad ? T(['NEW TOWN ON THE LINE!', 'NY STAD PÅ LINJEN!']) : T(['SQUARE CLEARED!', 'TORGET ÄR TOMT!']), 214, 160 + notH + byggH, 'gron');
  const t0 = G.klarT || (G.klarT = nu);
  for (let i = 0; i < 3; i++) {
    const visas = nu - t0 > 300 + i * 320;
    if (visas && !G['stj' + i]) { G['stj' + i] = 1; if (i < r.stj) ljud.stjarna(i); }
    bild(storStjarna(visas && i < r.stj), R.x + R.w / 2 - 41 + i * 28, R.y + 4 - (i === 1 ? 4 : 0));
  }
  if (nu - t0 > 1300 && !G.myntFlog) { G.myntFlog = 1; if (r.mynt) { G.visMynt = S.mynt - r.mynt; flygMynt(R.x + R.w / 2, R.y + 42, r.mynt, V.W - 30, V.top + 10); } }
  const pst = r.pass?.n || 0, mx0 = R.x + R.w / 2 - (pst ? 44 : 30);
  bild(ikon('mynt'), mx0, R.y + 36);
  text(`+${tal(r.mynt)}`, mx0 + 16, R.y + 40, { color: MORK });
  if (pst) { bild(ikon('pass'), R.x + R.w / 2 + 12, R.y + 36); text(`+${pst}`, R.x + R.w / 2 + 28, R.y + 40, { color: MORK }); }
  if (not) stycke(not, R.x, R.y + 52, R.w, { color: BRUN, lh: 10, align: 'c' });
  let y = R.y + 64 + notH;
  const nollst = () => { G.klarT = 0; G.myntFlog = 0; G.stj0 = G.stj1 = G.stj2 = 0; };
  if (spel.P.typ === 'bana') {
    const n = spel.P.nr, s = stadFor(n), nastaS = STADER[s + 1], i = n % PER_STAD;
    if (r.nyStad && STADER[stadFor(n + 1)]) stycke(`${T(STADER[stadFor(n + 1)].namn)}: ${T(STADER[stadFor(n + 1)].nytt)}`, R.x, y - 12, R.w, { color: '#52903a', lh: 10, align: 'c' });
    else if (nastaS) {   // nästa mål med stapel (K10)
      const mw = R.w - 20, mx = R.x + 10;
      bild(matare(mw + 2, 13, i / PER_STAD), mx - 1, y - 14);
      text(T(['{0}/30 to {1}', '{0}/30 till {1}'], i, T(nastaS.namn)), R.x + R.w / 2, y - 12, { color: '#fff8ec', align: 'c', outline: '#2a1c1e' });
    }
    y += 6;
    knappa('res-nasta', R.x, y, R.w, 30, T(['NEXT LEVEL {0}', 'NÄSTA BANA {0}'], S.bana), () => { nollst(); efterBana(() => (r.nyStad ? fira() : spela('bana', S.bana))); }, { farg: 'gron', ikon: 'pil' });
  } else if (spel.P.typ === 'dag') {
    if (r.poang) text(T(['+{0} points to the weekly list', '+{0} poäng till veckans lista'], r.poang), R.x + R.w / 2, y - 11, { color: '#52903a', align: 'c' });
    y += 6;
    knappa('res-dela', R.x, y, R.w, 30, T(['SHARE MY STARS', 'DELA MINA STJÄRNOR']), () => delaDagens(r.stj), { farg: 'bla', ikon: 'dela' });
  } else {
    y += 6;
    const mer = S.rusning.klara < 5;
    knappa('res-nasta', R.x, y, R.w, 30, mer ? T(['NEXT RUSH {0}/5', 'NÄSTA RUSNING {0}/5'], S.rusning.klara + 1) : T(['PRIZE: {0}', 'PRIS: {0}'], T(veckansDekor(veckoNr()).namn)), () => { nollst(); efterBana(() => (mer ? spela('rusning', S.bana, S.rusning.klara) : (G.stad = stadNu(), till('station')))); }, { farg: 'gron', ikon: mer ? 'pil' : 'dekor' });
  }
  knappa('res-station', R.x, y + 36, (R.w >> 1) - 2, 26, T(['STATION', 'STATION']), () => { nollst(); efterBana(() => { G.stad = stadNu(); till('station'); }); }, { farg: 'tra', ikon: 'station', prick: stProck });
  if (stProck) text(T(['You can build!', 'Du kan bygga!']), R.x + (R.w >> 2), y + 65, { color: '#52903a', align: 'c' });
  knappa('res-karta', R.x + (R.w >> 1) + 2, y + 36, (R.w >> 1) - 2, 26, T(['MAP', 'KARTA']), () => { nollst(); efterBana(() => (r.nyStad ? fira() : till('start'))); }, { farg: 'bla', ikon: 'karta' });
}
// p3: startpaketet visas efter bana 12 (förut 30), från session 3, i 72 timmar
const ERBJ_BANA = 12;
// efter en klarad bana: en sak i taget (K9) – notisfrågan, erbjudandet, betygsfrågan
function efterBana(sedan) {
  const r = spel.P.resultat || {};
  if (spel.P.typ === 'bana' && spel.P.nr >= 2 && canAsk() && !guide.aktiv()) { G.sedan = sedan; oppna('notis'); return; }
  if (!S.kop.own.start && !S.erbjud.visad && S.sessioner >= 3 && S.bana > ERBJ_BANA && !guide.aktiv() && farErbjuda('start')) { S.erbjud.visad = Date.now(); harErbjudit('start'); spara(true); G.sedan = sedan; oppna('erbjudande'); return; }
  const nyLack = !guide.aktiv() && LACKER.find((L) => !L.kop && L.id !== 'standard' && lackOppen(L.id) && !S.lackSedda.includes(L.id));
  if (nyLack) { S.lackSedda.push(nyLack.id); spara(); G.sedan = sedan; toast(T(['New bus paint: {0}!', 'Ny busslack: {0}!'], T(nyLack.namn)), 3000); oppna('lack', { ny: nyLack.id }); return; }
  if (spel.P.typ === 'bana' && !guide.aktiv()) { const s = stadFor(spel.P.nr), k = [0, 1, 2].find((q) => kistaRedo(s, q)); if (k !== undefined) { G.sedan = sedan; oppna('kista', { s, k }); return; } }
  if (r.stj === 3 || r.nyStad || spel.P.typ === 'dag') gladStund(r.nyStad ? 'stad' : spel.P.typ === 'dag' ? 'dagens' : 'tre', speldagar());
  stang(); sedan();
}
const vidare = () => { const f = G.sedan; G.sedan = null; stang(); f?.(); };
function rutaFull() {
  const B = spel.P.B, kv = B.pers.filter((p) => p.var === 'torg' || p.var === 'tunnel').length + B.bank.length, nara = kv < 6;
  // Erbjudandet hör till rutan som öppnades (G.modalT): det syns så länge rutan är öppen, en gång per bana.
  const kE = spel.P.typ + spel.P.nr;
  if (nara && G.fullErbj[kE] === undefined && farErbjuda('raddning')) { harErbjudit('raddning'); G.fullErbj[kE] = G.modalT; st8('erbjudande_visat', { k: 'raddning' }); }
  const visaKop = G.fullErbj[kE] === G.modalT;
  // Beskrivningen bryts till vänster om prisknappen (på flera språk är den för lång för en rad).
  const kopRader = visaKop ? wrap(T(['3 extra seats, keep going now', '3 extra platser, fortsätt nu']), Math.min(214, V.W - 8) - 12 - 22 - 62) : [];
  const kopH = Math.max(32, 19 + kopRader.length * 9);
  const brod = nara ? (kv === 1 ? T(['Only one traveller left! One more seat and the square is empty.', 'Bara en resenär kvar! En plats till så är torget tomt.']) : T(['Only {0} travellers left! One more seat and the square is empty.', 'Bara {0} resenärer kvar! En plats till så är torget tomt.'], kv)) : T(['Tip: fill the bus with its own colour before you send anyone to the bench.', 'Tips: fyll bussen med rätt färg innan du skickar någon till bänken.']), bh = wrap(brod, Math.min(214, V.W - 8) - 12).length * 10;
  const R = ruta(T(['THE BENCH IS FULL', 'BÄNKEN ÄR FULL']), 214, 124 + bh + (visaKop ? kopH + 5 : 0), 'rod');
  stycke(brod, R.x, R.y, R.w, { color: MORK, lh: 10, align: 'c' });
  let y = R.y + bh + 7;
  const nb = S.hj.bank || 0;   // den som själv trycker på +BÄNK utan att ha någon får se Räddningspaketet
  knappa('full-bank', R.x, y, R.w, 26, T(['USE +SEAT ({0})', 'ANVÄND +BÄNK ({0})'], nb), () => { if (nb > 0) { S.hj.bank--; spara(true); spel.radda(); st8('radda_bank'); stang(); } }, { farg: nb > 0 ? 'gron' : 'gra', ikon: 'bank', inaktiv: nb <= 0, nej: () => { if (visaKop) toast(T(['You have no +SEAT left', 'Du har inga +BÄNK kvar'])); else { G.fullErbj[kE] = G.modalT; st8('radda_fragad'); } } }); y += 31;
  knappa('full-mynt', R.x, y, R.w, 26, medPris(T(['ONE MORE SEAT  {0}', 'EN PLATS TILL  {0}'], FORTSATT_PRIS), FORTSATT_PRIS, R.w - 24), () => { if (S.mynt >= FORTSATT_PRIS) { S.mynt -= FORTSATT_PRIS; G.visMynt = S.mynt; spara(true); spel.radda(); st8('radda_mynt'); stang(); } else { st8('pengar_racker_inte', { var: 'full' }); oppna('mynt', { saknas: FORTSATT_PRIS - S.mynt, varfor: T(['one more seat', 'en plats till']), tillbaka: 'full' }); } }, { farg: S.mynt >= FORTSATT_PRIS ? 'bla' : 'orange', ikon: 'mynt' }); y += 31;
  if (visaKop) {   // Räddningspaketet: en gång per bana, när det är nära (betalplanen)
    bild(rad(R.w, kopH, 'orange'), R.x, y);
    bild(ikon('livboj'), R.x + 6, y + (kopH - 14) / 2);
    text(T(KOP.raddning.namn), R.x + 22, y + 5, { color: MORK });
    kopRader.forEach((r, i) => text(r, R.x + 22, y + 17 + i * 9, { color: BRUN }));
    knappa('full-kop', R.x + R.w - 58, y + (kopH - 22) / 2, 54, 22, priceText('raddning'), async () => { if ((await kopa('raddning', 'full')) === 'ok' && S.hj.bank > 0) { S.hj.bank--; spara(true); spel.radda(); st8('radda_kop'); stang(); } }, { farg: 'rod' }); y += kopH + 5;
  }
  knappa('full-om', R.x, y, R.w, 26, obegransat() ? T(['TRY AGAIN', 'FÖRSÖK IGEN']) : T(['TRY AGAIN (-1 LIFE)', 'FÖRSÖK IGEN (-1 LIV)']), () => {
    tappaLiv(); st8('forlust');
    const kF = spel.P.typ + spel.P.nr; G.forl = G.forl?.k === kF ? { k: kF, n: G.forl.n + 1 } : { k: kF, n: 1 };
    if (!obegransat() && livNu() <= 0) { st8('liv_slut'); till('start'); oppna('liv', { auto: 1 }); }
    else if (G.forl.n === 2 && S.erbjud.forlDag !== idag() && !guide.aktiv() && farErbjuda(harLinjekort() ? 'raddning' : 'linjekort')) { S.erbjud.forlDag = idag(); harErbjudit(harLinjekort() ? 'raddning' : 'linjekort'); spara(); st8('erbjudande_visat', { k: 'forlust' }); oppna('forlust', { nr: spel.P.nr, typ: spel.P.typ }); }
    else { spel.borjaOm(); stang(); }
  }, { farg: 'gra', ikon: 'hjarta' });
}
// p4: två förluster på samma bana (en gång per dag): Räddningspaketet och Linjekortet, och sedan ett nytt försök
function rutaForlust() {
  const om = () => { stang(); spel.borjaOm(); };
  const visaKort = !harLinjekort(), bw = Math.min(214, V.W - 8) - 12;
  const brod = T(['Two tries on this level. A little help gets you past it:', 'Två försök på den här banan. Lite hjälp tar dig förbi:']);
  const th = wrap(brod, bw).length * 10;
  const titel = G.data?.typ === 'bana' ? T(['STUCK ON LEVEL {0}?', 'FAST PÅ BANA {0}?'], G.data.nr) : T(['STUCK?', 'FAST?']);
  const R = ruta(titel, 214, 23 + 28 + th + 6 + 40 + (visaKort ? 40 : 0) + 30, 'orange', om);
  bild(molly(Math.floor(performance.now() / 400), true), R.x + R.w / 2 - 12, R.y);
  stycke(brod, R.x, R.y + 28, R.w, { color: MORK, lh: 10, align: 'c' });
  let y = R.y + 28 + th + 6;
  if (visaKort) {
    bild(rad(R.w, 36, 'lila'), R.x, y);
    bild(ikon('linjekort'), R.x + 6, y + 11);
    text(T(KOP.linjekort.namn), R.x + 22, y + 5, { color: MORK });
    stycke(T(['Unlimited lives forever', 'Obegränsade liv för alltid']), R.x + 22, y + 16, R.w - 84, { color: BRUN, lh: 9 });
    knappa('forl-kort', R.x + R.w - 58, y + 6, 54, 22, priceText('linjekort'), async () => { if ((await kopa('linjekort', 'forlust')) === 'ok') om(); }, { farg: 'lila' });
    y += 40;
  }
  bild(rad(R.w, 36, 'orange'), R.x, y);
  bild(ikon('livboj'), R.x + 6, y + 11);
  text(T(KOP.raddning.namn), R.x + 22, y + 5, { color: MORK });
  stycke(T(['3 extra bench seats', '3 extra bänkplatser']), R.x + 22, y + 16, R.w - 84, { color: BRUN, lh: 9 });
  knappa('forl-raddning', R.x + R.w - 58, y + 6, 54, 22, priceText('raddning'), async () => { if ((await kopa('raddning', 'forlust')) === 'ok') om(); }, { farg: 'rod' });
  y += 40;
  knappa('forl-om', R.x, y, R.w, 26, T(['TRY AGAIN', 'FÖRSÖK IGEN']), om, { farg: 'gra', ikon: 'hjarta' });
}
// öppnas rutan av sig själv visas Linjekortet bara om passet inte redan har haft ett erbjudande; trycker man på hjärtat visas det alltid
function livKort() { if (harLinjekort() || !farErbjuda('linjekort')) return false; harErbjudit('linjekort'); st8('erbjudande_visat', { k: 'linjekort' }); return true; }
const medPris = (s, mynt, bredd) => { const p = pengar(mynt); if (!p) return s; const t = `${s} ${p}`; return [t, t.replace(/  +/g, ' '), t.replace(/  +/g, ' ').replace(/[()]/g, '')].find((x) => textW(x) <= bredd) || s; };   // vad mynten är värda i pengar
function rutaLiv() {
  const n = livNu(), visaKort = !harLinjekort() && n < LIV_MAX && (!G.data?.auto || G.data.kort), andra = slutIdag() >= 2;
  const R = ruta(T(['LIVES', 'LIV']), 214, 23 + 48 + (visaKort ? 40 : 0) + (!obegransat() && n < LIV_MAX ? 31 : 0) + 30, 'rod', stang);
  for (let i = 0; i < LIV_MAX; i++) bild(ikon(obegransat() || i < n ? 'hjarta' : 'hjartaTom'), R.x + R.w / 2 - 40 + i * 16, R.y + 2);
  stycke(obegransat() ? T(['Unlimited lives. Enjoy the ride!', 'Obegränsade liv. Trevlig resa!']) : n >= LIV_MAX ? T(['All lives are full.', 'Alla liv är fulla.']) : T(['A new life comes every 25 minutes. Next in {0}.', 'Ett nytt liv kommer var 25:e minut. Nästa om {0}.'], klock(nastaLiv())), R.x, R.y + 22, R.w, { color: MORK, lh: 10, align: 'c' });
  let y = R.y + 48;
  if (visaKort && andra) { linjekortRad(R, y); y += 40; }
  if (!obegransat() && n < LIV_MAX) { knappa('liv-mynt', R.x, y, R.w, 26, medPris(T(['FILL ALL LIVES  {0}', 'FYLL ALLA LIV  {0}'], LIV_PRIS), LIV_PRIS, R.w - 24), () => { if (S.mynt >= LIV_PRIS) { S.mynt -= LIV_PRIS; G.visMynt = S.mynt; S.liv.n = LIV_MAX; spara(true); ljud.kop(); stang(); } else { st8('pengar_racker_inte', { var: 'liv' }); oppna('mynt', { saknas: LIV_PRIS - S.mynt, varfor: T(['full lives', 'fulla liv']) }); } }, { farg: S.mynt >= LIV_PRIS ? 'gron' : 'orange', ikon: 'mynt' }); y += 31; }
  if (visaKort && !andra) { linjekortRad(R, y); y += 40; }
  knappa('liv-ok', R.x, y, R.w, 26, n > 0 || obegransat() ? T(['PLAY', 'SPELA']) : T(['WAIT', 'VÄNTA']), () => { stang(); if ((n > 0 || obegransat()) && G.scen !== 'spel') spela(); }, { farg: 'bla' });
}
function linjekortRad(R, y) {
  bild(rad(R.w, 36, 'lila'), R.x, y);
  bild(ikon('linjekort'), R.x + 6, y + 11);
  text(T(KOP.linjekort.namn), R.x + 22, y + 5, { color: MORK });
  stycke(T(['Unlimited lives forever', 'Obegränsade liv för alltid']), R.x + 22, y + 16, R.w - 84, { color: BRUN, lh: 9 });
  knappa('liv-kort', R.x + R.w - 58, y + 6, 54, 22, priceText('linjekort'), () => kopa('linjekort', 'liv'), { farg: 'lila' });
}
function rutaHjalp() {
  const k = G.data?.k || 'blanda', Hj = HJALP[k], R = ruta(T(Hj.namn), 200, 160, 'bla', stang);
  bild(ikon(Hj.ikon), R.x + R.w / 2 - 7, R.y + 2);
  const forklaring = { bank: ['Adds one more seat to the bench for this level.', 'Ger bänken en plats till på den här banan.'], blanda: ['Shuffles the hats on the square so a new way opens.', 'Blandar mössorna på torget så att en ny väg öppnas.'], magnet: ['Pulls travellers in the bus colour straight onto the bus.', 'Drar resenärer i bussens färg rakt in i bussen.'], angra: ['Takes the last traveller on the bench back to their spot.', 'Tar tillbaka den senaste på bänken till sin plats.'] }[k];
  stycke(T(forklaring), R.x, R.y + 20, R.w, { color: MORK, lh: 10, align: 'c' });
  const kan = S.mynt >= Hj.pris;
  if (!kan) stycke(T(['You need {0} more coins (levels to go: about {1})', 'Du saknar {0} mynt (banor kvar: ungefär {1})'], tal(Hj.pris - S.mynt), Math.max(1, Math.ceil((Hj.pris - S.mynt) / 40))), R.x, R.y + 46, R.w, { color: '#b83a36', lh: 10, align: 'c' });
  knappa('hjalp-kop', R.x + 6, R.y + R.h - 64, R.w - 12, 26, medPris(T(['GET 1 FOR {0}', 'KÖP 1 FÖR {0}'], Hj.pris), Hj.pris, R.w - 36), () => { if (!kan) { st8('pengar_racker_inte', { var: 'hjalp' }); return; } S.mynt -= Hj.pris; G.visMynt = S.mynt; S.hj[k] = (S.hj[k] || 0) + 1; spara(true); ljud.kop(); stang(); spel.anvand(k); }, { farg: kan ? 'gron' : 'gra', ikon: 'mynt', inaktiv: !kan });
  knappa('hjalp-butik', R.x + 6, R.y + R.h - 32, R.w - 12, 26, T(['TICKET OFFICE', 'BILJETTKONTORET']), () => butiken('hjalp'), { farg: 'rod', ikon: 'butik' });
}
// för lite mynt (K22): vad som fattas, gratisvägen och köpet
function rutaMynt() {
  const d = G.data || {}, k = (d.saknas || 0) > 1200 ? 'vaska2' : 'vaska1', kh = Math.max(36, 20 + wrap(T(KOP[k].text), Math.min(210, V.W - 8) - 96).length * 9), R = ruta(T(['MORE COINS', 'FLER MYNT']), 210, 124 + kh, 'gul', () => (d.tillbaka ? oppna(d.tillbaka) : stang()));
  stycke(d.saknas ? T(['You need {0} more coins for {1}.', 'Du saknar {0} mynt till {1}.'], tal(d.saknas), d.varfor || T(['this', 'det här'])) : T(['Coins build stations and buy helpers.', 'Mynt bygger stationer och köper hjälp.']), R.x, R.y + 2, R.w, { color: MORK, lh: 10, align: 'c' });
  stycke(T(['Free: every level gives coins. Levels to go: about {0}.', 'Gratis: varje bana ger mynt. Banor kvar: ungefär {0}.'], Math.max(1, Math.ceil((d.saknas || 0) / 40))), R.x, R.y + 26, R.w, { color: BRUN, lh: 10, align: 'c' });
  bild(rad(R.w, kh, 'gul'), R.x, R.y + 52);
  bild(ikon('vaska'), R.x + 6, R.y + 63);
  text(T(KOP[k].namn), R.x + 22, R.y + 57, { color: MORK }); stycke(T(KOP[k].text), R.x + 22, R.y + 68, R.w - 84, { color: BRUN, lh: 9 });
  knappa('mynt-kop', R.x + R.w - 58, R.y + 58, 54, 22, priceText(k), async () => { if ((await kopa(k, 'mynt')) === 'ok') (d.tillbaka ? oppna(d.tillbaka) : stang()); }, { farg: 'gron' });
  knappa('mynt-spela', R.x + 6, R.y + R.h - 32, R.w - 12, 26, G.scen === 'spel' ? T(['BACK', 'TILLBAKA']) : T(['PLAY FOR COINS', 'SPELA FÖR MYNT']), () => { if (d.tillbaka) oppna(d.tillbaka); else { stang(); if (G.scen !== 'spel') spela(); } }, { farg: 'bla', ikon: 'pil' });
}
function rutaErbjudande() {
  const R = ruta(T(['STARTER PACK', 'STARTPAKET']), 214, 222, 'orange', vidare);
  bild(bussBild(0, 3, { lack: lackNu() }), R.x + R.w / 2 - 31, R.y);
  stycke(T(KOP.start.text), R.x, R.y + 38, R.w, { color: MORK, lh: 10, align: 'c' });
  stycke(T(['Only once, for 72 hours. Worth more than three times the price.', 'Bara en gång, i 72 timmar. Värt mer än tre gånger priset.']), R.x, R.y + 72, R.w, { color: '#c8642a', lh: 10, align: 'c' });
  text(T(['{0} h left', '{0} h kvar'], Math.max(1, Math.ceil((S.erbjud.visad + 72 * 36e5 - Date.now()) / 36e5))), R.x + R.w / 2, R.y + 104, { color: '#b83a36', align: 'c' });
  knappa('erbj-kop', R.x + 10, R.y + R.h - 64, R.w - 20, 28, priceText('start'), async () => { if ((await kopa('start', 'erbjudande')) === 'ok') vidare(); }, { farg: 'gron' });
  knappa('erbj-sen', R.x + 10, R.y + R.h - 30, R.w - 20, 24, T(['MAYBE LATER', 'KANSKE SENARE']), vidare, { farg: 'gra' });
}
function rutaKop() {
  const k = G.data?.k || 'vaska1', K = KOP[k], R = ruta(T(K.namn).toUpperCase(), 200, 160, 'lila', stang);
  bild(ikon(K.ikon), R.x + R.w / 2 - 7, R.y + 2);
  stycke(T(K.text), R.x, R.y + 22, R.w, { color: MORK, lh: 10, align: 'c' });
  const own = !K.forbruk && S.kop.own[k];
  knappa('kop-ruta', R.x + 10, R.y + R.h - 34, R.w - 20, 28, own ? T(['OWNED', 'DIN']) : priceText(k), async () => { if (own) { stang(); return; } if ((await kopa(k, 'ruta')) === 'ok') stang(); }, { farg: own ? 'gra' : 'gron' });
}
function rutaStationKlar() {
  const s = G.data, R = ruta(T(['STATION FINISHED!', 'STATIONEN ÄR KLAR!']), 204, 134, 'gron');
  bild(molly(Math.floor(performance.now() / 400), true), R.x + R.w / 2 - 12, R.y);
  stycke(T(['The station in {0} is finished. Gift: 2 of every helper and 300 coins!', 'Stationen i {0} är klar. Gåva: 2 av varje hjälp och 300 mynt!'], T(STADER[s].namn)), R.x, R.y + 28, R.w, { color: MORK, lh: 10, align: 'c' });
  knappa('stklar-ok', R.x + 10, R.y + R.h - 32, R.w - 20, 26, T(['NEXT BUS', 'NÄSTA BUSS']), () => { stang(); spela(); }, { farg: 'gron', ikon: 'pil' });
}
function rutaNotis() {
  const brod = T(['Shall I tell you when your lives are full and when the daily route opens? Only game news, never ads.', 'Ska jag säga till när liven är fulla och när dagens bana öppnar? Bara spelnyheter, aldrig reklam.']);
  const R = ruta(T(['NOTIFICATIONS', 'NOTISER']), 214, 23 + 28 + wrap(brod, Math.min(214, V.W - 8) - 12).length * 10 + 40, 'gul', () => { declineAsk(); vidare(); });
  bild(molly(1, true), R.x + R.w / 2 - 12, R.y);
  stycke(brod, R.x, R.y + 28, R.w, { color: MORK, lh: 10, align: 'c' });
  knappa('notis-ja', R.x + 4, R.y + R.h - 32, (R.w >> 1) - 6, 26, T(['YES', 'JA']), () => { askOnce(); vidare(); }, { farg: 'gron' });
  knappa('notis-nej', R.x + (R.w >> 1) + 2, R.y + R.h - 32, (R.w >> 1) - 6, 26, T(['NOT NOW', 'INTE NU']), () => { declineAsk(); vidare(); }, { farg: 'gra' });
}
const veckaStart = () => { const d = new Date(`${idag()}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
function rutaVanner() {
  const R = ruta(T(['FRIENDS', 'VÄNNER']), 218, 292, 'gron', stang);
  const minKod = vanner.kod(), vannerna = (vanner.cachad() || {}).vanner || [];
  // min kod som en biljett överst
  bild(rad(R.w, 14, 'gul'), R.x, R.y);
  text(T(['My code', 'Min kod']), R.x + 8, R.y + 3, { color: MORK });
  text(minKod || '- - - - - -', R.x + R.w - 8, R.y + 3, { color: '#3d6cb8', align: 'r' });
  const halv = (R.w >> 1) - 2;
  knappa('van-bjud', R.x, R.y + 18, halv, 24, T(['INVITE', 'BJUD IN']), () => (minKod ? bjudIn(minKod) : toast(T(['No connection', 'Inget nät']))), { farg: 'gron', ikon: 'dela' });
  knappa('van-lagg', R.x + halv + 4, R.y + 18, halv, 24, T(['ADD CODE', 'LÄGG TILL']), laggTillVan, { farg: 'bla' });
  // veckans lista (s4): dagens bana ger poäng, summan måndag–söndag, jag och mina vänner. Hämtas var 30:e sekund.
  if (INNEHALL && (!G.veckaT || Date.now() - G.veckaT > 30000)) { G.veckaT = Date.now(); vanner.vecka().catch(() => {}); }
  const vk = INNEHALL ? vanner.veckaCachad() : null, lista = vk && vk.vecka === veckaStart() ? vk.lista : null, y0 = R.y + 48, steg = 24;
  const kvar = 7 - ((new Date().getDay() + 6) % 7);
  const vT = T(['THIS WEEK  ·  DAILY ROUTE', 'VECKAN  ·  DAGENS BANA']), kT = kvar === 1 ? T(['last day', 'sista dagen']) : T(['{0} days left', '{0} dagar kvar'], kvar);
  if (INNEHALL) text(textW(vT) + textW(kT) + 14 > R.w ? vT.split('·')[0].trim() : vT, R.x + 4, y0, { color: '#52903a' });   // långa språk: bara «veckan»
  if (INNEHALL) text(kT, R.x + R.w - 4, y0, { color: BRUN, align: 'r' });
  const rader = lista && lista.length > 1 ? lista : null;
  if (!rader && !INNEHALL) {
    if (!vannerna.length) stycke(T(['No friends yet. Share your code and see who gets furthest along the bus line.', 'Inga vänner än. Dela din kod och se vem som kommer längst på busslinjen.']), R.x + 4, y0 + 6, R.w - 8, { color: BRUN, lh: 10, align: 'c' });
  } else if (!rader) {
    stycke(vannerna.length === 0 ? T(['No friends yet. Share your code: the daily route gives points, and the one with the most this week wins.', 'Inga vänner än. Dela din kod: dagens bana ger poäng, och den som har flest den här veckan vinner.'])
      : T(['Play the daily route to get on the weekly list.', 'Spela dagens bana för att komma med på veckans lista.']), R.x + 4, y0 + 16, R.w - 8, { color: BRUN, lh: 10, align: 'c' });
  }
  const visa = rader || vannerna.map((v) => ({ namn: v.namn || v.kod, kod: v.kod, poang: null, inne: v.inne }));
  for (let i = 0; i < Math.min(rader || !INNEHALL ? 7 : 4, visa.length); i++) {
    const v = visa[i], ry = y0 + (rader ? 12 : INNEHALL ? 46 : 0) + i * steg, van = vannerna.find((q) => q.kod === v.kod);
    if (v.jag) { rect(R.x, ry - 1, R.w, steg - 2, '#f8e3a8'); }
    rect(R.x, ry + steg - 2, R.w, 1, '#e8d2a8');
    if (rader) text(`${v.plats}`, R.x + 7, ry + 7, { color: v.plats === 1 && v.poang > 0 ? '#c8642a' : BRUN, align: 'c' });
    rect(R.x + 14, ry + 4, 4, 4, v.inne ? '#74b048' : '#c8b89c');
    text(v.jag ? T(['You', 'Du']) : v.namn, R.x + 21, ry + 2, { color: MORK });
    const rang = v.jag ? S.bana : van?.rang;
    if (rang) text(T(['Level {0}', 'Bana {0}'], rang) + (rader && v.dagar ? `  ·  ${T(['{0} days', '{0} dagar'], v.dagar)}` : ''), R.x + 21, ry + 12, { color: BRUN });
    if (rader) text(T(['{0} p', '{0} p'], tal(v.poang)), R.x + R.w - 4, ry + 7, { color: v.poang ? '#3d6cb8' : '#b0a090', align: 'r' });
  }
  const bekrafta = G.nyKod > 0 && Date.now() - G.nyKod < 4000;
  knappa('van-nykod', R.x + (R.w >> 2), R.y + R.h - 24, R.w >> 1, 22, T(bekrafta ? ['TAP AGAIN', 'TRYCK IGEN'] : ['NEW CODE', 'NY KOD']), () => nyVankod(bekrafta), { farg: bekrafta ? 'rod' : 'gra' });
}
async function laggTillVan() {
  const svar = window.prompt(T(['Your friend\'s six-digit code', 'Vännens sexsiffriga kod']));
  const kod = vanner.kodUrLank(svar || '');
  if (!kod) { if (svar) toast(T(['Could not add that code', 'Kunde inte lägga till koden'])); return; }
  const r = await vanner.laggTill(kod);
  toast(T(r && r.ok ? ['Friend added!', 'Vän tillagd!'] : ['Could not add that code', 'Kunde inte lägga till koden']));
  vanner.lista().catch(() => {});
}
async function nyVankod(bekrafta) {
  if (!bekrafta) { G.nyKod = Date.now(); toast(T(['Tap again to erase everything on the friend server', 'Tryck igen för att radera allt på vänservern'])); return; }
  G.nyKod = 0;
  const r = await vanner.nollstall();
  toast(r.ok ? T(['New code: {0}', 'Ny kod: {0}'], r.kod || '------') : T(['No connection', 'Inget nät']));
}

// «Fler spel» som ett rutnät med appikoner: listan kommer från appar.8bitcat.io (flerspel8), och utan nät visas de
// inbyggda med ikonerna i img/more/
const RESERVSPEL = [
  ['6818844405', 'Pixelcity: Life Sim'], ['6844266864', 'Add & Conquer'], ['6845627013', 'Kurvkungen'],
  ['6845551031', 'Survive the Sea'], ['6843474604', 'Moon Dust Inc'], ['6843512242', 'Last Fire: Survive the Night'],
  ['6839119728', 'Smartphone Empire: Tycoon'], ['6840295031', 'Imperium: Laws & Nations'], ['6843678986', '2011 Jupiter Incident Lite'],
];
let andraSpel = null;
function hamtaAndraSpel() {
  const reserv = RESERVSPEL.map(([id, namn]) => ({ id, namn, ikon: `img/more/${id}.jpg` }));
  const anvand = (lista) => {
    andraSpel = lista.filter((a) => String(a.id) !== String(APP_STORE_ID)).map((a) => {
      const img = new Image(); img.src = a.ikon || `img/more/${a.id}.jpg`;
      return { id: a.id, namn: String(a.namn || ''), img, url: `https://apps.apple.com/app/id${a.id}?pt=129555837&ct=seatsort-flerspel&mt=8` };
    });
  };
  anvand(reserv);
  if (window.flerspel8) window.flerspel8.hamta({ app: STATS_APP, bundle: BUNDLE, reserv }).then((l) => { if (l && l.length) anvand(l); }).catch(() => {});
}
function rutaFler() {
  const R = ruta(T(['MORE GAMES FROM 8BITCAT', 'FLER SPEL FRÅN 8BITCAT']), 218, 300, 'lila', stang);
  if (!andraSpel) hamtaAndraSpel();
  const kol = 3, cw = Math.floor(R.w / kol), ch = 62, rader = Math.ceil(andraSpel.length / kol);
  const max = Math.max(0, rader * ch - R.h + 4);
  G.rull = Math.min(max, Math.max(0, G.rull));
  g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip();
  andraSpel.forEach((a, i) => {
    const cx = R.x + (i % kol) * cw, cy = R.y + Math.floor(i / kol) * ch - G.rull;
    if (a.img.complete && a.img.naturalWidth) { g.imageSmoothingEnabled = true; g.drawImage(a.img, cx + (cw >> 1) - 16, cy + 2, 32, 32); g.imageSmoothingEnabled = false; }
    else rect(cx + (cw >> 1) - 16, cy + 2, 32, 32, '#e8d2a8');
    stycke(a.namn, cx + 2, cy + 37, cw - 4, { color: MORK, lh: 9, align: 'c' });
    zon('fler-' + i, cx, Math.max(R.y, cy), cw, ch, () => { ljud.klick(); oppnaLank(a.url); });
  });
  g.restore();
  if (G.rull < max - 4) { text(T(['more below', 'fler nedanför']), R.x + R.w / 2, R.y + R.h - 10, { color: '#7a4ca8', align: 'c', outline: '#fbeed2' }); pilNer(R.x + R.w / 2 + 40, R.y + R.h - 9); }
  rullZon(R.x, R.y, R.w, R.h, () => G.rull, (v) => { G.rull = v; });
}
function pilNer(x, y) { for (let i = 0; i < 4; i++) rect(x - 3 + i, y + i, 7 - 2 * i, 1, '#f6d050'); }
function oppnaLank(url) {
  const webblasare = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
  if (webblasare && webblasare.open) { webblasare.open({ url }).catch(() => {}); return; }
  const f = window.open(url, '_blank');
  if (!f) location.href = url;
}

// ---------- varje bild ----------
const RUTOR = {
  gava: rutaGava, svit: rutaSvit, paus: rutaPaus, installningar: rutaInstallningar, sprak: rutaSprak, stad: rutaStad, nyStad: rutaNyStad,
  klar: rutaKlar, pass: rutaPass, full: rutaFull, forlust: rutaForlust, liv: rutaLiv, hjalp: rutaHjalp, mynt: rutaMynt, erbjudande: rutaErbjudande, kop: rutaKop,
  stationKlar: rutaStationKlar, kista: rutaKista, lack: rutaLack, notis: rutaNotis, vanner: rutaVanner, flerspel: rutaFler,
};
const SCENER = { spel: (nu) => spel.rita(nu), station, butik, start };
function lapp(nu) {   // den lilla lappen (toast) ovanför flikarna
  if (!G.toast || nu >= G.toastT) return;
  const rader = wrap(G.toast, V.W - 40), bredd = Math.min(V.W - 16, 22 + Math.max(...rader.map((r) => textW(r)))), hojd = 6 + 11 * rader.length;
  const lx = (V.W - bredd) >> 1, ly = V.H - V.bot - 70 - hojd;
  bild(lappBild(bredd, hojd + 2), lx - 1, ly - 1);
  rader.forEach((r, i) => text(r, V.W / 2 + 1, ly + 4 + 11 * i, { color: MORK, align: 'c' }));
}
function bildruta() {
  const nu = performance.now();
  nollaZoner();
  g.imageSmoothingEnabled = false;
  setSymb(S.symb);
  (SCENER[G.scen] || start)(nu);
  const skifte = (nu - G.scenT) / 200;   // skärmbyten tonar in (K16)
  if (skifte < 1) tona(1 - skifte, '#2a1c1e');
  const ritaRuta = G.modal && RUTOR[G.modal];
  if (ritaRuta) {   // rutor glider upp och tonar in på 0,2 s
    const t = Math.min(1, (nu - G.modalT) / 200), glid = Math.round(26 * (1 - t) * (1 - t));
    g.save(); g.globalAlpha = Math.min(1, t + 0.3); g.translate(0, glid);
    ritaRuta(nu);
    g.restore();
  }
  ritaFlyg(nu);
  lapp(nu);
  // Molly ritas överst: i spelet, på resultatet, på stationen och på kartan
  guide.rita(G.modal === 'klar' ? 'klar' : G.modal ? '–' : G.scen, nu);
  requestAnimationFrame(bildruta);
}

// ---------- start ----------
anpassa();
addEventListener('resize', anpassa);
startaTryck((id) => {
  vacka();
  const malForut = guide.steg() && guide.steg().mal;
  guide.tryckt(id);
  // Mollys sista steg pekar på Karta: då går vi rakt in i nästa bana
  if (malForut === 'tab-spela' && id === 'tab-spela') setTimeout(() => spela('bana', S.bana), 0);
});
startaDag();
if (window.stats8) { try { window.stats8.start(STATS_APP, { version: VERSION, befintlig }); } catch { /* utan statistik */ } }
startaAppuppdatering();
appinfo().then((i) => { G.info = i; }, () => {});
startShop(() => { G.visMynt = S.mynt; });
startNotify((djup) => (djup === 'vanner' ? oppna('vanner') : djup === 'dag' && S.bana >= 5 ? spela('dag') : oppna('gava')));
vanner.lista().catch(() => {});
if (gratisIdag()) setTimeout(() => toast(T(['Line Pass: 3 free helpers today!', 'Linjekortet: 3 gratis hjälp i dag!'])), 1500);
if (!S.nick) {
  const slump = (l) => l[Math.floor(Math.random() * l.length)];
  S.nick = [slump(['Happy', 'Sunny', 'Swift', 'Cosy', 'Jolly', 'Lucky', 'Brave', 'Zippy']), slump(['Rider', 'Driver', 'Conductor', 'Commuter', 'Traveller', 'Busker']), 10 + Math.floor(Math.random() * 90)].join(' ');
  spara(true);
}
// första starten går rakt in i bana 1 med Molly (spelet först, K13)
if (guide.aktiv() && S.bana === 1) spela('bana', 1); else till('start');
requestAnimationFrame(bildruta);
// testerna
window.__test = { spela, till, oppna, stang, G, S, guide, los: () => import('./pussel.js').then((m) => { const r = m.los(spel.P.B); return r ? r.drag : null; }) };
window.__guide = () => `${S.guide.steg}${S.guide.klar ? ' klar' : ''}`;
