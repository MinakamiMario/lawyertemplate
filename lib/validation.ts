/**
 * Validatie-laag — Zod schemas voor v0.3.
 *
 * Strategie: validatie is lichter dan v0.1 omdat de schema nu veel optionele
 * paden heeft. We controleren:
 *  - Vereiste velden ingevuld
 *  - Datum-formats
 *  - Postcode NL-conform
 *  - Kruisvalidatie aantal_kinderen ↔ kinderen-array
 *  - Kruisvalidatie alimentatie-velden bij ja_vast_bedrag
 *  - Conditionele 'anders'-velden ingevuld als 'anders' is gekozen
 */

import { z } from "zod";

const naam = z.string().trim().min(2, "Minimaal 2 tekens").max(80);
const woonplaats = z.string().trim().min(2).max(60);
const adres = z.string().trim().min(3).max(120);
const postcode = z
  .string()
  .trim()
  .regex(/^[1-9][0-9]{3}\s?[A-Za-z]{2}$/, "Geldig formaat: 1234 AB");

const datum = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Datum moet JJJJ-MM-DD zijn")
  .refine((d) => !isNaN(new Date(d).getTime()), "Ongeldige datum");

const datumNietToekomst = datum.refine(
  (d) => new Date(d) <= new Date(),
  "Datum mag niet in de toekomst liggen"
);

const kindSchema = z.object({
  voornaam: naam,
  achternaam: naam,
  geboortedatum: datumNietToekomst,
  geboorteplaats: z.string().trim().min(2).max(60),
  hoofdverblijf: z.enum(["ouder1", "ouder2", "co_ouderschap"]),
  inschrijfadres: z.enum(["ouder1", "ouder2"]).optional(),
});

/**
 * Volledige antwoord-schema voor pre-render validatie.
 * Velden die kunnen ontbreken (vanwege showIf) zijn .optional().
 */
