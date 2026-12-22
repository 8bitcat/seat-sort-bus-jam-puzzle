# Överlämning – Seat Sort: Pixel Bus Jam (2026-12-22)

## Läget nu
- **Väntar hos Apple:** 1.0 bygge 4 är inskickat (inskick 974ec6f7, AFTER_APPROVAL) med 6 köp. Status: WAITING_FOR_REVIEW. Rör inte inskicket.
- **TestFlight:** bygge 8 (1.0) med den omritade grafiken (bygge 7 är samma utan iPad-skalan). VALID, IN_BETA_TESTING och INSTALLED hos Carl.
- **Omritningen är klar:** all grafik är omritad i kod, på grenen `omritning` som är mergad till master. Före och efter:
  https://kingensdator.taildec823.ts.net/rapport/seat-sort-bus-jam-puzzle-omritning/
- **Kontrollerat 22 dec kl. 22:24:** 1.0 är fortfarande WAITING_FOR_REVIEW. Byggjobben job-000448 (bygge 7) och job-000451 (bygge 8) är klara och kräver inget mer.
- **Inget pågår:** inget jobb i byggkön och inga bakgrundsskal.
- **Repo:** master är pushat.

## Nya bilder och ny appikon – skickas in i 1.0.1
Appikonen och App Store-bilderna i 1.0 visar den gamla grafiken. De går inte att byta medan 1.0 granskas.
**Så fort 1.0 är godkänd skapas 1.0.1 och skickas in direkt, utan att fråga**, med:
- ett nytt bygge (den nya ikonen ligger redan i `assets/ui/appicon.png` och Xcode-katalogen),
- de nya skärmbilderna i `app/store/skarmbilder/` (15 språk, iPhone och iPad, 6 bilder var). Görs om med `node tools/storebilder.mjs <språk>`,
- den nya granskningsbilden `app/store/iap/granskning.jpg`,
- de tre nya köpen (punkt 1 i «Väntar»).

**Självuppdateringen** med omritningen släpps med `node tools/slapp.mjs 1.0.1 "Omritad grafik"` när 1.0 är ute.
Skriptet stoppar sig självt medan en version granskas. `--prova` provbygger paketet utan att publicera.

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
4. **Efter godkännandet, släpp ändringarna:** bygge 6:s ändringar (s3–s7, p2–p4, p6) och omritningen går ut som självuppdatering med `tools/slapp.mjs`. De nya köpen och reglerna kräver ett nytt bygge i nästa version. Skicka en klart-notis per släppt del.

## Nästa steg när jag väcks
1. Kör `node app/tools/asc-app.mjs` och kolla versionsläget.
2. Är 1.0 READY_FOR_SALE: gör punkterna 1, 2 och 4 i «Väntar», och skicka in 1.0.1 med ett nytt bygge, den nya ikonen, de nya skärmbilderna och de tre köpen, utan att fråga.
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
- **Bygglogg:** `bygg-1.0.log` (bygge 8 VALID, inskickskoll 0 fel).
- **Fälla:** kör `jobb.mjs kor … wsl.exe … /mnt/d/…` med `MSYS_NO_PATHCONV=1` i Git Bash, annars görs sökvägen om och bygget startar aldrig.
- **Granskningsbilder:** `app/store/iap/lack.jpg` och `app/store/iap/pass.jpg`.
- **Minne:** `~/.claude/projects/C--GamesProjects-seat-sort-bus-jam-puzzle/memory/project_efter-1-0-godkand.md`.
