// Spelskärmen: parkeringen, trycken, animationerna (ut, krock, bogsering), hjälpmedlen och slutet på banan.
// Pusslets regler ligger i pussel.js; här finns bara det man ser och hör.
import { V, g, rect, bild, text, textW, zon, nedtryckt } from './skarm.js';
import { tryck, utur, kvar, klar, tips, rutor, DX, DY } from './pussel.js';
import { bana, dagensBana, veckoBana, gataFor, arBoss, GATOR, PER_GATA, veckansFordon } from './banor.js';
import { fordonBild } from './gfx/fordon.js';
import { scen, hinderBild, bomBild, tagBild, gus } from './gfx/stad.js';
import { ikon } from './gfx/ui.js';
import { knappa, ikonKnapp, myntPill, rubrik, bricka, MORK } from './meny.js';
import { ljud, musik } from './ljud.js';
import { T, tal } from './sprak.js';
import { S, spara, harNyckel, harVeteran, myntFaktor, idag, veckoNr, speldagar, svitNu } from './spar.js';
import { vanner } from './vanner.js';
import { KROCKAR, myntFor, DAGENS_MYNT, VECKA_MYNT } from './data.js';

const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
export const P = { B: null, typ: 'bana', nr: 1, anim: new Map(), eff: [], lage: 'spel', tipsId: -1, tipsT: 0, slutT: 0, start: 0, resultat: null, guide: false, k: 0 };
let H = null;   // kopplingen till main.js: { modal(typ, data), till(scen), guideHandelse(namn, data) }
export function koppla(h) { H = h; }

export function startaBana(typ = 'bana', nr = S.bana, k = 0) {
  P.typ = typ; P.nr = nr; P.k = k;
  P.B = typ === 'dag' ? dagensBana(idag(), S.bana) : typ === 'vecka' ? veckoBana(veckoNr(), k, veckansFordon()) : bana(nr);
  P.anim.clear(); P.eff = []; P.lage = 'spel'; P.tipsId = -1; P.slutT = 0; P.resultat = null; P.start = performance.now();
  P.tema = typ === 'bana' ? GATOR[gataFor(nr)].id : typ === 'dag' ? 'hamn' : 'gamla';
  musik(typ === 'bana' ? gataFor(nr) : typ === 'dag' ? 1 : 2);
  if (typ === 'bana' && nr <= 2) st8('bana_' + nr + '_start');
}
export const borjaOm = () => startaBana(P.typ, P.nr, P.k);

// ---------- layout ----------
function layout() {
  const B = P.B, r = 10, topp = V.top + 40, botten = V.H - V.bot - 52;
  const c = Math.max(16, Math.min(V.W > 400 ? 52 : 36, Math.floor(Math.min((V.W - 2 * r - 8) / B.C, (botten - topp - 2 * r - 8) / B.R))));
  const w = B.C * c, h = B.R * c;
  return { c, r, L: { x: Math.round((V.W - w) / 2), y: Math.round(topp + (botten - topp - h) / 2), w, h } };
}
const mitt = (f, L, c) => { const ax = f.dir === 1 || f.dir === 3; return [L.x + f.x * c + (ax ? f.len * c : c) / 2, L.y + f.y * c + (ax ? c : f.len * c) / 2]; };
const vet = () => harVeteran() && S.skin === 'veteran';
const skinTyp = (f) => (S.skin === 'taxi' && f.typ === 'bil' && f.id % 3 === 0 ? 'taxi' : f.typ);
function ritaFordon(f, cx, cy, c, dir = f.dir, alfa = 1) {
  const im = fordonBild({ ...f, typ: skinTyp(f), dir }, c, vet() && f.len === 2);
  if (alfa < 1) g.globalAlpha = Math.max(0, alfa);
  bild(im, Math.round(cx - im.width / 2), Math.round(cy - (im.height - 1) / 2));
  g.globalAlpha = 1;
}

