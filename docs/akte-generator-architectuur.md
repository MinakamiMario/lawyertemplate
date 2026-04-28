# Akte-generator — Architectuur & precisie-aanpak

**Doel:** Vragenlijst → juridisch correcte akte, gepersonaliseerd, deterministisch, getest, juridisch gevalideerd.

**Toepassing:** Huwelijksrecht — startend met één akte als MVP, uitbreidbaar naar volledige catalogus.

**Kernprincipe:** De waarde zit niet in "een formulier dat een Word-doc invult". De waarde zit in **architectuur die garandeert dat élke combinatie van antwoorden een juridisch sluitende akte oplevert**. Dat vereist een ander soort engineering dan een gewone webapp.

---

## 1. Hoe dit werkt — het mentale model

```
┌─────────────────────┐     ┌──────────────────────┐     ┌──────────────────────┐
│ Vragenlijst-schema  │     │  Antwoord-validatie  │     │  Akte-template       │
│ (JSON, conditioneel) │ ──▶ │  (type-safe + regels) │ ──▶ │  (DOCX met logica)   │
└─────────────────────┘     └──────────────────────┘     └──────────────────────┘
         │                            │                             │
         ▼                            ▼                             ▼
   "Heeft u kinderen?"          {has_children: true,         "Tussen X en Y, hierna
   ▶ ja  ▶ nee                   children: [{name, dob}]}     'partijen', wordt..."
                                                                     │
                                                                     ▼
                                                              ┌──────────────┐
                                                              │ Eind-akte    │
                                                              │ .docx + .pdf │
                                                              └──────────────┘
```

**Drie lagen, strikt gescheiden:**

1. **Schema-laag** — wat vragen we, in welke volgorde, met welke logica
2. **Data-laag** — gevalideerde antwoorden, één bron van waarheid
3. **Template-laag** — hoe data verschijnt in juridische tekst

De scheiding is essentieel: als de advocaat een clausule wil aanpassen, raakt dat alleen de template-laag, niet de wizard. Andersom: als een nieuwe vraag toegevoegd moet worden, raakt dat het schema en de validatie, niet de template.

---

## 2. Voorbeeld — concreet: ouderschapsplan, één clausule

Stel: clausule **"Hoofdverblijf"** in een ouderschapsplan.

### Wat er moet gebeuren in de wizard

```
Vraag 1: Hebben jullie samen kinderen?  [ja/nee]
   └─ als 'nee' → sla hele ouderschapsplan-sectie over

Vraag 2 (per kind): Naam? Geboortedatum?

Vraag 3: Bij wie hebben de kinderen hoofdverblijf?
   ┌─ Bij beide ouders (co-ouderschap, gelijke verdeling)
   ├─ Bij ouder 1
   ├─ Bij ouder 2
   └─ Verschillend per kind  → vervolgvraag per kind

Vraag 4 (alleen als gelijke verdeling): Welk verdelingsschema?
   ├─ Week om week
   ├─ 5/2-2/5
   ├─ Anders  → vrije tekst
```

### Hoe dat in de akte landt

```
{#if has_children}
ARTIKEL 3 — HOOFDVERBLIJF EN ZORGVERDELING

3.1 Partijen komen overeen dat de minderjarige
{#each children as child}
{child.name}, geboren te {child.geboorteplaats} op {child.dob_formatted}
{#if not @last}, en{/if}
{/each}
hierna te noemen "de kinderen", hun hoofdverblijf hebben

{#if hoofdverblijf == "beide"}
beurtelings bij beide ouders, conform de zorgregeling als omschreven in artikel 4.
{:else if hoofdverblijf == "ouder1"}
bij {ouder1.naam}, wonende te {ouder1.adres}.
{:else if hoofdverblijf == "ouder2"}
bij {ouder2.naam}, wonende te {ouder2.adres}.
{:else if hoofdverblijf == "verschillend"}
als volgt:
{#each children as child}
- {child.name}: {child.hoofdverblijf_individueel}
{/each}
{/if}
{/if}
```

### Wat hier mis kan gaan (en waarom de architectuur dat opvangt)

