# Klant-intake document — Intake-automatisering advocaat

**Doel van dit document:** In één sessie met de advocaat alle inhoudelijke, strategische en technische input verzamelen die nodig is om de bot te bouwen. Na invullen kan Fase 1 (MVP) direct starten.

**Werkwijze:** Loop dit document door in een gesprek van ~2 uur. Sommige onderdelen (Deel B en D) kunnen per mail nagestuurd worden als de advocaat tijd nodig heeft om ze uit te werken.

---

## Deel A — Strategische keuzes

### A1. Rechtsgebieden
- Welke rechtsgebieden behandelt het kantoor?
- Welke daarvan wil je via de bot laten binnenkomen? (bot-geschikt = duidelijke triage mogelijk)
- Welke wil je juist **uitsluiten** van de bot? (bv. strafrecht spoed, incasso waar telefoon beter werkt)
- Zijn er rechtsgebieden waarin je alleen cliënten aanneemt via doorverwijzing?

### A2. Meertaligheid
- Moet de bot werken in: **NL / AR / EN / FR**? (aankruisen)
- Welke taal is default als de cliënt niets zegt?
- Wie controleert vertalingen inhoudelijk? (juridische termen moeten kloppen)
- Kunnen intakevragen per taal licht afwijken of moeten ze 1:1 vertaald?

### A3. Wie bepaalt het rechtsgebied?
Twee opties:
- **Optie 1:** Cliënt kiest zelf uit een menu ("Waar gaat uw vraag over? 1. Familierecht 2. Arbeid ...")
- **Optie 2:** Bot stelt open vraag → advocaat bepaalt rechtsgebied bij telefonische intake

Aanbeveling: hybride — menu met optie "Weet ik niet / anders" die doorgaat naar vrije tekst.

**Beslissing klant:** ___

### A4. Budget tooling
- Wat is het acceptabele maandbedrag voor tooling? (indicatie mijnerzijds: €15-25/maand)
- Is er een éénmalig budget voor opzet beschikbaar?
- Zijn er bestaande tools/abonnementen die hergebruikt kunnen worden? (bv. Google Workspace, M365)

### A5. WhatsApp-nummer
- Bestaand kantoornummer koppelen, of nieuw zakelijk nummer?
- Zo bestaand: gebruikt advocaat dit nummer nu ook voor persoonlijk WhatsApp? (→ moet los zakelijk)
- Is het nummer al geverifieerd bij Meta Business?

### A6. Volumeverwachting
- Hoeveel intake-aanvragen per week gemiddeld nu?
- Piekmomenten? (bv. maandagochtend, na vakantie)
- Verwacht de advocaat groei na automatisering?

### A7. Beheer na oplevering
- Wil advocaat **zelf** aanpassingen kunnen doen (vragen toevoegen, templates wijzigen)?
- Of loopt dat via mij (onderhoudscontract)?
- Bij zelf-beheer: welk technisch comfortniveau? (bepaalt hoe ik n8n-flows opbouw)

### A8. Betalingsafhandeling €100 intake-fee
- Hoe gaat dit nu? (overboeking achteraf, tikkie, contant?)
- Moet betaling **vóór** intake-afspraak gedaan worden, of achteraf?
- Voorkeur voor betaalmethode: iDEAL-link (Mollie), Tikkie, factuur achteraf?
- Moet de bot de betaallink sturen, of doet advocaat dat handmatig?

---

## Deel B — Per rechtsgebied: intake-inhoud

> **Invullen per rechtsgebied uit A1.** Kopieer dit blok per rechtsgebied.

### Rechtsgebied: _______________

**B1. Triagevragen (volgorde = volgorde in bot)**
1.
2.
3.
4.
5.
(Inclusief antwoordopties bij meerkeuze, of "vrije tekst")

**B2. Uitsluitingscriteria** — wanneer neemt advocaat de zaak NIET aan?
- bv. "wederpartij is al bestaande cliënt"
- bv. "zaak dient al bij rechter zonder voorafgaand advies"

**B3. Urgentie-indicatoren** — wat betekent "spoed"?
- bv. "UHP-beschikking <7 dagen oud" → zelfde dag terugbellen

**B4. Benodigde documenten bij aanmelding**
- [ ] Kopie ID
- [ ] Inkomensverklaring / IB-60
- [ ] ...
(Welke zijn **verplicht** vs **optioneel** voor de intake?)

**B5. Gemiddelde doorlooptijd tot eerste afspraak**
- Standaard: ___ werkdagen
- Spoed: binnen ___ uur

**B6. Bijzonderheden**
- Vrije tekst voor context die relevant is

---

## Deel C — Toevoeging / RvR

### C1. Inkomensgrenzen
- Welke grenzen hanteert advocaat? (peiljaar N-2, tabellen RvR)
- Gebruikt advocaat eigen grenzen of exact RvR-tabellen?
- Update-moment: jaarlijks in januari automatisch?

### C2. Eigen bijdrage-tabellen
- Welke bedragen communiceert de bot? (RvR-tabel per inkomensschijf)
- Moet de bot eigen bijdrage **schatten** of alleen aangeven dat er een bijdrage is?

### C3. Directe weigerings-gronden voor toevoeging
- bv. rechtspersoon → geen toevoeging
- bv. vermogen >€X → geen toevoeging
- Complete lijst nodig

### C4. Wat stuurt de bot mee bij indiening RvR?
(Fase 2/3 vraag — alleen relevant als RvR ooit geautomatiseerd wordt)
- Welke documenten zijn minimaal nodig voor indiening?
- Welke velden moeten ingevuld worden in portaal?

---

## Deel D — Templates & berichten

