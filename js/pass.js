// Säsongspasset (p6): en säsong per kalendermånad. Klarade banor ger stämplar (1, och 1 till för tre stjärnor), dagens
// bana 3 och varje rusningsbana 2. Var 6:e stämpel är ett nytt steg. Varje steg har en gratisbelöning och en guldbelöning;
// guldet kräver Guldpasset (köpet «pass»). Guldsteg 10 är en dekor till stationen, guldsteg 20 årstidens busslack.
// När månaden byts får man det som var uppnått men inte hämtat, så inget går förlorat.
import { S, spara, ge, manad } from './spar.js';
import { PASS_STEG, PASS_STAMP, PASS_FRA, PASS_GRATIS, PASS_GULD } from './data.js';
import { DEKOR } from './banor.js';
import { INNEHALL } from './config.js';

export { PASS_STEG, PASS_STAMP, PASS_FRA };
export const sasong = (id = manad()) => { const m = +id.slice(5); return m === 12 || m <= 2 ? 'vinter' : m <= 5 ? 'var' : m <= 8 ? 'sommar' : 'host'; };
export const passOppet = () => INNEHALL && S.bana >= PASS_FRA;

// passets läge för den här månaden; en ny månad börjar om och ger det som var kvar från förra
export function pass() {
  const id = manad();
  if (!S.pass || S.pass.id !== id) {
    const gammal = S.pass;
    S.pass = { id, st: 0, g: [], gg: [] };
    if (gammal) {
      const guld = !!S.passGuldTill && S.passGuldTill >= gammal.id;
      let n = 0;
      for (let i = 0; i < steg(gammal); i++) {
        if (!gammal.g.includes(i)) { geBel(PASS_GRATIS[i], gammal.id); n++; }
        if (guld && !gammal.gg.includes(i)) { geBel(PASS_GULD[i], gammal.id); n++; }
      }
      if (n) S.passKvar = n;   // kartan säger till en gång
    }
    spara(true);
  }
  return S.pass;
}
export const harGuld = () => !!S.passGuldTill && S.passGuldTill >= pass().id;
export const steg = (P = pass()) => Math.min(PASS_STEG, Math.floor(P.st / PASS_STAMP));
export const stamplarKvar = () => (steg() >= PASS_STEG ? 0 : PASS_STAMP - (pass().st % PASS_STAMP));
export const kanTa = (i, guld) => i < steg() && !(guld ? pass().gg : pass().g).includes(i) && (!guld || harGuld());
export function antalRedo() { let n = 0; for (let i = 0; i < steg(); i++) n += kanTa(i, false) + kanTa(i, true); return n; }

// stämplar efter en klarad bana; svarar med hur många steg som nåddes
export function stampla(n) {
  if (!passOppet() || n <= 0) return { n: 0, nya: 0 };
  const fore = steg(), P = pass();
  P.st = Math.min(PASS_STEG * PASS_STAMP, P.st + n); spara();
  return { n, nya: steg() - fore };
}
export const stamplarFor = (typ, stj) => (typ === 'bana' ? 1 + (stj === 3 ? 1 : 0) : typ === 'dag' ? 3 : 2);

// dekoren i guldsteg 10: den första man inte har, annars 500 mynt
export const passDekor = () => DEKOR.map((d) => d.id).find((id) => !S.dekor.includes(id)) || null;
function geBel(B, id) {
  ge(B);
  if (B.dekor) { const d = passDekor(); if (d) S.dekor.push(d); else S.mynt += 500; }
  if (B.lack) { const l = sasong(id); S.passLack = S.passLack || []; if (!S.passLack.includes(l)) S.passLack.push(l); else S.mynt += 500; }
}
export function ta(i, guld) {
  if (!kanTa(i, guld)) return null;
  const B = (guld ? PASS_GULD : PASS_GRATIS)[i];
  (guld ? pass().gg : pass().g).push(i);
  geBel(B, pass().id); spara(true);
  return B;
}
export function taAlla() { const ut = []; for (let i = 0; i < steg(); i++) for (const gu of [false, true]) { const b = ta(i, gu); if (b) ut.push(b); } return ut; }
