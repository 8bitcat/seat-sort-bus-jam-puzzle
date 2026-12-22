// Ljudet i 1.0 är spelets egen syntes (WebAudio): tut i olika tonhöjder per fordon, motorbrum, krockbonk, klingande
// mynt, fanfar och glad sommarpop med ukulele och visselpipa, en slinga per gata. Musik och effekter slås av var för
// sig i inställningarna. AI-ljudet (ACE-Step/Stable Audio) ersätter det här när grafikkortets kö öppnar.
import { S, spara } from './spar.js';

let ctx = null, master = null, musikGain = null, effGain = null;
function init() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    musikGain = ctx.createGain(); musikGain.gain.value = S.ljud.musik ? 0.32 : 0; musikGain.connect(master);
    effGain = ctx.createGain(); effGain.gain.value = S.ljud.eff ? 0.7 : 0; effGain.connect(master);
  } catch { ctx = null; }
  return ctx;
}
export function vacka() { init(); if (ctx?.state === 'suspended') ctx.resume().catch(() => {}); }
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); });

function ton(f, t0, len, { typ = 'square', vol = 0.2, glid = 0, ut = effGain, attack = 0.005 } = {}) {
  if (!ctx) return;
  const o = ctx.createOscillator(), gn = ctx.createGain();
  o.type = typ; o.frequency.setValueAtTime(f, t0);
  if (glid) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + glid), t0 + len);
  gn.gain.setValueAtTime(0, t0); gn.gain.linearRampToValueAtTime(vol, t0 + attack); gn.gain.exponentialRampToValueAtTime(0.0008, t0 + len);
  o.connect(gn); gn.connect(ut); o.start(t0); o.stop(t0 + len + 0.02);
}
function brus(t0, len, vol = 0.2, filt = 900) {
  if (!ctx) return;
  const n = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate), d = n.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), gn = ctx.createGain();
  s.buffer = n; f.type = 'lowpass'; f.frequency.value = filt;
  gn.gain.setValueAtTime(vol, t0); gn.gain.exponentialRampToValueAtTime(0.0008, t0 + len);
  s.connect(f); f.connect(gn); gn.connect(effGain); s.start(t0);
}
const TUT = { bil: 440, taxi: 494, glass: 660, buss: 220, turist: 175, traktor: 262, brand: 330, jul: 392 };
export const ljud = {
  tut(typ = 'bil', veteran = false) {
    if (!init()) return; const t = ctx.currentTime, f = TUT[typ] || 440;
    if (veteran) { ton(f * 0.75, t, 0.16, { typ: 'sawtooth', vol: 0.12, glid: f * 0.2 }); ton(f, t + 0.18, 0.22, { typ: 'sawtooth', vol: 0.12, glid: -f * 0.25 }); return; }
    if (typ === 'glass') { [0, 0.11, 0.22].forEach((d, i) => ton(f * [1, 1.25, 1.5][i], t + d, 0.1, { typ: 'triangle', vol: 0.16 })); return; }
    ton(f, t, 0.18, { vol: 0.1 }); ton(f * 1.26, t, 0.18, { vol: 0.07 });
  },
  motor(len = 0.5) { if (!init()) return; const t = ctx.currentTime; ton(70, t, len, { typ: 'sawtooth', vol: 0.06, glid: 60 }); brus(t, len * 0.8, 0.05, 400); },
  krock() { if (!init()) return; const t = ctx.currentTime; ton(150, t, 0.22, { typ: 'triangle', vol: 0.35, glid: -90 }); brus(t, 0.16, 0.22, 1400); ton(820, t + 0.03, 0.08, { typ: 'square', vol: 0.05 }); },
  mynt() { if (!init()) return; const t = ctx.currentTime; ton(1320, t, 0.08, { typ: 'square', vol: 0.06 }); ton(1760, t + 0.07, 0.18, { typ: 'square', vol: 0.06 }); },
  klick() { if (!init()) return; ton(880, ctx.currentTime, 0.04, { typ: 'square', vol: 0.05 }); },
  oppna() { if (!init()) return; const t = ctx.currentTime; ton(523, t, 0.06, { typ: 'triangle', vol: 0.12 }); ton(784, t + 0.05, 0.1, { typ: 'triangle', vol: 0.12 }); },
  stang() { if (!init()) return; const t = ctx.currentTime; ton(784, t, 0.06, { typ: 'triangle', vol: 0.1 }); ton(523, t + 0.05, 0.08, { typ: 'triangle', vol: 0.1 }); },
  bogsera() { if (!init()) return; const t = ctx.currentTime; for (let i = 0; i < 6; i++) ton(300 + i * 40, t + i * 0.05, 0.05, { typ: 'square', vol: 0.05 }); ton(200, t + 0.32, 0.3, { typ: 'sawtooth', vol: 0.06, glid: 300 }); },
  angra() { if (!init()) return; const t = ctx.currentTime; ton(700, t, 0.2, { typ: 'triangle', vol: 0.12, glid: -350 }); },
  stjarna(i = 0) { if (!init()) return; const t = ctx.currentTime; ton([784, 988, 1175][i] || 784, t, 0.25, { typ: 'square', vol: 0.08 }); ton(([784, 988, 1175][i] || 784) * 2, t + 0.02, 0.2, { typ: 'sine', vol: 0.05 }); },
  fanfar() {
    if (!init()) return; const t = ctx.currentTime, M = [523, 659, 784, 1047, 784, 1047];
    M.forEach((f, i) => { ton(f, t + i * 0.11, i === M.length - 1 ? 0.5 : 0.13, { typ: 'square', vol: 0.08 }); ton(f / 2, t + i * 0.11, 0.13, { typ: 'triangle', vol: 0.1 }); });
  },
  kop() { if (!init()) return; const t = ctx.currentTime; [659, 784, 988, 1319].forEach((f, i) => ton(f, t + i * 0.07, 0.2, { typ: 'square', vol: 0.07 })); },
  miss() { if (!init()) return; const t = ctx.currentTime; ton(392, t, 0.18, { typ: 'triangle', vol: 0.14 }); ton(330, t + 0.16, 0.18, { typ: 'triangle', vol: 0.14 }); ton(262, t + 0.32, 0.4, { typ: 'triangle', vol: 0.14 }); },
};

