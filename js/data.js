// Spelets siffror: köpen, garagets uppgraderingar, belöningarna och priserna i mynt.
// Köpen följer betalplanen i KONCEPT.md (priserna i USD-nivåer, Apple räknar om till kronor). Parkeringskungen ligger på
// 19,99 USD i stället för konceptets 119 kr, så att prisstegen når upp till ≥ 19,99 (grundregel G3).
export const KOP = {
  bogser: { usd: '$0.99', forbruk: true, ikon: 'bogsera', namn: ['Tow Pack', 'Bogserpaket'], text: ['5 tow trucks that lift away any car', '5 bogseringar som lyfter bort valfri bil'] },
  start: { usd: '$1.99', ikon: 'garage', namn: ['New Garage', 'Nya garaget'], text: ['3 tows, 3 undos, 1,000 coins and a yellow taxi', '3 bogseringar, 3 ångra, 1 000 mynt och en gul taxi'], erbjudande: true },
  veteran: { usd: '$2.99', ikon: 'veteran', namn: ['Vintage Cars', 'Veteranbilar'], text: ['Every car becomes a vintage car with its own horn', 'Alla bilar blir veteranbilar med eget tut'] },
  kista: { usd: '$4.99', forbruk: true, ikon: 'kista', namn: ['Coin Chest', 'Myntkista'], text: ['6,000 coins for your garage', '6 000 mynt till garaget'] },
  nyckel: { usd: '$5.99', ikon: 'nyckel', namn: ['Golden Key', 'Guldnyckeln'], text: ['Unlimited undo and double coins forever', 'Obegränsat ångra och dubbla mynt för alltid'], popular: true },
  kung: { usd: '$19.99', ikon: 'krona', namn: ['Parking King', 'Parkeringskungen'], text: ['Everything: vintage cars, the Golden Key, 20 tows and 10,000 coins', 'Allt: veteranbilar, Guldnyckeln, 20 bogseringar och 10 000 mynt'], allt: true },
};
export const KOP_ORDNING = ['kung', 'nyckel', 'kista', 'veteran', 'start', 'bogser'];

// garaget: din egen parkering i stan. Varje uppgradering höjer parkeringsavgifterna per timme.
// krav = gatan som måste vara upplåst (0 Strandvägen … 4 Bergsvägen)
export const UPP = [
  { id: 'linjer', namn: ['Fresh Lines', 'Nya linjer'], text: ['Bright painted bays', 'Nymålade rutor'], pris: [120, 350, 800], timme: 12, krav: 0 },
  { id: 'blommor', namn: ['Flower Boxes', 'Blomlådor'], text: ['Drivers love a pretty car park', 'Bilisterna älskar en fin parkering'], pris: [250, 600, 1300], timme: 16, krav: 0 },
  { id: 'lyktor', namn: ['Street Lamps', 'Lyktstolpar'], text: ['Open in the evening too', 'Öppet på kvällen också'], pris: [450, 1000, 2200], timme: 22, krav: 1 },
  { id: 'automat', namn: ['Ticket Machine', 'Biljettautomat'], text: ['Faster tickets, more fees', 'Snabbare biljetter, mer avgifter'], pris: [900, 2600], timme: 45, krav: 1 },
  { id: 'kiosk', namn: ['Ice Cream Kiosk', 'Glasskiosk'], text: ['Gus sells ice cream to the drivers', 'Gus säljer glass till bilisterna'], pris: [1800, 4500], timme: 70, krav: 2 },
  { id: 'laddare', namn: ['Chargers', 'Laddstolpar'], text: ['Electric cars park here now', 'Elbilarna parkerar här nu'], pris: [3200, 7000], timme: 95, krav: 3 },
  { id: 'tak', namn: ['Solar Roof', 'Solcellstak'], text: ['Shade for the cars and power for the chargers', 'Skugga åt bilarna och ström åt laddarna'], pris: [6000, 14000], timme: 140, krav: 4 },
];
export const BORTA_MAX_H = 8;       // garaget samlar avgifter i högst 8 timmar
export const FORTSATT_PRIS = 150;   // en krock till när alla tre är förbrukade
export const KROCKAR = 3;
export const START = { mynt: 150, bogser: 2, angra: 3 };

// mynt för en klarad bana: grund efter bananummer, gånger stjärnorna, bossbanan dubbelt
export function myntFor(n, stjarnor, boss) {
  const grund = 25 + Math.min(60, Math.floor(n * 0.9));
  return Math.round(grund * [0, 0.6, 0.8, 1][stjarnor] * (boss ? 2 : 1));
}
// dagens gåva: sju kort, ett per dag man spelar (dag 5 en överraskning, dag 7 störst)
export const GAVOR = [
  { mynt: 100 }, { mynt: 150 }, { bogser: 1 }, { mynt: 250 },
  { mynt: 200, bogser: 1, angra: 1, overrask: true }, { mynt: 400 }, { mynt: 800, bogser: 3, stor: true },
];
export const DAGENS_MYNT = 200;      // dagens stockning
export const VECKA_MYNT = 120;       // varje bana i veckans fordon
