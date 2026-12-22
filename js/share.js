// Bjud in en vän: kompiskoden i texten och appens riktiga App Store-länk (flerspel8.dela, aldrig en egen webbsida).
import { T } from './sprak.js';
import { APP_STORE_ID, NAMN } from './config.js';
export async function bjudIn(kod) {
  const text = T(['Help me clear the traffic jams in Pixelport! Add my friend code {0} in Seat Sort and let\'s see who unblocks the most streets.', 'Hjälp mig lösa trafikstockningarna i Pixelport! Lägg till min kompiskod {0} i Seat Sort, så ser vi vem som klarar flest gator.'], kod || '');
  try { return (await window.flerspel8.dela({ id: APP_STORE_ID, text, titel: NAMN })) !== 'avbruten'; } catch { return false; }
}
