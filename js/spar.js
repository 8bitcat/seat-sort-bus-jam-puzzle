// Sparfilen (localStorage «seatsort.spar»): mynt, liv, hjälpmedel, stjärnor per bana, stationerna, gåvan, svit,
// köp och guiden. spara() skriver högst en gång i sekunden, spara(true) direkt.
import { START, LIV_MAX, LIV_MIN, BYGG_BONUS, KOP, LACKER, BYGGEN, byggSteg, sattOppnaForr, VASKA1_MYNT } from './data.js';
import { stadFor } from './banor.js';

const NYCKEL = 'seatsort.spar';
const ny = () => ({
  v: 1, mynt: START.mynt, hj: { bank: START.bank, blanda: START.blanda, magnet: START.magnet, angra: START.angra }, bana: 1, stj: {},
  liv: { n: LIV_MAX, t: Date.now(), slut: [], obegr: 0 }, station: {}, steg: {}, dekor: [],
  gava: { kort: 0, datum: '' }, svit: { n: 0, datum: '', frys: '', milstolpar: [] },
  dag: { datum: '', klar: false, n: 0, stj: 0 }, rusning: { v: 0, klara: 0 }, gratis: { datum: '' },
  kop: { own: {}, tx: [] }, guide: { klar: false, steg: 0 }, tips: {}, nick: '', skapad: Date.now(),
  speldagar: [], sessioner: 0, glada: 0, erbjud: { visad: 0 }, ljud: { musik: true, eff: true }, guld: true, symb: false, kistor: {}, lack: '', lackSedda: [], pass: null, passGuldTill: '', passLack: [],
});
function las() {
  try {
    const o = JSON.parse(localStorage.getItem(NYCKEL) || 'null'), n = ny();
    if (o && o.v === 1) return { ...n, ...o, hj: { ...n.hj, ...o.hj }, liv: { ...n.liv, ...o.liv }, svit: { ...n.svit, ...o.svit }, kop: { ...n.kop, ...o.kop } };
  } catch { /* trasig sparfil: börja om */ }
  return ny();
}
export const S = las();
// 1.1.2 ändrade stationernas priser: städerna som en äldre sparfil redan hade öppnat blir aldrig dyrare än förut
if (S.oppnaForr == null) S.oppnaForr = S.bana > 1 ? stadFor(Math.min(S.bana, 240)) : -1;
sattOppnaForr(S.oppnaForr);
export const befintlig = !!(() => { try { return localStorage.getItem(NYCKEL); } catch { return null; } })();
let tid = 0;
export function spara(nu = false) {
  const skriv = () => { tid = 0; try { localStorage.setItem(NYCKEL, JSON.stringify(S)); } catch { /* fullt */ } };
  if (nu) { clearTimeout(tid); skriv(); return; }
  if (!tid) tid = setTimeout(skriv, 1000);
}
export function nollstall() { try { localStorage.removeItem(NYCKEL); } catch { /* ok */ } location.reload(); }

// ---------- datum ----------
export const idag = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function veckoNr(d = new Date()) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() * 100 + Math.ceil(((t - y) / 864e5 + 1) / 7); }

// en ny speldag: svit.n räknar speldagarna och minskar aldrig (en missad dag kostar ingenting), veckans rusning
export function startaDag() {
  const d = idag();
  if (!S.speldagar.includes(d)) { S.speldagar.push(d); if (S.speldagar.length > 60) S.speldagar.shift(); }
  if (S.svit.datum !== d) {
    // före 1.1.2 började sviten om efter missade dagar: de gamla speldagarna räknas in igen
    S.svit.n = Math.max(S.svit.n + 1, S.speldagar.length);
    S.svit.datum = d;
  }
  S.sessioner++;
  const v = veckoNr(); if (S.rusning.v !== v) S.rusning = { v, klara: 0 };
  spara(true);
}
export const svitNu = () => S.svit.n;
export const speldagar = () => S.speldagar.length;
export const nyMilstolpe = () => { const n = svitNu(); return [3, 7, 14, 30].find((m) => n >= m && !S.svit.milstolpar.includes(m)) || 0; };

// ---------- liv ----------
export const harLinjekort = () => !!S.kop.own.linjekort;
export const obegransat = () => harLinjekort() || Date.now() < (S.liv.obegr || 0);
export function livNu() {
  if (S.liv.n >= LIV_MAX) { S.liv.t = Date.now(); return LIV_MAX; }
  const nya = Math.floor((Date.now() - S.liv.t) / (LIV_MIN * 6e4));
  if (nya > 0) { S.liv.n = Math.min(LIV_MAX, S.liv.n + nya); S.liv.t += nya * LIV_MIN * 6e4; spara(); }
  return S.liv.n;
}
export const nastaLiv = () => Math.max(0, S.liv.t + LIV_MIN * 6e4 - Date.now()) / 1000;
export const allaLivOm = () => (LIV_MAX - livNu() - 1) * LIV_MIN * 60 + nastaLiv();
export function tappaLiv() {
  if (obegransat()) return;
  livNu(); if (S.liv.n >= LIV_MAX) S.liv.t = Date.now();
  S.liv.n = Math.max(0, S.liv.n - 1);
  if (S.liv.n === 0) { S.liv.slut = [...(S.liv.slut || []).filter((x) => x.startsWith(idag())), idag() + '#' + Date.now()]; }
  spara(true);
}
export const slutIdag = () => (S.liv.slut || []).filter((x) => x.startsWith(idag())).length;

