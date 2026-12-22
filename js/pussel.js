// Busstorgets regler: torget är ett rutnät med resenärer (färgad mössa), lyktstolpar, blomlådor, grindar och tunnlar.
// Hållplatsen ligger ovanför torgets översta rad. En resenär kan gå ut om den står i översta raden eller har en fri
// väg dit genom tomma rutor. Ute på trottoaren går den till bussen om färgen stämmer och det finns säten kvar,
// annars sätter den sig på bänken. När bussen är full kör den, nästa rullar in och de på bänken med rätt färg kliver på.
// Bänken full och ingen resenär med bussens färg kan gå ut = fast. Alla resenärer ombord = banan klar.
// Lösaren (los) provar drag med djupsökning och används av bangeneratorn (varje bana ska gå att klara utan hjälp),
// av tipset och av Blanda.

// rutor: -1 tom, >= 0 resenärens id. Hinder i B.hin[i]: { typ: 'lykta'|'blom'|'grind'|'tunnel', n, ko, ut }
export const TOM = -1;
const N4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// ny bana ur en beskrivning: { C, R, rut: [färg eller -1 per ruta], hin: { i: {...} }, bussar: [{ f, s }], bank }
export function skapa(d) {
  const B = { C: d.C, R: d.R, rut: new Array(d.C * d.R).fill(TOM), hin: {}, pers: [], bussar: d.bussar.map((b) => ({ ...b })), bi: 0, ombord: 0, bank: [], bankMax: d.bank || 5, avgatt: 0, drag: 0, bankTopp: 0, raddad: false };
  d.rut.forEach((f, i) => { if (f >= 0) { const id = B.pers.length; B.pers.push({ id, f, x: i % d.C, y: Math.floor(i / d.C), var: 'torg', dold: !!(d.dolda && d.dolda.includes(i)) }); B.rut[i] = id; } });
  for (const [k, h] of Object.entries(d.hin || {})) {
    const i = +k; B.hin[i] = { ...h };
    if (h.typ === 'tunnel') B.hin[i].ko = h.ko.map((f) => { const id = B.pers.length; B.pers.push({ id, f, x: -1, y: -1, var: 'tunnel', dold: false }); return id; });
  }
  fyllTunnlar(B);
  return B;
}
export const buss = (B) => B.bussar[B.bi] || null;
export const kvarSaten = (B) => (buss(B) ? buss(B).s - B.ombord : 0);
export const klar = (B) => B.bi >= B.bussar.length;
const blockerad = (B, i) => { const h = B.hin[i]; return h && !(h.typ === 'grind' && B.avgatt >= h.n); };
const ledig = (B, i) => B.rut[i] === TOM && !blockerad(B, i);

// alla tomma rutor som når hållplatsen (översta raden räknas som utgång)
export function nar(B) {
  const { C, R } = B, sett = new Uint8Array(C * R), ko = [];
  for (let x = 0; x < C; x++) if (ledig(B, x)) { sett[x] = 1; ko.push(x); }
  while (ko.length) {
    const i = ko.pop(), x = i % C, y = (i / C) | 0;
    for (const [dx, dy] of N4) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= C || yy >= R) continue; const j = yy * C + xx; if (!sett[j] && ledig(B, j)) { sett[j] = 1; ko.push(j); } }
  }
  return sett;
}
export function fri(B, p, N = nar(B)) {
  if (p.var !== 'torg') return false;
  if (p.y === 0) return true;
  for (const [dx, dy] of N4) { const x = p.x + dx, y = p.y + dy; if (x >= 0 && y >= 0 && x < B.C && y < B.R && N[y * B.C + x]) return true; }
  return false;
}
export const friaPa = (B) => { const N = nar(B); return B.pers.filter((p) => fri(B, p, N)); };

// vägen ut för en resenär (rutornas index, från resenären till översta raden), för animationen
export function vag(B, p) {
  const { C, R } = B, start = p.y * C + p.x, fran = new Int32Array(C * R).fill(-2), ko = [start];
  fran[start] = -1;
  while (ko.length) {
    const i = ko.shift(), y = (i / C) | 0;
    if (y === 0) { const v = []; for (let k = i; k !== -1; k = fran[k]) v.unshift(k); return v; }
    const x = i % C;
    for (const [dx, dy] of N4) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= C || yy >= R) continue; const j = yy * C + xx; if (fran[j] === -2 && ledig(B, j)) { fran[j] = i; ko.push(j); } }
  }
  return [start];
}

