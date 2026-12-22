// Betygsfrågan (Apples egen ruta via @capacitor-community/in-app-review). Bara i glada ögonblick (tre stjärnor,
// klar gata, dagens stockning), aldrig för en ny spelare (minst tre speldagar och tre glada ögonblick), högst var
// 120:e dag. Apple visar dessutom rutan högst tre gånger om året. På webben händer ingenting.
const KEY = 'parking.betyg';
const las = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
const skriv = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* ok */ } };
const plugin = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.InAppReview || null : null; } catch { return null; } };
export function gladStund(orsak, dagar = 0) {
  const b = las(); b.glada = (b.glada | 0) + 1; skriv(b);
  const P = plugin() || window.__betygTest;
  if (!P?.requestReview || dagar < 3 || b.glada < 3) return false;
  if (b.senast && Date.now() - b.senast < 120 * 864e5) return false;
  b.senast = Date.now(); b.ggr = (b.ggr | 0) + 1; b.orsak = String(orsak || '').slice(0, 12); skriv(b);
  try { window.stats8?.h('betyg_fragad'); } catch { /* ingen statistik */ }
  setTimeout(() => { try { P.requestReview()?.catch?.(() => {}); } catch { /* ok */ } }, 1500);
  return true;
}
