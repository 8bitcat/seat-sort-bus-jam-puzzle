// Busslinjen: åtta städer med 30 banor var. Varje stad har något nytt på torget: lyktstolpar och blomlådor, grindar
// som öppnas när tillräckligt många bussar har kört, resenärer med huva (färgen syns först när de kan gå), dubbeldäckare
// med sex säten och tunnlar som släpper ut fler resenärer. Bana 1 är ritad för hand (guiden), resten byggs av
// generatorn med ett frö per bana, så att samma bana blir likadan för alla. Varje bana prövas av lösaren innan den
// används: går den inte att klara utan hjälp byggs en ny med nästa frö.
import { skapa, los } from './pussel.js';
import { FRON } from './balans.js';
import { INNEHALL } from './config.js';

export const PER_STAD = 30;
// nyckel, namn [en, sv], det nya [en, sv], byggnadernas färg på kartan
export const STADER = [
  { id: 'lindby', namn: ['Lindby', 'Lindby'], nytt: ['Red, blue and yellow buses on a cosy square', 'Röda, blå och gula bussar på ett mysigt torg'] },
  { id: 'hamn', namn: ['Harbourtown', 'Hamnstad'], nytt: ['Lamp posts and flower boxes stand in the way', 'Lyktstolpar och blomlådor står i vägen'] },
  { id: 'sno', namn: ['Snowhill', 'Snöberg'], nytt: INNEHALL ? ['Hooded travellers show their colour when they can walk, and frozen ones thaw after two buses', 'Resenärer med huva visar färgen när de kan gå, och infrusna tinar efter två bussar'] : ['Hooded travellers: you see the colour when they can walk', 'Resenärer med huva: färgen syns när de kan gå'] },
  { id: 'marknad', namn: ['Market Village', 'Marknadsby'], nytt: INNEHALL ? ['Gates open when enough buses have left, and couples travel together', 'Grindar öppnas när tillräckligt många bussar har kört, och par reser ihop'] : ['Gates open when enough buses have left', 'Grindar öppnas när tillräckligt många bussar har kört'] },
  { id: 'klock', namn: ['Clockford', 'Klocktorp'], nytt: INNEHALL ? ['Double-deckers with six seats, and buses that wait for their VIP', 'Dubbeldäckare med sex säten, och bussar som väntar på sin VIP'] : ['Double-decker buses with six seats', 'Dubbeldäckare med sex säten'] },
  { id: 'tunnel', namn: ['Tunnelbrook', 'Tunnelbäck'], nytt: ['Tunnels send out more travellers', 'Tunnlar släpper ut fler resenärer'] },
  { id: 'sol', namn: ['Sunny Bay', 'Solvik'], nytt: ['Purple and orange buses join the line', 'Lila och orange bussar kommer med på linjen'] },
  { id: 'stor', namn: ['Grand Central', 'Storstaden'], nytt: ['Everything at once on the biggest squares', 'Allt på en gång på de största torgen'] },
];
export const SISTA = STADER.length * PER_STAD;   // efter bana 240 fortsätter Storstaden med allt svårare banor
export const stadFor = (n) => Math.min(STADER.length - 1, Math.floor((n - 1) / PER_STAD));
export const arSvar = (n) => n % 10 === 0;      // var tionde bana är en rusningsbana (svårare, mer mynt)
export const FARGER = ['rod', 'bla', 'gul', 'gron', 'lila', 'orange'];

