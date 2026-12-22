// Ljudet i 1.0 är spelets egen syntes (WebAudio): fotsteg på sten, bussdörren som pyser, tutan när bussen kör, ett
// pling för varje resenär som kliver på, en träduns på bänken och glad ukulele med klockspel i 100 BPM (snabbare i
// Rusningstimmen). Musik och effekter slås av var för sig. AI-ljudet (ACE-Step, Stable Audio, Orpheus) ersätter
// syntesen när grafikkortets kö öppnar, som självuppdatering.
import { S, spara } from './spar.js';

let ac = null, ut = null, musikVol = null, effVol = null;
function starta() {
  if (ac) return ac;
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    ut = ac.createGain(); ut.gain.value = 0.85; ut.connect(ac.destination);
    musikVol = ac.createGain(); musikVol.gain.value = S.ljud.musik ? 0.3 : 0; musikVol.connect(ut);
    effVol = ac.createGain(); effVol.gain.value = S.ljud.eff ? 0.75 : 0; effVol.connect(ut);
  } catch { ac = null; }
  return ac;
}
export function vacka() { starta(); if (ac?.state === 'suspended') ac.resume().catch(() => {}); }
document.addEventListener('visibilitychange', () => { if (ac) (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); });

// en ton: frekvens, start, längd och form
function pip(hz, t, dur, o = {}) {
  if (!ac) return;
  const osc = ac.createOscillator(), amp = ac.createGain(), vol = o.vol ?? 0.15;
  osc.type = o.form || 'triangle'; osc.frequency.setValueAtTime(hz, t);
  if (o.till) osc.frequency.exponentialRampToValueAtTime(Math.max(30, o.till), t + dur);
  amp.gain.setValueAtTime(0.0001, t); amp.gain.exponentialRampToValueAtTime(vol, t + (o.in ?? 0.006)); amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp); amp.connect(o.mal || effVol); osc.start(t); osc.stop(t + dur + 0.03);
}
// brus genom ett filter (fotsteg, pys, rök)
function sus(t, dur, o = {}) {
  if (!ac) return;
  const n = Math.ceil(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (o.avta ? 1 - i / n : 1);
  const src = ac.createBufferSource(), fl = ac.createBiquadFilter(), amp = ac.createGain();
  src.buffer = buf; fl.type = o.typ || 'bandpass'; fl.frequency.setValueAtTime(o.hz || 1200, t); if (o.till) fl.frequency.exponentialRampToValueAtTime(o.till, t + dur); fl.Q.value = o.q ?? 1;
  amp.gain.setValueAtTime(o.vol ?? 0.2, t); amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(fl); fl.connect(amp); amp.connect(effVol); src.start(t);
}
const nu = () => ac.currentTime;
export const ljud = {
  steg() { if (!starta()) return; const t = nu(); sus(t, 0.05, { hz: 900, q: 3, vol: 0.25 }); sus(t + 0.09, 0.05, { hz: 750, q: 3, vol: 0.2 }); },
  pys() { if (!starta()) return; const t = nu(); sus(t, 0.42, { typ: 'highpass', hz: 2500, till: 6000, vol: 0.12, avta: true }); pip(180, t + 0.32, 0.08, { form: 'square', vol: 0.04 }); },
  tuta() { if (!starta()) return; const t = nu(); for (const [d, l] of [[0, 0.12], [0.16, 0.22]]) { pip(392, t + d, l, { form: 'sawtooth', vol: 0.07, in: 0.01 }); pip(494, t + d, l, { form: 'sawtooth', vol: 0.05, in: 0.01 }); } },
  motor() { if (!starta()) return; const t = nu(); pip(55, t, 0.7, { form: 'sawtooth', till: 120, vol: 0.07 }); sus(t, 0.6, { typ: 'lowpass', hz: 300, vol: 0.08 }); },
  kliv() { if (!starta()) return; const t = nu(); pip(1047, t, 0.09, { vol: 0.09 }); pip(1568, t + 0.06, 0.16, { form: 'sine', vol: 0.08 }); },
  bank() { if (!starta()) return; const t = nu(); pip(140, t, 0.12, { till: 90, vol: 0.25 }); sus(t, 0.06, { typ: 'lowpass', hz: 500, vol: 0.15 }); },
  miss() { if (!starta()) return; const t = nu(); pip(220, t, 0.1, { form: 'square', vol: 0.06 }); pip(196, t + 0.09, 0.14, { form: 'square', vol: 0.06 }); },
  full() { if (!starta()) return; const t = nu(); [440, 415, 392, 330].forEach((f, i) => pip(f, t + i * 0.16, 0.2, { vol: 0.12 })); },
  klick() { if (!starta()) return; pip(1200, nu(), 0.03, { form: 'square', vol: 0.04 }); },
  oppna() { if (!starta()) return; const t = nu(); pip(587, t, 0.07, { vol: 0.1 }); pip(880, t + 0.05, 0.1, { vol: 0.1 }); },
  stang() { if (!starta()) return; const t = nu(); pip(880, t, 0.06, { vol: 0.08 }); pip(587, t + 0.05, 0.08, { vol: 0.08 }); },
  mynt() { if (!starta()) return; const t = nu(); pip(1319, t, 0.07, { form: 'square', vol: 0.05 }); pip(1976, t + 0.06, 0.2, { form: 'square', vol: 0.05 }); },
  stjarna(i = 0) { if (!starta()) return; const t = nu(), f = [880, 1109, 1319][i] || 880; pip(f, t, 0.3, { form: 'sine', vol: 0.12 }); pip(f * 2, t + 0.02, 0.25, { form: 'sine', vol: 0.05 }); },
  fanfar() { if (!starta()) return; const t = nu(); [523, 659, 784, 1047, 988, 1047].forEach((f, i) => { pip(f, t + i * 0.1, i === 5 ? 0.5 : 0.12, { form: 'square', vol: 0.06 }); pip(f * 1.5, t + i * 0.1, 0.12, { form: 'sine', vol: 0.05 }); }); },
  kop() { if (!starta()) return; const t = nu(); [784, 988, 1175, 1568].forEach((f, i) => pip(f, t + i * 0.06, 0.18, { form: 'square', vol: 0.06 })); },
  bygg() { if (!starta()) return; const t = nu(); for (let i = 0; i < 3; i++) { sus(t + i * 0.12, 0.05, { hz: 600, q: 4, vol: 0.3 }); pip(300 - i * 20, t + i * 0.12, 0.06, { form: 'square', vol: 0.05 }); } pip(784, t + 0.4, 0.3, { vol: 0.1 }); },
  blanda() { if (!starta()) return; const t = nu(); for (let i = 0; i < 8; i++) pip(500 + (i % 2) * 300 + i * 40, t + i * 0.04, 0.05, { form: 'square', vol: 0.04 }); },
  magnet() { if (!starta()) return; const t = nu(); pip(200, t, 0.5, { form: 'sine', till: 900, vol: 0.12 }); pip(205, t, 0.5, { form: 'sine', till: 905, vol: 0.08 }); },
};

// ---------- musiken: plockad ukulele (triangel med snabb avklingning) och klockspel (sinus med överton) ----------
const SPAR = [
  { bpm: 100, ton: 0, gang: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], klock: [16, 19, 21, 19, 16, -1, 14, -1, 12, 14, 16, -1, 12, -1, -1, -1] },
  { bpm: 100, ton: 2, gang: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], klock: [12, -1, 16, 19, 21, -1, 19, 16, 14, -1, 12, 14, 16, -1, -1, -1] },
  { bpm: 96, ton: -3, gang: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], klock: [19, 16, -1, 14, 16, -1, 12, -1, 14, 16, 19, -1, 21, -1, -1, -1] },
  { bpm: 104, ton: 5, gang: [[0, 4, 7], [4, 7, 11], [5, 9, 12], [7, 11, 14]], klock: [12, 14, 16, -1, 19, -1, 16, 14, 12, -1, 11, -1, 12, -1, -1, -1] },
  { bpm: 98, ton: -5, gang: [[0, 3, 7], [5, 8, 12], [7, 10, 14], [3, 7, 10]], klock: [15, -1, 12, 15, 17, -1, 15, -1, 12, 10, 12, -1, -1, -1, -1, -1] },
  { bpm: 100, ton: 3, gang: [[0, 4, 7], [9, 12, 16], [2, 5, 9], [7, 11, 14]], klock: [16, -1, 14, 12, -1, 9, 12, -1, 14, -1, 16, 19, 16, -1, -1, -1] },
  { bpm: 92, ton: 0, gang: [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]], klock: [12, -1, 16, -1, 19, -1, 16, -1, 14, -1, 12, -1, -1, -1, -1, -1] },   // kartan och stationen
  { bpm: 132, ton: 2, gang: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], klock: [16, 19, 21, 19, 16, 14, 12, 14, 16, -1, 19, -1, 21, -1, -1, -1] },  // Rusningstimmen
];
let lat = -1, nasta = 0, slag = 0, klocka = 0;
const fr = (n, ton) => 261.63 * Math.pow(2, (n + ton) / 12);
function plocka() {
  if (!ac || lat < 0) return;
  const L = SPAR[lat], atton = 60 / L.bpm / 2;
  while (nasta < ac.currentTime + 0.3) {
    const ack = L.gang[Math.floor(slag / 8) % L.gang.length], i = slag % 8;
    // ukulelen: kompet på 1, 3, 4, 5, 7 (åttondelar), strängarna plockas en i taget
    if ([0, 2, 3, 4, 6].includes(i)) ack.forEach((n, k) => pip(fr(n - 12, L.ton), nasta + k * 0.014, 0.28, { vol: i === 0 ? 0.08 : 0.055, mal: musikVol, in: 0.002 }));
    if (i === 0 || i === 4) pip(fr(ack[0] - 24, L.ton), nasta, 0.35, { form: 'sine', vol: 0.14, mal: musikVol });
    // klockspelet varannan fras
    const m = L.klock[slag % L.klock.length];
    if (m >= 0 && Math.floor(slag / 16) % 2 === 0) { pip(fr(m, L.ton), nasta, 0.45, { form: 'sine', vol: 0.06, mal: musikVol, in: 0.002 }); pip(fr(m + 12, L.ton), nasta, 0.2, { form: 'sine', vol: 0.02, mal: musikVol, in: 0.002 }); }
    nasta += atton; slag++;
  }
}
export function musik(nr) {
  if (!starta() || nr === lat) return;
  lat = nr; slag = 0; nasta = ac.currentTime + 0.1;
  clearInterval(klocka); klocka = setInterval(plocka, 100);
}
export function satLjud(typ, pa) {
  S.ljud[typ] = !!pa; spara(true); starta();
  if (typ === 'musik' && musikVol) musikVol.gain.value = pa ? 0.3 : 0;
  if (typ === 'eff' && effVol) effVol.gain.value = pa ? 0.75 : 0;
}
