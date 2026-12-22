// Spelskärmen: vägen med bussen vid hållplatsen, väntbänken, torget med resenärerna, hjälpmedlen och slutet på banan.
// Reglerna finns i pussel.js och ändras direkt vid ett tryck. Det man ser följer efter: resenärerna går sin väg,
// bussen kör först när de som ska med har kommit fram, och nästa buss rullar in innan bänken kliver på.
import { V, g, rect, bild, text, textW, zon } from './skarm.js';
import { ga, fri, nar, vag, klar, fast, buss, magnet, blanda, angra, tips, frusen, saten, kvarSaten, TOM } from './pussel.js';
import { bana, dagensBana, rusningBana, stadFor, STADER, PER_STAD, arSvar } from './banor.js';
import { resenar, bussBild, bussH, fonsterPos, mossa, bankBild, torgBild, hinderBild, RUTA, FARGHEX, FARG, SYMB, symbOn } from './gfx/torg.js';
const FARGHEX_RAMP = FARG.map((r) => r.map((c) => '#' + c.toString(16).padStart(6, '0')));
import { ikon } from './gfx/ui.js';
import { knappa, ikonKnapp, myntPill, rubrik, bricka } from './meny.js';
import { ljud, musik } from './ljud.js';
import { T, tal } from './sprak.js';
import { S, spara, idag, veckoNr, svitNu, myntFaktor, harLinjekort, lackNu } from './spar.js';
import { vanner } from './vanner.js';
import { stampla, stamplarFor } from './pass.js';
import { HJALP, BANK_MAX, myntFor, DAGENS_MYNT, RUSNING_MYNT } from './data.js';

const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
export const P = { B: null, typ: 'bana', nr: 1, k: 0, lage: 'spel', resultat: null, start: 0, senast: 0, tipsId: -1, tipsT: 0, fel: new Map(), eff: [], gang: [], ko: [], visBank: [], visBi: 0, visOmb: 0, bussAnim: null, slutT: 0, fullVisad: false, blandaT: 0, raddad: false, hjalpAnv: 0, isTint: new Set(), isSpricka: new Set() };
let H = null;   // kopplingen till main.js: { modal(typ, data), till(scen), toast(s), guideHandelse(namn, data) }
export function koppla(h) { H = h; }
// dagens bana ger poäng till veckans lista med vännerna (s4): 100 per stjärna, 10 för varje ledig plats under 6 på bänken
// när den var som fullast, och 40 om ingen hjälp användes. Högst 300 + 50 + 40.
export const dagPoang = (stj, bankTopp, hjalp) => stj * 100 + Math.max(0, 6 - bankTopp) * 10 + (hjalp ? 0 : 40);

let forsok = { nr: 0, n: 0 };
export function startaBana(typ = 'bana', nr = S.bana, k = 0) {
  P.typ = typ; P.nr = nr; P.k = k;
  P.B = typ === 'dag' ? dagensBana(idag(), S.bana) : typ === 'rusning' ? rusningBana(veckoNr(), k, S.bana) : bana(nr);
  P.lage = 'spel'; P.resultat = null; P.start = P.senast = performance.now(); P.tipsId = -1; P.fel.clear(); P.eff = []; P.gang = []; P.ko = [];
  P.visBank = []; P.visBi = 0; P.visOmb = 0; P.bussAnim = { typ: 'in', t0: performance.now() }; P.slutT = 0; P.fullVisad = false; P.raddad = false; P.hjalpAnv = 0; P.varnT = 0; P.magnetT = 0; P.sukT = 0; P.isTint = new Set(); P.isSpricka = new Set();
  P.tema = STADER[typ === 'bana' ? stadFor(nr) : typ === 'dag' ? 1 : 6].id;
  spelMusik();
  setTimeout(() => ljud.pys(), 350);
  if (typ === 'bana' && nr <= 3) st8('bana_' + nr + '_start');
  // p2: samma bana igen efter en förlust (forsok_2 … forsok_5, 5 = fem eller fler)
  if (typ === 'bana') { forsok = forsok.nr === nr ? { nr, n: forsok.n + 1 } : { nr, n: 1 }; if (forsok.n > 1) st8('forsok_' + Math.min(5, forsok.n)); }
  nyttTips();
}
// engångstips första gången något nytt finns på torget (K14): en rad om vad det är och vad man gör
const NYTT = [
  ['hinder', (B) => Object.values(B.hin).some((h) => h.typ === 'lykta' || h.typ === 'blom'), ['Lampposts and flower boxes block the way. Walk around them!', 'Lyktstolpar och blomlådor står i vägen. Gå runt dem!']],
  ['grind', (B) => Object.values(B.hin).some((h) => h.typ === 'grind'), ['A gate opens after as many buses have left as the number on it.', 'En grind öppnas när lika många bussar som siffran på den har kört.']],
  ['dold', (B) => B.pers.some((q) => q.dold), ['Travellers in hoods show their colour when their way out is free.', 'Resenärer med luva visar sin färg när de har fri väg ut.']],
  ['dubbel', (B) => B.bussar.some((b) => b.s > 3), ['A double-decker takes six travellers!', 'En dubbeldäckare tar sex resenärer!']],
  ['tunnel', (B) => Object.values(B.hin).some((h) => h.typ === 'tunnel'), ['A tunnel sends out its queue one by one when the tile in front is free.', 'En tunnel släpper ut sin kö en i taget när rutan framför är fri.']],
  ['par', (B) => B.pers.some((q) => q.par != null), ['Couples travel together: tap one and both go. Leave room for two!', 'Par reser tillsammans: tryck på den ena så går båda. Ha plats för två!']],
  ['vip', (B) => B.pers.some((q) => q.vip), ['A VIP has a seat saved: the bus with the crown waits for them before it can fill up.', 'En VIP har en plats bokad: bussen med kronan väntar på hen innan den kan bli full.']],
  ['is', (B) => B.pers.some((q) => q.is), ['Frozen travellers thaw when the number of buses on the ice have left.', 'Infrusna resenärer tinar när lika många bussar som siffran på isen har kört.']],
];
function nyttTips() {
  if (P.typ !== 'bana' || P.nr <= 2) return;
  const t = NYTT.find(([k, finns]) => !S.tips[k] && finns(P.B));
  if (!t) return;
  S.tips[t[0]] = 1; spara();
  setTimeout(() => H?.toast(T(t[2]), 4200), 900);
}
export const borjaOm = () => startaBana(P.typ, P.nr, P.k);
export const spelMusik = () => musik(P.typ === 'rusning' ? 7 : P.typ === 'bana' ? stadFor(P.nr) % 6 : 2);