// slumptal med frö (samma bana för alla)
export function slump(fro) { let s = fro >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// bana 1: guidens bana. Den sista röda står bakom en gul, som får vänta på bänken.
//   R Y R
//   B R B
//   Y B Y
function bana1() {
  return skapa({ C: 3, R: 3, rut: [0, 2, 0, 1, 0, 1, 2, 1, 2], bussar: [{ f: 0, s: 3 }, { f: 1, s: 3 }, { f: 2, s: 3 }] });
}

// receptet för bana n: storlek, färger, hinder och svårighet. svar 0…1 gör banan svårare (dagens bana, rusningen).
export function recept(n, svar = 0) {
  const s = stadFor(n), i = (n - 1) % PER_STAD, extra = Math.max(0, n - SISTA);
  const steg = Math.min(1, (i + 1) / PER_STAD), tung = arSvar(n) ? 0.35 : 0;
  const C = Math.min(7, 3 + Math.floor(n / 5) + (svar > 0.5 ? 1 : 0));
  const R = Math.min(8, 3 + Math.floor(n / 7) + (svar > 0.6 ? 1 : 0));
  let farger = n < 4 ? 2 : n < 12 ? 3 : n < 60 ? 4 : 5;
  if (s >= 6) farger = n % 3 === 0 ? 6 : 5;
  if (svar > 0.5) farger = Math.min(6, farger + 1);
  return {
    C: Math.max(3, C), R: Math.max(3, R), farger,
    hinder: s >= 1 ? Math.min(5, 1 + Math.floor(steg * 3) + (s >= 7 ? 1 : 0)) : 0,
    dolda: s >= 2 ? Math.min(0.35, 0.12 + steg * 0.15 + (s >= 6 ? 0.05 : 0)) : 0,
    grindar: s >= 3 ? 1 + (steg > 0.5 ? 1 : 0) : 0,
    dubbel: s >= 4 ? 0.3 + steg * 0.2 : 0,
    tunnlar: s >= 5 ? 1 + (s >= 7 && steg > 0.5 ? 1 : 0) : 0,
    // is (s6): från bana 10 i Snöberg tinar infrusna resenärer efter två bussar
    is: !INNEHALL ? 0 : s > 2 || (s === 2 && i >= 9) ? Math.min(0.14, 0.06 + steg * 0.06 + (s >= 6 ? 0.02 : 0)) : 0,
    // VIP (s6): från bana 10 i Klocktorp väntar en buss på sin VIP
    vip: !INNEHALL ? 0 : s > 4 || (s === 4 && i >= 9) ? 1 + (steg > 0.5 ? 1 : 0) : 0,
    // par (s6): från bana 10 i Marknadsby reser grannar i samma färg ihop
    par: !INNEHALL ? 0 : s > 3 || (s === 3 && i >= 9) ? 2 + Math.floor(steg * 2) + (s >= 6 ? 1 : 0) : 0,
    fyll: Math.min(0.95, 0.72 + steg * 0.12 + tung + svar * 0.1 + Math.min(0.08, extra * 0.002)),
    bank: 5,
    slump: Math.max(0.35, 0.95 - (n < 6 ? 0 : 0.12) - steg * 0.3 - Math.min(0.2, s * 0.03) - tung - svar * 0.2),
    // lösningen får inte vara för enkel: minsta bänktopp i lösarens väg
    krav: Math.min(4, (n < 6 ? 0 : n < 20 ? 1 : n < 60 ? 2 : 3) + (tung ? 1 : 0) + Math.round(svar)),
  };
}

// bygger en bana ur receptet med fröet; null om försöket inte blev bra
function forsok(r, fro) {
  const rnd = slump(fro), { C, R } = r, rutor = C * R;
  const hin = {}, upptagen = new Set();
  const valj = (bara) => { for (let k = 0; k < 40; k++) { const i = Math.floor(rnd() * rutor); if (!upptagen.has(i) && (!bara || bara(i))) return i; } return -1; };
  // hinder: aldrig i översta raden, så att torget alltid har en väg ut
  for (let k = 0; k < r.hinder; k++) { const i = valj((j) => j >= C); if (i >= 0) { upptagen.add(i); hin[i] = { typ: rnd() < 0.5 ? 'lykta' : 'blom' }; } }
  for (let k = 0; k < r.grindar; k++) { const i = valj((j) => j >= C && j < rutor - C); if (i >= 0) { upptagen.add(i); hin[i] = { typ: 'grind', n: 1 + Math.floor(rnd() * 3) }; } }
  const tunnlar = [];
  for (let k = 0; k < r.tunnlar; k++) {
    const i = valj((j) => Math.floor(j / C) >= 2 && (j % C === 0 || j % C === C - 1));
    if (i < 0) continue;
    const ut = i % C === 0 ? 1 : 3, fram = i + (ut === 1 ? 1 : -1);
    if (upptagen.has(fram)) continue;
    upptagen.add(i); hin[i] = { typ: 'tunnel', ut, ko: [] }; tunnlar.push(i);
  }
  const fria = []; for (let i = 0; i < rutor; i++) if (!upptagen.has(i)) fria.push(i);
  // bussarna: säten = resenärer. Antalet resenärer ≈ fyllnaden av de fria rutorna (plus tunnlarnas köer).
  const plats = Math.round(fria.length * r.fyll) + tunnlar.length * 3;
  const bussar = []; let sum = 0;
  while (sum + 3 <= plats) {
    const s = r.dubbel && rnd() < r.dubbel && sum + 6 <= plats ? 6 : 3;
    bussar.push({ f: 0, s }); sum += s;
  }
  if (bussar.length < 2) return null;
  // färgerna: varje färg minst en buss, ingen färg två bussar i rad om det går att undvika
  const F = Math.min(r.farger, bussar.length);
  const ordning = []; for (let k = 0; k < bussar.length; k++) ordning.push(k < F ? k : Math.floor(rnd() * F));
  for (let k = ordning.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [ordning[k], ordning[j]] = [ordning[j], ordning[k]]; }
  for (let k = 1; k < ordning.length; k++) if (ordning[k] === ordning[k - 1]) { const j = ordning.findIndex((f, q) => q > k && f !== ordning[k - 1]); if (j > 0) [ordning[k], ordning[j]] = [ordning[j], ordning[k]]; }
  bussar.forEach((b, k) => { b.f = ordning[k]; });
  // resenärerna: de första bussarnas resenärer hamnar längre in på torget och de sista närmast hållplatsen, med lagom
  // mycket slump (r.slump 1 = helt slumpat, lägre = man måste ställa fler på bänken). Tunnlarna får tre var.
  const pass = []; bussar.forEach((b, k) => { for (let q = 0; q < b.s; q++) pass.push({ f: b.f, k }); });
  const h = Math.max(0.25, Math.min(1, r.slump)), nb = bussar.length;
  pass.forEach((p) => { p.nyck = (p.k / nb) * (1 - h) + rnd() * h; });
  pass.sort((a, c) => c.nyck - a.nyck);          // sista bussarna först (närmast utgången)
  for (const t of tunnlar) hin[t].ko = pass.splice(Math.floor(rnd() * Math.max(1, pass.length - 3)), 3).map((p) => p.f);
  const rut = new Array(rutor).fill(-1);
  const djup = (i) => Math.floor(i / C) + rnd() * 1.2;
  const platser = fria.map((i) => [djup(i), i]).sort((a, c) => a[0] - c[0]).map((x) => x[1]);
  if (pass.length > platser.length) return null;
  // grunda platser till sista bussarnas resenärer, djupa till de första
  const anv = platser.slice(0, pass.length);
  pass.forEach((p, k) => { rut[anv[k]] = p.f; });
  const is = {};
  if (r.is) for (const i of anv) if (rnd() < r.is) is[i] = 2;
  const dolda = r.dolda ? anv.filter((i) => i >= C && !is[i] && rnd() < r.dolda) : [];
  const vipR = new Set();
  if (r.vip) for (let t = 0; t < 12 && vipR.size < r.vip; t++) {
    const k = Math.floor(rnd() * bussar.length), b = bussar[k];
    if (b.vipRuta != null) continue;
    const kand = anv.filter((i) => rut[i] === b.f && i >= C && !is[i] && !dolda.includes(i) && !vipR.has(i));
    if (!kand.length) continue;
    const i = kand[Math.floor(rnd() * kand.length)]; b.vipRuta = i; vipR.add(i);
  }
  const par = [], iPar = new Set();
  if (r.par) for (const i of anv.slice().sort(() => rnd() - 0.5)) {
    if (par.length >= r.par) break;
    const j = i + 1;
    if (i % C === C - 1 || rut[j] !== rut[i] || rut[i] < 0 || iPar.has(i) || iPar.has(j) || is[i] || is[j] || vipR.has(i) || vipR.has(j) || dolda.includes(i) || dolda.includes(j)) continue;
    par.push([i, j]); iPar.add(i); iPar.add(j);
  }
  return { C, R, rut, hin, bussar, bank: r.bank, dolda, is, par };
}

const PROVADE = 420, minne = new Map(), LAGOM = 4;   // så många lägen utöver antalet resenärer får lösaren pröva
export const forsokBana = forsok;       // för tools/banfron.mjs
// bana n (ny kopia varje gång, så att den kan spelas om)
export function bana(n, typ = 'bana', svar = 0, fro0 = 0) {
  if (typ === 'bana' && n === 1) return bana1();
  if (INNEHALL && typ === 'bana' && n > PROVADE) {   // efter de provade banorna kommer 241–420 igen med andra färger
    const varv = Math.ceil((n - PROVADE) / (PROVADE - SISTA)), B = bana(n - varv * (PROVADE - SISTA));
    for (const x of [...B.pers, ...B.bussar]) x.f = (x.f + varv) % FARGER.length;
    return B;
  }
  const k = `${typ}:${n}:${svar}:${fro0}`;
  if (!minne.has(k)) {
    const r = recept(n, svar);
    // banor som var för svåra (eller inte gick att bygga) har ett eget frö i FRON, utvalt med tools/banfron.mjs
    if (INNEHALL && typ === 'bana' && FRON[n]) minne.set(k, forsok(r, FRON[n]));
    let bast = null, bastAvst = 99;
    // Dagens bana, Rusningstimmen och banorna efter linjens slut finns det ingen lista för. Där får lösaren bara pröva ett
    // fåtal lägen: går banan att klara nästan utan att backa klarar en vanlig spelare den också. Andra varvet (f ≥ 30) har lite färre resenärer och mer slump.
    const latt = INNEHALL && (typ !== 'bana' || n > SISTA);
    for (let f = 0; f < (latt ? 60 : 30) && !minne.has(k); f++) {
      const d = forsok({ ...r, slump: Math.min(1, r.slump + Math.floor((f % 30) / 6) * 0.1 + (f < 30 ? 0 : 0.3)), fyll: r.fyll - (f < 30 ? 0 : 0.12) }, (fro0 || n * 7919) + f * 104729);
      if (!d) continue;
      const L = los(skapa(d), latt ? d.bussar.reduce((a, b) => a + b.s, 0) + LAGOM : 2500);
      if (!L) continue;
      // lagom svår: bänken behövs (krav) men blir inte full i lösarens väg, utom på rusningsbanorna
      const tak = arSvar(n) || svar > 0.5 ? 5 : 4, avst = L.bankTopp < r.krav ? r.krav - L.bankTopp : Math.max(0, L.bankTopp - tak);
      if (!avst) { minne.set(k, d); break; }
      if (!bast || avst < bastAvst) { bast = d; bastAvst = avst; }
    }
    if (!minne.has(k)) minne.set(k, bast || forsok({ ...recept(3), hinder: 0, grindar: 0, tunnlar: 0, dolda: 0, dubbel: 0 }, n));
  }
  return skapa(minne.get(k));
}

// dagens bana: samma för alla den dagen, lite svårare än spelarens egen nivå
export function dagensBana(datum, niva) {
  const fro = [...datum].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0), 7) >>> 0;
  return bana(Math.max(12, Math.min(SISTA, niva + 4)), 'dag', 0.4, fro % 1000003 + 1);
}
// Rusningstimmen: fem banor i kedja varje helg (fredag–söndag), svårare för varje bana
export function rusningBana(vecka, k, niva) {
  return bana(Math.max(10, Math.min(SISTA, niva + 2 + k * 2)), 'rusning', Math.min(1, 0.2 + k * 0.15), vecka * 13 + k * 101 + 3);
}
export const rusningOppen = (d = new Date()) => [5, 6, 0].includes(d.getDay());
// priset för veckans rusning: en dekoration till stationen (växlar varje vecka)
export const DEKOR = [
  { id: 'fontan', namn: ['Fountain', 'Fontän'] },
  { id: 'kiosk2', namn: ['Flower stall', 'Blomsterstånd'] },
  { id: 'staty', namn: ['Bus statue', 'Busstaty'] },
  { id: 'gran', namn: ['Fir tree with lights', 'Gran med ljus'] },
  { id: 'karusell', namn: ['Tiny carousel', 'Liten karusell'] },
  { id: 'flagga', namn: ['Flag pole', 'Flaggstång'] },
];
export const veckansDekor = (vecka) => DEKOR[vecka % DEKOR.length];