| Risico | Mitigatie in architectuur |
|---|---|
| Kindgegevens incompleet (geen geboortedatum) | Schema-validatie blokkeert "volgende stap" |
| "Verschillend per kind" gekozen maar individueel niet ingevuld | Validatie loopt **na** wizard, voor template-fase |
| Datum-format inconsistent (12/03/2024 vs 12-3-2024) | Centrale formatting-functie, één regel, getest |
| Clausule verwijst naar "kinderen" terwijl er één kind is | Pluralisering automatisch via taalfunctie |
| Tekst klopt syntactisch maar is juridisch nonsens | Snapshot-tests + advocaat-review per template-versie |

**Punt 5 is de moeilijkste.** Daar gaat sectie 4 over.

---

## 3. Acht mechanismen die "secuur" garanderen

Geen enkele losstaande check is voldoende. Pas in combinatie ontstaat betrouwbaarheid.

### 3.1 Schema-gedreven, type-safe wizard
Alle vragen, types en conditionele logica in een JSON-schema. TypeScript leidt types af zodat een typo (`bij` vs `bij_wie`) compile-time gevangen wordt — niet bij een echte cliënt.

### 3.2 Validatie in twee fases
- **Inline** — tijdens wizard (verplichte velden, format)
- **Pre-render** — vóór akte gegenereerd wordt: kruisvalidatie (als A=ja dan moet B≠leeg)

Geen akte wordt gegenereerd als één validatie faalt.

### 3.3 Deterministische generatie
Zelfde input → bit-identieke output. Geen randomness, geen timestamps in tekst, geen volgorde-afhankelijkheid. Maakt regressie-tests mogelijk.

### 3.4 Snapshot-testing per template
Voor elke template: tientallen test-scenario's met vooraf goedgekeurde uitkomst-aktes. Elke wijziging in template of code triggert vergelijking. Onverwachte tekstwijziging = gefaalde test = blokkeert deploy.

### 3.5 Branch-coverage van conditionele logica
Voor elke `{#if}`-tak in de template: minstens één testcase die die tak raakt. Code-coverage maar dan voor juridische tekst.

### 3.6 Versionering + audit-trail
- Templates versioneerd (semver)
- Elke gegenereerde akte bevat onzichtbare metadata: schema-versie, template-versie, generatie-timestamp, hash van antwoorden
- Database-log per generatie: wie, wanneer, welke versie, welke antwoorden
- Bij juridisch geschil reproduceerbaar wat de cliënt destijds zag

### 3.7 Juridische review-pipeline
Geen template gaat live zonder:
1. Eerste opzet door advocaat (of getoetst door advocaat)
2. Codering in template-engine
3. **Per branch** een testdocument gegenereerd
4. Advocaat tekent **per branch** af op uitkomst
5. Pas dan: live

Bij elke wijziging: dezelfde cyclus. Geen uitzonderingen.

### 3.8 Cliënt-zichtbare safeguards
- Preview van complete akte vóór betaling
- "Twijfel? Boek 15-min advocaat-check" knop in elke stap
- Disclaimer bij ondertekening: "Dit is een gestandaardiseerd document. Voor uw specifieke situatie kan juridisch advies gewenst zijn."
- Bij detectie complexe situatie (bv. internationale aspecten, ondernemingen, schulden) — automatische doorverwijzing naar advocaat-consult

---

## 4. Het juridische probleem — en hoe we dat hanteren

**Niet ieder akte-traject is een formulier-invuloefening.** Een convenant tussen partijen met een gezamenlijke onderneming, internationale aspecten of significante schulden hoort een advocaat te zien.

**Aanpak:**

### Triagevragen aan het begin van de wizard
Detectie van **"out of scope"-situaties** vóór er één akte-vraag wordt gesteld:
- Internationale aspecten (woonland niet-NL, buitenlandse vermogensbestanddelen)
- Onderneming in de boedel
- Schulden boven drempelbedrag
- Pensioen-bijzonderheden (PSWB-uitzonderingen)
- Erfenissen onder uitsluitingsclausule
- Schenkingen in laatste 5 jaar
- Eerdere echtscheidingsconvenanten
- Kinderen uit eerdere relatie

Bij hit op één van deze: **wizard stopt netjes**, doorverwijzing naar advocaat-consult (= naar de WhatsApp-bot van het andere project — synergie).

### Scope-disclaimer bovenaan elke akte
Standaardtekst vastgesteld door advocaat, niet wijzigbaar.

