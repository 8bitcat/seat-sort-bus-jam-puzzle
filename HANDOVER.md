# Överlämning – Seat Sort: Pixel Bus Jam (2026-12-22)

## Läget nu
- **Väntar hos Apple:** 1.0 bygge 4 är inskickat (inskick 974ec6f7, AFTER_APPROVAL) med 6 köp. Status: WAITING_FOR_REVIEW. Rör inte inskicket.
- **TestFlight:** bygge 6 (1.0) är VALID och IN_BETA_TESTING, och Carl står som INSTALLED (`asc-testflight.mjs` kört).
- **Inget pågår:** inget jobb i byggkön eller på grafikkortet och inga bakgrundsskal.
- **Repo:** master är pushat. Senaste commit 9dbf3da.

## Klart (rapportens förslag, 28/29)
Alla förslag Carl valde i apprapporten är byggda i den ordning han valde (u1–u5, m3, m4, m7, m9, a1, a2, a3, a5, a7, a10, a12, s1–s7, p1–p4, p6). Varje del har en commit med `[id]` i rubriken och en rad i BESLUT.md. Framsteget är markerat i tornet (`framsteg.mjs --rapport seat-sort-bus-jam-puzzle`).

## Väntar – och på vad
1. **På att 1.0 blir godkänd (Apple), skicka in de nya köpen** med nästa inskick (1.0.1 eller nästa version):
   - `lack_natt` (6850679485, $0.99)
   - `lack_regn` (6850680065, $1.99)
   - `pass` / Guldpasset (6850701835, $3.99, förbrukningsköp)

   Alla tre har 15 språk, 174 länder utan Kina, pris och granskningsbild. Lägg dem som `inAppPurchaseVersion` i samma reviewSubmission som appversionen.
2. **På att 1.0 blir godkänd (Apple), uppdatera granskningsanteckningen:** kör `node app/tools/asc-iap.mjs not "<REVIEW ur app/tools/asc-iap.mjs>"`.
   - Den nya texten säger att Startpaketet kommer efter bana 12 och beskriver Guldpasset.
   - Den gick inte att ändra medan köpen var WAITING_FOR_REVIEW.
3. **På att appen är READY_FOR_SALE (Apple), bygg p5:**
   - Ett PPO-test där torget och bussen är första bilden, mot kartan över busslinjen.
   - Ett In-App Event för Rusningstimmen.

   p5 står som `--vantar` i framsteg.
4. **Efter godkännandet, släpp ändringarna:** bygge 6:s ändringar (s3–s7, p2–p4, p6) går ut som självuppdatering där det går. De nya köpen och reglerna kräver ett nytt bygge i nästa version. Skicka en klart-notis per släppt del.

## Nästa steg när jag väcks
1. Kör `node app/tools/asc-app.mjs` och kolla versionsläget.
2. Är 1.0 READY_FOR_SALE: gör punkterna 1, 2 och 4 i «Väntar», och skicka in 1.0.1 med bygge 6 eller ett nyare bygge plus de tre köpen, utan att fråga.
3. Gör sedan p5. Avsluta med `framsteg.mjs --rapport seat-sort-bus-jam-puzzle --klar p5`.
4. Avvisar Apple 1.0: läs avvisningen, rätta och skicka in igen.

## Öppna frågor
Inga. Rekommenderade val står i BESLUT.md:
- Guldpasset är ett förbrukningsköp och inget abonnemang.
- Guldpasset kostar $3.99.
- VIP håller sista platsen och ger alltså inget nytt sätt att förlora.

## Bevis
- **Beslut:** BESLUT.md, med en rad per del och bygge.
- **Provkörning:** `node tools/prov.mjs sv` gav `FEL []` efter varje commit.
- **Playwright-skript och skärmbilder:** scratchpaden (`st5`, `p2`, `p3`, `p4`, `p6` `.mjs`/`.png`). Biblioteket ligger i `D:\GamesProjects\kontrolltorn\app\rapporter\_verktyg\seatsort\lib.mjs`.
- **Bygglogg:** `bygg-1.0.log` (bygge 6 VALID 13:44:52).
- **Granskningsbilder:** `app/store/iap/lack.jpg` och `app/store/iap/pass.jpg`.
- **Minne:** `~/.claude/projects/C--GamesProjects-seat-sort-bus-jam-puzzle/memory/project_efter-1-0-godkand.md`.
