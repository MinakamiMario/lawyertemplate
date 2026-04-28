# Bot-flowchart — Concept v0.1

**Doel:** Visueel anker voor gesprek met advocaat. Generiek framework met duidelijke inkleurpunten waar inhoudelijke input nodig is.

**Gebruik in sessie:** Loop de diagrammen door. Bij elke **[INPUT NODIG]**-markering: vraag advocaat concreet wat daar moet staan. Antwoorden landen in Deel B/C/D van het klant-intake-document.

**Legenda:**
- Ronde hoeken = start/eind
- Ruit = beslissing
- Rechthoek = actie (bot of systeem)
- `[INPUT NODIG]` = inhoudelijke input advocaat vereist
- Rode pijl = exit/weigering (nette afsluiting)
- Groene pijl = happy path

---

## 1. Hoofdflow (helikopterview)

```mermaid
flowchart TD
    Start([Cliënt stuurt WhatsApp-bericht]) --> Lang[Taalkeuze:<br/>NL / AR / EN / FR]
    Lang --> Consent{Consent<br/>AVG + dossieropslag?}
    Consent -->|Nee| ExitConsent([Afsluiten: 'Zonder toestemming<br/>kunnen we niet helpen'])
    Consent -->|Ja| Existing{Bestaande<br/>cliënt?}

    Existing -->|Ja| RouteExisting[Doorverwijzen:<br/>'Bel direct kantoor']
    Existing -->|Nee| ScopeCheck[Scope-intake:<br/>'Waar gaat uw vraag over?']

    ScopeCheck --> AreaMenu[Rechtsgebied-menu<br/>of open vraag]
    AreaMenu --> Conflicts[Conflicts check:<br/>naam wederpartij]
    Conflicts --> ConflictHit{Conflict<br/>gevonden?}

    ConflictHit -->|Ja| ExitConflict([Exit: 'We kunnen deze<br/>zaak niet behandelen'])
    ConflictHit -->|Nee| Triage[Triage-vragen<br/>per rechtsgebied]

    Triage --> Exclusion{Uitsluitings-<br/>criterium?}
    Exclusion -->|Ja| ExitExcl([Exit + doorverwijzing])
    Exclusion -->|Nee| Urgency{Spoed?}

    Urgency -->|Ja| UrgentFlow[Spoed-flow:<br/>advocaat belt zelfde dag]
    Urgency -->|Nee| Income[Inkomenstoets<br/>RvR-indicatie]

    Income --> Toevoeging{Toevoeging<br/>waarschijnlijk?}
    Toevoeging -->|Ja| DocListTV[Documenten RvR:<br/>ID, IB-60, etc.]
    Toevoeging -->|Nee| PayIntake[Betaallink €100<br/>intake-fee]

    DocListTV --> Upload[Document-upload<br/>via WhatsApp]
    PayIntake --> PayCheck{Betaling<br/>ontvangen?}
    PayCheck -->|Nee, 24u| Remind[Herinnering +<br/>annuleren na 48u]
    PayCheck -->|Ja| Upload

    Upload --> Schedule[Afspraak inplannen<br/>Google Calendar]
    UrgentFlow --> NotifyLawyer[Notificatie advocaat<br/>WhatsApp + mail]
    Schedule --> NotifyLawyer

    NotifyLawyer --> Confirm[Bevestiging cliënt<br/>WhatsApp + mail]
    Confirm --> End([Einde intake])

    style Start fill:#90EE90
    style End fill:#90EE90
    style ExitConsent fill:#FFB6B6
    style ExitConflict fill:#FFB6B6
    style ExitExcl fill:#FFB6B6
    style RouteExisting fill:#FFE4B5
```

**[INPUT NODIG] in deze flow:**
- Rechtsgebied-menu: exacte opties (Deel A1 intake-doc)
- Conflicts: hoe checkt bot? (lookup in KLEOS-database? handmatig door advocaat? lijst bestaande wederpartijen?)
- Uitsluitingscriteria per rechtsgebied (Deel B2)
- Definitie "spoed" per rechtsgebied (Deel B3)
- Inkomensgrenzen en tabellen (Deel C)