// ---------- tryck på ett fordon ----------
function tryckFordon(f) {
  const B = P.B;
  if (P.lage === 'slut' || f.ute) return;
  if (P.lage === 'bogsera') { bogsera(f); return; }
  const svar = tryck(B, f);
  if (!svar) return;
  const nu = performance.now();
  if (svar.ut) {
    ljud.tut(f.typ, vet()); ljud.motor(0.4);
    P.anim.set(f.id, { typ: 'ut', t0: nu, dir: svar.dir, f });
    if (P.tipsId === f.id) P.tipsId = -1;
    H?.guideHandelse('ut', f);
    if (klar(B)) P.slutT = nu + 700;
  } else {
    ljud.tut(f.typ, vet());
    setTimeout(() => ljud.krock(), 150);
    P.anim.set(f.id, { typ: 'krock', t0: nu, dir: svar.dir, langd: svar.steg, f });
    if (svar.hinder && typeof svar.hinder === 'object') P.anim.set('s' + svar.hinder.id, { typ: 'skak', t0: nu + 150 });
    H?.guideHandelse('krock', f);
    if (B.krock >= KROCKAR) { P.lage = 'slut'; setTimeout(() => H?.modal('fast'), 700); }
  }
}
function bogsera(f) {
  if (S.bogser <= 0) { P.lage = 'spel'; return; }
  S.bogser--; spara();
  utur(P.B, f);
  ljud.bogsera();
  P.anim.set(f.id, { typ: 'lyft', t0: performance.now(), f });
  P.lage = 'spel';
  if (klar(P.B)) P.slutT = performance.now() + 1100;
}
export function anvandAngra() {
  if (P.B.krock <= 0) return false;
  if (!harNyckel()) { if (S.angra <= 0) return false; S.angra--; }
  P.B.krock--; ljud.angra();
  if (!S.forstaAngra) { S.forstaAngra = true; P.visaNyckel = true; }
  spara(); return true;
}
export function fortsattForMynt(pris) { if (S.mynt < pris) return false; S.mynt -= pris; P.B.krock = KROCKAR - 1; P.lage = 'spel'; spara(); ljud.mynt(); return true; }
export function startaBogsera() { if (S.bogser > 0) { P.lage = 'bogsera'; return true; } return false; }

// ---------- banan klar ----------
function bokfor() {
  const B = P.B, stj = Math.max(1, 3 - B.krock), boss = P.typ === 'bana' && arBoss(P.nr);
  let mynt = 0, nyGata = false;
  if (P.typ === 'bana') {
    const forut = S.stj[P.nr] || 0;
    mynt = forut ? Math.round(myntFor(P.nr, stj, boss) * 0.4) : myntFor(P.nr, stj, boss);
    S.stj[P.nr] = Math.max(forut, stj);
    if (P.nr === S.bana) { S.bana++; nyGata = (P.nr % PER_GATA) === 0; }
    if (P.nr === 1) st8('forsta_vinst');
    if (P.nr <= 5) st8('bana_' + P.nr);
  } else if (P.typ === 'dag') {
    mynt = S.dag.datum === idag() && S.dag.klar ? 40 : Math.round(DAGENS_MYNT * (1 + Math.min(1, svitNu() * 0.1)));
    if (!(S.dag.datum === idag() && S.dag.klar)) { S.dag = { datum: idag(), klar: true, n: (S.dag.n || 0) + 1 }; st8('dagens_klar'); }
  } else {
    mynt = VECKA_MYNT; if (S.vecka.klara === P.k) S.vecka.klara = P.k + 1;
  }
  mynt *= myntFaktor();
  S.mynt += mynt; S.glada++;
  // veckans utkörda bilar (kompislistan och kompispushen på servern)
  const v = veckoNr(); if (!S.vbilar || S.vbilar.v !== v) S.vbilar = { v, n: 0 };
  S.vbilar.n += B.fordon.length;
  spara(true);
  const totStj = Object.values(S.stj).reduce((a, b) => a + b, 0);
  vanner.rapportera({ stjarnor: totStj, tips: S.vbilar.n, streak: svitNu(), rang: S.bana }).catch(() => {});
  return { stj, mynt, boss, nyGata, krock: B.krock };
}

