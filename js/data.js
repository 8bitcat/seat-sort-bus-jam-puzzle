// Siffrorna: köpen enligt betalplanen i KONCEPT.md (USD-nivåer, Apple räknar om till kronor), liven, hjälpmedlen,
// stationernas byggen och gåvorna. Den största myntväskan ligger på 19,99 USD (grundregel G3: minst ett köp ≥ 19,99),
// konceptet sa 119 kr; den fick mer innehåll i stället. Räddningspaketet = 3 extra bänkplatser och fortsätt där du var.
import { INNEHALL } from './config.js';
import { BYGG_GANGER, BYGG_STEGPRIS } from './balans.js';
export const KOP = {
  raddning: { usd: '$0.99', forbruk: true, ikon: 'livboj', namn: ['Rescue Pack', 'Räddningspaket'], text: ['3 extra bench seats: keep playing when the bench is full', '3 extra bänkplatser: spela vidare när bänken är full'] },
  start: { usd: '$1.99', ikon: 'buss', namn: ['Starter Pack', 'Startpaket'], text: ['1,000 coins, 3 of every helper and 1 hour of unlimited lives', '1 000 mynt, 3 av varje hjälp och 1 timme obegränsade liv'], erbjudande: true },
  vaska1: { usd: '$2.99', forbruk: true, ikon: 'vaska', namn: ['Coin Bag', 'Myntväska'], text: ['1,200 coins for helpers and stations', '1 200 mynt till hjälp och stationer'] },
  vaska2: { usd: '$5.99', forbruk: true, ikon: 'vaska', namn: ['Big Coin Bag', 'Stor myntväska'], text: ['3,000 coins for helpers and stations', '3 000 mynt till hjälp och stationer'] },
  linjekort: { usd: '$9.99', ikon: 'linjekort', namn: ['Line Pass', 'Linjekortet'], text: ['Unlimited lives forever, 3 free helpers every day and the golden bus', 'Obegränsade liv för alltid, 3 gratis hjälp varje dag och guldbussen'] },
  vaska3: { usd: '$19.99', forbruk: true, ikon: 'koffert', namn: ['Coin Trunk', 'Myntkoffert'], text: ['16,000 coins and 5 of every helper', '16 000 mynt och 5 av varje hjälp'], bast: true },
};
// busslackeringarna (s5): två som köp, guldbussen med Linjekortet och fyra som låses upp med stjärnor och stationer
KOP.lack_natt = { usd: '$0.99', ikon: 'buss', namn: ['Night Bus', 'Nattbussen'], text: ['Neon stripes and lit windows on all your buses', 'Neonränder och tända fönster på alla dina bussar'], lack: 'natt' };
KOP.lack_regn = { usd: '$1.99', ikon: 'buss', namn: ['Rainbow Bus', 'Regnbågsbussen'], text: ['Rainbow stripes on all your buses', 'Regnbågsränder på alla dina bussar'], lack: 'regn' };
// säsongspasset (p6): ett köp per månad som öppnar guldstegen. Köpt de sista 7 dagarna gäller det också nästa månad.
KOP.pass = { usd: '$3.99', forbruk: true, ikon: 'pass', namn: ['Gold Pass', 'Guldpasset'], text: ['The gold rewards of this month: coins, helpers, decor and a bus paint', 'Månadens guldbelöningar: mynt, hjälp, dekor och en busslack'], pass: true };
export const PASS_STEG = 20, PASS_STAMP = 6, PASS_FRA = 6;   // 20 steg, 6 stämplar per steg, öppet från bana 6
export const PASS_GRATIS = [
  { mynt: 100 }, { blanda: 1 }, { mynt: 150 }, { magnet: 1 }, { bank: 1 }, { mynt: 200 }, { angra: 1 }, { mynt: 250 }, { blanda: 1 }, { mynt: 300, bank: 1 },
  { mynt: 300 }, { magnet: 1 }, { mynt: 350 }, { angra: 1 }, { bank: 1 }, { mynt: 400 }, { blanda: 1 }, { mynt: 450 }, { magnet: 1 }, { mynt: 500, bank: 1 },
];
export const PASS_GULD = [
  { mynt: 200 }, { bank: 1 }, { mynt: 250 }, { blanda: 2 }, { mynt: 300, magnet: 1 }, { angra: 2 }, { mynt: 350 }, { bank: 2 }, { mynt: 400 }, { dekor: 1 },
  { mynt: 450 }, { blanda: 2, magnet: 2 }, { mynt: 500 }, { bank: 2 }, { mynt: 550, angra: 2 }, { mynt: 600 }, { bank: 2, blanda: 2, magnet: 2, angra: 2 }, { mynt: 650 }, { bank: 3 }, { lack: 1 },
];
const ALLA_LACKER = [
  { id: 'standard', namn: ['Classic', 'Klassisk'] },
  { id: 'rutig', namn: ['Checkers', 'Rutig'], stj: 60 },
  { id: 'blom', namn: ['Flower Line', 'Blomlinjen'], stationer: 1 },
  { id: 'stjarn', namn: ['Star Line', 'Stjärnlinjen'], stj: 180 },
  { id: 'guld', namn: ['Golden Bus', 'Guldbussen'], kop: 'linjekort' },
  { id: 'natt', namn: ['Night Bus', 'Nattbussen'], kop: 'lack_natt' },
  { id: 'regn', namn: ['Rainbow Bus', 'Regnbågsbussen'], kop: 'lack_regn' },
  // säsongspassets lackar: sista guldsteget, en per årstid (dec–feb, mar–maj, jun–aug, sep–nov)
  { id: 'vinter', namn: ['Winter Line', 'Vinterlinjen'], pass: true },
  { id: 'var', namn: ['Spring Line', 'Vårlinjen'], pass: true },
  { id: 'sommar', namn: ['Summer Line', 'Sommarlinjen'], pass: true },
  { id: 'host', namn: ['Autumn Line', 'Höstlinjen'], pass: true },
];
// butikens ordning: erbjudandet överst, sedan det bästa köpet, paketen och mynten sist (K24), lackeringarna allra sist
export const LACKER = INNEHALL ? ALLA_LACKER : ALLA_LACKER.filter((L) => ['standard', 'guld'].includes(L.id));
if (!INNEHALL) for (const k of ['pass', 'lack_natt', 'lack_regn']) delete KOP[k];
export const KOP_ORDNING = ['start', 'pass', 'linjekort', 'vaska3', 'vaska2', 'vaska1', 'raddning', 'lack_natt', 'lack_regn'].filter((k) => KOP[k]);