---

## 2. Onboarding-detail (fase 1)

```mermaid
flowchart TD
    Msg([Eerste bericht cliënt]) --> Auto[Automatische begroeting<br/>+ taalmenu]
    Auto --> PickLang{Taalkeuze}
    PickLang -->|NL| Intro_NL[Welkomstbericht NL +<br/>uitleg bot-proces]
    PickLang -->|AR| Intro_AR[Welkomstbericht AR]
    PickLang -->|EN| Intro_EN[Welkomstbericht EN]
    PickLang -->|FR| Intro_FR[Welkomstbericht FR]

    Intro_NL --> Privacy[Privacy-melding:<br/>'Uw gegevens worden<br/>opgeslagen voor intake.<br/>Akkoord? JA/NEE']
    Intro_AR --> Privacy
    Intro_EN --> Privacy
    Intro_FR --> Privacy

    Privacy --> Response{Antwoord}
    Response -->|JA| Saved[Consent opgeslagen<br/>met timestamp]
    Response -->|NEE| Exit([Afsluiten beleefd])
    Response -->|Anders| Clarify[Verduidelijking vragen<br/>max 2x, daarna fallback mens]

    Saved --> Name[Vraag: voor- en achternaam]
    Name --> Phone[Telefoonnummer bevestigen<br/>bv WhatsApp-nummer hetzelfde?]
    Phone --> Email[E-mailadres vragen]
    Email --> Existing{Bestaande<br/>cliënt?}

    Existing -->|Check via KLEOS<br/>of handmatig| NextPhase([Door naar scope-intake])
```

**[INPUT NODIG]:**
- Exacte tekst welkomstberichten per taal (Deel D1)
- Privacy-melding tekst (juridisch correct — advocaat levert)
- Moet bot BSN vragen? (vaak nodig voor RvR — wel/niet in deze fase?)

---

## 3. Triage per rechtsgebied (generiek template)

> Dit blok wordt **per rechtsgebied** ingevuld. Hieronder een voorbeeld-framework dat de advocaat per gebied concreet maakt.

```mermaid
flowchart TD
    Area([Rechtsgebied gekozen:<br/>bv. Familierecht]) --> Q1[Vraag 1:<br/>Subcategorie?<br/>echtscheiding / omgang / alimentatie / ...]

    Q1 --> Q2[Vraag 2:<br/>Status wederpartij?<br/>op de hoogte / niet / advocaat ingeschakeld]
    Q2 --> Q3[Vraag 3:<br/>Lopende procedure?<br/>ja, zittingsdatum / nee / onbekend]
    Q3 --> UrgCheck{Zittingsdatum<br/>binnen 14 dagen?}

    UrgCheck -->|Ja| Urgent[Markeer als SPOED]
    UrgCheck -->|Nee| Q4[Vraag 4:<br/>Kinderen betrokken?<br/>aantal + leeftijden]

    Q4 --> Q5[Vraag 5:<br/>Kernprobleem in 1-3 zinnen<br/>open tekst]
    Q5 --> ExclCheck{Uitsluitings-<br/>criterium?}

    ExclCheck -->|Wederpartij bestaande cliënt| ExitE1([Exit: conflict])
    ExclCheck -->|Reeds andere advocaat| ExitE2([Exit: doorverwijzing])
    ExclCheck -->|Buiten rechtsgebied| ExitE3([Exit: verkeerde bot])
    ExclCheck -->|Geen uitsluiting| Continue([Door naar RvR-toets])
    Urgent --> Continue
```

**[INPUT NODIG] per rechtsgebied:**
- Subcategorieën (welke onderscheidingen maken zin voor triage?)
- 3-5 diagnostische vragen die bepalen: neem ik aan ja/nee, spoed ja/nee
- Concrete uitsluitingscriteria
- "Spoed"-definitie in kalenderdagen/uren

---

## 4. RvR-toets (toevoeging-indicatie)

