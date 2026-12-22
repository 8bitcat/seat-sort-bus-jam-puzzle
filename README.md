# Seat Sort: Pixel Bus Jam

Färgpussel med bussar och resenärer i Drömgården-stilen. iPhone och iPad (Capacitor), 15 språk.
App Store: Apple ID 6850595503, bundle `io.eightbitcat.seatsortbusjam`. Koncept: `KONCEPT.md`. Beslut: `BESLUT.md`.

## Spelet
- `js/pussel.js` – reglerna (torget, bänken, bussarna, grindar, luvor, tunnlar), lösaren och tipset.
- `js/banor.js` – 8 städer × 30 banor, dagens bana och Rusningstimmen. Varje bana genereras ur ett frö och provas av lösaren.
- `js/spel.js` – en bana på skärmen: gångarna, bussarna, hjälpmedlen, stjärnor och mynt.
- `js/main.js` – kartan, stationen, butiken och alla rutor. `js/guide.js` – Molly (grundregel 1c).
- `js/gfx/` – all grafik ritad i kod med `js/kit.js` (Drömgården). `js/ljud.js` – syntljud och musik.
- `js/i18n/<kod>.js` – översättningarna (nyckel = engelskan). `node tools/i18n.mjs ut|koll`, nya texter: `node tools/i18n-lagg.mjs <fil>`.

## Prova
- `node tools/serve.mjs` och öppna sidan, eller `node tools/prov.mjs [språk] [bredd höjd]` (genomspelning, skärmbilder i `shots/`).
- App Store-bilder: `node tools/storebilder.mjs alla` (+ `iap` för granskningsbilden). Ikon: `node tools/ikon.mjs`.

## Släppa
- Bygge hemma: byggkön (`D:\GamesProjects\_lock\BYGGKO.md`), `ios-linux/kor-bygg.sh <version>` via `jobb.mjs kor`.
- App Store Connect: `app/tools/asc-app.mjs` (info, version, bilder, granskning, pris, bygge, skicka), `asc-iap.mjs allt`, `asc-testflight.mjs`.
- Webben (integritet, support, version.json): GitHub Pages i `8bitcat/seat-sort-bus-jam-puzzle`, push med `bash tools/push.sh`.
- Servern (vänner och push): `server/`, `bash tools/server-deploy.sh` → seatsort.8bitcat.io.