// ---------- musiken: ukulele (plockad triangel med snabb avklingning) + visselpipa (sinus med vibrato) ----------
const LATAR = [
  { bpm: 112, rot: 0, ackord: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [5, 9, 12]], melodi: [12, 14, 16, 14, 12, -1, 9, 12, 14, -1, 12, 9, 7, -1, -1, -1] },
  { bpm: 104, rot: 2, ackord: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], melodi: [16, -1, 14, 12, 14, -1, 9, -1, 12, 14, 16, 19, 16, -1, -1, -1] },
  { bpm: 96, rot: -3, ackord: [[0, 3, 7], [5, 8, 12], [7, 10, 14], [0, 3, 7]], melodi: [12, 15, 17, 15, 12, -1, 10, -1, 12, -1, 15, 12, 10, -1, -1, -1] },
  { bpm: 120, rot: 5, ackord: [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]], melodi: [7, 9, 12, -1, 12, 14, 16, -1, 14, 12, 9, -1, 7, -1, -1, -1] },
  { bpm: 100, rot: -5, ackord: [[0, 4, 7], [5, 9, 12], [0, 4, 7], [7, 11, 14]], melodi: [16, 14, 12, -1, 9, 12, 14, -1, 16, 19, 16, -1, 14, -1, -1, -1] },
  { bpm: 92, rot: 3, ackord: [[0, 4, 7], [9, 12, 16], [2, 5, 9], [7, 11, 14]], melodi: [12, -1, 16, -1, 19, 16, 14, -1, 12, -1, 9, -1, 12, -1, -1, -1] },   // menyn och garaget
];
let spelar = -1, nasta = 0, steg = 0, timer = 0;
const hz = (n, rot) => 220 * Math.pow(2, (n + rot) / 12);
function schemalagg() {
  if (!ctx || spelar < 0) return;
  const L = LATAR[spelar], ett = 60 / L.bpm / 2;
  while (nasta < ctx.currentTime + 0.25) {
    const takt = Math.floor(steg / 8) % L.ackord.length, ack = L.ackord[takt], i = steg % 8;
    if (i % 2 === 0 || i === 3) ack.forEach((n, k) => ton(hz(n - 12, L.rot), nasta + k * 0.012, 0.32, { typ: 'triangle', vol: 0.09, ut: musikGain, attack: 0.002 }));
    if (i === 0 || i === 4) ton(hz(ack[0] - 24, L.rot), nasta, 0.3, { typ: 'sine', vol: 0.16, ut: musikGain });
    const m = L.melodi[steg % L.melodi.length];
    if (m >= 0 && Math.floor(steg / 16) % 2 === 0) {
      const o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(), gn = ctx.createGain();
      o.type = 'sine'; o.frequency.value = hz(m + 12, L.rot); v.frequency.value = 5.5; vg.gain.value = 6;
      v.connect(vg); vg.connect(o.frequency);
      gn.gain.setValueAtTime(0, nasta); gn.gain.linearRampToValueAtTime(0.07, nasta + 0.03); gn.gain.exponentialRampToValueAtTime(0.001, nasta + ett * 1.8);
      o.connect(gn); gn.connect(musikGain); o.start(nasta); v.start(nasta); o.stop(nasta + ett * 2); v.stop(nasta + ett * 2);
    }
    nasta += ett; steg++;
  }
}
export function musik(nr) {
  if (!init()) return;
  if (nr === spelar) return;
  spelar = nr; steg = 0; nasta = ctx.currentTime + 0.1;
  clearInterval(timer); timer = setInterval(schemalagg, 90);
}
export function satLjud(typ, pa) {
  S.ljud[typ] = !!pa; spara(true); init();
  if (typ === 'musik' && musikGain) musikGain.gain.value = pa ? 0.32 : 0;
  if (typ === 'eff' && effGain) effGain.gain.value = pa ? 0.7 : 0;
}
