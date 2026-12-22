// Sparfilen (localStorage «seatsort.spar»): mynt, hjälpmedel, stjärnor per bana, garaget, gåvan, svit, köp och guiden.
// spara() skriver högst en gång i sekunden, spara(true) direkt.
import { START, UPP, BORTA_MAX_H, KOP } from './data.js';
import { gataFor } from './banor.js';

const NYCKEL = 'seatsort.spar';
const ny = () => ({
  v: 1, mynt: START.mynt, bogser: START.bogser, angra: START.angra, bana: 1, stj: {},
  gar: { upp: {}, t: Date.now(), kassa: 0 }, gava: { kort: 0, datum: '' }, svit: { n: 0, datum: '' },
  dag: { datum: '', klar: false, n: 0 }, vecka: { v: 0, klara: 0 },
  kop: { own: {}, tx: [] }, guide: { klar: false, steg: 0 }, nick: '', skapad: Date.now(),
  speldagar: [], sessioner: 0, glada: 0, erbjud: { visad: 0, slut: 0 }, ljud: { musik: true, eff: true },
  skin: 'vanlig', forstaAngra: false, sedd: {},
});
function las() {
  try { const o = JSON.parse(localStorage.getItem(NYCKEL) || 'null'); if (o && o.v === 1) return { ...ny(), ...o, gar: { ...ny().gar, ...o.gar }, kop: { ...ny().kop, ...o.kop } }; } catch { /* trasig sparfil: börja om */ }
  return ny();
}
export const S = las();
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
const igar = () => { const d = new Date(); d.setDate(d.getDate() - 1); return idag(d); };
export function veckoNr(d = new Date()) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return t.getUTCFullYear() * 100 + Math.ceil(((t - y) / 864e5 + 1) / 7); }

// en ny speldag: svit och antal dagar (betygsfrågan kräver minst tre)
export function startaDag() {
  const d = idag();
  if (!S.speldagar.includes(d)) { S.speldagar.push(d); if (S.speldagar.length > 60) S.speldagar.shift(); }
  if (S.svit.datum !== d) { S.svit.n = S.svit.datum === igar() ? S.svit.n + 1 : 1; S.svit.datum = d; }
  S.sessioner++;
  const v = veckoNr(); if (S.vecka.v !== v) S.vecka = { v, klara: 0 };
  spara(true);
}
export const svitNu = () => (S.svit.datum === idag() || S.svit.datum === igar() ? S.svit.n : 0);
export const speldagar = () => S.speldagar.length;

// ---------- hjälpmedel och köp ----------
export const harNyckel = () => !!(S.kop.own.nyckel || S.kop.own.kung);
export const harVeteran = () => !!(S.kop.own.veteran || S.kop.own.kung);
export const myntFaktor = () => (harNyckel() ? 2 : 1);
export function ge(o) {
  if (o.mynt) S.mynt += o.mynt;
  if (o.bogser) S.bogser += o.bogser;
  if (o.angra) S.angra += o.angra;
  spara();
}
export function geProdukt(k) {
  if (!KOP[k]) return;
  if (!KOP[k].forbruk) S.kop.own[k] = true;
  if (k === 'bogser') ge({ bogser: 5 });
  if (k === 'kista') ge({ mynt: 6000 });
  if (k === 'start') { ge({ bogser: 3, angra: 3, mynt: 1000 }); S.erbjud.slut = 1; }
  if (k === 'kung') ge({ bogser: 20, mynt: 10000 });
  if (k === 'veteran' || k === 'kung') S.skin = 'veteran';
  spara(true);
}

// ---------- garaget ----------
export const gataNu = () => gataFor(Math.max(1, S.bana - 1));     // senast upplåsta gatan
export function timme() {
  let t = 8;   // grundavgiften: några bilar parkerar alltid
  for (const u of UPP) t += (S.gar.upp[u.id] || 0) * u.timme;
  return Math.round(t * (1 + 0.25 * gataNu()) * myntFaktor());
}
// det som samlats i kassan sedan sist (högst 8 timmar)
export function kassa(nu = Date.now()) {
  const h = Math.min(BORTA_MAX_H, Math.max(0, (nu - S.gar.t) / 36e5));
  return Math.floor(S.gar.kassa + h * timme());
}
export function hamtaKassa() { const k = kassa(); S.gar.kassa = 0; S.gar.t = Date.now(); S.mynt += k; spara(true); return k; }
// innan något i garaget ändras: frys det som tjänats med den gamla timavgiften
export function fryskassa() { S.gar.kassa = kassa(); S.gar.t = Date.now(); }
export const kassaFull = () => Date.now() - S.gar.t >= BORTA_MAX_H * 36e5;
