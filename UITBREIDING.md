# Uitbreiding naar rechtsgeldig ouderschapsplan

## Wettelijke basis (art. 815 lid 3 Rv)

Een rechtsgeldig ouderschapsplan **moet** afspraken bevatten over:

1. **Verdeling van de zorg- en opvoedingstaken** (zorgregeling)
2. **Wijze waarop ouders elkaar informeren en raadplegen** over belangrijke
   aangelegenheden over het kind (informatieplicht + consultatie)
3. **Kosten van verzorging en opvoeding** (kinderalimentatie / verdeling kosten)

Daarnaast wordt in praktijk altijd opgenomen:

- Personalia partijen + kinderen (volledig)
- Burgerlijke staat + (huwelijks)voorgeschiedenis
- Gezag (samen / één van beiden)
- Hoofdverblijf en BRP-inschrijving
- Vakantie- en feestdagenregeling
- Schoolzaken
- Medische zaken (basis)
- Wijziging en geschillen
- Slot + ondertekening

## Wat het POC nu wel/niet had

| Onderdeel | POC v0.1 | Uitgebreid v0.2 |
|---|---|---|
| Personalia ouders | naam + woonplaats | + adres + postcode + geboortedatum + geboorteplaats |
| Burgerlijke staat | — | gehuwd / GP / samenwonend + datum |
| Datum uiteengaan | — | datum |
| Gezag | aanname samen | expliciet samen / alleen ouder 1 / alleen ouder 2 |
| Personalia kinderen | voornaam + DOB | + achternaam + geboorteplaats |
| Hoofdverblijf | 1 keuze voor alle kinderen | per kind kan verschillen |
| Zorgregeling reguliere week | — | week-om-week / 5-2-2-5 / vrij |
| Vakanties | — | zomer / kerst / mei / herfst (verdelingen) |
| Feestdagen | — | verjaardagen + feestdagen-rooster |
| School | — | naam school + gezamenlijke beslissingen |
| Communicatie | — | kanaal + frequentie ouderoverleg |
| Informatieplicht / consultatie | — | art. 815 Rv lid 3 onderdelen |
| Kinderalimentatie | — | bedrag + indexering + buitengewone kosten |
| Wijziging / geschillen | — | mediation eerst, daarna rechter |
| Slotbepalingen | basaal | inwerkingtreding + ondertekening |

## Schaal v0.2

- **Wizard:** 10 stappen, ~30-35 vragen
- **Akte:** 14 artikelen, ~6-10 pagina's afhankelijk van keuzes

## Wat nog steeds parking lot is (productie-fase)

- TREMA-alimentatieberekening (rekentool met inkomen + draagkracht)
- Per-kind verschillende zorgregeling
- Internationale aspecten (afzonderlijke triage)
- E-signing
- BSN-velden (privacy + AVG-impact, separate beslissing)
- Out-of-scope detectie (onderneming, schulden, internationale aspecten)
- Snapshot-tests per branch
- Per-clausule advocaat-akkoord
- docxtemplater-migratie