// ---------- layout ----------
export function layout() {
  const B = P.B, vy = V.top + 26, ty = vy + 44;
  const bw = B.bankMax * 15 + 10, bkx = Math.round((V.W - bw) / 2), bky = ty + 2;
  const botten = V.H - V.bot - 54, topp = ty + 40;
  const w = B.C * RUTA, h = B.R * RUTA;
  const L = { x: Math.round((V.W - w) / 2), y: Math.round(topp + Math.max(0, Math.min(14, (botten - topp - h) / 4))), w, h };
  const bx = Math.round(V.W / 2 - 20);
  return { vy, ty, L, bkx, bky, bx, bussY: (s) => vy + 41 - bussH(s) };
}
const cellFot = (L, i, C) => [L.x + (i % C) * RUTA + 8, L.y + Math.floor(i / C) * RUTA + 15];
const dorr = (l) => [l.bx + 45, l.vy + 38];
const bankFot = (l, i) => [l.bkx + 12 + i * 15, l.bky + 26];
// vägen till bussen går runt väntskjulet: längs framkanten till närmaste sida, upp till trottoaren och in i dörren
const bankBredd = () => P.B.bankMax * 15 + 10;
function runtSkjulet(l, [x, y]) {
  const bw = bankBredd(), sx = x < l.bkx + bw / 2 ? l.bkx - 7 : l.bkx + bw + 7, fy = l.bky + 30;
  return [[x, Math.max(y, fy)], [sx, fy], [sx, l.vy + 42], dorr(l)];
}

// ---------- händelserna från reglerna → det man ser ----------
function gang(id, punkter, mal, o = {}) { P.gang.push({ id, p: punkter, t0: performance.now(), mal, fart: o.fart || 120, flyg: !!o.flyg, slot: o.slot }); }
function lagg(h, vagen) {
  const l = layout(), B = P.B;
  for (const e of h) {
    if (e.typ === 'kliv' && e.fran === 'torg') {
      const p = B.pers[e.id], start = vagen && e.id === vagen.id ? vagen.pkt : vagen?.med && e.id === vagen.med.id ? vagen.med.pkt : [cellFot(l.L, p.y * B.C + p.x, B.C)];
      P.ko.push({ typ: 'gaBuss', id: e.id, start, flyg: !!e.magnet, bi: e.bi });
    } else if (e.typ === 'kliv') P.ko.push({ typ: 'bankTillBuss', id: e.id, flyg: !!e.magnet, bi: e.bi });
    else if (e.typ === 'bank') P.ko.push({ typ: 'gaBank', id: e.id, start: vagen.med && e.id === vagen.med.id ? vagen.med.pkt : vagen.pkt });
    else if (e.typ === 'kor') P.ko.push({ typ: 'kor', bi: e.bi });
    else if (e.typ === 'in') P.ko.push({ typ: 'in', bi: e.bi });
    else if (e.typ === 'tunnel') P.ko.push({ typ: 'tunnel', id: e.id });
  }
}
// kör kön så långt det går just nu
function koa(nu) {
  const l = layout(), B = P.B;
  while (P.ko.length) {
    const e = P.ko[0];
    if (e.typ === 'gaBuss') {
      const sist = e.start[e.start.length - 1], ut = [...e.start, ...runtSkjulet(l, sist)];
      gang(e.id, e.flyg ? [e.start[0], dorr(l)] : ut, 'buss', { flyg: e.flyg, fart: e.flyg ? 200 : 130 });
    } else if (e.typ === 'gaBank') {
      const slot = P.visBank.length; P.visBank.push({ id: e.id, framme: false });
      const s = e.start, sist = s[s.length - 1];
      gang(e.id, [...s, [sist[0], l.ty + 30], bankFot(l, slot)], 'bank', { slot, fart: 130 });
    } else if (e.typ === 'bankTillBuss') {
      if (P.bussAnim) return;
      const i = P.visBank.findIndex((b) => b.id === e.id);
      if (i >= 0 && !P.visBank[i].framme) return;          // vänta tills hen har satt sig
      const fran = i >= 0 ? bankFot(l, i) : dorr(l);
      if (i >= 0) P.visBank.splice(i, 1);
      gang(e.id, e.flyg ? [fran, dorr(l)] : [fran, ...runtSkjulet(l, fran)], 'buss', { fart: 120, flyg: e.flyg });
    } else if (e.typ === 'kor') {
      if (P.gang.some((w) => w.mal === 'buss') || P.bussAnim) return;
      P.bussAnim = { typ: 'ut', t0: nu }; ljud.tuta(); setTimeout(() => ljud.motor(), 120);
      P.eff.push({ typ: 'puff', x: l.bx - 2, y: l.vy + 34, t0: nu });
    } else if (e.typ === 'in') {
      if (P.bussAnim) return;
      P.visBi = e.bi; P.visOmb = 0; P.bussAnim = { typ: 'in', t0: nu, glid: true }; setTimeout(() => ljud.pys(), 450);
    } else if (e.typ === 'tunnel') {
      const p = B.pers[e.id], i = p.y * B.C + p.x, [fx, fy] = cellFot(l.L, i, B.C);
      const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      const t = Object.entries(B.hin).find(([k, h]) => h.typ === 'tunnel' && +k + D[h.ut][0] + D[h.ut][1] * B.C === i);
      const [tx, ty] = t ? cellFot(l.L, +t[0], B.C) : [fx, fy];
      gang(e.id, [[tx, ty], [fx, fy]], 'torg', { fart: 50 });
    }
    P.ko.shift();
  }
}

