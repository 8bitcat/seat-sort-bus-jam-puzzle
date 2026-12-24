// Köpen i App Store (StoreKit 2 via @capgo/native-purchases). Produkterna skapas med app/tools/asc-iap.mjs
// (id io.eightbitcat.seatsortbusjam.<nyckel>). Två engångsköp som går att återställa (startpaketet och linjekortet) och fyra
// förbrukningsköp (räddningspaketet och myntväskorna). Webben har inga köp. ?testkop=1 låtsas köpa (testerna).
import { known } from './font.js';
import { S, spara, geProdukt } from './spar.js';
import { KOP, VASKA1_MYNT } from './data.js';
import { SPRAK } from './sprak.js';

const PFX = 'io.eightbitcat.seatsortbusjam.';
const TEST = (() => { try { return new URLSearchParams(location.search).has('testkop'); } catch { return false; } })();
const plug = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.NativePurchases || null : null; } catch { return null; } };
export const canBuy = () => !!plug() || TEST;
const prices = {}, belopp = {};   // belopp[k] = [pris som tal, valuta]
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
let kopPagar = false;
export const priceText = (k) => prices[k] || (plug() ? '...' : KOP[k].usd);   // kopkollen: inget pris förrän App Store har svarat
// vad n mynt motsvarar i pengar («($0.50)»), räknat på Myntväskan i spelarens egen valuta. '' innan App Store har svarat.
export function pengar(n) {
  const [v, cur] = belopp.vaska1 || (plug() ? [] : [+KOP.vaska1.usd.slice(1), 'USD']); if (!v) return '';
  const x = (v * n) / VASKA1_MYNT, d = x < 10 ? 2 : 0;
  try { const s = new Intl.NumberFormat(SPRAK, { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol', maximumFractionDigits: d, minimumFractionDigits: d }).format(x).replace(/[\u00a0\u202f\u2009]/g, ' '); if (known(s)) return `(${s})`; } catch { /* okänd valuta */ }
  return `(${x.toFixed(d)} ${cur})`;
}
// finns köpet i App Store just nu? (nya köp syns först när Apple har godkänt dem; webben och testerna visar alla)
export const kopFinns = (k) => !plug() || !!prices[k];

function book(tx) {
  const id = String(tx?.productIdentifier || '');
  if (!id.startsWith(PFX)) return null;
  const k = id.slice(PFX.length);
  if (!KOP[k] || tx.revocationDate) return null;
  const tid = String(tx.transactionId || tx.id || '');
  if (tid && S.kop.tx.includes(tid)) return null;
  const ny = KOP[k].forbruk || !S.kop.own[k];
  geProdukt(k);
  if (tid) { S.kop.tx.push(tid); if (S.kop.tx.length > 200) S.kop.tx.splice(0, S.kop.tx.length - 200); }
  spara(true);
  return ny ? k : null;
}

// → 'ok' | 'cancel' | 'pending' | 'error' | 'web' | 'owned'
export async function buy(k) {
  if (!KOP[k]) return 'error';
  if (!KOP[k].forbruk && S.kop.own[k]) return 'owned';
  const NP = plug();
  if (!NP) { if (TEST) { geProdukt(k); st8('kop'); return 'ok'; } return 'web'; }
  kopPagar = true;
  try {
    const tx = await NP.purchaseProduct({ productIdentifier: PFX + k, productType: 'inapp', quantity: 1, isConsumable: !!KOP[k].forbruk });
    if (!book(tx) && !tx?.transactionId && (KOP[k].forbruk || !S.kop.own[k])) geProdukt(k);
    st8('kop');
    return 'ok';
  } catch (e) {
    const m = String(e?.message || e || '');
    return /pending|deferred/i.test(m) ? 'pending' : /cancel/i.test(m) ? 'cancel' : 'error';
  } finally { kopPagar = false; }
}
// → antal köp som kom tillbaka, eller 'web' / 'error'
export async function restore(quiet = false) {
  const NP = plug();
  if (!NP) return TEST ? 0 : 'web';
  try {
    if (!quiet) await NP.restorePurchases();
    const r = await NP.getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    let n = 0;
    for (const tx of r?.purchases || []) if (book(tx)) n++;
    return n;
  } catch { return 'error'; }
}
// vid start: priser i rätt valuta och köp som blir klara senare (t.ex. när en förälder godkänner)
export function startShop(onBought) {
  const NP = plug();
  if (!NP) return;
  try { NP.addListener?.('transactionUpdated', (tx) => { const k = book(tx); if (k) { if (!kopPagar) st8('kop'); onBought?.(k); } }); } catch { /* ok */ }
  NP.getProducts({ productIdentifiers: Object.keys(KOP).map((k) => PFX + k), productType: 'inapp', vantaTills: true })
    .then((r) => { for (const pr of r?.products || []) { const k = String(pr.identifier || pr.productIdentifier || '').slice(PFX.length); if (KOP[k] && pr.price > 0 && pr.currencyCode) belopp[k] = [+pr.price, pr.currencyCode]; if (KOP[k] && pr.priceString) { const ps = String(pr.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '); prices[k] = known(ps) ? ps : (pr.price != null && pr.currencyCode ? `${pr.price} ${pr.currencyCode}` : ps.replace(/[^0-9.,' ]/g, '').trim() || KOP[k].usd); } } onBought?.(null); })
    .catch(() => {});
  setTimeout(() => { restore(true).then((n) => { if (n > 0) onBought?.(null); }).catch(() => {}); }, 3000);
}
