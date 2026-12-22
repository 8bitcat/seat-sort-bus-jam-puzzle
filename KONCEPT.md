# Seat Sort: Bus Jam Puzzle

*Färgpussel med bussar och passagerare* · koncept k-202612211546-3 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-22 10:08:40

> Led stadens resenärer till bussen med rätt färg innan väntbänken blir full, och bygg upp en busslinje genom mysiga pixelstäder.

Busstorget i Lindby är fullt av resenärer i färgglada mössor och alla vill hem. Du är stationsvärd och ser till att varje resenär kommer på rätt buss, i rätt ordning, utan att bänken blir full. Varje klar stad förlänger busslinjen till en ny ort med nya bussar och nya hinder.

## Namn och sökord
Undertitel: **Color Sort & Traffic Jam Game**. Hette tidigare Bus Escape: Color Jam Puzzle. «Seat Sort: Bus Jam Puzzle» innehåller sökordet «seat sort»: de tio första träffarna i App Store har 146 k betyg tillsammans, och 0 av dem har över 100 000. Det ger 55 poäng, mot 43 för «Bus Puzzle: Pixel Depot».

Sökord: bus jam, bus escape, color puzzle, traffic puzzle, bus puzzle, color sort, seat sort, parking jam

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 4, målgrupp 3, sticker ut 5, bygga 5 = **17** – Ett torg sett uppifrån med många små resenärer och bussar i tydliga färger passar pixelstilen, och kit.js ritar figurerna snabbt i kod, medan alla i topp 10 ser likadana ut med blank 3D.
- vektor/platt: genre 4, målgrupp 4, sticker ut 3, bygga 5 = **16** – Rena platta former gör färgerna lätta att se och går snabbt att bygga, men platt stil syns redan ofta bland sorteringsspel och ger ingen egen känsla.
- low poly: genre 4, målgrupp 5, sticker ut 1, bygga 2 = **12** – Målgruppen känner igen den här stilen från Seat Jam 3D och Car Jam, men just därför försvinner spelet bland dem, och varje buss och resenär blir en egen Blender-modell.

## Så spelas det
- En röd buss rullar in till hållplatsen med tre tomma säten.
- Du trycker på en resenär i röd mössa som har fri väg ut från torget.
- Resenären går till bussen och sätter sig, och när bussen är full kör den iväg.
- En resenär med fel färg får vänta på bänken (fem platser).
- Nästa buss har en annan färg, och du planerar vilka som ska ut först.
- Torget töms och banan är klar, med stjärnor och mynt.
- Mynten bygger nästa hållplats på busslinjen och en ny stad öppnas.

## Kärnloop
- Se vilken färg bussen har
- Tryck fram rätt resenärer från torget
- Bussen fylls och kör, och nästa kommer
- Töm torget, få mynt och bygg nästa hållplats

## Huvudskärmen (skiss)
```
NIVA 24      *320     L5
[BUSS ROD: o o _]  -->
[NASTA: BLA]
BANK: [b][r][ ][ ][ ]
+------------------------+
| r r b . g g y          |
| r b b g g y y          |
| . b r r y g b          |
| g g . r b y r          |
| y . g b b r g          |
+------------------------+
[+BANK] [BLANDA] [MAGNET]
[KARTA]   [SPELA]   [BUTIK]
```

## Progression
Busslinjen går genom 8 städer (Lindby, Hamnstad, Snöberg, Marknadsby …) med 30 banor var. Varje stad har ett nytt hinder: låsta grindar, resenärer med paraply som tar två säten, dubbeldäckare och tunnlar. På kartan syns nästa hållplats, och mynt från banorna bygger stationen där (väntsal, kiosk, klocktorn).

## Skäl att komma tillbaka
- Liv som fylls på medan man är borta, och en förlåtande streak med gåvor
- Dagens bana: samma för alla, med delningsbild som visar stjärnorna
- Veckohändelsen Rusningstimmen, en kedja av banor med en stationsdekor som pris

## Notiser
- Lokal: «Alla fem liv är fulla – resenärerna i Hamnstad väntar!»
- Lokal: «Dagens bana i Lindby är öppen»
- Server: «Johan klarade just bana 48 – han är två hållplatser före dig»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): De första 30 sekunderna rullar en röd buss in. Spelaren trycker på tre resenärer i röda mössor, ser dem gå ombord och bussen tutar och kör iväg. Torget töms på under en minut och första stjärnan lyser.

**Loopen** (kärnloopen och varför man spelar en runda till): Se färgen, tryck fram rätt resenärer och planera så att bänken inte blir full. Banorna tar 1–2 minuter, och slutar en bana med en resenär kvar vill man direkt försöka igen. Kartan visar alltid hur nära nästa hållplats är.