// ---------- tryck på en resenär ----------
function tryckPa(p) {
  const B = P.B; P.senast = performance.now(); P.tipsId = -1;
  if (P.lage !== 'spel' || klar(B)) return;
  if (P.gang.some((w) => w.id === p.id)) return;
  const l = layout(), pkt = fri(B, p) ? vag(B, p).map((i) => cellFot(l.L, i, B.C)) : null;
  const vipPlats = buss(B) && buss(B).f === p.f && saten(B, p) === 0 && kvarSaten(B) > 0;
  const svar = ga(B, p);
  if (!svar) {
    ljud.miss(); P.fel.set(p.id, performance.now()); haptik('lätt');
    if (frusen(B, p)) { const k = p.is - B.avgatt; H?.toast(k === 1 ? T(['Frozen! Thaws after the next bus', 'Infrusen! Tinar efter nästa buss']) : T(['Frozen! Thaws after {0} more buses', 'Infrusen! Tinar efter {0} bussar till'], k)); return; }
    if (!S.tips.fast) { S.tips.fast = 1; spara(); H?.toast(T(['This traveller has no free way out yet', 'Den här resenären har ingen fri väg ut än'])); }
    return;
  }
  if (svar.fel === 'bank') { ljud.miss(); P.fel.set('bank', performance.now()); H?.toast(T(['The bench is full! Pick someone for this bus', 'Bänken är full! Välj någon till den här bussen'])); return; }
  ljud.steg(); haptik('lätt');
  if (vipPlats) H?.toast(T(['The last seat is saved for the VIP', 'Sista platsen är bokad åt VIP:en']));
  P.eff.push({ typ: 'gnista', x: pkt[0][0], y: pkt[0][1] - 8, t0: performance.now(), f: p.f });
  const ut = [...pkt, [pkt[pkt.length - 1][0], l.L.y - 4]], q = svar.med != null ? B.pers[svar.med] : null;
  lagg(svar.h, { id: p.id, pkt: ut, med: q ? { id: q.id, pkt: [cellFot(l.L, q.y * B.C + q.x, B.C), ...ut] } : null });
  H?.guideHandelse(svar.till, p);
}
function haptik(s) { try { window.Capacitor?.Plugins?.Haptics?.impact?.({ style: s === 'lätt' ? 'LIGHT' : 'MEDIUM' }); } catch { /* ok */ } }

// ---------- hjälpmedlen ----------
export function anvand(k) {
  const B = P.B;
  if (P.lage !== 'spel' || klar(B)) return 'nej';
  if ((S.hj[k] || 0) <= 0) return 'slut';
  if (k === 'bank') { if (B.bankMax >= BANK_MAX) { H?.toast(T(['The bench cannot get longer', 'Bänken kan inte bli längre'])); return 'nej'; } P.bankAnim = { t0: performance.now(), fran: B.bankMax }; B.bankMax++; ljud.bygg(); }
  else if (k === 'blanda') { const fore = new Map(B.pers.map((p) => [p.id, p.f])); if (!blanda(B)) { H?.toast(T(['Nothing to shuffle right now', 'Inget att blanda just nu'])); return 'nej'; } P.blandaT = performance.now(); P.blandaFore = fore; ljud.blanda(); }
  else if (k === 'angra') {
    const i = P.visBank.length - 1, id = angra(B);
    if (id == null) { H?.toast(T(['Nothing on the bench to take back', 'Ingen på bänken att ta tillbaka'])); return 'nej'; }
    const l = layout(), p = B.pers[id], vi = P.visBank.findIndex((b) => b.id === id), fran = bankFot(l, vi >= 0 ? vi : i);
    if (vi >= 0) P.visBank.splice(vi, 1);
    gang(id, [fran, [fran[0], l.bky + 30], [cellFot(l.L, p.y * B.C + p.x, B.C)[0], l.bky + 30], cellFot(l.L, p.y * B.C + p.x, B.C)], 'torg', { fart: 150 });
    ljud.blanda(); P.fullVisad = false; if (P.lage !== 'spel') P.lage = 'spel';
  }
  else if (k === 'magnet') { const h = magnet(B); if (!h) { H?.toast(T(['No travellers for this bus', 'Inga resenärer till den här bussen'])); return 'nej'; } lagg(h, null); ljud.magnet(); P.magnetT = performance.now(); }
  S.hj[k]--; P.hjalpAnv++; spara(true); st8('hjalp_' + k); P.fullVisad = false; H?.molly(null);
  return 'ok';
}
// Räddningen när bänken är full: en plats till och fortsätt (köp, gåva eller mynt)
export function radda() { const B = P.B; P.bankAnim = { t0: performance.now(), fran: B.bankMax }; B.bankMax = Math.min(BANK_MAX, B.bankMax + 1); P.raddad = true; P.fullVisad = false; P.lage = 'spel'; ljud.bygg(); }