// ---------- rita ----------
export function rita(nu) {
  const B = P.B, { c, r, L } = layout();
  bild(scen(P.tema, V.W, V.H, L, c, r, P.typ === 'bana' ? P.nr : 7), 0, 0);
  // hinder och bommar
  for (const h of B.hinder) bild(hinderBild(h.typ, c), L.x + h.x * c, L.y + h.y * c);
  for (const b of B.bommar) bild(bomBild(b.farg, c, b.oppen), L.x + b.x * c, L.y + b.y * c);
  if (B.tag) {
    const a = P.anim.get('tag');
    if (!B.tag.borta || (a && nu - a.t0 < 1500)) {
      if (B.tag.borta && !a) P.anim.set('tag', { t0: nu });
      const dx = B.tag.borta ? Math.round(((nu - (P.anim.get('tag')?.t0 || nu)) / 1000) ** 2 * 260) : 0;
      g.save(); g.beginPath(); g.rect(L.x - r, 0, L.w + 2 * r, V.H); g.clip();
      bild(tagBild(L.w, c), L.x + dx, L.y + B.tag.y * c);
      g.restore();
      if (!B.tag.borta) { const kvarTag = Math.max(0, B.tag.efter - B.ute); bricka(L.x + L.w - 12, L.y + B.tag.y * c + 2, String(kvarTag)); }
    }
  }
  // fordonen som står kvar
  const tick = Math.floor(nu / 140) % 2;
  for (const f of B.fordon) {
    if (f.ute) continue;
    let [cx, cy] = mitt(f, L, c);
    const a = P.anim.get(f.id), s = P.anim.get('s' + f.id);
    if (a?.typ === 'krock') {
      const t = (nu - a.t0) / 360;
      if (t >= 1) P.anim.delete(f.id);
      else { const d = (a.langd * c + 3) * (t < 0.5 ? t * 2 : (1 - t) * 2); cx += DX[a.dir] * d; cy += DY[a.dir] * d; if (t > 0.42 && t < 0.5 && !a.bonk) { a.bonk = 1; P.eff.push({ typ: 'bonk', x: cx + DX[a.dir] * (f.len * c / 2 + 2), y: cy + DY[a.dir] * (f.len * c / 2 + 2), t0: nu }); } }
    }
    if (s) { const t = nu - s.t0; if (t > 300) P.anim.delete('s' + f.id); else if (t > 0) cx += (Math.floor(t / 50) % 2 ? 1 : -1); }
    if (P.lage === 'bogsera') cy += tick;
    ritaFordon(f, cx, cy, c);
    if (P.tipsId === f.id && nu < P.tipsT) { const p = Math.floor(nu / 250) % 2, [x0, y0] = [L.x + f.x * c, L.y + f.y * c], ax = f.dir % 2 === 1, w = ax ? f.len * c : c, h = ax ? c : f.len * c; g.strokeStyle = p ? '#f6d050' : '#fff8ec'; g.lineWidth = 1; g.strokeRect(x0 + 0.5, y0 + 0.5, w - 1, h - 1); }
    const ax = f.dir === 1 || f.dir === 3;
    zon('bil-' + f.id, L.x + f.x * c, L.y + f.y * c, ax ? f.len * c : c, ax ? c : f.len * c, () => tryckFordon(f));
  }
  // fordonen på väg ut
  for (const [id, a] of P.anim) {
    if (a.typ === 'ut') {
      const f = a.f, t = (nu - a.t0) / 1000, s = 70 * t + 520 * t * t;
      let [cx, cy] = mitt(f, L, c);
      const d1 = { 0: cy - (L.y - r / 2), 2: L.y + L.h + r / 2 - cy, 1: L.x + L.w + r / 2 - cx, 3: cx - (L.x - r / 2) }[a.dir];
      const gupp = Math.floor(nu / 90) % 2;
      if (s < d1) ritaFordon(f, cx + DX[a.dir] * s, cy + DY[a.dir] * s + gupp, c, a.dir);
      else {
        const d2 = (a.dir + 1) % 4, ex = cx + DX[a.dir] * d1, ey = cy + DY[a.dir] * d1, s2 = s - d1;
        ritaFordon({ ...f }, ex + DX[d2] * s2, ey + DY[d2] * s2 + gupp, c, d2, 1 - Math.max(0, s2 - 90) / 70);
        if (s2 > 160) P.anim.delete(id);
      }
    } else if (a.typ === 'lyft') {
      const f = a.f, t = (nu - a.t0) / 1000, [cx, cy] = mitt(f, L, c), lyft = t < 0.35 ? 0 : (t - 0.35) ** 2 * 900;
      const kroky = Math.min(cy - 6, -10 + t * 600);
      rect(cx, 0, 1, Math.max(0, kroky - lyft), '#443e3c'); bild(ikon('bogsera'), cx - 7, Math.max(-14, kroky - lyft - 10));
      if (kroky >= cy - 6) ritaFordon(f, cx, cy - lyft, c, f.dir, 1 - Math.max(0, lyft - 120) / 80);
      if (t > 1.6) P.anim.delete(id);
    }
  }
  // Gus vid utfarten, glad när banan är klar
  bild(gus(Math.floor(nu / 400) % 2, klar(B)), L.x + L.w - 30, Math.max(V.top + 22, L.y - r - 22));
  // effekterna: bonk-stjärnor och flytande mynt
  P.eff = P.eff.filter((e) => nu - e.t0 < 700);
  for (const e of P.eff) {
    const t = (nu - e.t0) / 700;
    if (e.typ === 'bonk') { for (let i = 0; i < 6; i++) { const v = (i / 6) * Math.PI * 2 + t, d = 3 + t * 9; rect(e.x + Math.cos(v) * d - 1, e.y + Math.sin(v) * d - 1, 2, 2, i % 2 ? '#f6d050' : '#fff8ec'); } if (t < 0.5) text('BONK!', e.x, e.y - 12 - t * 8, { color: '#e8604c', outline: '#2a1c1e', align: 'c' }); }
  }
  hud(nu, L, c);
  if (P.slutT && nu > P.slutT && P.lage !== 'slut') { P.lage = 'slut'; P.resultat = bokfor(); ljud.fanfar(); H?.modal('klar', P.resultat); H?.guideHandelse('klar'); }
}

