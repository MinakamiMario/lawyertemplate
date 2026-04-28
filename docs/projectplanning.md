# Projectplanning — Intake-automatisering advocaat

**Opgesteld:** 2026-04-18
**Startdatum project (T0):** afhankelijk van planning intake-sessie met advocaat
**Geschatte doorlooptijd tot MVP live:** 6-8 kalenderweken vanaf T0
**Geschatte doorlooptijd tot volledig opgeleverd (incl. KLEOS):** 10-13 kalenderweken vanaf T0

---

## Uitgangspunten planning

- **Werkdagen per week:** 4 dagen (buffer voor onvoorzien + andere werkzaamheden)
- **Kritiek pad:** WhatsApp Business-verificatie (2-4 wk doorlooptijd bij Meta) + KLEOS-credentials (onbekend, kan 1-4 wk duren)
- **Deze beide lopen parallel met bouwwerk** — daarom geen vertraging op MVP zolang we slim plannen
- **Klant-reviewmomenten:** 3 formele akkoord-punten (flow, MVP-demo, live-go)
- **Bufferdagen:** 20% ingebouwd per fase

---

## Overzicht fases

| Fase | Naam | Duur | Klant-akkoord na afloop |
|---|---|---|---|
| 0 | Voorbereiding & afstemming | Week 1 | Deliverable: gevalideerde flow + keuzes |
| 1 | MVP-bot (zonder KLEOS) | Week 2-5 | Deliverable: werkende bot in pilot |
| 2 | KLEOS-integratie | Week 6-7 | Deliverable: dossier-automatisering live |
| 3 | Optimalisatie & RvR-onderzoek | Week 8-13 | Deliverable: volledige oplevering |

---

## FASE 0 — Voorbereiding (Week 1)

### Doel
Alle inhoudelijke input + strategische beslissingen vastleggen zodat bouw ononderbroken kan doorgaan.

### Deliverables
- Ingevuld klant-intake-document
- Goedgekeurde flowchart per rechtsgebied
- Accounts + credentials opgezet
- Parallel-trajecten gestart (Meta, KLEOS)

### Dag-planning

| Dag | Activiteit | Eigenaar | Uren |
|---|---|---|---|
| D1 | Klant-intake sessie (Deel B+C+D+F doorlopen) | Samen met advocaat | 2u |
| D1 | Deel A + E vooraf sturen ter voorbereiding | Builder | 0,5u |
| D2 | Inhoudelijke input verwerken tot per-rechtsgebied flow | Builder | 4u |
| D2-3 | Flowcharts per rechtsgebied uitwerken | Builder | 4u |
| D3 | Validatie-sessie flowcharts met advocaat | Samen | 1u |
| D4 | VPS opzetten (Hetzner), domein configureren | Builder | 2u |
| D4 | Supabase project aanmaken (EU-region), schema design | Builder | 2u |
| D4 | n8n self-hosted installeren + SSL | Builder | 2u |
| D5 | Meta Business Manager opzetten + WhatsApp verificatie starten | Samen met advocaat | 1u |
| D5 | KLEOS-credentials status checken / escaleren | Builder | 0,5u |
| D5 | Verwerkersovereenkomst opstellen + tekenen | Samen | 1u |

**Totaal Fase 0:** ~20u verspreid over 5 werkdagen

### Afhankelijkheden klant
- Beschikbaarheid voor 2u intake + 1u validatie
- Aanlevering huidige opdrachtbevestigingen + algemene voorwaarden
- KvK-gegevens voor Meta-verificatie
- Beslissing WhatsApp-nummer (bestaand of nieuw)

### Klant-akkoord D5
**"Flow en keuzes definitief"** — advocaat tekent af op flowcharts, bot-teksten, keuzes uit intake-doc. Pas hierna start Fase 1.

### Parallel trajecten gestart
- Meta WhatsApp Business verificatie (2-4 wk doorlooptijd — loopt parallel)
- KLEOS-credentials (monitoren, escaleren bij uitblijven)

---

## FASE 1 — MVP-bot zonder KLEOS (Week 2-5)

### Doel
Volledig werkende intake-bot die triage, afspraakinplanning en bevestiging doet. Zonder KLEOS: advocaat krijgt samenvatting en maakt dossier nog handmatig aan.