// ---------- banan klar ----------
function bokfor() {
  const B = P.B, svar = P.typ === 'bana' && arSvar(P.nr);
  const stj = P.raddad ? 1 : B.bankTopp <= 3 ? 3 : B.bankTopp <= 4 ? 2 : 1;
  let mynt = 0, nyStad = false, poang = 0;
  // säsongspasset (p6): en omspelad bana ger en stämpel, annars 1 (+1 för tre stjärnor), dagens 3 och rusningen 2
  const pst = stampla(P.typ === 'bana' && S.stj[P.nr] != null ? 1 : stamplarFor(P.typ, stj));
  if (P.typ === 'bana') {
    const forut = S.stj[P.nr] || 0;
    mynt = forut ? Math.round(myntFor(P.nr, stj, svar) * 0.4) : myntFor(P.nr, stj, svar);
    if (!P.raddad) S.stj[P.nr] = Math.max(forut, stj); else if (!forut) S.stj[P.nr] = 0;
    if (P.nr === S.bana) { S.bana++; nyStad = (P.nr % PER_STAD) === 0; }
    if (P.nr === 1) st8('forsta_vinst');
    if (P.nr <= 5 || [10, 12, 20, 30, 60, 90].includes(P.nr)) st8('bana_' + P.nr);
    forsok = { nr: 0, n: 0 };
  } else if (P.typ === 'dag') {
    const redan = S.dag.datum === idag() && S.dag.klar;
    mynt = redan ? 30 : Math.round(DAGENS_MYNT * (1 + Math.min(1, svitNu() * 0.1)));
    if (!redan) { S.dag = { datum: idag(), klar: true, n: (S.dag.n || 0) + 1, stj }; st8('dagens_klar'); }
    poang = dagPoang(stj, B.bankTopp, P.hjalpAnv);
  } else {
    mynt = RUSNING_MYNT * (P.k + 1); if (S.rusning.klara === P.k) S.rusning.klara = P.k + 1;
    if (S.rusning.klara === 5) { const d = ['fontan', 'kiosk2', 'staty', 'gran', 'karusell', 'flagga'][veckoNr() % 6]; if (!S.dekor.includes(d)) S.dekor.push(d); st8('rusning_klar'); }
  }
  mynt = Math.round(mynt * myntFaktor());
  S.mynt += mynt; S.glada++;
  spara(true);
  const totStj = Object.values(S.stj).reduce((a, b) => a + b, 0);
  vanner.rapportera({ stjarnor: totStj, tips: B.pers.length, streak: svitNu(), rang: S.bana }).catch(() => {});
  return { stj, mynt, svar, nyStad, raddad: P.raddad, bankTopp: B.bankTopp, poang, pass: pst };
}

