# lawyertemplate

Schema-driven juridische akte-generator (NL). Wizard → conditionele logica → Word-akte.

**Eerste akte:** ouderschapsplan, conform artikel 815 lid 3 Rv.

> Status: proof-of-concept. Niet productie-klaar, niet juridisch gevalideerd per branch. Architectuur en bouwpijplijn zijn echter volledig functioneel — bedoeld als bewijs dat een rechtsgeldig akte-generator-platform haalbaar is met deze stack.

## Inhoud van dit repo

```
.
├── README.md              ← dit bestand
├── UITBREIDING.md         ← scope-uitbreiding van v0.1 naar v0.3 (rechtsgeldig)
├── app/                   ← Next.js app (landing, wizard, resultaat, API)
├── lib/                   ← schema, validatie, generator (drie strikte lagen)
├── voorbeeld-output.docx  ← gegenereerde voorbeeld-akte
└── docs/                  ← context-documenten van het bredere project
    ├── akte-generator-architectuur.md       ← waarom deze architectuur
    ├── voorstel-samenvatting.md             ← 1-pagina voorstel klant
    ├── projectplanning.md                   ← 13-weken planning met mijlpalen
    ├── klant-intake-document.md             ← vragenlijst voor klantgesprek
    ├── bot-flowchart-concept.md             ← gerelateerd: WhatsApp-intake-bot
    └── pdf/                                  ← PDF-versies van alle docs
```

## Snel draaien

Vereist: Node.js 20+.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>, doorloop de wizard, download de DOCX.

## Architectuur (drie lagen)

```
┌──────────────────┐    ┌─────────────────────┐    ┌────────────────────┐
│ Schema           │    │ Validatie           │    │ Generator          │
│ (lib/schema.ts)  │ ─▶ │ (lib/validation.ts) │ ─▶ │ (lib/generator.ts) │
│ Vragen als data  │    │ Zod, type-safe,     │    │ Pure functie,      │
│ Conditioneel     │    │ kruisvalidatie      │    │ deterministisch    │
└──────────────────┘    └─────────────────────┘    └────────────────────┘
        │                         │                          │
        ▼                         ▼                          ▼
   Wizard UI                Foutmeldingen                  DOCX
  (app/wizard)              (inline + API)        (Word, met audit-trail)
```

**Invariant:** wijziging in één laag raakt nooit een andere. Nieuwe vraag → alleen schema. Nieuwe validatieregel → alleen validation. Tekst van een clausule wijzigen → alleen generator.

## Coverage van de eerste akte (ouderschapsplan)

- 16 wizard-stappen, ~80+ vragen
- 16 artikelen in de gegenereerde akte
- Alle onderwerpen verplicht onder art. 815 lid 3 Rv: zorgverdeling, informatieplicht, consultatie, kostenverdeling
- Plus standaardpraktijk: gezag, hoofdverblijf, vakanties, feestdagen, school, medisch, reizen, partners, wijziging, geschillen
- "Niet van toepassing" en "In overleg" overal als opties (fluïde realiteit)
- Per-kind hoofdverblijf met BRP-inschrijfadres bij co-ouderschap
- Per-dag zorgregeling (3 dagen ouder 1 / 4 dagen ouder 2 / wisselend / NVT per weekdag)
- Religieuze feestdagen (Eid al-Fitr, Eid al-Adha, Ramadan; uitbreidbaar)
- Audit-trail in response-headers: `X-Template-Version`, `X-Branches-Activated`

## Test-scenario's

Doorloop deze 4 om alle conditionele takken te zien:

| Scenario | Verwacht |
|---|---|
| 1 kind, hoofdverblijf ouder 1, alimentatie €350 | Singular ("het kind"), alimentatie-clausule met ingangsdatum + indexering |
| 2 kinderen, co-ouderschap, geen alimentatie | Plural, per-kind BRP-inschrijfadres, gelijke kostenverdeling |
| 3 kinderen, per-dag zorgschema (ma-di ouder 1, wo-do ouder 2, wisselend weekend) | Dagverdeling expliciet in akte |
| Islamitisch gezin, Eid-feestdagen, taalonderwijs Arabisch | Aanvullende artikelen voor religieuze feestdagen + taalonderwijs |

## Migratie naar productie

Deze POC bouwt de DOCX programmatisch met de `docx`-package. **In productie** schakelen we over naar `docxtemplater`:

- Advocaat beheert `.docx`-templates direct in Word met `{placeholders}`
- Engine merget template met gevalideerde antwoorden
- Tekstwijzigingen vereisen geen code-deploy
- De drie-lagen-architectuur (schema, validatie, audit, branch-tests) blijft identiek

Zie [`docs/akte-generator-architectuur.md`](docs/akte-generator-architectuur.md) voor de volledige doorrekening: 170-220u builder-werk + 60-90u advocaat-werk voor de eerste akte productie-klaar.

## Wat ontbreekt voor productie (parking lot)

| Onderdeel | Inschatting |
|---|---|
| docxtemplater + Word-template van advocaat | 15-20u |
| Out-of-scope detectie (internationale aspecten, ondernemingen, schulden) | 6u |
| Auth + accountbeheer (Supabase) | 10u |
| Betaling-integratie (Mollie iDEAL) | 10u |
| Document-preview vóór betaling | 8u |
| Audit-tabel + reproduceerbaarheid | 6u |
| Snapshot-tests per template-branch | 15u |
| Advocaat-review per branch | 20-30u advocaat-werk |
| AV, disclaimers, AVG-werk | 8u + advocaat-input |
| E-signing (Yousign / SignWell) | 20u |
| SEO-content + landingspagina's | 15-25u |

## Stack

- **Next.js 14** (App Router) — frontend + API in één
- **TypeScript 5** — strict mode
- **React Hook Form + Zod** — type-safe wizard + validatie
- **docx** (open source) — Word-document generatie

## Disclaimer

Dit is een proof-of-concept. De gegenereerde aktes zijn **niet door een advocaat per branch gevalideerd** en mogen niet worden gebruikt zonder juridische review. Het project bewijst de architectuur en bouwpijplijn — productie-gereedheid vereist de stappen in de parking lot hierboven.
