// Guiden med katten Gus (grundregel 1c): pekar ett steg på en knapp eller en bil går guiden vidare först när
// spelaren trycker på just den. Resten av skärmen är nedtonad och tar inte emot tryck, och det utpekade lyser.
// Steg som bara förklarar har «Nästa». «Hoppa över» finns alltid, och guiden kan startas om i inställningarna.
import { V, g, rect, bild, text, stycke, zon, satSparr, wrap } from './skarm.js';
import { biljett } from './gfx/ui.js';
import { gus } from './gfx/stad.js';
import { T } from './sprak.js';
import { S, spara } from './spar.js';
import { ljud } from './ljud.js';

const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
// mal: tryckytans id som måste tryckas (null = förklaring med Nästa). scen: där steget visas.
export const STEG = [
  { scen: 'spel', mal: 'bil-0', text: ['Hi, I\'m Gus! Each car drives the way its arrow points. Tap the red car, then the others!', 'Hej, jag är Gus! Varje bil kör åt det håll pilen pekar. Tryck på den röda bilen, sedan de andra!'] },
  { scen: 'klar', mal: 'res-garage', text: ['Three stars! Coins build your own car park. Tap Garage.', 'Tre stjärnor! Mynten bygger din egen parkering. Tryck på Garaget.'] },
  { scen: 'garage', mal: 'upp-linjer', text: ['This is your car park in Pixelport. Tap Fresh Lines to paint it.', 'Det här är din parkering i Pixelport. Tryck på Nya linjer för att måla den.'] },
  { scen: 'garage', mal: 'tab-spela', text: ['Drivers pay parking fees, even while you are away. Tap Play for the next jam.', 'Bilisterna betalar avgifter, även när du är borta. Tryck på Spela för nästa stockning.'] },
  { scen: 'spel', mal: 'bil-0', text: ['The tourist bus blocks everyone. Get it out first! A wrong tap is a crash, and you have three.', 'Turistbussen står i vägen för alla. Kör ut den först! Ett fel tryck blir en krock, och du har tre.'] },
  { scen: 'spel', mal: 'tips', text: ['Stuck? Tap Hint and I\'ll show you a car that can go. Good luck, parking warden!', 'Fastnat? Tryck på Tips så visar jag en bil som kan köra ut. Lycka till, parkeringsvakt!'] },
];
export const aktiv = () => !S.guide.klar && S.guide.steg < STEG.length;
export const steg = () => (aktiv() ? STEG[S.guide.steg] : null);
export function nasta() {
  S.guide.steg++;
  if (S.guide.steg >= STEG.length) { S.guide.klar = true; st8('intro_klar'); }
  spara(true);
}
export function hoppa() { S.guide.klar = true; spara(true); st8('intro_hoppad'); satSparr(null); }
export function omstart() { S.guide = { klar: false, steg: 0 }; spara(true); }

// tryckytan som spelaren gjorde: rätt steg → vidare
export function tryckt(id) { const s = steg(); if (s && s.mal && s.mal === id) { nasta(); ljud.oppna(); } }
// händelser i spelet (en bil ute, banan klar) för steg som väntar på något annat än ett tryck
export function handelse(namn) { const s = steg(); if (s && !s.mal && s.vanta === namn) nasta(); }