// ---------- rita ----------
export function rita(nu) {
  const B = P.B, l = layout(), { L } = l;
  koa(nu);
  bild(torgBild(P.tema, V.W, V.H, L, l.vy, B.bankMax), 0, 0);
  // hinder
  for (const [k, h] of Object.entries(B.hin)) {
    const i = +k, x = L.x + (i % B.C) * RUTA - 1, y = L.y + Math.floor(i / B.C) * RUTA - 3;
    if (h.typ === 'grind') { const kvar = Math.max(0, h.n - B.avgatt); bild(hinderBild('grind', 0, !kvar), x, y); if (kvar) text(String(kvar), x + 9, y + 9, { color: '#5a3a1c', align: 'c' }); }
    else bild(hinderBild(h.typ), x, y);
    if (h.typ === 'tunnel' && h.ko.length) bricka(x + 10, y - 2, String(h.ko.length));
  }
  // resenärerna på torget (de som går ritas för sig), framifrån och uppifrån i rad-ordning
  const N = nar(B), gar = new Set(P.gang.map((w) => w.id));
  const tick = Math.floor(nu / 500) % 2, tomgang = nu - P.senast > 7000;
  if (tomgang && P.tipsId < 0 && !klar(B) && P.lage === 'spel' && !P.ko.length) { const t = tips(B); P.tipsId = t ? t.id : -2; }
  // Blanda (800 ms): de gamla mössorna lyfter, färgerna byts mitt i, de nya landar på huvudena; luvorna puffar
  const bt = (nu - P.blandaT) / BLANDA_MS, blandar = bt >= 0 && bt < 1 && P.blandaFore;
  const mossor = [];
  const ytor = [[], []];   // tryckytorna: först de som inte kan gå, sedan de som kan (den sista vinner där de möts)
  for (const p of B.pers) {
    if (p.var !== 'torg' || gar.has(p.id)) continue;
    const kan = fri(B, p, N);
    if (kan && p.dold) p.dold = false;
    let [fx, fy] = cellFot(L, p.y * B.C + p.x, B.C);
    const fel = P.fel.get(p.id);
    if (fel && nu - fel < 360) fx += Math.floor((nu - fel) / 45) % 2 ? 1 : -1;
    if (blandar) fy -= Math.round(Math.sin(bt * Math.PI) * 3);
    const gupp = kan && (Math.floor(nu / 260 + p.id) % 4 === 0) ? 1 : 0;   // de som kan gå trampar lite (tomgång)
    // de som inte kan gå än är nedtonade, så att man ser vilka som har fri väg ut
    if (!kan) g.globalAlpha = 0.5;
    const fVis = blandar && bt < 0.5 ? P.blandaFore.get(p.id) ?? p.f : p.f, bar = blandar && bt > 0.08 && bt < 0.9 && !p.dold;
    bild(resenar(fVis, 0, 0, { dold: p.dold, hud: p.id % 5, bar }), fx - 7, fy - 16 - gupp);
    if (bar) mossor.push([fx, fy - gupp, fVis, kan, bt < 0.5 ? -Math.round(((bt - 0.08) / 0.42) * 16) : -Math.round((1 - (bt - 0.5) / 0.4) * 16)]);
    if (p.is) {   // isen (s6): ett isblock med siffran, som spricker och smälter när bussarna har kört
      const fr = frusen(B, p);
      if (fr) {
        g.globalAlpha = 0.62; rect(fx - 7, fy - 18, 14, 18, '#bfe6f4'); g.globalAlpha = 0.9; rect(fx - 7, fy - 18, 14, 1, '#f0fbff'); rect(fx - 7, fy - 18, 1, 18, '#f0fbff'); rect(fx + 6, fy - 18, 1, 18, '#7ab8d4'); rect(fx - 7, fy - 1, 14, 1, '#7ab8d4');
        rect(fx - 4, fy - 15, 1, 3, '#ffffff'); rect(fx + 2, fy - 7, 1, 2, '#ffffff'); g.globalAlpha = 1;
        const k = p.is - B.avgatt; rect(fx + 2, fy - 22, 9, 9, '#3d6cb8'); rect(fx + 3, fy - 21, 7, 7, '#9cc8f4'); text(String(k), fx + 7, fy - 20, { color: '#284a88', align: 'c' });
        if (k === 1 && !P.isSpricka.has(p.id)) P.isSpricka.add(p.id);
      } else if (!P.isTint.has(p.id)) { P.isTint.add(p.id); P.eff.push({ typ: 'is', x: fx, y: fy - 9, t0: nu }); ljud.blanda(); }
      if (fr && P.isSpricka.has(p.id)) { g.globalAlpha = 0.8; rect(fx - 3, fy - 12, 1, 4, '#5a90bc'); rect(fx - 2, fy - 9, 3, 1, '#5a90bc'); rect(fx + 1, fy - 13, 1, 3, '#5a90bc'); g.globalAlpha = 1; }
    }
    if (blandar && p.dold && bt > 0.45 && bt < 0.7) { const u = (bt - 0.45) / 0.25; for (let k = 0; k < 5; k++) { const v = (k / 5) * Math.PI * 2; rect(Math.round(fx + Math.cos(v) * (3 + u * 6)) - 1, Math.round(fy - 14 + Math.sin(v) * (2 + u * 4)) - 1, 2, 2, '#e8dcc6'); } }
    g.globalAlpha = 1;
    if (fel && nu - fel < 360 && Math.floor((nu - fel) / 90) % 2) { g.globalAlpha = 0.4; rect(fx - 6, fy - 15, 12, 14, '#c23e3a'); g.globalAlpha = 1; }
    if (p.vip) krona(fx - 4, fy - 20 - gupp);
    if (P.tipsId === p.id) { const b = Math.floor(nu / 200) % 2; bild(ikon('pil'), fx - 7, fy - 30 - b * 2); }
    ytor[kan ? 1 : 0].push([p, fx, fy]);
  }
  // paren (s6): ett litet hjärta mellan huvudena, som slår när de kan gå
  for (const p of B.pers) {
    const q = p.par != null ? B.pers[p.par] : null;
    if (!q || p.id > q.id || p.var !== 'torg' || q.var !== 'torg' || gar.has(p.id) || gar.has(q.id)) continue;
    const [ax, ay] = cellFot(L, p.y * B.C + p.x, B.C), [bx2, by2] = cellFot(L, q.y * B.C + q.x, B.C), hx = Math.round((ax + bx2) / 2), hy = Math.round((ay + by2) / 2) - 19;
    const slag = (fri(B, p, N) || fri(B, q, N)) && Math.floor(nu / 300) % 2 ? 1 : 0;
    rect(hx - 3 - slag, hy, 2 + slag, 2 + slag, '#2a1c1e'); rect(hx + 1, hy, 2 + slag, 2 + slag, '#2a1c1e');
    rect(hx - 3, hy + 1, 6 + slag, 2, '#e0587a'); rect(hx - 2, hy + 3, 4, 1, '#e0587a'); rect(hx - 1, hy + 4, 2, 1, '#e0587a'); rect(hx - 2 - slag, hy, 1, 1, '#f49ab8');
  }
  for (const [mx, my, f, kan, dy] of mossor) { if (!kan) g.globalAlpha = 0.5; ritaMossa(mx - 7, my - 16 + dy, f); g.globalAlpha = 1; }   // mössorna flyger ovanpå allt på torget
  // 20×20 bildpunkter = 40 punkter på skärmen (Apples minsta tryckyta är 44, rutan är bara 32)
  for (const [p, fx, fy] of [...ytor[0], ...ytor[1]]) zon('pers-' + p.id, fx - 10, fy - 17, 20, 20, () => tryckPa(p));
  // de som väntar på sin tur i kön (bussen har inte kommit än)
  for (const e of P.ko) if ((e.typ === 'gaBuss' || e.typ === 'gaBank') && e.start) { const p = B.pers[e.id], [x, y] = e.start[0]; bild(resenar(p.f, 1, 0, { hud: p.id % 5 }), x - 7, y - 16); }
  // bänken och de som sitter där
  const felBank = P.fel.get('bank'), varn = P.varnT && nu - P.varnT < 420;
  const skak = felBank && nu - felBank < 360 ? (Math.floor((nu - felBank) / 45) % 2 ? 1 : -1) : varn ? (Math.floor((nu - P.varnT) / 70) % 2 ? 1 : -1) : 0;
  const ba = P.bankAnim && nu - P.bankAnim.t0 < 450 ? P.bankAnim : null;
  if (ba) {   // den nya platsen glider in från höger (lite för långt) och studsar tillbaka
    const u = (nu - ba.t0) / 450, e = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2), wF = ba.fran * 15 + 10, bw = B.bankMax * 15 + 10;
    const vis = Math.max(wF, Math.min(bw + 4, Math.round(wF + (bw - wF) * e))), hopp = Math.round(Math.sin(u * Math.PI) * 2);
    g.save(); g.beginPath(); g.rect(l.bkx - 2, l.bky - 30, vis + 2, 60); g.clip();
    bild(bankBild(B.bankMax), l.bkx + skak, l.bky - hopp); g.restore();
    if (u > 0.5) { const nx = l.bkx + 6 + (B.bankMax - 1) * 15; for (let k = 0; k < 4; k++) rect(nx + k * 4, l.bky + 22 + ((k + Math.floor(u * 8)) % 2), 2, 2, '#d8d0c0'); }
  } else bild(bankBild(B.bankMax), l.bkx + skak, l.bky);
  // sista lediga platsen blinkar rött när bara en är kvar
  // stjärnranden: högst 3 på bänken ger tre stjärnor (guldstreck efter tredje platsen, en liten stjärna ovanför)
  if (B.bankMax > 3) { const sx = l.bkx + 6 + 3 * 15 + skak; rect(sx - 1, l.bky + 7, 2, 15, '#f2b53a'); rect(sx - 1, l.bky + 7, 1, 15, '#fbe08a'); bild(ikon('stjarna'), sx - 7, l.bky - 12); }
  const enKvar = P.visBank.length === B.bankMax - 1 && B.bank.length === B.bankMax - 1 && P.lage === 'spel';
  if (enKvar) {
    const x = l.bkx + 7 + (B.bankMax - 1) * 15 + skak, puls = Math.floor(nu / 260) % 2;
    rect(x - 1, l.bky + 7, 13, 13, '#5a1e22'); rect(x, l.bky + 8, 11, 11, puls ? '#e0584e' : '#b83a36'); rect(x, l.bky + 8, 11, 1, puls ? '#ff9a84' : '#d8544a');
  }
  const suk = P.sukT && nu - P.sukT < 1100 ? (nu - P.sukT) / 1100 : -1;
  P.visBank.forEach((b, i) => {
    if (!b.framme) return; const p = B.pers[b.id], sx = l.bkx + 6 + i * 15 + skak, sjunk = suk > 0.15 ? 1 : 0;
    bild(resenar(p.f, 0, 0, { sitt: true, hud: p.id % 5 }), sx, l.bky + 2 + sjunk);
    if (p.vip) krona(sx + 3, l.bky + sjunk - 2);
    if (suk >= 0 && suk < 0.9) {   // en suck: ett litet moln som stiger och tonar bort, lite förskjutet per resenär
      const u = Math.max(0, suk - i * 0.04), my = l.bky + 2 - Math.round(u * 12);
      g.globalAlpha = Math.max(0, 1 - u * 1.2); rect(sx + 8, my, 4, 2, '#fff8ec'); rect(sx + 10, my - 2, 3, 2, '#fff8ec'); rect(sx + 7, my + 2, 2, 1, '#e8dcc6'); g.globalAlpha = 1;
    }
  });
  for (let i = P.visBank.length; i < B.bankMax; i++) text(String(i + 1), l.bkx + 13 + i * 15 + skak, l.bky + 14, { color: enKvar && i === B.bankMax - 1 ? '#fff8ec' : '#c98e52', align: 'c' });
  // bussen vid hållplatsen (och nästa som väntar)
  ritaBussar(nu, l);
  // de som går
  P.gang = P.gang.filter((w) => {
    let langd = 0; const seg = [];
    for (let i = 1; i < w.p.length; i++) { const d = Math.hypot(w.p[i][0] - w.p[i - 1][0], w.p[i][1] - w.p[i - 1][1]); seg.push(d); langd += d; }
    let s = ((nu - w.t0) / 1000) * w.fart;
    const p = B.pers[w.id];
    if (s >= langd) {
      if (w.mal === 'bank') {
        const b = P.visBank.find((q) => q.id === w.id); if (b) b.framme = true; ljud.bank();
        // en plats kvar: bänken skakar lätt, och första gången säger Molly till
        if (B.bank.length === B.bankMax - 1 && B.bankMax > 1) {
          P.varnT = nu; haptik('medel');
          if (!S.tips.bank) { S.tips.bank = 1; spara(); H?.molly(T(['One seat left on the bench! Fill the bus with its own colour.', 'En plats kvar på bänken! Fyll bussen med rätt färg.']), 3800); }
        }
      }
      if (w.mal === 'buss') { P.visOmb++; ljud.kliv(); P.eff.push({ typ: 'gnista', x: w.p[w.p.length - 1][0], y: w.p[w.p.length - 1][1] - 10, t0: nu, f: p.f }); }
      return false;
    }
    let i = 0; while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
    const a = w.p[i], b = w.p[i + 1], t = seg[i] ? s / seg[i] : 1, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
    const dx = b[0] - a[0], dy = b[1] - a[1], rikt = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 2) : dy < 0 ? 1 : 0;
    // magneten: en hög båge ovanför bänken (40 bildpunkter), och ett spår av gnistor i resenärens färg
    const steg = Math.floor(nu / 110) % 2, hopp = w.flyg ? Math.round(Math.sin(((nu - w.t0) / 1000) * w.fart / Math.max(1, langd) * Math.PI) * 40) : 0;
    if (w.flyg && nu - (w.spar || 0) > 50) { w.spar = nu; P.eff.push({ typ: 'prick', x: Math.round(x) + ((nu >> 4) % 5) - 2, y: Math.round(y) - 10 - hopp, t0: nu, f: p.f }); }
    bild(resenar(p.f, w.flyg ? 0 : rikt, w.flyg ? 0 : steg, { hud: p.id % 5, glad: w.flyg }), Math.round(x) - 7, Math.round(y) - 16 - hopp);
    if (p.vip) krona(Math.round(x) - 4, Math.round(y) - 20 - hopp);
    return true;
  });
  // effekterna: gnistor, rökpuffar
  P.eff = P.eff.filter((e) => nu - e.t0 < 600);
  for (const e of P.eff) {
    const t = (nu - e.t0) / 600;
    if (e.typ === 'gnista') for (let i = 0; i < 6; i++) { const v = (i / 6) * Math.PI * 2, d = 3 + t * 9; rect(e.x + Math.cos(v) * d - 1, e.y + Math.sin(v) * d - 1, 2, 2, i % 2 ? FARGHEX[e.f] : '#fff8ec'); }
    if (e.typ === 'prick') { if (t < 0.6) rect(e.x - 1, e.y - 1 + Math.round(t * 6), 2, 2, Math.floor(t * 10) % 2 ? '#fff8ec' : FARGHEX[e.f]); }
    if (e.typ === 'is') for (let i = 0; i < 8; i++) { const v = (i / 8) * Math.PI * 2 + 0.3, d = 4 + t * 12; g.globalAlpha = 1 - t; rect(Math.round(e.x + Math.cos(v) * d) - 1, Math.round(e.y + Math.sin(v) * d * 0.7 + t * 6) - 1, i % 3 ? 2 : 3, 2, i % 2 ? '#bfe6f4' : '#ffffff'); g.globalAlpha = 1; }
    if (e.typ === 'puff') { g.globalAlpha = 1 - t; for (let i = 0; i < 3; i++) { const r = 2 + t * 5 + i; rect(e.x - 4 - i * 5 - t * 10, e.y - r - i * 2, r * 2, r * 2, '#d8d0c0'); } g.globalAlpha = 1; }
  }
  if (P.magnetT && nu - P.magnetT < 1400 && P.bussAnim?.typ !== 'ut') {   // en magnet svävar över bussen och drar
    const u = (nu - P.magnetT) / 1400, mx = l.bx + 22, my = l.bussY(B.bussar[P.visBi]?.s || 3) - 16 + Math.round(Math.sin(nu / 90) * 1) - (u > 0.85 ? Math.round((u - 0.85) * 60) : 0);
    bild(ikon('magnet'), mx, my);
    if (Math.floor(nu / 120) % 2) { rect(mx - 3, my + 14, 2, 2, '#fff8ec'); rect(mx + 15, my + 14, 2, 2, '#fff8ec'); }
  }
  hud(nu, l);
  // banan klar: när sista bussen har kört; fast: bänken full och ingen kan gå
  const lugnt = !P.ko.length && !P.gang.length && !P.bussAnim;
  if (klar(B) && lugnt && P.lage === 'spel') { if (!P.slutT) P.slutT = nu + 400; else if (nu > P.slutT) { P.lage = 'slut'; P.resultat = bokfor(); ljud.fanfar(); H?.modal('klar', P.resultat); H?.guideHandelse('klar'); } }
  if (!klar(B) && lugnt && P.lage === 'spel' && fast(B) && !P.fullVisad) {
    P.fullVisad = true; ljud.full(); P.sukT = nu; setTimeout(() => ljud.tuta(), 350);   // de på bänken suckar, bussen tutar
    // p2: var bänken blir full, och hur många resenärer som var kvar
    const kv = B.pers.filter((p) => p.var === 'torg' || p.var === 'tunnel').length + B.bank.length;
    st8('bank_full'); st8('bank_full_kvar_' + (kv <= 1 ? '1' : kv <= 5 ? '2-5' : kv <= 10 ? '6-10' : '11+'));
    if (P.typ === 'bana') st8('bank_full_b' + P.nr); else st8('bank_full_' + P.typ);
    // första gången (efter bana 1) pekar Molly på +BÄNK; rutan kommer bara om bänken fortfarande är full efter 6 s
    if (!S.tips.hjalp && P.typ === 'bana' && P.nr > 1 && (S.hj.bank || 0) > 0 && B.bankMax < BANK_MAX) {
      S.tips.hjalp = 1; spara();
      H?.molly(T(['The bench is full! Tap +SEAT for one more seat.', 'Bänken är full! Tryck på +BÄNK för en plats till.']), 6000, { mal: 'hj-bank' });
      setTimeout(() => { if (P.B === B && P.lage === 'spel' && fast(B) && !klar(B)) H?.modal('full'); }, 6000);
    } else setTimeout(() => H?.modal('full'), 950);
  }
}

