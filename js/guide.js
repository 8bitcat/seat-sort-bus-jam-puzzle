// Guiden med chauffören Molly (grundregel 1c): ett steg som pekar på en resenär eller en knapp går vidare först när
// spelaren trycker på just den. Resten av skärmen tonas ner och tar inte emot tryck, och målet lyser med en hand som
// pekar. Ett fel tryck skakar målet (K15). Ett förklaringssteg visas medan man spelar och går vidare av sig själv när
// banan är klar. «Hoppa över» finns alltid, och guiden kan startas om i inställningarna.
import { V, g, rect, bild, text, stycke, zon, satSparr, wrap, nedtryckt } from './skarm.js';
import { bubbla, knapp, hand as handBild } from './gfx/ui.js';
import { molly } from './gfx/torg.js';
import { T } from './sprak.js';
import { S, spara } from './spar.js';
import { ljud } from './ljud.js';
import { P } from './spel.js';

const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
// mal: tryckytans id som måste tryckas. vanta: händelsen som för ett förklaringssteg vidare. scen: där steget visas.
export const STEG = [
  { scen: 'spel', mal: 'pers-0', text: ['Hi, I\'m Molly! The red bus takes travellers in red hats. Tap the red one at the front.', 'Hej, jag är Molly! Den röda bussen tar resenärer i röda mössor. Tryck på den röda längst fram.'] },
  { scen: 'spel', vanta: 'klar', text: ['Tap the other reds. A wrong colour waits on the bench: five seats, so don\'t let it fill up!', 'Tryck på de andra röda. Fel färg får vänta på bänken: fem platser, så låt den inte bli full!'],
    text2: ['Next bus! Tap the travellers in the same colour as the bus.', 'Nästa buss! Tryck på resenärerna som har samma färg som bussen.'] },
  { scen: 'klar', mal: 'res-station', text: ['The square is empty! Coins build the stations along the bus line. Tap Station.', 'Torget är tomt! Mynten bygger stationerna längs busslinjen. Tryck på Station.'] },
  { scen: 'station', mal: 'bygg-vantsal', text: ['Build the waiting room in Lindby. This one is on me!', 'Bygg väntsalen i Lindby. Den här bjuder jag på!'] },
  { scen: 'station', mal: 'tab-spela', text: ['Every building gives you more coins per level. Tap Map for the next bus!', 'Varje bygge ger fler mynt per bana. Tryck på Karta för nästa buss!'] },
];
export const aktiv = () => !S.guide.klar && S.guide.steg < STEG.length;
export const steg = () => (aktiv() ? STEG[S.guide.steg] : null);
export function nasta() {
  S.guide.steg++; st8('guide_steg_' + S.guide.steg);
  if (S.guide.steg >= STEG.length) { S.guide.klar = true; st8('intro_klar'); }
  spara(true);
}
export function hoppa() { S.guide.klar = true; spara(true); st8('intro_hoppad'); satSparr(null); }
export function omstart() { S.guide = { klar: false, steg: 0 }; spara(true); }

let felT = 0;
// trycket som spelaren gjorde: rätt mål → vidare, annat → målet skakar
export function tryckt(id) { const s = steg(); if (!s || !s.mal) return; if (s.mal === id) { nasta(); ljud.oppna(); } }
export function nekat() { felT = performance.now(); ljud.miss(); }
export function handelse(namn) { const s = steg(); if (s && !s.mal && s.vanta === namn) nasta(); }

// Molly säger något mitt i spelet utan att spärra något (bänken nästan full, bygget, hjälpmedlen). mal = en tryckyta
// hon pekar på med ram och hand, utan nedtoning.
let prat = null;
export function sag(text, ms = 3600, o = {}) { prat = { text, slut: performance.now() + ms, mal: o.mal || null, scen: o.scen || 'spel' }; }
export const tystna = () => { prat = null; };
// guiden väntar en stund (bygget växer fram): ingen nedtoning, bara Mollys bubbla
let pausT = 0;
export function paus(ms) { pausT = performance.now() + ms; }
function pratRita(scen, nu) {
  if (!prat || nu > prat.slut || prat.scen !== scen) return;
  const m = prat.mal ? window.__zon(prat.mal) : null;
  const bw = Math.min(V.W - 12, 214), tw = bw - 44, rader = wrap(prat.text, tw), bh = Math.max(BH, rader.length * 11 + 11);
  const bx = Math.round((V.W - bw) / 2), by = fritt(V.H - V.bot - 46 - bh - 22, bh, 0);
  if (m) {
    const puls = Math.floor(nu / 300) % 2, f = puls ? '#f2b53a' : '#fff8ec', p = 2, x0 = m.x - p, y0 = m.y - p, x1 = m.x + m.w + p, y1 = m.y + m.h + p;
    rect(x0, y0, x1 - x0, 2, f); rect(x0, y1 - 2, x1 - x0, 2, f); rect(x0, y0, 2, y1 - y0, f); rect(x1 - 2, y0, 2, y1 - y0, f);
    hand(m.x + (m.w >> 1), y0 - 14 - puls * 2, false);
  }
  sager(prat.text, rader.length, bx, by, bw, bh, tw, nu);
}