// ritas sist: nedtoning runt målet, ram som pulserar, en hand och Gus med texten på en biljett
export function rita(scen, nu) {
  const s = steg();
  if (!s || s.scen !== scen) { satSparr(null); return; }
  const m = s.mal ? window.__zon(s.mal) : null;
  if (s.mal && !m) { satSparr(null); return; }
  if (s.vanta) {   // förklaring medan spelaren spelar vidare: ingen nedtoning, inget som spärrar
    satSparr(null);
    const bw = Math.min(V.W - 12, 210), rader = wrap(T(s.text), bw - 40), bh = Math.max(34, rader.length * 11 + 14), bx = Math.round((V.W - bw) / 2), by = V.top + 40;
    bild(biljett(bw, bh, 'gul'), bx - 1, by - 1);
    bild(gus(Math.floor(nu / 400) % 2, true), bx + 6, by + 11);
    stycke(T(s.text), bx + 30, by + 12, bw - 38, { color: '#5a3a1c' });
    return;
  }
  satSparr((id) => id === s.mal || id === 'guide-hoppa' || id === 'guide-nasta');
  g.globalAlpha = 0.6;
  if (m) {
    const p = 3, x0 = m.x - p, y0 = m.y - p, x1 = m.x + m.w + p, y1 = m.y + m.h + p;
    rect(0, 0, V.W, y0, '#2a1c1e'); rect(0, y1, V.W, V.H - y1, '#2a1c1e'); rect(0, y0, x0, y1 - y0, '#2a1c1e'); rect(x1, y0, V.W - x1, y1 - y0, '#2a1c1e');
    g.globalAlpha = 1;
    const puls = Math.floor(nu / 300) % 2, f = puls ? '#f6d050' : '#fff8ec';
    rect(x0, y0, x1 - x0, 2, f); rect(x0, y1 - 2, x1 - x0, 2, f); rect(x0, y0, 2, y1 - y0, f); rect(x1 - 2, y0, 2, y1 - y0, f);
    // handen pekar ner mot målet (eller upp om målet ligger högt)
    const hx = m.x + (m.w >> 1), upp = m.y < 90, hy = upp ? y1 + 3 + puls * 2 : y0 - 14 - puls * 2;
    hand(hx, hy, upp);
  } else { rect(0, 0, V.W, V.H, '#2a1c1e'); g.globalAlpha = 1; }
  // texten: under målet om målet är högt upp, annars ovanför
  const bw = Math.min(V.W - 12, 210), rader = wrap(T(s.text), bw - 40), bh = Math.max(36, rader.length * 11 + 16) + (s.mal ? 0 : 20);
  let by = m ? (m.y > V.H / 2 ? Math.max(V.top + 4, m.y - bh - 26) : Math.min(V.H - V.bot - bh - 20, m.y + m.h + 26)) : Math.round(V.H / 2 - bh / 2);
  const bx = Math.round((V.W - bw) / 2);
  bild(biljett(bw, bh, 'gul'), bx - 1, by - 1);
  bild(gus(Math.floor(nu / 400) % 2, true), bx + 6, by + 12);
  stycke(T(s.text), bx + 30, by + 13, bw - 38, { color: '#5a3a1c' });
  if (!s.mal) {
    const nw = 54, nx = bx + bw - nw - 6, ny = by + bh - 22;
    rect(nx, ny, nw, 16, '#4c8a36'); rect(nx, ny, nw, 1, '#a8d65a'); rect(nx, ny + 15, nw, 1, '#2f6228');
    text(T(['NEXT', 'NÄSTA']), nx + nw / 2, ny + 5, { color: '#fff8ec', align: 'c' });
    zon('guide-nasta', 0, 0, V.W, V.H, () => { ljud.klick(); nasta(); });
  }
  const hw = 66, hx = bx + bw - hw, hy = by - 13;
  text(T(['SKIP GUIDE', 'HOPPA ÖVER']), hx + hw / 2, hy + 2, { color: '#d8c8ac', align: 'c' });
  zon('guide-hoppa', hx, hy - 4, hw, 16, () => { ljud.klick(); hoppa(); });
}
function hand(x, y, upp) {
  const c1 = '#fff8ec', c2 = '#d8c8ac', k = '#2a1c1e';
  if (!upp) { rect(x - 2, y, 4, 7, k); rect(x - 1, y, 2, 7, c1); rect(x - 4, y + 6, 9, 6, k); rect(x - 3, y + 7, 7, 4, c1); rect(x - 3, y + 10, 7, 1, c2); }
  else { rect(x - 2, y + 5, 4, 7, k); rect(x - 1, y + 5, 2, 7, c1); rect(x - 4, y, 9, 6, k); rect(x - 3, y + 1, 7, 4, c1); rect(x - 3, y + 1, 7, 1, c2); }
}