**Återkomsten** (varför man kommer tillbaka i morgon): Liven fylls på medan spelaren är borta, dagens bana är samma för alla och går att dela, och streaken ger gåvor dag 3, 7, 14 och 30. Rusningstimmen kommer varje helg med en ny stationsdekor.

**Så tjänar vi pengar** (köpen, priserna och modellen): Köp i appen utan annonser: Räddningspaket 12 kr, Startpaket 19 kr, Myntväska 29/59/119 kr och Linjekortet 99 kr. Från version 1.1 kommer ett säsongspass för månadens händelse (39 kr).

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Det starkaste ögonblicket är när bänken blir full och det bara finns några resenärer kvar. Då erbjuds Räddningspaketet för 12 kr. Linjekortet visas när liven har tagit slut för andra gången samma dag, och Myntväskan när en ny hållplats syns på kartan men fattas lite.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Köpen ger fler försök och lite hjälp, aldrig nya banor som andra inte kan spela. Alla städer öppnas genom att klara banor, och stjärnorna och topplistan räknar bara banor som klarats utan Räddningspaket.

## Så får vi folk att betala
Gratis och utan annonser. Spelaren köper hjälp (extra bänkplats, blanda, magnet) och fler liv när en svår bana nästan är klar, och allt-i-ett-kortet tar bort väntan helt. Alla banor går att klara utan att betala.

- Startpaket (19 kr): 1 000 mynt, 3 av varje hjälp och 1 timme obegränsade liv – erbjuds: En gång efter första klara staden, från session 3, och erbjudandet gäller 72 timmar
- Räddningspaket (12 kr): +1 bänkplats och fortsätt banan där du var – erbjuds: Direkt när bänken blir full och det finns färre än 6 resenärer kvar
- Myntväska (29 kr / 59 kr / 119 kr): 1 200 / 3 000 / 8 000 mynt till hjälp och hållplatser – erbjuds: I butiken, med märket «Bäst värde» på den största
- Linjekortet (99 kr): Allt-i-ett: obegränsade liv för alltid, 3 gratis hjälp om dagen och guldbussen som kosmetika – erbjuds: I butiken och när liven tagit slut för andra gången samma dag

Första erbjudandet: Räddningspaketet kan visas från första dagen vid en nära förlust (bara en gång per bana). Startpaketet visas från session 3, efter första klara staden.. Inga annonser och ingen spårning. Varje bana går att klara utan hjälp och liven fylls på av sig själva, så köpen sparar bara tid och försök.

## Stil
Grafikstil: **pixel** – Alla tio stora spel för «seat sort» är blanka 3D-spel, så varma pixelstäder sticker ut direkt och passar ändå ett färgpussel sett uppifrån med många små figurer. Pixel är dessutom snabbast att bygga med kit.js och Drömgårdens färdiga figurer, och därför vinner den på total poäng (17) före vektor (16) och low poly (12). (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Drömgården-stilen sedd uppifrån snett: ett kullerstenstorg med lyktstolpar och blomlådor, resenärer med färgade mössor och små väskor, bussar i rött, blått, gult, grönt och lila med runda framlyktor och en chaufför som vinkar. Bänken är en träbänk under ett tak. På kartan ritas busslinjen som en slingrande väg genom små pixelstäder med en snöstad och en hamnstad. Menyerna ser ut som bussbiljetter och tidtabeller.

Palett: #2a1c1e, #a0683f, #fbeed2, #f2b53a, #d9503f

## Ljud
Lokal ACE-Step: glad ukulele och klockspel i 100 BPM som blir snabbare under Rusningstimmen. Stable Audio: fotsteg på sten, bussdörr som pyser, tuta när bussen kör och ett glatt pling när torget är tomt. Orpheus: chauffören säger «Alla ombord!».

## Motor
Car Parking Puzzle: Unblock (rutnät, banor i JSON, banredigerare och fordon i Drömgården-stilen) med en ny bangenerator som kontrollerar att varje bana går att klara. Kartan och hållplatsbygget tas från tycoonmotorn i Pixel Pizza.

## Konkurrensen i App Store (–)


## Risker
- Kan äta spelare från Car Parking Puzzle, så den får ett eget formspråk (resenärer, städer) och länkas i «Fler spel»
- «bus jam» används som speltitel av andra, så sökordet måste prövas i keywordsfältet och inte stå i namnet om Apple invänder
- Genren är full av stora utgivare med reklambudget, och utan Apple Ads måste ikonen och produktsidan bära sökningen

## Varför
Busspussel är ett av de mest sökta pusselformaten 2025–2026, och banorna är korta, lätta att förstå och har en naturlig nära-förlust där köpet passar. Motorn finns redan och pixelstilen skiljer ut spelet från alla 3D-kloner.

Konceptsidan med bilder: tornet → Studio → Öppna sidan