// ritas sist: nedtoning runt målet, ram som pulserar, en hand och Molly med texten på en tidtabell
export function rita(scen, nu) {
  const s = steg();
  if (!s || s.scen !== scen || nu < pausT) { satSparr(null); pratRita(scen, nu); return; }
  const m = s.mal ? window.__zon(s.mal) : null;
  if (s.mal && !m) { satSparr(null); return; }
  const bw = Math.min(V.W - 12, 214), tw = bw - 44;
  if (s.vanta) {   // förklaring medan spelaren spelar: ingen nedtoning, inget spärras
    satSparr(null);
    const txt = T(s.text2 && P.visBi > 0 ? s.text2 : s.text);   // när den röda bussen har åkt finns inga röda kvar att trycka på
    const rader = wrap(txt, tw), bh = Math.max(BH, rader.length * 11 + 11), bx = Math.round((V.W - bw) / 2), by = fritt(V.H - V.bot - 46 - bh - 18, bh, 24);
    sager(txt, rader.length, bx, by, bw, bh, tw, nu);
    hoppaKnapp(bx + bw, by);
    return;
  }
  satSparr((id) => { const ok = id === s.mal || id === 'guide-hoppa'; if (!ok) nekat(); return ok; });
  g.globalAlpha = 0.6;
  const p = 3, x0 = m.x - p, y0 = m.y - p, x1 = m.x + m.w + p, y1 = m.y + m.h + p;
  rect(0, 0, V.W, y0, '#2a1c1e'); rect(0, y1, V.W, V.H - y1, '#2a1c1e'); rect(0, y0, x0, y1 - y0, '#2a1c1e'); rect(x1, y0, V.W - x1, y1 - y0, '#2a1c1e');
  g.globalAlpha = 1;
  const skak = nu - felT < 300 ? (Math.floor((nu - felT) / 40) % 2 ? 2 : -2) : 0;
  const puls = Math.floor(nu / 300) % 2, f = puls ? '#f2b53a' : '#fff8ec';
  rect(x0 + skak, y0, x1 - x0, 2, f); rect(x0 + skak, y1 - 2, x1 - x0, 2, f); rect(x0 + skak, y0, 2, y1 - y0, f); rect(x1 - 2 + skak, y0, 2, y1 - y0, f);
  const hx = m.x + (m.w >> 1) + skak, upp = m.y < 110, hy = upp ? y1 + 3 + puls * 2 : y0 - 14 - puls * 2;
  hand(hx, hy, upp);
  // texten på motsatt sida om målet (K5)
  const rader = wrap(T(s.text), tw), bh = Math.max(BH, rader.length * 11 + 11);
  const by = m.y + m.h / 2 > V.H / 2 ? Math.max(V.top + 16, m.y - bh - 30) : Math.min(V.H - V.bot - bh - 6, m.y + m.h + 30);
  const bx = Math.round((V.W - bw) / 2);
  sager(T(s.text), rader.length, bx, by, bw, bh, tw, nu);
  hoppaKnapp(bx + bw, by);
}
// «Hoppa över» som riktig knapp ovanför bubblans högra hörn (K7)
function hoppaKnapp(hogerKant, by) {
  const s = T(['SKIP GUIDE', 'HOPPA ÖVER']), w = Math.max(60, s.length * 5 + 14), x = hogerKant - w, y = by - 24;
  bild(knapp(w, 21, 'tra', nedtryckt('guide-hoppa'), true), x - 1, y - 2);
  text(s, x + w / 2, y + 5 + (nedtryckt('guide-hoppa') ? 2 : 0), { color: '#fff8ec', align: 'c', shadow: 'rgba(42,28,30,.45)' });
  zon('guide-hoppa', x - 2, y - 2, w + 4, 24, () => { ljud.klick(); hoppa(); });
}
const hand = (x, y, upp) => bild(handBild(upp), Math.round(x) - 6, Math.round(y) - (upp ? 0 : 5));
// på låga skärmar: skulle bubblan (och Hoppa över ovanför den) täcka resenärerna läggs den längst ner, över hjälpknapparna
function fritt(by, bh, ovan) {
  const ner = Math.max(0, ...window.__zoner().filter((i) => i.startsWith('pers-')).map((i) => { const z = window.__zon(i); return z.y + z.h; }));
  return by - ovan >= ner ? by : Math.max(by, V.H - V.bot - 4 - bh);
}
// Mollys bubbla: porträttet till vänster på en ljusblå platta, texten mitt i höjdled till höger
const BH = 37;
function sager(s, n, bx, by, bw, bh, tw, nu) {
  bild(bubbla(bw, bh), bx - 1, by - 1);
  bild(molly(Math.floor(nu / 400), true), bx + 5, by + bh - 32);
  stycke(s, bx + 35, by + Math.round((bh - n * 11) / 2) + 1, tw, { color: '#5a3a1c' });
}