export const VASKA1_MYNT = 1200;     // Myntväskans innehåll, även måttet för «(pris)» vid köp med mynt
export const LIV_MAX = 5;
export const LIV_MIN = 25;            // ett nytt liv var 25:e minut
export const LIV_PRIS = 250;          // fyll alla liv för mynt
export const BANK = 5;
export const BANK_MAX = 7;
export const FORTSATT_PRIS = 200;     // en bänkplats till för mynt när bänken är full
// hjälpmedlen: +Bänk, Blanda och Magnet. Pris i mynt när de är slut.
export const HJALP = {
  bank: { ikon: 'bank', namn: ['+SEAT', '+BÄNK'], pris: 150 },
  blanda: { ikon: 'blanda', namn: ['SHUFFLE', 'BLANDA'], pris: 120 },
  magnet: { ikon: 'magnet', namn: ['MAGNET', 'MAGNET'], pris: 180 },
  angra: { ikon: 'angra', namn: ['UNDO', 'ÅNGRA'], pris: 100 },
};
export const HJALPER = ['bank', 'blanda', 'magnet', ...(INNEHALL ? ['angra'] : [])];   // de som syns i spelet
export const START = { mynt: 200, bank: 1, blanda: 1, magnet: 1, angra: 1 };

// stationerna: fem byggen per stad, priset stiger med staden. Varje bygge betalas i steg och ger +5 % mynt från banorna när det är klart.
export const BYGGNAMN = {
  vantsal: { namn: ['Waiting Room', 'Väntsal'], text: ['Warm seats for the travellers', 'Varma platser åt resenärerna'] },
  kiosk: { namn: ['Kiosk', 'Kiosk'], text: ['Coffee and buns for the road', 'Kaffe och bullar till resan'] },
  klocka: { namn: ['Clock Tower', 'Klocktorn'], text: ['Every bus on time', 'Varje buss i tid'] },
  park: { namn: ['Little Park', 'Liten park'], text: ['A tree and a bench in the shade', 'Ett träd och en bänk i skuggan'] },
  perrong: { namn: ['Platform Roof', 'Perrongtak'], text: ['Dry feet while you wait', 'Torra fötter medan man väntar'] },
};
// stationens byggen i den ordning de byggs (s7: fem per stad)
export const BYGGEN = ['vantsal', 'kiosk', 'klocka', ...(INNEHALL ? ['park', 'perrong'] : [])];
// Den som spelade före 1.1.2 betalar aldrig mer än förut i städerna som redan var öppna (satt av spar.js, -1 = ny spelare).
let oppnaForr = -1;
export const sattOppnaForr = (stad) => { oppnaForr = stad; };
export const byggPris = (stad, k) => {
  const g = BYGG_GANGER[Math.min(BYGG_GANGER.length - 1, stad)], forr = Math.pow(1.55, stad);
  return Math.round([180, 320, 520, 400, 640][k] * (stad <= oppnaForr ? Math.min(g, forr) : g) / 10) * 10;
};
export const byggSteg = (stad, k) => Math.max(3, Math.min(12, Math.round(byggPris(stad, k) / BYGG_STEGPRIS[Math.min(BYGG_STEGPRIS.length - 1, stad)])));
// priset för nästa steg när n steg redan är betalda; alla steg ihop kostar exakt byggPris
export const stegPris = (stad, k, n = 0) => { const p = byggPris(stad, k), N = byggSteg(stad, k), del = (i) => Math.round((p * i) / N / 10) * 10; return n >= N - 1 ? p - del(N - 1) : del(n + 1) - del(n); };
export const BYGG_BONUS = 0.05;
// stjärnkistorna längs linjen (s3): bana 10, 20 och 30 i varje stad, öppnas med stadens stjärnor. Mynten växer med staden.
export const KISTOR = !INNEHALL ? [] : [
  { stj: 20, mynt: 300, bank: 1, blanda: 1 },
  { stj: 45, mynt: 600, bank: 1, magnet: 1, angra: 1 },
  { stj: 75, mynt: 1200, bank: 2, blanda: 2, magnet: 2, angra: 2, dekor: true },
];
export const STATION_GAVA = { bank: 2, blanda: 2, magnet: 2, angra: 2, mynt: 300 };   // när en stads station är färdig