### D1. WhatsApp-berichten (bot-output)
Per bericht-type een concept aanleveren of "doe jij een voorstel":
- Welkomstbericht
- Na triage: "dank, we nemen contact op binnen X"
- Bevestiging afspraak
- Herinnering afspraak (24u vooraf)
- Geweigerd wegens uitsluitingscriterium
- Geweigerd wegens conflicts check

### D2. Mail-bevestigingen
- Afspraak-bevestiging (inhoud + bijlages?)
- Opdrachtbevestiging **per rechtsgebied** — **huidige Word-templates aanleveren**
- Tuchtklacht-informatie / algemene voorwaarden — meesturen ja/nee?

### D3. Advocaat-notificatie (intern)
- Waar moet nieuwe aanvraag landen? (WhatsApp naar advocaat, mail, n8n dashboard?)
- Welke samenvatting wil advocaat zien? (voorstel: naam, rechtsgebied, spoed ja/nee, kernprobleem 1 zin, toevoeging mogelijk ja/nee/onbekend)

### D4. Tone of voice
- Formeel ("u") of informeel ("je")?
- Per taal anders? (NL formeel, AR formeel, FR formeel standaard — maar bevestigen)

---

## Deel E — Technische toegang

### E1. KLEOS
- Status aanvraag client_id/client_secret: ___
- Contactpersoon Wolters Kluwer: ___
- Bestaan er al API-gebruikers aangemaakt door kantoor?

### E2. Agenda
- Google Workspace of Microsoft 365?
- Welk account is de intake-agenda? (eigen advocaat of assistent?)
- Mag ik API-toegang krijgen via service account of OAuth?
- Welke tijdsloten zijn beschikbaar voor intakes? (bv. di/do 14:00-17:00)
- Buffertijd tussen afspraken: ___ min
- Duur standaard intake-afspraak: ___ min

### E3. Mail
- Van welk adres verstuurt de bot? (bv. intake@kantoor.nl)
- SMTP-gegevens beschikbaar of werk je via Google/M365?
- Is een apart "noreply"-adres gewenst of alles vanaf hoofdadres?

### E4. WhatsApp Business
- Meta Business Manager al aangemaakt? (zo niet: samen opzetten)
- KvK-inschrijving + bedrijfsadres bij de hand? (nodig voor verificatie)
- Green tick / officieel bedrijfsaccount gewenst? (duurt 2-4 weken extra)

### E5. Domein & hosting
- Bestaand domein beschikbaar voor webhooks? (bv. bot.kantoor.nl)
- Wie beheert DNS?

### E6. AVG / verwerkersovereenkomsten
- Is er een bestaande verwerkersovereenkomst-template van het kantoor?
- Moet ik als verwerker een VWO tekenen? (aanbeveling: ja)
- Retentiebeleid: hoe lang bewaren we niet-aangenomen intake-gegevens? (voorstel: 30 dagen, daarna hard delete)

---

## Deel F — Huidig werkproces (context-mapping)

> Doel: begrijpen wat de bot exact moet vervangen, zodat niets wegvalt.

### F1. Hoe gaat telefonische intake nu?
- Wie neemt op?
- Welke vragen stelt advocaat zelf?
- Hoe lang duurt gemiddeld gesprek?
- Waar worden gegevens genoteerd? (papier, KLEOS, los doc?)

### F2. Beslissingsmoment "aannemen ja/nee"
- Gebeurt dat tijdens telefoongesprek of erna?
- Conflicts check: hoe wordt die nu gedaan?
- Wie beslist bij twijfel?

### F3. Na aanname — huidige stappen
1. KLEOS-relatie aanmaken: ___ min
2. KLEOS-dossier aanmaken: ___ min
3. Opdrachtbevestiging opstellen + versturen: ___ min
4. Toevoeging aanvragen via RvR-portaal: ___ min
5. Agenda inplannen: ___ min

(Getallen bepalen ROI van automatisering per stap)

### F4. Frustraties / tijdvreters
- Wat vindt advocaat het vervelendst aan de huidige intake?
- Welke handelingen worden het vaakst vergeten?
- Wanneer haakt een cliënt nu af in het proces?

---

## Deel G — Go/No-Go criteria MVP

Wat moet de MVP **minimaal** doen om live te mogen? Vink af bij oplevering:

- [ ] Cliënt kan via WhatsApp een aanvraag starten
- [ ] Bot stelt triagevragen en herkent rechtsgebied
- [ ] Bot voert inkomens-indicatie uit
- [ ] Cliënt kan documenten uploaden
- [ ] Bot plant afspraak in agenda van advocaat
- [ ] Advocaat krijgt gestructureerde notificatie
- [ ] Cliënt krijgt bevestiging (WhatsApp + mail)
- [ ] Uitsluitingscriteria werken (zaak wordt netjes geweigerd)
- [ ] Data wordt AVG-conform opgeslagen (EU-region, encrypted)
- [ ] Fallback: als bot vastloopt, cliënt kan alsnog bellen

**Definitie "klaar voor pilot":** bovenstaande vinkjes + 5 testcliënten succesvol door flow heen.

---

## Vervolgstappen na dit document

1. **Klant vult in** (of samen doorlopen, ~2u)
2. **Ik verwerk tot:**
   - Beslissingsmatrix (alle keuzes op één A4)
   - Flowchart per rechtsgebied (visueel, klant-valideert)
   - Technische architectuur-schets
   - Projectplanning met exacte milestones + deadlines
3. **Klant-akkoord op bovenstaande → bouw start**

---

**Datum intake-sessie:** ___
**Aanwezig:** ___
**Volgende sessie (validatie flowcharts):** ___
