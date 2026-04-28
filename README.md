# Akte-generator POC

Proof-of-concept voor de architectuur uit `akte-generator-architectuur.md`.

**Wat dit bewijst:**
- Een schema-gedreven vragenlijst → conditionele logica → echte Word-akte
- De architecturele scheiding (schema / validatie / generator) werkt
- Type-safety en validatie verhinderen ongeldige output
- Branch-coverage en audit-trail zijn praktisch haalbaar

**Wat dit niet is:**
- Productie-klaar (geen auth, payments, e-signing, geen advocaat-validatie)
- Juridisch correct (de gegenereerde tekst is illustratief — niet door advocaat getekend)
- Volledig — slechts 3 artikelen van een ouderschapsplan, geen alimentatie/zorgregeling/etc.

## Snel starten

Vereist: Node.js 20 of nieuwer.

```bash
cd akte-poc
npm install
npm run dev
```

Open <http://localhost:3000>.

Doorloop de wizard, klik &laquo;Genereer akte&raquo;, en open het gedownloade `.docx`-bestand in Word/LibreOffice/Google Docs.

## Test-scenarios om door te lopen

Demonstreert alle conditionele takken in 4 testritten:

| # | Has children | Aantal | Hoofdverblijf | Verwachte output |
|---|---|---|---|---|
| 1 | Nee | — | — | Alleen artikel 1 (partijen) — geen artikel 2/3 |
| 2 | Ja | 1 | Bij ouder 1 | Artikel 1, 2 (singular: "het kind"), 3 (ouder 1) |
| 3 | Ja | 2 | Co-ouderschap | Artikel 1, 2 (plural: "de kinderen"), 3 (uitgebreide co-ouderschap-clausule) |
| 4 | Ja | 3 | Bij ouder 2 | Artikel 1, 2 (3 kinderen genummerd), 3 (ouder 2) |

Bij elk download: open `.docx`, controleer dat:
- Namen, woonplaats en datums correct ingevuld zijn (NL-datum-format: "12 maart 2018")
- Singular/plural taalgebruik klopt ("het kind" vs "de kinderen")
- Conditionele artikelen er wel/niet zijn

## Architectuur

```
app/
  page.tsx                 ← landing
  wizard/page.tsx          ← multi-step wizard met conditionele logica
  resultaat/page.tsx       ← bevestigingspagina
  api/generate/route.ts    ← POST endpoint, valideert + streamt DOCX

lib/
  schema.ts                ← VRAGEN als data (productie: JSON)
  validation.ts            ← Zod schemas (per-stap + pre-render kruisvalidatie)
  generator.ts             ← DOCX-bouwer met expliciete conditionele takken
```

### De drie lagen

1. **Schema** (`lib/schema.ts`) — Vragen, types, conditionele zichtbaarheid. Pure data.
2. **Validatie** (`lib/validation.ts`) — Per-stap (inline) én pre-render (kruisvalidatie). Geen akte zonder.
3. **Generator** (`lib/generator.ts`) — Pure functie van gevalideerde antwoorden naar DOCX-buffer.

Wijzigingen blijven binnen één laag:
- Nieuwe vraag toevoegen → alleen `schema.ts`
- Nieuwe validatieregel → alleen `validation.ts`
- Tekst van een clausule wijzigen → alleen `generator.ts`

## Audit-trail

Elke generatie logt naar de console (zie terminal waar `npm run dev` draait):

```
[generate] {"template":"ouderschapsplan-mini","templateVersion":"0.1.0-poc","generatedAt":"2026-04-19T…","branchesActivated":["artikel1_partijen","artikel2_kinderen","artikel3_hoofdverblijf_beide","ondertekening"]}
```

Response-headers bevatten ook `X-Template-Version` en `X-Branches-Activated`. In productie wordt dit naar een database-tabel geschreven en gekoppeld aan de cliënt-account.

## Migratie naar productie-architectuur

Deze POC gebruikt de `docx` npm-package om de DOCX programmatisch te bouwen — alle clausuletekst staat in `lib/generator.ts`. **In productie** schakelen we over naar `docxtemplater`, waarbij:

- De advocaat een `.docx`-template in Word zelf beheert met `{placeholders}`
- De engine het template merget met de gevalideerde antwoorden
- Tekstuele wijzigingen geen code-deploy vereisen

De rest van de architectuur (schema, validatie, audit, branch-coverage) blijft identiek. De abstractie in `lib/generator.ts` is bewust een functie `generateOuderschapsplan(answers) → Buffer` zodat de implementatie verwisselbaar is.

## Wat ontbreekt voor productie (parking lot)

| Onderdeel | Inschatting |
|---|---|
| docxtemplater + Word-template van advocaat | 15-20u |
| Out-of-scope detectie (internationale aspecten, ondernemingen, etc.) | 6u |
| Auth + accountbeheer (Supabase) | 10u |
| Betaling-integratie (Mollie iDEAL) | 10u |
| Document-preview vóór betaling | 8u |
| Audit-tabel + reproduceerbaarheid | 6u |
| Snapshot-tests per template-branch | 15u |
| Advocaat-review per branch (niet-tech, juridisch) | 20-30u advocaat-werk |
| AV, disclaimers, AVG-werk | 8u + advocaat-input |
| E-signing (Yousign / SignWell) | 20u |
| SEO-content + landingspagina's | 15-25u |

Zie `akte-generator-architectuur.md` voor de volledige doorrekening.
