// Femton språk. Texterna står i koden som par [engelska, svenska]; T(par, ...v) väljer språket. Svenska och engelska
// tas direkt ur paret, de tretton andra ur js/i18n/<kod>.js där nyckeln är den engelska texten (saknas en text visas
// engelskan). {0}, {1} … ersätts med värdena. ?lang=<kod> i adressen väljer språk för prov och butiksbilder.
export const SPRAKLISTA = [
  ['en', 'English'], ['sv', 'Svenska'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'],
  ['it', 'Italiano'], ['pt', 'Português'], ['nl', 'Nederlands'], ['da', 'Dansk'], ['nb', 'Norsk'],
  ['fi', 'Suomi'], ['pl', 'Polski'], ['tr', 'Türkçe'], ['id', 'Bahasa Indonesia'], ['ms', 'Bahasa Melayu'],
];
const MINNE = 'seatsort.sprak', KODER = SPRAKLISTA.map((r) => r[0]);
const alias = (k) => ({ no: 'nb', nn: 'nb', in: 'id' }[k] || k);
const forsok = (f) => { try { return f(); } catch { return null; } };
function hitta() {
  const kandidater = [forsok(() => new URLSearchParams(location.search).get('lang')), forsok(() => localStorage.getItem(MINNE))];
  for (const l of (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || []) kandidater.push(alias(String(l || '').slice(0, 2).toLowerCase()));
  return kandidater.find((k) => k && KODER.includes(k)) || 'en';
}
export const SPRAK = typeof window === 'undefined' ? 'en' : hitta();
const BOK = ['en', 'sv'].includes(SPRAK) ? {} : await import(`./i18n/${SPRAK}.js`).then((m) => m.default || {}).catch(() => ({}));
export function T(par, ...v) {
  let s = Array.isArray(par) ? (SPRAK === 'sv' ? par[1] ?? par[0] : SPRAK === 'en' ? par[0] : BOK[par[0]] ?? par[0]) : String(par ?? '');
  v.forEach((x, i) => { s = s.split(`{${i}}`).join(String(x)); });
  return s;
}
export const sprakNamn = (k = SPRAK) => (SPRAKLISTA.find((r) => r[0] === k) || [0, 'English'])[1];
export function bytSprak(k) {
  if (!KODER.includes(k) || k === SPRAK) return;
  forsok(() => localStorage.setItem(MINNE, k));
  const u = forsok(() => new URL(location.href));
  if (u) { u.searchParams.delete('lang'); location.replace(u.toString()); } else location.reload();
}
// tusental: komma på engelska, indonesiska och malajiska, annars mellanslag
export function tal(n) {
  const v = Math.trunc(+n || 0), sep = ['en', 'id', 'ms'].includes(SPRAK) ? ',' : ' ';
  return (v < 0 ? '-' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}
export const klock = (sek) => { const s = Math.max(0, Math.floor(sek)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h}:${String(m).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}`; };