function ritaBussar(nu, l) {
  const B = P.B, b = B.bussar[P.visBi], a = P.bussAnim;
  let dx = 0, t = 0;
  if (a) {
    t = (nu - a.t0) / (a.typ === 'ut' ? 750 : 550);
    if (t >= 1) {
      if (a.typ === 'ut') { P.bussAnim = null; P.visBi++; P.visOmb = 0; }
      else P.bussAnim = null;
      t = 1;
    }
    if (a.typ === 'ut') dx = Math.round(t * t * (V.W + 40));
    // nästa buss glider fram från sin plats vid kanten (−24); första bussen på banan kör in utifrån
    else dx = -Math.round((1 - t) * (1 - t) * (l.bx + (a.glid ? 24 : 70)));
  }
  // nästa buss väntar vid vänsterkanten (svansen syns)
  const nasta = B.bussar[(a?.typ === 'ut' ? P.visBi + 1 : P.visBi + 1)];
  // den som väntar står vid kanten; när en buss glider fram rullar nästa in bakom den
  if (nasta) { const nb = bussBild(nasta.f, nasta.s, { lack: lackNu() }), vx = a?.typ === 'ut' ? -44 + Math.round(t * 20) : a?.typ === 'in' ? -44 - Math.round((1 - t) * 40) : -44; if (!(a?.typ === 'in' && !a.glid)) bild(nb, vx, l.bussY(nasta.s)); }
  if (b && !(a?.typ === 'ut' && t >= 1)) {
    const vink = !a && Math.floor(nu / 400) % 2 === 1;
    const bb = bussBild(b.f, b.s, { lack: lackNu(), vink }), x = l.bx + dx, y = l.bussY(b.s) + (a ? Math.floor(nu / 80) % 2 : 0);
    bild(bb, x, y);
    for (let k = 0; k < Math.min(P.visOmb, b.s); k++) { const [fx, fy] = fonsterPos(b.s, k); bild(mossa(b.f), x + fx, y + fy + 1); }
    // säten kvar som prickar ovanför bussen
    // (högerjusterade, så att de nästa bussarna efter «BUSSAR» får plats till vänster)
    const vipVantar = b.vip != null && P.B.pers[b.vip].var !== 'buss';
    if (!a) for (let k = 0; k < b.s; k++) rect(prickX(x, b.s) + k * 5, y - 5, 3, 3, k < P.visOmb ? FARGHEX[b.f] : vipVantar && k === b.s - 1 ? '#f2c83a' : '#fff8ec');
    if (vipVantar && !a) krona(prickX(x, b.s) - 10, y - 7 - (Math.floor(nu / 400) % 2));   // bussen håller en plats åt sin VIP
  }
}
// VIP-kronan (s6): 7×5 bildpunkter i guld med mörk kant
function krona(x, y) {
  rect(x, y + 1, 7, 4, '#5a3a1c'); rect(x, y, 1, 2, '#5a3a1c'); rect(x + 3, y - 1, 1, 2, '#5a3a1c'); rect(x + 6, y, 1, 2, '#5a3a1c');
  rect(x + 1, y + 2, 5, 2, '#f2c83a'); rect(x + 1, y + 1, 1, 1, '#f2c83a'); rect(x + 3, y, 1, 2, '#f6d050'); rect(x + 5, y + 1, 1, 1, '#f2c83a'); rect(x + 3, y + 3, 1, 1, '#e0584a');
}
const BLANDA_MS = 800;
// en lös mössa (samma form och färger som på resenären), x/y = resenärsbildens hörn
function ritaMossa(x, y, f) {
  const C = FARGHEX_RAMP[f];
  rect(x + 2, y, 10, 5, '#2a1c1e'); rect(x + 5, y - 1, 4, 1, '#2a1c1e');
  rect(x + 3, y + 1, 8, 3, C[1]); rect(x + 3, y + 3, 8, 1, C[2]); rect(x + 4, y + 1, 6, 1, C[0]); rect(x + 6, y, 2, 1, C[0]);
}
const prickX = (x, s) => x + 56 - s * 5;   // bussen är 60 bred: prickarna slutar 4 från fronten
// en liten buss (15×9, dubbeldäckaren 15×11) i bussens färg: kontur, fönsterrad, hjul
function miniBuss(x, y, b) {
  const h = b.s > 3 ? 11 : 9, oy = y + 9 - h, f = FARGHEX[b.f];
  rect(x, oy, 15, h, '#2a1c1e');
  rect(x + 1, oy + 1, 13, h - 3, f);
  for (let r = 0; r < (b.s > 3 ? 2 : 1); r++) for (let k = 0; k < 3; k++) rect(x + 2 + k * 4, oy + 2 + r * 3, 3, 2, '#bfe0ea');
  rect(x + 2, y + 7, 3, 2, '#2a1c1e'); rect(x + 10, y + 7, 3, 2, '#2a1c1e');
  if (symbOn()) { const sx = x + 5, sy = oy + 1; rect(sx, sy, 5, 5, '#fff8ec'); for (let i = 0; i < 9; i++) if (SYMB[b.f][i] === '#') rect(sx + 1 + (i % 3), sy + 1 + Math.floor(i / 3), 1, 1, '#2a1c1e'); }
}