### Aansprakelijkheid expliciet
- Algemene voorwaarden tekenen vóór wizard
- Aansprakelijkheid platform: gebreken in software/sjabloon
- Aansprakelijkheid cliënt: juistheid antwoorden + keuze wel/geen advocaat
- Beroepsaansprakelijkheids-verzekering advocaat moet dit dekken (overleggen met verzekeraar vooraf)

---

## 5. Voorgestelde MVP — één akte, doordacht gebouwd

### Akte-keuze: **Ouderschapsplan**

**Onderbouwing:**
- Verplicht bij echtscheiding met minderjarige kinderen (art. 815 Rv)
- Hoge organische zoekvraag ("ouderschapsplan template", "ouderschapsplan opstellen")
- Goed afgebakend — minder "alles-kan" dan een convenant
- Voldoende complex om engine te bewijzen, niet zo complex dat MVP een jaar duurt
- Uitstekende lead-pijp naar de advocaat: wie ouderschapsplan invult, zit midden in scheiding → grote kans op vervolgwerk

### Scope MVP-akte
- ~12-18 secties
- ~50-80 vragen, conditioneel
- Per kind variabel (loop-structuur)
- 4 hoofdpaden bij hoofdverblijf, ~6 paden bij omgangsregeling, ~3 paden bij alimentatie
- Geschat aantal unieke output-permutaties (relevant voor testing): ~500-1500

### Wat **niet** in MVP
- E-signing (kan in fase 2 — Yousign of SignWell, eIDAS-compliant)
- Mediation-flow voor onenigheid
- Co-editing tussen beide ouders in real-time
- Multi-language (NL only voor MVP)

---

## 6. Tech-stack voor de akte-generator