```mermaid
flowchart TD
    Start([Triage afgerond]) --> Vorm{Rechtspersoon<br/>of natuurlijk persoon?}
    Vorm -->|Rechtspersoon| NoTV1[Geen toevoeging mogelijk<br/>→ €100 intake-fee]
    Vorm -->|Natuurlijk persoon| Fiscal[Vraag fiscaal partnerschap:<br/>alleenstaand / met partner]

    Fiscal --> Income[Vraag verzamelinkomen<br/>peiljaar N-2<br/>indicatief uit IB-60]
    Income --> Vermogen[Vraag vermogen box 3<br/>per peildatum]

    Vermogen --> Check{Binnen<br/>RvR-grenzen?}
    Check -->|Ja inkomen + ja vermogen| TVwaarsch[Toevoeging waarschijnlijk<br/>+ indicatie eigen bijdrage]
    Check -->|Nee inkomen| NoTV2[Geen toevoeging<br/>→ €100 intake-fee]
    Check -->|Nee vermogen| NoTV3[Geen toevoeging<br/>→ €100 intake-fee]
    Check -->|Onzeker / wil niet zeggen| Uncertain[Markeer 'onbekend'<br/>advocaat bepaalt bij intake]

    TVwaarsch --> Docs[Document-checklist<br/>incl. IB-60]
    NoTV1 --> Pay[Betaalflow €100]
    NoTV2 --> Pay
    NoTV3 --> Pay
    Uncertain --> Docs
```

**[INPUT NODIG]:**
- Exacte inkomensgrenzen die advocaat hanteert (Deel C1)
- Vermogensgrenzen (RvR-standaard of eigen?)
- Tabel eigen bijdragen (welke schijven? welk bedrag communiceren?)
- Hoe wordt peiljaar gecommuniceerd? ('in 2024 → peiljaar 2022')

**Let op juridisch:** De bot geeft een **indicatie**, geen bindende beoordeling. Tekst moet duidelijk maken dat RvR uiteindelijk beslist.

---

## 5. Documenten & afspraak

```mermaid
flowchart TD
    Ready([RvR-toets afgerond]) --> Checklist[Documentenlijst tonen<br/>afhankelijk van<br/>rechtsgebied + RvR ja/nee]

    Checklist --> Upload[Cliënt uploadt via<br/>WhatsApp media-bericht]
    Upload --> Validate{Minimaal vereiste<br/>documenten aanwezig?}

    Validate -->|Nee| Remind[Herinnering:<br/>'nog X ontbrekend']
    Remind --> WaitUpload{Na 24u compleet?}
    WaitUpload -->|Nee| Remind2[2e herinnering 48u]
    WaitUpload -->|Ja| Validate
    Remind2 --> WaitFinal{Na 72u compleet?}
    WaitFinal -->|Nee| Archive[Dossier op 'paused'<br/>notificatie advocaat]
    WaitFinal -->|Ja| Validate

    Validate -->|Ja| Store[Documenten opslaan<br/>Supabase Storage encrypted]
    Store --> SlotsCheck[Beschikbare tijdsloten<br/>uit Google Calendar]
    SlotsCheck --> PickSlot[Cliënt kiest 1 van 3<br/>voorgestelde tijden]
    PickSlot --> Book[Afspraak ingepland<br/>Google Calendar event]
    Book --> ConfirmFlow([Door naar bevestiging])
```

**[INPUT NODIG]:**
- Documenten-checklist per rechtsgebied (Deel B4)
- Welke zijn verplicht vóór afspraak vs mag na afspraak?
- Agenda-regels (Deel E2): tijdsloten, duur, buffer
- Hoeveel tijdsloten tonen aan cliënt? (voorstel: 3)

---

## 6. Bevestiging & notificatie

```mermaid
flowchart TD
    Booked([Afspraak geboekt]) --> NotifyClient[Cliënt WhatsApp:<br/>bevestiging + adres + voorbereiding]
    NotifyClient --> EmailClient[Cliënt e-mail:<br/>formele bevestiging<br/>+ voorwaarden bijlage]

    EmailClient --> NotifyLawyer[Advocaat-notificatie:<br/>gestructureerde samenvatting]
    NotifyLawyer --> CalReminder[Agenda-reminder cliënt<br/>24u voor afspraak]

    CalReminder --> Archive[Intake-data opslaan<br/>status: 'ingepland']
    Archive --> End([Einde bot-interactie<br/>advocaat neemt over])
```

