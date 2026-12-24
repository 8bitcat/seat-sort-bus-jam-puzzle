// Väljer frön till de banor som är för svåra eller blev en reservbana, och skriver FRON i js/balans.js.
//   node tools/banfron.mjs [till bana, 420]      provar varje bana med en vanlig spelare (balansagentens seatsortbusjam-spelare.mjs)
//   node tools/banfron.mjs koll [till bana]       kontrollerar bara: går varje bana att lösa, och hur ofta klaras den?
// En vanlig spelare ska klara en vanlig bana minst sex gånger av tio och var tionde bana (de svåra) minst fyra av tio.
import fs from 'node:fs';
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { tank } = await import(process.env.SPELARE || 'file:///C:/GamesProjects/balansagenten/adaptrar/seatsortbusjam-spelare.mjs');
const P = await import('../js/pussel.js'), BA = await import('../js/banor.js'), { FRON } = await import('../js/balans.js');
const KOLL = process.argv[2] === 'koll', TILL = +(process.argv[KOLL ? 3 : 2] || 420);
let s0 = 7; Math.random = () => { s0 = (s0 + 0x6d2b79f5) | 0; let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const klarar = (gor) => { const B = gor(); while (!P.klar(B)) { const p = P.fast(B) ? null : tank(P, B, 1, 0.1), r = p && P.ga(B, p); if (!r || r.fel) return 0; } return 1; };
const andel = (gor, n) => { let v = 0; for (let k = 0; k < n; k++) v += klarar(gor); return v / n; };
const golv = (n) => (BA.arSvar(n) ? 0.4 : 0.6), tak = (n) => (BA.arSvar(n) ? 0.8 : 1);
const ut = { ...FRON }; let olost = 0, svaga = [], bytta = 0;
for (let n = 2; n <= TILL; n++) {
  const B = BA.bana(n), L = P.los(B, 6000), v = andel(() => BA.bana(n), 40), liten = n > 30 && B.pers.length < 25;
  if (!L) olost++;
  if (L && !liten && v >= golv(n) - (FRON[n] ? 0.12 : 0)) continue;
  if (KOLL) { svaga.push(`${n}:${Math.round(v * 100)}%${liten ? ' liten' : ''}`); continue; }
  const r = BA.recept(n); let bast = null;
  for (let f = 1; f < 3000 && !bast; f++) {
    const fro = n * 7919 + f * 104729, d = BA.forsokBana(r, fro); if (!d) continue;
    const l = P.los(P.skapa(d), 2500); if (!l || l.bankTopp < Math.min(3, r.krav)) continue;
    if (andel(() => P.skapa(d), 8) < golv(n) - 0.1) continue; const w = andel(() => P.skapa(d), 60); if (w >= golv(n) + 0.05 && w <= tak(n)) bast = [fro, w];
  }
  if (!bast) { svaga.push(`${n}: hittade inget frö`); continue; }
  ut[n] = bast[0]; bytta++; console.log(`bana ${n}: ${liten ? 'liten' : Math.round(v * 100) + '%'} → ${Math.round(bast[1] * 100)}% (frö ${bast[0]})`);
}
if (!KOLL) { const f = new URL('../js/balans.js', import.meta.url), k = fs.readFileSync(f, 'utf8'); fs.writeFileSync(f, k.replace(/export const FRON = \{[\s\S]*?\};/, 'export const FRON = {\n' + Object.entries(ut).map(([a, b]) => `${a}: ${b}`).reduce((r, x, i) => r + (i % 8 ? ' ' : i ? '\n  ' : '  ') + x + ',', '') + '\n};')); }
console.log(`${TILL} banor, ${olost} olösta, ${bytta} bytta${svaga.length ? ', svaga: ' + svaga.join(' ') : ', inga svaga'}`); process.exit(olost || svaga.length ? 1 : 0);