function hud(nu, L, c) {
  const B = P.B, y = V.top;
  rect(0, 0, V.W, y + 36, '#2a1c1e'); rect(0, y + 36, V.W, 1, '#5e544e');
  ikonKnapp('paus', 4, y, 'paus', () => H?.modal('paus'), { farg: 'orange' });
  const rub = P.typ === 'dag' ? T(['DAILY JAM', 'DAGENS STOCKNING']) : P.typ === 'vecka' ? T(['WEEKLY {0}/5', 'VECKANS {0}/5'], P.k + 1) : arBoss(P.nr) ? T(['BOSS {0}', 'BOSS {0}'], P.nr) : T(['LEVEL {0}', 'BANA {0}'], P.nr);
  rubrik(rub, V.W / 2, y + 2, arBoss(P.nr) && P.typ === 'bana' ? 'rod' : 'bla');
  myntPill(V.W - 4 - (textW(tal(S.mynt)) + 22), y + 4, S.mynt);
  // krockarna och bilarna kvar
  const y2 = y + 24;
  for (let i = 0; i < KROCKAR; i++) bild(ikon(i < KROCKAR - B.krock ? 'krock' : 'krockTom'), 6 + i * 13, y2);
  const kv = kvar(B).length;
  text(T(['CARS LEFT {0}', 'BILAR KVAR {0}'], kv), V.W - 6, y2 + 4, { color: '#fff8ec', align: 'r', outline: '#2a1c1e' });
  // hjälpmedlen, och mätaren till nästa gata ovanför dem
  const by = V.H - V.bot - 44;
  if (P.typ === 'bana' && P.lage !== 'bogsera') {
    const gi = gataFor(P.nr), i = (P.nr - 1) % PER_GATA, nastaG = GATOR[gi + 1];
    if (nastaG) text(T(['{0}/20 to {1}', '{0}/20 till {1}'], i, T(nastaG.namn)), V.W / 2, by - 13, { color: '#f6d050', align: 'c', outline: '#2a1c1e' });
  }
  const bw = Math.min(70, Math.floor((V.W - 24) / 3)), bx = Math.round((V.W - (bw * 3 + 8)) / 2);
  const bogText = P.lage === 'bogsera' ? T(['PICK A CAR', 'VÄLJ BIL']) : T(['TOW', 'BOGSERA']);
  knappa('bogsera', bx, by, bw, 34, bogText, () => {
    if (P.lage === 'bogsera') { P.lage = 'spel'; return; }
    if (!startaBogsera()) H?.modal('kop', { k: 'bogser' });
  }, { farg: P.lage === 'bogsera' ? 'gul' : 'orange', ikon: P.lage === 'bogsera' ? null : 'bogsera' });
  bricka(bx + bw - 10, by - 4, String(S.bogser));
  knappa('angra', bx + bw + 4, by, bw, 34, T(['UNDO', 'ÅNGRA']), () => {
    if (B.krock <= 0) { ljud.miss(); H?.toast(T(['No crash to undo yet', 'Ingen krock att ångra än'])); return; }
    if (!anvandAngra()) H?.modal('kop', { k: 'nyckel' });
  }, { farg: 'bla', ikon: 'angra', inaktiv: B.krock <= 0 });
  if (harNyckel()) bild(ikon('nyckel'), bx + bw * 2 - 8, by - 6); else bricka(bx + bw * 2 - 6, by - 4, String(S.angra));
  knappa('tips', bx + bw * 2 + 8, by, bw, 34, T(['HINT', 'TIPS']), () => {
    const f = tips(B); if (!f) return;
    P.tipsId = f.id; P.tipsT = performance.now() + 3500; ljud.oppna(); H?.guideHandelse('tips');
  }, { farg: 'gul', ikon: 'tips' });
  if (P.lage === 'bogsera') text(T(['Tap the car the tow truck should lift away', 'Tryck på bilen som bärgaren ska lyfta bort']), V.W / 2, by - 14, { color: '#fff8ec', align: 'c', outline: '#2a1c1e' });
}
export { layout };