**Advocaat-notificatie format (voorstel):**
```
NIEUWE INTAKE — 2026-04-22 14:00
────────────────────────────────
Cliënt:       Jansen, Piet
Telefoon:     06-12345678
E-mail:       p.jansen@example.nl
Rechtsgebied: Familierecht → echtscheiding
Spoed:        NEE
Kernprobleem: [3-zinnige samenvatting uit open antwoord]
Wederpartij:  De Vries, Anna (conflicts: CLEAR)
Toevoeging:   Waarschijnlijk (inkomen <€X, vermogen <€Y)
Documenten:   ID ✓ | IB-60 ✓ | Echtscheidingsverzoek ontbreekt
Afspraak:     di 22 apr 14:00 op kantoor

→ Volledig dossier in [Supabase-link]
```

**[INPUT NODIG]:**
- Formele bevestigingsmail-tekst (Deel D2)
- Welke bijlagen standaard meesturen? (algemene voorwaarden, info toevoeging)
- Gewenste format advocaat-notificatie (aanpassen op wens)

---

## 7. Fallback & escape-routes

Essentieel voor de oudere doelgroep: bot mag nooit een dead-end zijn.

```mermaid
flowchart TD
    AnyStep([Elk moment in flow]) --> Trigger{Trigger<br/>fallback?}

    Trigger -->|Cliënt typt 'mens' / 'bellen'| Human[Fallback mens]
    Trigger -->|3x geen begrip bot| Human
    Trigger -->|Cliënt typt onleesbaar| Human
    Trigger -->|Cliënt is inactief >30min| Pause[Pauze-bericht:<br/>'uw gegevens bewaard,<br/>u kunt later doorgaan']

    Human --> Callback[Terugbel-notitie naar advocaat:<br/>naam + nummer + korte context]
    Callback --> EndFallback([Bot pauzeert])

    Pause --> Resume{Komt cliënt<br/>binnen 48u terug?}
    Resume -->|Ja| Continue[Hervat waar gebleven]
    Resume -->|Nee| Abandon[Markeer 'afgehaakt'<br/>notificatie advocaat]
```

**Belangrijk:** De zin "typ MENS voor een gesprek" staat in **elke** bot-reactie als footer. Niet-onderhandelbaar voor doelgroep.

---

## 8. Beslispunten die ik nodig heb vóór bouw

Samengevatte checklist van alles wat advocaat moet beslissen. Loop deze af tijdens intake-sessie:

| # | Beslissing | Deel intake-doc |
|---|---|---|
| 1 | Rechtsgebieden in scope | A1 |
| 2 | Talen ondersteund | A2 |
| 3 | Rechtsgebied-keuze: menu vs open | A3 |
| 4 | Betaling €100: vooraf/achteraf, methode | A8 |
| 5 | Conflicts check: KLEOS-lookup of handmatig? | nieuwe vraag |
| 6 | BSN opvragen in bot? (privacy-afweging) | nieuwe vraag |
| 7 | Per rechtsgebied: 3-5 triagevragen | B1 |
| 8 | Per rechtsgebied: uitsluitingscriteria | B2 |
| 9 | Per rechtsgebied: spoed-definitie | B3 |
| 10 | Per rechtsgebied: documentenlijst | B4 |
| 11 | Inkomens- en vermogensgrenzen RvR | C1, C2 |
| 12 | Bericht-teksten per taal | D1 |
| 13 | Bevestigingsmail + bijlagen | D2 |
| 14 | Format advocaat-notificatie | D3 |
| 15 | Agenda-regels (tijdsloten, duur, buffer) | E2 |

---

## Volgende stap

Na validatie van deze flowchart door advocaat:
1. **Per rechtsgebied** concrete flow uitwerken (Deel B invullen)
2. **Bericht-teksten** schrijven (Deel D1)
3. **Technische architectuur-schets** met exacte data flow per stap
4. **n8n-workflows** bouwen op basis van deze diagrammen