function hud(nu, l) {
  const B = P.B, y = V.top;
  ikonKnapp('paus', 4, y, 'paus', () => H?.modal('paus'), { farg: 'tra', s: 22 });
  const rub = P.typ === 'dag' ? T(['DAILY ROUTE', 'DAGENS BANA']) : P.typ === 'rusning' ? T(['RUSH HOUR {0}/5', 'RUSNING {0}/5'], P.k + 1) : arSvar(P.nr) ? T(['HARD LEVEL {0}', 'SVÅR BANA {0}'], P.nr) : T(['LEVEL {0}', 'BANA {0}'], P.nr);
  rubrik(rub, V.W / 2, y + 2, P.typ !== 'bana' || arSvar(P.nr) ? 'rod' : 'bla');
  myntPill(V.W - 4 - (textW(tal(S.mynt)) + 22), y + 4, S.mynt, 'spel-mynt', () => H?.modal('butik'));
  // bussarna som kommer: små färgade bussar längs vägen uppe till höger
  const kvar = B.bussar.length - P.visBi;
  const rubBuss = T(['BUSES {0}', 'BUSSAR {0}'], Math.max(0, kvar));
  text(rubBuss, 6, l.vy + 2, { color: '#fff8ec', outline: '#2a1c1e' });
  // de tre nästa bussarna i färg, så att man kan planera vilka som ska till bänken
  const forst = P.visBi + (P.bussAnim?.typ === 'ut' ? 2 : 1);
  const nu0 = B.bussar[P.visBi], stopp = nu0 ? prickX(l.bx, nu0.s) - 3 - (nu0.vip != null && B.pers[nu0.vip].var !== 'buss' ? 11 : 0) : V.W;
  let mx = 6 + textW(rubBuss) + 5;
  for (let k = 0; k < 3; k++) { const nb = B.bussar[forst + k]; if (!nb || mx + 15 > stopp) break; miniBuss(mx, l.vy + 2, nb); mx += 16; }
  // mätaren till nästa stad
  const by = V.H - V.bot - 40;
  if (P.typ === 'bana') {
    const s = stadFor(P.nr), i = (P.nr - 1) % PER_STAD, nastaS = STADER[s + 1];
    if (nastaS) text(T(['{0}/30 to {1}', '{0}/30 till {1}'], i, T(nastaS.namn)), V.W / 2, by - 12, { color: '#f6d050', align: 'c', outline: '#2a1c1e' });
  }
  const bw = Math.min(70, Math.floor((V.W - 20) / 4)), bx = Math.round((V.W - (bw * 4 + 12)) / 2);
  // fyra hjälpmedel: ikonen överst och ordet under, så att alla får plats på en smal telefon
  ['bank', 'blanda', 'magnet', 'angra'].forEach((k, i) => {
    const x = bx + i * (bw + 4), n = S.hj[k] || 0;
    knappa('hj-' + k, x, by, bw, 34, '', () => { const r = anvand(k); if (r === 'slut') H?.modal('hjalp', { k }); else if (r === 'ok') H?.guideHandelse('hjalp-' + k); }, { farg: ['gron', 'bla', 'rod', 'gul'][i], ikon: HJALP[k].ikon, undertext: T(HJALP[k].namn) });
    if (n > 0) bricka(x + bw - 10, by - 4, String(n)); else { rect(x + bw - 14, by - 5, 15, 11, '#2a1c1e'); bild(ikon('mynt'), x + bw - 16, by - 7); }
  });
}