// mynt för en klarad bana: grund efter bananummer, gånger stjärnorna, rusningsbanan dubbelt
export function myntFor(n, stjarnor, svar) {
  const grund = 20 + Math.min(50, Math.floor(n * 0.6));
  return Math.round(grund * [0, 0.6, 0.8, 1][stjarnor] * (svar ? 2 : 1));
}
// dagens gåva: sju kort, ett per dag man spelar. Svitens milstolpar ger extra (dag 3, 7, 14 och 30).
export const GAVOR = [
  { mynt: 80 }, { mynt: 120 }, { blanda: 1 }, { mynt: 200 },
  { mynt: 150, bank: 1, magnet: 1, overrask: true }, { mynt: 300 }, { mynt: 600, bank: 2, blanda: 1, magnet: 1, stor: true },
];
export const SVIT_GAVOR = { 3: { mynt: 300, blanda: 1 }, 7: { mynt: 700, bank: 1, magnet: 1 }, 14: { mynt: 1500, bank: 2, blanda: 2, magnet: 2, angra: 2 }, 30: { mynt: 4000, bank: 3, blanda: 3, magnet: 3, angra: 3 } };
export const DAGENS_MYNT = 150;      // dagens bana
export const RUSNING_MYNT = 100;     // varje bana i Rusningstimmen