// tunnlar släpper ut nästa resenär när rutan framför är tom
function fyllTunnlar(B) {
  const ut = [];
  for (const [k, h] of Object.entries(B.hin)) {
    if (h.typ !== 'tunnel' || !h.ko.length) continue;
    const i = +k, x = i % B.C + N4[h.ut][0], y = ((i / B.C) | 0) + N4[h.ut][1], j = y * B.C + x;
    if (x < 0 || y < 0 || x >= B.C || y >= B.R || !ledig(B, j)) continue;
    const id = h.ko.shift(), p = B.pers[id];
    p.x = x; p.y = y; p.var = 'torg'; B.rut[j] = id; ut.push(id);
  }
  return ut;
}

// bussen full → kör; nästa rullar in och bänken kliver på. Ger händelserna i ordning (för animationen).
function rulla(B, h) {
  let varv = 0;
  while (buss(B) && B.ombord >= buss(B).s && varv++ < 50) {
    h.push({ typ: 'kor', bi: B.bi });
    B.bi++; B.avgatt++; B.ombord = 0;
    const b = buss(B);
    if (!b) break;
    h.push({ typ: 'in', bi: B.bi });
    for (const id of B.bank.slice()) {
      if (B.ombord >= b.s) break;
      if (B.pers[id].f === b.f) { B.bank.splice(B.bank.indexOf(id), 1); B.pers[id].var = 'buss'; B.ombord++; h.push({ typ: 'kliv', id, bi: B.bi }); }
    }
  }
}

// ett tryck på resenären p → null (står fast), { fel: 'bank' } eller { till: 'buss'|'bank', h: [händelser] }
export function ga(B, p) {
  if (klar(B) || !fri(B, p)) return null;
  const b = buss(B), tillBuss = b && b.f === p.f && B.ombord < b.s;
  if (!tillBuss && B.bank.length >= B.bankMax) return { fel: 'bank' };
  const h = [];
  B.rut[p.y * B.C + p.x] = TOM;
  if (tillBuss) { p.var = 'buss'; B.ombord++; h.push({ typ: 'kliv', id: p.id, bi: B.bi, fran: 'torg' }); }
  else { p.var = 'bank'; B.bank.push(p.id); B.bankTopp = Math.max(B.bankTopp, B.bank.length); h.push({ typ: 'bank', id: p.id }); }
  B.drag++;
  rulla(B, h);
  for (const id of fyllTunnlar(B)) h.push({ typ: 'tunnel', id });
  return { till: tillBuss ? 'buss' : 'bank', h };
}
// fast: bänken full och ingen resenär med bussens färg kan gå ut
export function fast(B) {
  if (klar(B) || B.bank.length < B.bankMax) return false;
  const b = buss(B), N = nar(B);
  return !B.pers.some((p) => p.f === b.f && fri(B, p, N));
}