### Deliverables
- Werkende bot op WhatsApp-nummer
- Data opgeslagen in Supabase, AVG-conform
- Afspraken ingepland in Google Calendar
- Bevestigingen per WhatsApp + mail
- Advocaat-notificatie-systeem
- Pilot-test met 5 echte cliënten

### Week 2 — Fundament (≈16u)

| Dag | Activiteit | Uren |
|---|---|---|
| D6 | Database-schema implementeren (cliënten, intakes, documenten, afspraken, statussen) | 3u |
| D6 | n8n-basis-workflows: webhook-ontvangst WhatsApp | 3u |
| D7 | Meta Cloud API koppelen aan n8n (als verificatie gereed) OF Twilio sandbox als tijdelijk | 3u |
| D7 | Status-machine cliënt-interactie: state per cliënt bijhouden | 3u |
| D8 | Taalkeuze + consent-flow implementeren | 2u |
| D8 | Basisberichten in NL implementeren (AR/EN/FR later) | 2u |
| D9 | Test end-to-end: eerste bericht → consent → gegevens → opslaan | 2u |

**Mijlpaal W2:** Bot ontvangt berichten en slaat consent + NAW op.

### Week 3 — Triage & conflicts (≈16u)

| Dag | Activiteit | Uren |
|---|---|---|
| D10 | Rechtsgebied-menu implementeren | 2u |
| D10 | Conflicts check: lookup tegen bestaande-wederpartijen-lijst | 3u |
| D11 | Triage-flow rechtsgebied 1 implementeren (gekozen bij intake) | 4u |
| D11 | Uitsluitingscriteria + exit-flows | 2u |
| D12 | Triage-flow rechtsgebied 2 | 3u |
| D12 | Triage-flow rechtsgebied 3 | 2u |
| D13 | Fallback `typ MENS` in elke stap integreren | 2u |
| D13 | Testen per rechtsgebied, edge cases | 2u |

**Mijlpaal W3:** Volledige triage werkt per rechtsgebied.

### Week 4 — RvR + Documenten + Agenda (≈16u)

| Dag | Activiteit | Uren |
|---|---|---|
| D14 | RvR-toets flow: inkomen/vermogen, beslisboom | 3u |
| D14 | Tabel eigen bijdragen + dynamische berichten | 2u |
| D15 | Document-upload via WhatsApp media-berichten | 3u |
| D15 | Validatie "alle verplichte docs aanwezig" per rechtsgebied | 2u |
| D16 | Google Calendar integratie: beschikbare slots ophalen | 3u |
| D16 | Afspraak boeken + calendar-event creëren | 2u |
| D17 | Herinneringslogica 24u + 48u + 72u | 2u |
| D17 | Afsluitings-state: "ingepland" / "afgehaakt" / "geweigerd" | 2u |

**Mijlpaal W4:** Cliënt kan van eerste bericht tot geboekte afspraak met docs.

### Week 5 — Bevestigingen, notificaties, pilot (≈16u)

| Dag | Activiteit | Uren |
|---|---|---|
| D18 | Bevestigingsberichten WhatsApp (per rechtsgebied, per RvR-status) | 2u |
| D18 | Bevestigingsmail SMTP-integratie + template | 3u |
| D19 | Advocaat-notificatie-systeem (WhatsApp + mail naar advocaat) | 3u |
| D19 | Gestructureerde samenvatting-template met alle velden | 2u |
| D20 | Integratietesten volledige flow, edge cases, fouten | 4u |
| D21 | **Demo aan advocaat** + laatste bijstellingen | 2u |
| D21 | Pilot-voorbereiding: 5 testcliënten benaderen | 1u |

**Klant-akkoord D21:** **"MVP gereed voor pilot"** — advocaat tekent af, nummer gaat publiek.

### Week 5-6 — Pilot (parallel met start Fase 2)

- 5 echte cliënten door flow
- Dagelijks korte check met advocaat
- Bugfixes + kleine verbeteringen
- Metriek: completion rate, tijd per stap, uitvalmomenten

**Go/No-Go voor bredere uitrol:** na pilot-eval, uiterlijk D28.

---

## FASE 2 — KLEOS-integratie (Week 6-7)

### Afhankelijk van
KLEOS-credentials binnen. Indien later binnen: schuift naar voren.

### Doel
Zodra advocaat een zaak aanneemt → bot maakt automatisch relatie, dossier, documenten in KLEOS + verstuurt opdrachtbevestiging.

