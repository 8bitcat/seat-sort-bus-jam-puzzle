// Banorna: Pixelports fem gator med 20 banor var, bossbanan var tionde bana, dagens stockning och veckans fordon.
// Bana 1 och 2 är ritade för hand (kroken: fem bilar som rinner ut, sedan bussen som måste ut först). Resten görs av
// pussel.gor() med ett frö per bana, så samma bana blir likadan varje gång och för alla spelare.
import { gor, nyBana, los } from './pussel.js';

export const PER_GATA = 20;
// gatorna i ordning: nyckel, namn [en, sv], vad som är nytt på gatan
export const GATOR = [
  { id: 'strand', namn: ['Beach Road', 'Strandvägen'], nytt: ['Cars, taxis and the first buses', 'Bilar, taxibilar och de första bussarna'] },
  { id: 'hamn', namn: ['The Harbour', 'Hamnen'], nytt: ['Ice cream vans drive both ways', 'Glassbilar som kör åt båda hållen'] },
  { id: 'gamla', namn: ['Old Town', 'Gamla stan'], nytt: ['Gates open when the car in the same colour leaves', 'Bommar som öppnas när bilen i samma färg kör ut'] },
  { id: 'flyg', namn: ['The Airfield', 'Flygfältet'], nytt: ['The train leaves when enough cars are out', 'Tåget går när tillräckligt många bilar är ute'] },
  { id: 'berg', namn: ['Hill Road', 'Bergsvägen'], nytt: ['Everything at once, on the biggest car parks', 'Allt på en gång, på de största parkeringarna'] },
];
export const gataFor = (n) => Math.min(GATOR.length - 1, Math.floor((n - 1) / PER_GATA));
export const arBoss = (n) => n % 10 === 0;
export const SISTA = GATOR.length * PER_GATA;   // efter bana 100 fortsätter Bergsvägen med allt svårare banor

// bana 1: fem bilar som nästan alla har fri väg (kroken)
function bana1() {
  const B = nyBana(4, 5);
  B.fordon = [
    { id: 0, typ: 'bil', x: 1, y: 0, len: 2, dir: 0, farg: 'rod' },
    { id: 1, typ: 'bil', x: 1, y: 2, len: 2, dir: 0, farg: 'bla' },
    { id: 2, typ: 'bil', x: 2, y: 1, len: 2, dir: 1, farg: 'gul' },
    { id: 3, typ: 'taxi', x: 3, y: 2, len: 2, dir: 2, farg: 'gul' },
    { id: 4, typ: 'bil', x: 0, y: 4, len: 2, dir: 3, farg: 'gron' },
  ].map((f) => ({ ...f, tva: false, ute: false }));
  return B;
}
// bana 2: turistbussen står tvärs över och måste ut först (aha-ögonblicket)
function bana2() {
  const B = nyBana(5, 6);
  B.fordon = [
    { id: 0, typ: 'buss', x: 0, y: 2, len: 3, dir: 3, farg: 'orange' },
    { id: 1, typ: 'bil', x: 0, y: 0, len: 2, dir: 2, farg: 'rod' },
    { id: 2, typ: 'bil', x: 1, y: 0, len: 2, dir: 2, farg: 'bla' },
    { id: 3, typ: 'bil', x: 2, y: 0, len: 2, dir: 2, farg: 'gron' },
    { id: 4, typ: 'bil', x: 1, y: 3, len: 2, dir: 2, farg: 'gul' },
    { id: 5, typ: 'bil', x: 2, y: 4, len: 2, dir: 2, farg: 'lila' },
    { id: 6, typ: 'taxi', x: 3, y: 1, len: 2, dir: 3, farg: 'gul' },
    { id: 7, typ: 'bil', x: 4, y: 3, len: 2, dir: 2, farg: 'rod' },
  ].map((f) => ({ ...f, tva: false, ute: false }));
  return B;
}

// receptet för bana n (n ≥ 3); svar = 0…1 lägger på svårighet (dagens stockning)
export function recept(n, svar = 0) {
  const g = gataFor(n), i = (n - 1) % PER_GATA, extra = Math.max(0, n - SISTA);
  const C = Math.min(7, 4 + Math.floor((n + 4) / 20) + (svar > 0.5 ? 1 : 0));
  const R = Math.min(9, C + 1 + (n > 30 ? 1 : 0));
  const fyll = Math.min(0.86, 0.5 + n * 0.0045 + svar * 0.12 + Math.min(0.06, extra * 0.002));
  const antal = Math.max(5, Math.round((C * R * fyll) / 2.25));
  const typer = { bil: 6, taxi: 1 };
  if (n >= 4) typer.buss = 1.2 + g * 0.3;
  if (g >= 1) typer.glass = 1.4;
  if (g >= 2) typer.traktor = 0.6;
  if (g === 4 && i % 5 === 2) typer.brand = 0.6;
  const djupMin = Math.min(7, 2 + Math.floor(n / 14) + Math.round(svar * 2));
  return {
    C, R, antal, typer,
    djup: [djupMin, djupMin + 3],
    fria: Math.max(1, 3 - Math.floor(n / 25)),
    hinder: g >= 2 ? 1 + (i % 2) : n > 12 ? i % 2 : 0,
    bommar: g >= 2 ? 1 + (i % 3 === 0 ? 1 : 0) : 0,
    tag: g >= 3 && i % 3 === 1 ? 3 + (i % 4) : 0,
    boss: arBoss(n),
    seed: 7919 * n + 104729 + Math.round(svar * 1000),
  };
}
const cache = new Map();
export function bana(n) {
  if (n === 1) return bana1();
  if (n === 2) return bana2();
  if (!cache.has(n)) cache.set(n, gor(recept(n)));
  return klon(cache.get(n));
}
// dagens stockning: en svårare bana ur datumet (lika för alla spelare samma dag)
export function dagensBana(datum, niva) {
  const n = Math.max(8, Math.min(SISTA + 20, (niva | 0) + 8));
  const r = recept(n, 0.8);
  r.seed = Number(String(datum).replace(/\D/g, '')) % 2147483647;
  r.boss = false;
  return gor(r);
}
// veckans fordon: fem banor med veckans special (julbussen i december, annars brandbilen)
export function veckansFordon(d = new Date()) { return d.getMonth() === 11 ? 'jul' : 'brand'; }
export function veckoBana(vecka, k, typ) {
  const r = recept(10 + k * 6, 0.3);
  r.typer = { ...r.typer, [typ]: 2.5 };
  r.seed = vecka * 97 + k * 13 + 5;
  r.boss = false; r.tag = 0;
  return gor(r);
}
export const klon = (B) => ({ ...B, fordon: B.fordon.map((f) => ({ ...f, ute: false })), hinder: B.hinder.map((h) => ({ ...h })), bommar: B.bommar.map((b) => ({ ...b, oppen: false })), tag: B.tag ? { ...B.tag, borta: false } : null, ute: 0, krock: 0, drag: 0 });
export const losbar = (B) => los(B).ok;
