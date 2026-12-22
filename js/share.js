// Dela: kompiskoden eller dagens bana, alltid med appens riktiga App Store-länk (flerspel8.dela, aldrig en egen webbsida).
import { T } from './sprak.js';
import { APP_STORE_ID, NAMN } from './config.js';
const dela = async (text) => { try { return (await window.flerspel8.dela({ id: APP_STORE_ID, text, titel: NAMN })) !== 'avbruten'; } catch { return false; } };
export function bjudIn(kod) {
  return dela(T(['Ride the bus line with me! Add my friend code {0} in Seat Sort and let\'s see who gets furthest.', 'Åk busslinjen med mig! Lägg till min vänkod {0} i Seat Sort, så ser vi vem som kommer längst.'], kod || ''));
}
export function delaDagens(stj) {
  try { window.stats8?.h('dagens_delad'); } catch { /* ingen statistik */ }
  const stjarnor = '*'.repeat(stj) + '-'.repeat(3 - stj);
  return dela(T(['I emptied today\'s bus square in Seat Sort: {0}. Can you beat it?', 'Jag tömde dagens busstorg i Seat Sort: {0}. Klarar du det bättre?'], `[${stjarnor}]`));
}