### Deliverables
- OAuth2-koppeling KLEOS werkend
- Relatie aanmaken vanuit bot-data
- Dossier aanmaken met correct rechtsgebied + code
- Documenten uit Supabase naar KLEOS-dossier
- Opdrachtbevestiging gegenereerd uit template + verzonden

### Dag-planning

| Dag | Activiteit | Uren |
|---|---|---|
| D22 | KLEOS OAuth2-flow implementeren, tokens opslaan | 3u |
| D22 | Eerste API-call: lijst relaties ophalen (smoke test) | 1u |
| D23 | Relatie-aanmaak endpoint integreren + field mapping | 4u |
| D24 | Dossier-aanmaak endpoint + rechtsgebied-mapping | 3u |
| D24 | Koppeling dossier ↔ relatie | 1u |
| D25 | Document-upload naar KLEOS-dossier | 3u |
| D25 | Retry-logica bij API-fouten + foutnotificatie naar advocaat | 2u |
| D26 | Opdrachtbevestiging-generator uit Word-templates per rechtsgebied | 4u |
| D27 | Trigger: "advocaat tekent af in notificatie → KLEOS-flow start" | 2u |
| D27 | End-to-end test met echte aanname | 2u |
| D28 | Bijstellen + advocaat-demo | 2u |

**Klant-akkoord D28:** **"KLEOS-automatisering live"**.

### Risico-buffer Fase 2
- KLEOS-documentatie kan afwijken van praktijk → +3-5 dagen buffer
- Wolters Kluwer support-response-tijd onbekend → planning flexibel

---

## FASE 3 — Optimalisatie & RvR-onderzoek (Week 8-13)

### Doel
Resterende wensen afwerken, gebruikservaringen verwerken, RvR-haalbaarheid onderzoeken.

### Deliverables (prioriteit afhankelijk van pilot-feedback)

**3A. Meertaligheid afmaken (week 8)**
- AR, EN, FR teksten vertaald + getest (~8u)
- Vertalingen laten controleren door moedertaalsprekers

**3B. Betalingsintegratie €100 (week 8-9)**
- Mollie of vergelijkbaar — iDEAL-betaallink (~6u)
- Webhook: betaling ontvangen → door in flow (~3u)
- Automatische herinneringen + annulering (~2u)

**3C. RvR-portaal onderzoek (week 9-10)**
- Haalbaarheidsanalyse Playwright/RPA (~8u)
- Proof of concept: 1 aanvraag geautomatiseerd indienen (~12u)
- Go/No-Go beslissing: bouwen of handmatig houden

**3D. Advocaat-dashboard (week 10-11)**
- Overzicht alle intakes + statussen
- Metrics: completion rate, gemiddelde doorlooptijd
- Zoeken + filteren in intakes
- Handmatig vragen/templates aanpassen (als klant dit wil — zie Deel A7)
- Schatting: 2-3 dagen werk afhankelijk van scope

**3E. Analytics & rapportage (week 11-12)**
- Maandelijkse samenvatting naar advocaat
- Uitvalanalyse: waar haken cliënten af?
- Rechtsgebied-verdeling

**3F. Oplevering + documentatie (week 12-13)**
- Gebruikershandleiding advocaat
- Technische documentatie (architectuur, onderhoud, backup-strategie)
- Overdracht sessie
- Ondersteuningsafspraken voor doorlopend onderhoud

---

## Mijlpalen & betaalmomenten (voorstel)

| Mijlpaal | Week | Criteria |
|---|---|---|
| M1 Start | W1-D1 | Intake-doc getekend, kickoff |
| M2 Flow akkoord | W1-D5 | Flowchart + keuzes goedgekeurd |
| M3 MVP-demo | W5-D21 | Pilot kan starten |
| M4 Live | W6 | Eerste echte cliënt succesvol doorlopen |
| M5 KLEOS live | W7-D28 | Geautomatiseerde dossieraanmaak werkend |
| M6 Eindoplevering | W13 | Documentatie + overdracht compleet |

---

## Kritieke afhankelijkheden & risico's