// ---------- hjälpmedel och köp ----------
export function ge(o) {
  if (o.mynt) S.mynt += o.mynt;
  for (const k of ['bank', 'blanda', 'magnet', 'angra']) if (o[k]) S.hj[k] = (S.hj[k] || 0) + o[k];
  if (o.liv) S.liv.n = Math.min(9, livNu() + o.liv);
  spara();
}
// säsongspasset (p6): en säsong = en kalendermånad i telefonens tid
export const manad = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
export const dagarKvar = (d = new Date()) => new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1;
export function geProdukt(k) {
  if (!KOP[k]) return;
  if (!KOP[k].forbruk) S.kop.own[k] = true;
  if (k === 'raddning') ge({ bank: 3 });
  if (k === 'vaska1') ge({ mynt: VASKA1_MYNT });
  if (k === 'vaska2') ge({ mynt: 3000 });
  if (k === 'vaska3') ge({ mynt: 16000, bank: 5, blanda: 5, magnet: 5, angra: 5 });
  if (k === 'start') { ge({ mynt: 1000, bank: 3, blanda: 3, magnet: 3, angra: 3 }); S.liv.obegr = Date.now() + 36e5; }
  if (k === 'pass') { const d = new Date(); S.passGuldTill = dagarKvar(d) <= 7 ? manad(new Date(d.getFullYear(), d.getMonth() + 1, 1)) : manad(d); }
  if (k === 'linjekort') { S.liv.n = Math.max(S.liv.n, 5); S.guld = true; S.lack = 'guld'; }
  if (KOP[k]?.lack) S.lack = KOP[k].lack;
  spara(true);
}
// Linjekortet: tre gratis hjälp (en av varje) en gång om dagen
export function gratisIdag() {
  if (!harLinjekort() || S.gratis.datum === idag()) return false;
  S.gratis.datum = idag(); ge({ bank: 1, blanda: 1, magnet: 1 }); spara(true); return true;
}

// ---------- stationerna ----------
export const stadNu = () => stadFor(Math.max(1, Math.min(S.bana, 240)));
export const byggd = (stad, b) => !!(S.station[stad] && S.station[stad][b]);
// busslacken (s5): öppen när stjärnorna, de färdiga stationerna eller köpet finns. lackNu() = den som syns på bussarna.
export const allaStj = () => Object.values(S.stj).reduce((a, b) => a + b, 0);
export const klaraStationer = () => Object.values(S.station).filter((st) => st && BYGGEN.every((b) => st[b])).length;
export function lackOppen(id) {
  const L = LACKER.find((q) => q.id === id);
  if (!L) return false;
  if (L.kop) return !!S.kop.own[L.kop];
  if (L.pass) return (S.passLack || []).includes(L.id);
  if (L.stj) return allaStj() >= L.stj;
  if (L.stationer) return klaraStationer() >= L.stationer;
  return true;
}
export const lackNu = () => { const id = S.lack || (S.guld ? 'guld' : 'standard'); return lackOppen(id) ? id : 'standard'; };
// byggena betalas i steg: S.steg[stad][id] = betalda steg på ett bygge som inte är klart
export const stegNu = (stad, b) => S.steg?.[stad]?.[b] || 0;
export function byggEttSteg(stad, b) {   // → true när bygget är klart
  const n = stegNu(stad, b) + 1, rad = { ...(S.steg?.[stad] || {}) }, klart = n >= byggSteg(stad, BYGGEN.indexOf(b));
  if (klart) { delete rad[b]; S.station[stad] = { ...(S.station[stad] || {}), [b]: true }; } else rad[b] = n;
  S.steg = { ...(S.steg || {}), [stad]: rad }; spara(true);
  return klart;
}
export const antalByggen = () => Object.values(S.station).reduce((a, s) => a + Object.values(s).filter(Boolean).length, 0);
export const myntFaktor = () => 1 + antalByggen() * BYGG_BONUS;

// ---------- erbjudanden som visar sig själva ----------
// Högst ett per spelpass, räknat över alla sorter, och i ordningen startpaketet, Linjekortet och sist Räddningspaketet. Butiken och
// rutor som spelaren själv öppnar räknas inte. Ett pass börjar när appen startas och när man kommer tillbaka efter minst 30 minuter.
let passErbj = false, bortaT = 0;
export const nyttPass = () => { passErbj = false; };
export function farErbjuda(k) {
  if (passErbj) return false;
  if (k === 'start') return true;
  if (!S.erbjud.visad && !S.kop.own.start) return false;
  return k === 'linjekort' ? !harLinjekort() : !!S.erbjud.kort || harLinjekort();
}
export function harErbjudit(k) { passErbj = true; if (k === 'linjekort') { S.erbjud.kort = 1; spara(); } }
globalThis.document?.addEventListener?.('visibilitychange', () => { if (document.hidden) bortaT = Date.now(); else if (bortaT && Date.now() - bortaT >= 30 * 6e4) nyttPass(); });