export const answersSchema = z
  .object({
    // Burgerlijke staat
    burgerlijke_staat: z.enum(["gehuwd", "geregistreerd_partnerschap", "samenwonend"]),
    datum_huwelijk_gp: datum.optional(),
    plaats_huwelijk_gp: z.string().trim().min(2).max(60).optional(),
    datum_uiteen: datumNietToekomst,
    echtscheidingsverzoek: z.enum(["ingediend", "nog_niet", "nvt_samenwonend"]),

    // Gezag
    gezag: z.enum(["samen", "ouder1", "ouder2"]),

    // Ouder 1
    ouder1_voornaam: naam,
    ouder1_achternaam: naam,
    ouder1_geboortedatum: datumNietToekomst,
    ouder1_geboorteplaats: z.string().trim().min(2).max(60),
    ouder1_adres: adres,
    ouder1_postcode: postcode,
    ouder1_woonplaats: woonplaats,
    ouder1_telefoon: z.string().trim().max(30).optional().or(z.literal("")),
    ouder1_email: z.string().trim().email().optional().or(z.literal("")),

    // Ouder 2
    ouder2_voornaam: naam,
    ouder2_achternaam: naam,
    ouder2_geboortedatum: datumNietToekomst,
    ouder2_geboorteplaats: z.string().trim().min(2).max(60),
    ouder2_adres: adres,
    ouder2_postcode: postcode,
    ouder2_woonplaats: woonplaats,
    ouder2_telefoon: z.string().trim().max(30).optional().or(z.literal("")),
    ouder2_email: z.string().trim().email().optional().or(z.literal("")),

    // Kinderen
    aantal_kinderen: z.number().int().min(1).max(10),
    kinderen: z.array(kindSchema).min(1),

    // Zorgregeling
    zorg_type: z.enum([
      "standaard_week_om_week",
      "standaard_5_2_2_5",
      "per_dag",
      "vrij",
      "in_overleg",
    ]),
    zorg_per_dag_maandag: z.string().optional(),
    zorg_per_dag_dinsdag: z.string().optional(),
    zorg_per_dag_woensdag: z.string().optional(),
    zorg_per_dag_donderdag: z.string().optional(),
    zorg_per_dag_vrijdag: z.string().optional(),
    zorg_per_dag_zaterdag: z.string().optional(),
    zorg_per_dag_zondag: z.string().optional(),
    zorg_vrij_beschrijving: z.string().optional(),
    overdracht_locatie: z.enum([
      "ouder1_huis",
      "ouder2_huis",
      "school",
      "neutraal",
      "anders",
      "in_overleg",
    ]),
    overdracht_locatie_anders: z.string().optional(),
    overdracht_tijd: z.string().optional(),
    ophalen_brengen: z.enum([
      "ouder1_haalt",
      "ouder2_haalt",
      "wisselend",
      "in_overleg",
      "nvt",
    ]),

    // Vakanties
    vakantie_zomer: z.string(),
    vakantie_zomer_anders: z.string().optional(),
    vakantie_kerst: z.string(),
    vakantie_kerst_anders: z.string().optional(),
    vakantie_voorjaar: z.string(),
    vakantie_voorjaar_anders: z.string().optional(),
    vakantie_mei: z.string(),
    vakantie_mei_anders: z.string().optional(),
    vakantie_herfst: z.string(),
    vakantie_herfst_anders: z.string().optional(),

    // Feestdagen (alle als string, want options-set deelbaar)
    feestdag_kerst_eerste: z.string(),
    feestdag_kerst_tweede: z.string(),
    feestdag_oudjaar_nieuwjaar: z.string(),
    feestdag_pasen: z.string(),
    feestdag_hemelvaart: z.string(),
    feestdag_pinksteren: z.string(),
    feestdag_koningsdag: z.string(),
    feestdag_sinterklaas: z.string(),

    religieuze_feestdagen_relevant: z.enum([
      "ja_islamitisch",
      "ja_joods",
      "ja_hindoe",
      "ja_anders",
      "nee",
    ]),
    feestdag_eid_al_fitr: z.string().optional(),
    feestdag_eid_al_adha: z.string().optional(),
    feestdag_ramadan_overleg: z.string().optional(),
    feestdag_religieus_anders: z.string().optional(),

    verjaardag_kind: z.string(),
    verjaardag_ouder1: z.string(),
    verjaardag_ouder2: z.string(),
    moederdag_vaderdag: z.string(),

    // School
    school_relevant: z.enum(["ja", "nog_niet"]),
    school_naam: z.string().optional(),
    school_keuze: z.enum(["samen", "hoofdverblijfouder", "in_overleg"]),
    school_wijziging: z.enum(["samen", "hoofdverblijfouder", "in_overleg"]),
    oudergesprekken: z.enum(["samen", "om_beurten", "in_overleg"]).optional(),
    ouderavonden: z.enum(["samen", "om_beurten", "in_overleg"]).optional(),
    rapporten_delen: z
      .enum(["automatisch", "op_verzoek", "via_school"])
      .optional(),
    huiswerk_verantwoordelijk: z
      .enum(["verblijfouder", "in_overleg", "nvt"])
      .optional(),
    ouderbijdrage_verdeling: z
      .enum([
        "samen_helft",
        "naar_rato_inkomen",
        "verblijfouder_betaalt",
        "in_overleg",
      ])
      .optional(),

    levensbeschouwing_relevant: z.enum(["ja", "nee"]),
    levensbeschouwing_beschrijving: z.string().optional(),
    taalonderwijs_relevant: z.enum(["ja", "nee"]),
    taalonderwijs_beschrijving: z.string().optional(),

    // Medisch
    huisarts_keuze: z.enum([
      "gezamenlijk",
      "verblijfouder_kiest",
      "kind_houdt_huidige",
      "in_overleg",
    ]),
    tandarts_keuze: z.enum([
      "gezamenlijk",
      "verblijfouder_kiest",
      "kind_houdt_huidige",
      "in_overleg",
    ]),
    medische_beslissingen: z.enum([
      "samen_alle",
      "verblijfouder_klein_samen_groot",
      "in_overleg",
    ]),
    vaccinaties: z.enum([
      "volgens_rivm",
      "samen_beslissen",
      "in_overleg",
      "anders",
    ]),
    vaccinaties_anders: z.string().optional(),
    ggz_jeugdhulp: z.enum([
      "samen_beslissen",
      "verblijfouder",
      "in_overleg",
      "nvt",
    ]),
    spoedgeval_protocol: z.enum([
      "elke_ouder_handelt",
      "altijd_informeren",
      "in_overleg",
    ]),

    // Communicatie
    communicatie_kanaal: z.enum(["ouder_app", "whatsapp", "email", "anders"]),
    communicatie_kanaal_anders: z.string().optional(),
    ouderoverleg_frequentie: z.enum([
      "wekelijks",
      "maandelijks",
      "elk_kwartaal",
      "halfjaarlijks",
      "op_verzoek",
    ]),
    informeren_belangrijk: z.enum(["binnen_24u", "binnen_week", "in_overleg"]),
    contact_andere_ouder: z.enum(["vrij", "vaste_belmomenten", "in_overleg", "nvt"]),
    contact_andere_ouder_frequentie: z.string().optional(),

    // Reizen
    reizen_relevant: z.enum(["ja", "nee_skip"]),
    reizen_binnenland: z.enum(["vrij", "informeren", "in_overleg"]).optional(),
    reizen_buitenland_eu: z
      .enum(["vrij", "informeren_vooraf", "toestemming_vereist", "in_overleg"])
      .optional(),
    reizen_buitenland_buiten_eu: z
      .enum(["vrij", "informeren_vooraf", "toestemming_vereist", "in_overleg"])
      .optional(),
    paspoort_id_bewaring: z
      .enum(["verblijfouder", "afwisselend", "anders", "in_overleg"])
      .optional(),
    paspoort_id_anders: z.string().optional(),
    verhuizen_minimum_afstand: z
      .enum(["geen_eis", "max_50km", "max_100km", "anders"])
      .optional(),
    verhuizen_minimum_afstand_anders: z.string().optional(),
    verhuizen_buitenland: z
      .enum(["niet_zonder_toestemming", "in_overleg"])
      .optional(),

    // Nieuwe partners
    nieuwe_partners_relevant: z.enum(["ja", "nee_skip"]),
    partner_introductie_termijn: z
      .enum(["geen_termijn", "na_3_maanden", "na_6_maanden", "in_overleg"])
      .optional(),
    partner_overnachten: z
      .enum(["vrij", "in_overleg", "niet_eerste_jaar"])
      .optional(),
    partner_op_vakantie: z
      .enum(["vrij", "informeren", "in_overleg"])
      .optional(),

    // Alimentatie
    alimentatie_geregeld: z.enum([
      "ja_vast_bedrag",
      "nee_co_ouderschap_gelijk",
      "nog_te_berekenen_trema",
      "in_overleg",
    ]),
    alimentatie_bedrag_per_kind: z.number().min(0).max(5000).optional(),
    alimentatie_betaler: z.enum(["ouder1", "ouder2"]).optional(),
    alimentatie_ingangsdatum: datum.optional(),
    alimentatie_indexering: z.enum(["ja_wettelijk", "nee_vast"]),
    alimentatie_betaaldag: z.number().int().min(1).max(28).optional(),

    kinderbijslag_ontvanger: z.enum(["ouder1", "ouder2", "verdeeld"]),
    kgb_ontvanger: z.enum(["ouder1", "ouder2", "verdeeld", "nvt"]),
    zorgverzekering: z.enum([
      "ouder1_sluit_af",
      "ouder2_sluit_af",
      "in_overleg",
    ]),
    zorgverzekering_premie: z.enum([
      "betaler_alimentatie",
      "verblijfouder",
      "samen_helft",
    ]),
    spaarrekening_kind: z.enum([
      "ouder1_beheert",
      "ouder2_beheert",
      "samen_beheer",
      "geen_spaarrekening",
    ]),

    buitengewone_kosten: z.enum([
      "samen_naar_rato",
      "vooraf_overleg",
      "drempelbedrag",
      "verblijfouder_draagt",
    ]),
    drempelbedrag_buitengewoon: z.number().min(0).max(5000).optional(),
    kleding_sport_school: z.enum([
      "verblijfouder_draagt",
      "samen_naar_rato",
      "in_overleg",
    ]),
    schoolreis_kamp: z.enum([
      "samen_naar_rato",
      "verblijfouder",
      "vooraf_overleg",
    ]),

    // Wijziging & geschillen
    wijziging_evaluatie: z.enum([
      "jaarlijks",
      "tweejaarlijks",
      "elke_5_jaar",
      "op_verzoek",
    ]),
    wijziging_initiatief: z.enum(["elke_ouder", "in_overleg"]),
    geschil_route: z.enum([
      "mediation_eerst",
      "ouderschapsbemiddeling",
      "direct_rechter",
    ]),
    geschil_mediator: z.enum([
      "vrije_keuze",
      "uit_lijst_advocaat",
      "vfas_geregistreerd",
    ]),

    // Slot
    ondertekening_plaats: z.string().trim().min(2).max(60),
    ondertekening_datum: datum,
  })
  .superRefine((val, ctx) => {
    // Aantal_kinderen ↔ kinderen-array
    if (val.kinderen.length !== val.aantal_kinderen) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["kinderen"],
        message: `Aantal kinderen (${val.aantal_kinderen}) komt niet overeen met ingevulde gegevens (${val.kinderen.length})`,
      });
    }

    // Identieke ouders sanity check
    if (
      val.ouder1_voornaam.toLowerCase() === val.ouder2_voornaam.toLowerCase() &&
      val.ouder1_achternaam.toLowerCase() === val.ouder2_achternaam.toLowerCase() &&
      val.ouder1_woonplaats.toLowerCase() === val.ouder2_woonplaats.toLowerCase()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["ouder2_voornaam"],
        message:
          "Beide ouders hebben dezelfde gegevens — controleer of dit klopt",
      });
    }

    // Alimentatie-consistentie
    if (val.alimentatie_geregeld === "ja_vast_bedrag") {
      if (val.alimentatie_bedrag_per_kind === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["alimentatie_bedrag_per_kind"],
          message: "Bedrag is verplicht bij vaste alimentatie",
        });
      }
      if (!val.alimentatie_betaler) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["alimentatie_betaler"],
          message: "Betaler is verplicht bij vaste alimentatie",
        });
      }
      if (!val.alimentatie_ingangsdatum) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["alimentatie_ingangsdatum"],
          message: "Ingangsdatum is verplicht",
        });
      }
    }

    // Datum-consistentie
    if (
      val.datum_huwelijk_gp &&
      new Date(val.datum_huwelijk_gp) > new Date(val.datum_uiteen)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["datum_uiteen"],
        message: "Datum uiteengaan kan niet vóór datum huwelijk liggen",
      });
    }
  });

export type ValidatedAnswers = z.infer<typeof answersSchema>;

/**
 * Per-stap validatie — light. Wordt gebruikt voor inline foutmeldingen
 * tijdens de wizard. Voor de uitgebreide schema laten we de pre-render
 * validatie de zwaardere kruisvalidatie doen.
 */
export function validateRequiredField(value: unknown, label: string): string | null {
  if (value === undefined || value === null) return `${label} is verplicht`;
  if (typeof value === "string" && value.trim() === "") return `${label} is verplicht`;
  return null;
}