// ---------- hjälpmedlen ----------
// Magneten: drar resenärer i bussens färg till bussen var de än står (bänken först)
export function magnet(B) {
  const b = buss(B); if (!b) return null;
  const h = [];
  for (const id of B.bank.slice()) { if (B.ombord >= b.s) break; if (B.pers[id].f === b.f) { B.bank.splice(B.bank.indexOf(id), 1); B.pers[id].var = 'buss'; B.ombord++; h.push({ typ: 'kliv', id, bi: B.bi, magnet: 1 }); } }
  const pa = B.pers.filter((p) => p.var === 'torg' && p.f === b.f).sort((a, c) => a.y - c.y);
  for (const p of pa) { if (B.ombord >= b.s) break; B.rut[p.y * B.C + p.x] = TOM; p.var = 'buss'; B.ombord++; h.push({ typ: 'kliv', id: p.id, bi: B.bi, fran: 'torg', magnet: 1 }); }
  if (B.ombord < b.s) {   // bussen fylls ur tunnlarna också
    for (const hn of Object.values(B.hin)) if (hn.typ === 'tunnel') for (const id of hn.ko.slice()) { if (B.ombord >= b.s) break; if (B.pers[id].f === b.f) { hn.ko.splice(hn.ko.indexOf(id), 1); B.pers[id].var = 'buss'; B.ombord++; h.push({ typ: 'kliv', id, bi: B.bi, magnet: 1 }); } }
  }
  if (!h.length) return null;
  rulla(B, h);
  for (const id of fyllTunnlar(B)) h.push({ typ: 'tunnel', id });
  return h;
}
// Ångra: den som senast satte sig på bänken går tillbaka till sin ruta (om rutan fortfarande är tom). → id eller null
export function angra(B) {
  for (let k = B.bank.length - 1; k >= 0; k--) {
    const id = B.bank[k], p = B.pers[id], j = p.y * B.C + p.x;
    if (p.x < 0 || B.rut[j] !== TOM) continue;
    B.bank.splice(k, 1); p.var = 'torg'; B.rut[j] = id;
    return id;
  }
  return null;
}
// Blanda: byter mössor mellan resenärerna på torget tills lösaren hittar en väg ut (högst 40 försök)
export function blanda(B, slump = Math.random) {
  const pa = B.pers.filter((p) => p.var === 'torg'), f0 = pa.map((p) => p.f);
  for (let k = 0; k < 40; k++) {
    const f = f0.slice();
    for (let i = f.length - 1; i > 0; i--) { const j = Math.floor(slump() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; }
    pa.forEach((p, i) => { p.f = f[i]; });
    if (los(B, 2500)) return true;
  }
  pa.forEach((p, i) => { p.f = f0[i]; });
  return false;
}

// ---------- lösaren ----------
export function kopia(B) {
  return { C: B.C, R: B.R, rut: B.rut.slice(), hin: Object.fromEntries(Object.entries(B.hin).map(([k, h]) => [k, h.ko ? { ...h, ko: h.ko.slice() } : h])), pers: B.pers.map((p) => ({ ...p })), bussar: B.bussar, bi: B.bi, ombord: B.ombord, bank: B.bank.slice(), bankMax: B.bankMax, avgatt: B.avgatt, drag: 0, bankTopp: Math.max(B.bankTopp || 0, B.bank.length) };
}
const nyckel = (B) => B.rut.join(',') + '|' + B.bank.map((id) => B.pers[id].f).sort().join('') + '|' + B.bi + '.' + B.ombord;
// → { drag: [id …], bankTopp } eller null. max = högsta antal lägen att pröva.
export function los(B0, max = 6000) {
  const sett = new Set();
  let n = 0;
  function dfs(B, spar) {
    if (klar(B)) return { drag: spar, bankTopp: B.bankTopp };
    if (++n > max) return null;
    const k = nyckel(B); if (sett.has(k)) return null; sett.add(k);
    const b = buss(B), N = nar(B), fria = B.pers.filter((p) => fri(B, p, N));
    // en resenär med bussens färg som kan gå ut är alltid ett bra drag
    const ratt = fria.find((p) => p.f === b.f);
    if (ratt) { const C = kopia(B); ga(C, C.pers[ratt.id]); return dfs(C, [...spar, ratt.id]); }
    if (B.bank.length >= B.bankMax) return null;
    // annars till bänken: först de som öppnar vägen för någon med bussens färg, sedan de vars färg kommer snart
    const kommer = (f) => { for (let i = B.bi; i < B.bussar.length; i++) if (B.bussar[i].f === f) return i - B.bi; return 99; };
    const poang = (p) => { const j = p.y * B.C + p.x; B.rut[j] = TOM; p.var = 'x'; const N2 = nar(B); const oppnar = B.pers.some((q) => q.f === b.f && fri(B, q, N2)) ? 0 : 10; B.rut[j] = p.id; p.var = 'torg'; return oppnar + kommer(p.f); };
    const kand = fria.map((p) => [poang(p), p]).sort((a, c) => a[0] - c[0]).slice(0, 3);
    for (const [, p] of kand) { const C = kopia(B); ga(C, C.pers[p.id]); const r = dfs(C, [...spar, p.id]); if (r) return r; }
    return null;
  }
  return dfs(kopia(B0), []);
}
// tipset: första draget i en lösning från läget nu (null om läget inte går att lösa)
export function tips(B) { const r = los(B, 3000); return r && r.drag.length ? B.pers[r.drag[0]] : null; }