| Component | Keuze | Reden |
|---|---|---|
| Wizard-engine | React + react-hook-form + Zod schema | Type-safe, mature, goede UX |
| Schema-formaat | JSON (eigen schema), gevalideerd via Zod | Lezen door non-developers, codeerbaar |
| Template-engine | docxtemplater (open source, NL-friendly) | Word-templates blijven editable door advocaat |
| Output-formaten | .docx (origineel) + PDF (via LibreOffice headless) | DOCX = juridisch standaard, PDF = signing-ready |
| Storage | Supabase (encrypted at rest, EU-region) | Hetzelfde als bot-project, AVG-compliant |
| Auth | Supabase Auth (e-mail + magic link) | Eenvoudig, geen wachtwoord-management |
| Betaling | Mollie (iDEAL) | NL-standaard |
| E-signing (fase 2) | Yousign of SignWell | eIDAS-compliant, NL/EU |
| Frontend | Next.js (SEO + ISR voor content-pagina's) | Familierecht-zoekvolumes vereisen sterke SEO |
| Hosting | Vercel + Hetzner Postgres | Vercel voor frontend, eigen DB voor controle |
| Monitoring | Sentry + Plausible | Errors + privacy-vriendelijke analytics |

---

## 7. Tijdsraming akte-generator MVP (één akte)

**Realistisch, niet optimistisch:**

| Onderdeel | Uren |
|---|---|
| Wizard-engine (schema-driven, branching, validatie) | 30-40u |
| Template-engine (docxtemplater integratie + DOCX→PDF) | 15-20u |
| Auth + accountbeheer | 10u |
| Betaling-integratie (Mollie) | 10u |
| Storage gegenereerde aktes + audit-log | 10u |
| Triage-vragen (out-of-scope detectie) | 6u |
| Document-preview UI | 8u |
| Schrijven ouderschapsplan-template (door advocaat) | **40-60u juridisch werk advocaat** |
| Coderen ouderschapsplan-template in engine | 25-35u |
| Test-scenario's opstellen (50+ paden) | 15u |
| Advocaat-review per branch | **20-30u juridisch werk advocaat** |
| Aansprakelijkheids/AVG-werk (AV, disclaimer) | 8u |
| SEO-content + landingspagina's | 15-25u |
| Bug fixing + iteratie | 20u |
| **Totaal builder** | **~170-220u** |
| **Totaal advocaat** | **~60-90u** |

**Doorlooptijd:** 3-4 maanden bij parttime werk (4 dagen/wk).

**Tweede akte** (bv. convenant) erna: ~80-120u extra (engine staat, alleen template + tests + content).

---

## 8. Aanpak fasering

### Fase 0 — Fundament (2-3 weken)
- Akte-keuze definitief
- Juridisch kader (aansprakelijkheid, AV, disclaimer)
- Wizard-engine basis (zonder content)
- Template-engine basis (proof-of-concept met dummy-template)
- Architectuur-document met advocaat doorgesproken

### Fase 1 — Eerste akte werkend (4-6 weken)
- Ouderschapsplan-vragenlijst gespecificeerd door advocaat
- Vragenlijst gecodeerd in schema
- Template-document opgesteld door advocaat
- Template gecodeerd
- Per branch testdocumenten gegenereerd
- Advocaat tekent per branch af

### Fase 2 — Productie-klaar (3-4 weken)
- Auth + betaling + storage volledig
- Audit-trail + versionering
- SEO-pagina's
- Pilot met 5-10 echte gebruikers
- Aansprakelijkheids-review met verzekeraar advocaat

### Fase 3 — Live + tweede akte (2-3 mnd)
- Soft-launch
- Tweede akte (convenant of huwelijkse voorwaarden)
- E-signing-integratie

---

## 9. Risico's specifiek voor akte-generator

| Risico | Kans | Impact | Mitigatie |
|---|---|---|---|
| Juridisch onjuiste template gaat live | Laag | Catastrofaal | Branch-coverage tests + per-branch advocaat-akkoord; geen deploy zonder beide |
| Aansprakelijkheid bij fout in akte | Middel | Hoog | Beroepsaansprakelijkheids-verzekering advocaat checken; AV strak; out-of-scope detectie |
| Cliënt vult bewust verkeerd in | Hoog | Middel | Disclaimer; advocaat-review-knop; manipulatie is voor risico cliënt |
| Wijziging in wetgeving (bv. alimentatie-richtlijnen) | Hoog | Middel | Versionering templates; advocaat verantwoordelijk voor signaleren wijzigingen |
| Schaalproblemen (PDF-renderer is traag) | Laag | Laag | Async generatie; queue; LibreOffice-pool |
| AVG-issues (gevoelige data: kinderen, gezondheid, vermogen) | Middel | Hoog | EU-storage, encryptie, retentie max X mnd, recht op vergetelheid geïmplementeerd |
| Concurrentie kopieert | Hoog | Laag | Snelheid + niche + WhatsApp-bot-koppeling als moat |

---

## 10. Vragen aan jou voor verdere scope

Met dit document als basis nu de scherpere vragen:

1. **Akte-keuze MVP** — akkoord op ouderschapsplan, of liever convenant / huwelijkse voorwaarden?
2. **Advocaat = leverancier juridische content** — heeft advocaat tijd voor ~60-90u juridisch werk over 3-4 maanden? (kritiek, anders blokkeert het project)
3. **Aansprakelijkheidsmodel** — platform draagt aansprakelijkheid voor fout in software/template; advocaat of eindgebruiker draagt aansprakelijkheid voor juistheid antwoorden. Akkoord?
4. **Domein + branding** — eigen merk, of subdomein/-merk advocatenkantoor?
5. **Out-of-scope detectie** — welke 6-10 situaties moet wizard automatisch blokkeren en doorverwijzen naar advocaat?
6. **Prijs MVP-akte** — €49 / €99 / anders? (bepaalt of break-even bij X aktes/mnd realistisch is)
7. **Doorverwijzing complex naar advocaat** — gewone WhatsApp-bot, of aparte premium "advocaat checkt uw akte voor €99" service?
8. **AV + disclaimer** — heeft advocaat al juridische teksten of werken we vanaf nul?
9. **Verzekeraar-check** — wil advocaat dat ik vooraf met de beroepsaansprakelijkheids-verzekeraar afstem?
10. **E-signing in MVP of fase 2?** — toevoegen kost +20-30u, wel meteen productie-klaar

---

## Volgende stap

Dezelfde aanpak als bij het bot-project:

1. **Antwoord op de 10 vragen** → ik werk uit tot scope-document
2. **Mockup wizard-stap-voor-stap** → klant ziet UX vóór bouw
3. **Voorbeeld-template ouderschapsplan** → advocaat ziet hoe template-engine werkt
4. **Definitieve projectplanning** → met mijlpalen + akkoorden

**Concreet eerste actie van mij**, als je akkoord bent op de richting: ik bouw een **werkende proof-of-concept** met 1 vraag → 1 zin in een template, op basis van docxtemplater. Tastbaar bewijs dat de architectuur werkt, voordat we juridische content gaan investeren. Geschatte tijd: 4-6u, geen klantbesluit voor nodig.