| Risico | Impact | Kans | Mitigatie |
|---|---|---|---|
| WhatsApp-verificatie vertraagt >4wk | Hoog (geen live mogelijk) | Midden | Ontwikkelen in Twilio sandbox tot verificatie binnen |
| KLEOS-credentials >6wk vertraagd | Midden (Fase 2 schuift) | Midden | MVP heeft geen KLEOS nodig, loopt door zonder |
| RvR-portaal niet automatiseerbaar | Laag (handmatig blijft ok) | Hoog | Vooraf gecommuniceerd als fase 3-onderzoek |
| Advocaat niet beschikbaar voor validatiemomenten | Middel (vertraging) | Midden | Vaste wekelijkse slot van 1u inplannen |
| Documenten-templates onvolledig/onduidelijk | Midden | Midden | In Fase 0 compleet verzamelen, niet later |
| Meta weigert bedrijfsverificatie | Hoog | Laag | KvK-stukken + domein + bedrijfsadres vooraf klaar |

---

## Gantt (visueel overzicht)

```mermaid
gantt
    title Projectplanning intake-automatisering
    dateFormat  YYYY-MM-DD
    axisFormat  W%V

    section Fase 0 - Voorbereiding
    Intake-sessie klant          :f0a, 2026-04-20, 1d
    Flowcharts uitwerken         :f0b, after f0a, 2d
    Validatie flowcharts         :f0c, after f0b, 1d
    Infra opzetten               :f0d, 2026-04-22, 2d
    Meta-verificatie starten     :crit, f0e, 2026-04-24, 28d
    KLEOS-credentials wachten    :crit, f0f, 2026-04-20, 35d

    section Fase 1 - MVP
    Week 2 Fundament             :f1a, 2026-04-27, 4d
    Week 3 Triage                :f1b, after f1a, 4d
    Week 4 RvR + Agenda          :f1c, after f1b, 4d
    Week 5 Notificaties + Test   :f1d, after f1c, 4d
    Pilot met 5 cliënten         :milestone, f1e, after f1d, 7d

    section Fase 2 - KLEOS
    OAuth + relatie              :f2a, after f1e, 2d
    Dossier + docs               :f2b, after f2a, 2d
    Opdrachtbevestiging          :f2c, after f2b, 2d
    KLEOS live                   :milestone, f2d, after f2c, 1d

    section Fase 3 - Optimalisatie
    Meertaligheid                :f3a, after f2d, 3d
    Betalingen                   :f3b, after f3a, 2d
    RvR onderzoek                :f3c, after f3b, 4d
    Dashboard                    :f3d, after f3c, 3d
    Oplevering                   :milestone, f3e, after f3d, 2d
```

---

## Commitments tijdens project

### Van mij (builder)
- Wekelijkse voortgangsupdate per mail (vrijdag)
- Vaste slot elke week (1u) voor vragen + beslispunten
- Alle code in Git, volledige documentatie
- Response binnen 24u op blokkerende vragen

### Van advocaat (klant)
- Beschikbaar voor wekelijkse slot van 1u
- Aanleveren gevraagde documenten binnen 3 werkdagen
- Beslissingen binnen 48u op reviewverzoeken
- Testcliënten benaderen voor pilot

---

## Beslismomenten voor klant (vooruitblik)

| Wanneer | Wat | Consequentie |
|---|---|---|
| D1 | Rechtsgebieden + talen vastleggen | Bepaalt scope Fase 1 |
| D3 | Flowcharts goedkeuren | Onomkeerbaar bij bouw |
| D5 | Gaan bouwen ja/nee | Formele start Fase 1 |
| D21 | MVP pilot-klaar ja/nee | Bepaalt live-gang |
| D28 | KLEOS-automatisering live ja/nee | Handmatig vs automatisch |
| W13 | Onderhoudscontract ja/nee | Doorlopende support |

---

## Budget-impact (tijd-indicatie, niet financieel)

| Fase | Totale uren builder | Totale uren klant |
|---|---|---|
| Fase 0 | ~20u | ~5u |
| Fase 1 | ~65u | ~8u (incl. pilot) |
| Fase 2 | ~25u | ~3u |
| Fase 3 | ~40-60u (scope-afhankelijk) | ~5u |
| **Totaal** | **~150-170u** | **~21u** |

Bij 4 dagen/week = ~19 werkdagen verdeeld over 10-13 kalenderweken.

---

## Volgende stap

1. Deze planning doornemen en akkoord op doorlooptijd
2. Datum T0 (= D1) prikken met advocaat
3. Intake-document + flowchart vooruit sturen
4. Start
