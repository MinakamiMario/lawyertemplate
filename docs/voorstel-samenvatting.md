# Voorstel — Intake-automatisering advocatenkantoor

**Aan:** [Naam advocaat]
**Van:** Oussama
**Datum:** 19 april 2026
**Kenmerk:** Intake-automatisering v1.0

---

## Aanleiding

De huidige telefonische intake kost u structureel tijd aan werkzaamheden die goed te standaardiseren zijn: triage, inkomenstoets, documenten opvragen, afspraken inplannen, relatie en dossier opvoeren in KLEOS en opdrachtbevestiging versturen. Dit voorstel beschrijft een oplossing die dit proces grotendeels automatiseert via WhatsApp — het kanaal waar uw doelgroep al aanwezig is — zonder dat uw juridische rol of eindverantwoordelijkheid verandert.

## Voorstel op hoofdlijnen

Een WhatsApp-bot die binnenkomende cliënten door een gestructureerde intake leidt:

1. **Triage** op basis van uw criteria per rechtsgebied
2. **Indicatie toevoeging** aan de hand van inkomen en vermogen
3. **Documentverzameling** met automatische controle op volledigheid
4. **Afspraakinplanning** direct in uw agenda
5. **Gestructureerde samenvatting** naar u als er een nieuwe aanvraag binnen is
6. **Automatische dossieraanmaak** in KLEOS zodra u de zaak aanneemt
7. **Opdrachtbevestiging** gegenereerd uit uw bestaande templates

U beslist over aanname en inhoud. De bot verricht geen juridisch werk, geeft geen advies, en bevat in elke stap een `typ MENS`-optie zodat cliënten altijd bij u terecht kunnen.

## Wat levert het op

- **Minder telefonische triage** — naar schatting 60-70% van de intake-tijd verschuift naar de bot
- **Snellere doorlooptijd** van aanmelding naar afspraak, gemiddeld van dagen naar uren
- **Minder administratieve stappen** na aanname — KLEOS-invoer van handmatig (~15 min) naar automatisch
- **Toegankelijker voor de doelgroep** — oudere en anderstalige cliënten kunnen in hun eigen taal en in hun eigen tempo aanmelden
- **Consistente dossieropbouw** — geen vergeten documenten of stappen

## Aanpak in vier fases

| Fase | Wat | Weken |
|---|---|---|
| 0 | Voorbereiding: intakesessie, flow vaststellen, accounts opzetten | Week 1 |
| 1 | MVP-bot live (zonder KLEOS): triage, afspraak, bevestiging, pilot met 5 cliënten | Week 2-5 |
| 2 | KLEOS-integratie: relatie, dossier, documenten, opdrachtbevestiging | Week 6-7 |
| 3 | Optimalisatie: meertaligheid, betalingen, dashboard, RvR-onderzoek | Week 8-13 |

Fase 1 en 2 zijn zo opgebouwd dat u na zes tot zeven weken operationeel bent. Fase 3 is scope-afhankelijk en kan gespreid worden op basis van ervaringen uit de pilot.

## Wat ik van u nodig heb

Voor de start (ongeveer één sessie van twee uur plus voorwerk):

- Invullen van het klant-intake-document (bijlage A)
- Bestaande opdrachtbevestigingen en algemene voorwaarden
- KvK-gegevens voor Meta-verificatie van het WhatsApp-nummer
- Besluit: bestaand of nieuw zakelijk WhatsApp-nummer
- Beschikbaarheid voor een wekelijks validatie-moment van één uur tijdens het project

## Voorinvesteringen die nu al kunnen starten

Drie zaken hebben een lange doorlooptijd en lopen parallel aan het bouwwerk:

1. **Meta WhatsApp Business-verificatie** — 2 tot 4 weken bij Meta
2. **KLEOS API-credentials bij Wolters Kluwer** — momenteel in aanvraag
3. **Verwerkersovereenkomst** — wordt tegelijk met fase 0 opgesteld

Geen van deze blokkeert de start; Fase 1 kan in een sandbox-omgeving beginnen zodra u akkoord geeft.

## Risico's en hoe we die afdekken

- **Meta-verificatie duurt langer dan verwacht** — we bouwen tijdelijk in een testomgeving door, zonder tijdverlies
- **KLEOS-credentials vertragen** — MVP functioneert volledig zonder KLEOS; u maakt in die periode zelf dossiers aan op basis van de gestructureerde samenvatting die u van de bot ontvangt
- **Doelgroep vindt bot lastig** — elke stap heeft een `typ MENS`-escape; de bot is een aanvulling op uw telefonische bereikbaarheid, geen vervanging
- **AVG-compliance** — data wordt opgeslagen in Nederland (Hetzner) via Supabase met encryptie; retentiebeleid van 30 dagen voor niet-aangenomen intakes; verwerkersovereenkomst voor aanvang getekend

## Geschatte vaste lasten na oplevering

- Hosting VPS: circa 5 tot 10 euro per maand
- Database en storage: binnen Supabase free tier voor dit volume
- WhatsApp Cloud API: gratis tot 1000 serviceberichten per maand
- Totaal: circa 15 tot 25 euro per maand

## Bijlagen (ter detaillering)

1. **Klant-intake-document** — volledige vragenlijst + per-rechtsgebied-template
2. **Bot-flowchart-concept** — zeven diagrammen van helikopterview tot fallback-routes
3. **Projectplanning** — dag-voor-dag indeling met mijlpalen en afhankelijkheden

## Volgende stap

Indien u akkoord bent op hoofdlijnen, stel ik voor:

1. Deze week: u leest de bijlagen en noteert vragen
2. Volgende week: intake-sessie van twee uur waarin we het klant-intake-document samen doorlopen
3. Aansluitend: start Fase 0, parallel aan aanvraag WhatsApp-verificatie

Graag hoor ik uw reactie op dit voorstel en plannen we een moment voor de intake-sessie.

Met vriendelijke groet,

Oussama

---

*Dit voorstel is geldig tot 19 mei 2026. Tijdlijnen en uurraming zijn indicatief op basis van huidige scope en standaardvoortgang.*
