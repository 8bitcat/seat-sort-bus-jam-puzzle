# Överlämning – Seat Sort: Pixel Bus Jam (2026-12-23 kl. 12:15)

## Läget nu
- **Ute i App Store:** 1.0 (bygge 4), godkänd. 6 köp är godkända.
- **Självuppdatering 1.0.1 är ute** sedan 09:01: den omritade grafiken och rapportens förbättringar, utan nytt innehåll. Paketet på webben är hämtat, kontrollerat och provkört.
- **Väntar hos Apple:** 1.1 bygge 9, inskick `d0dcb8c1-6798-40ab-ad60-db12536331ca`, AFTER_APPROVAL. Ny appikon, nya bilder och texter på 15 språk och tre nya köp: `pass` ($3.99), `lack_natt` ($0.99) och `lack_regn` ($1.99). Rör inte inskicket.
- **TestFlight:** 1.1 (9), IN_BETA_TESTING, Carl INSTALLED.
- **Inget pågår** i byggkön.

## Nytt innehåll är spärrat i självuppdateringen
`INNEHALL` i `js/config.js` styr Ångra, stjärnkistorna, veckans lista, lackarna, is/par/VIP, byggena park och perrongtak och säsongspasset.
- `tools/slapp.mjs` läser vilken version som är ute. Är det 1.0 packas uppdateringen utan innehållet, annars med.
- Appbygget har alltid innehållet. `VERSION` är 1.1.0 i appen, så 1.0.1 skriver aldrig över den.
- Prov: `ROT=<uppackat paket> node tools/prov-innehall.mjs sv 390 844`. `MED=1` visar det nya.

## Nästa steg när jag väcks
1. `node app/tools/asc-app.mjs lage` (ett anrop) visar versionerna.
2. **1.1 godkänd:** skicka en klart-notis. Nästa självuppdatering ska heta minst 1.1.1.
3. **1.1 avvisad:** läs avvisningen, rätta och skicka in igen. Blir något klart under granskningen: nytt TestFlight-bygge 1.1 (10), ingen självuppdatering.
4. **p5 (efter 1.1):**
   - PPO-test med torget och bussen som första bild, mot kartan.
   - In-App Event för Rusningstimmen: Apple avslår händelser som återkommer (APPLE-FEL.md, 2.3.13). Gör den bara om den får något nytt.

## Kända brister
- **Servernotiser fungerar troligen inte på iPhone:** bygget saknar `aps-environment` i signaturen (gäller även 1.0). Lägg nyckeln i entitlements i nästa bygge och prova på telefon. Påminnelserna som appen själv schemalägger berörs inte.
- Granskningsanteckningen på de sex godkända köpen är inte ändrad, så att de inte hamnar i ny granskning. Den nya texten står i 1.1:s anteckning.

## Bra att veta
- **Apples timkvot** delas av alla spel: `node app/tools/asc-app.mjs kvot`. Alla bilder kostar ungefär 1 200 anrop.
- **Bakgrundsjobb stoppas efter 2 timmar**, även när de väntar i byggkön. Starta om med `jobb.mjs släpp <jobb>` och `kor`.
- Kör `jobb.mjs kor … wsl.exe … /mnt/d/…` med `MSYS_NO_PATHCONV=1` i Git Bash.
- App Store-bilderna och ikonen byttes 23 dec, så siffror före och efter går inte att jämföra rakt av.

## Öppna frågor
Inga. Besluten står i BESLUT.md.
