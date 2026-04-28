/**
 * Schema-laag — Vraagdefinities voor het ouderschapsplan v0.3.
 *
 * Filosofie: "Liever 100 vragen met NVT dan 30 vragen waarin gevallen
 * ontbreken." Voor een rechtsgeldig ouderschapsplan moet de wizard alle
 * praktijksituaties kunnen modelleren.
 *
 * Conventies:
 *   - "in_overleg" = ouders willen geen vaste regel, blijft fluïde
 *   - "nvt"        = punt is voor deze gezinsituatie niet relevant
 *   - "anders"     = vrije tekstbeschrijving volgt
 *
 * Architectuur:
 *   - Vragen zijn data, conditionele logica via showIf
 *   - Per-dag zorgregeling met dynamische velden (variabele week)
 *   - Per-vakantie aparte regeling (Nederlandse schoolvakanties + feestdagen)
 *   - Sectie-overslagvragen voor optionele blokken (reizen, partners, medisch)
 */

export type QuestionType =
  | "text"
  | "select"
  | "date"
  | "number"
  | "textarea"
  | "money";

export type SelectOption = { value: string; label: string };

export type Question = {
  id: string;
  type: QuestionType;
  label: string;
  hint?: string;
  required?: boolean;
  options?: SelectOption[];
  showIf?: (answers: Partial<Answers>) => boolean;
  min?: number;
  max?: number;
  placeholder?: string;
};

// ---------- Hergebruikte option-sets ----------

const NVT = { value: "nvt", label: "Niet van toepassing" };
const IN_OVERLEG = { value: "in_overleg", label: "In onderling overleg" };

const ZORG_DAG_OPTIES: SelectOption[] = [
  { value: "ouder1", label: "Bij ouder 1" },
  { value: "ouder2", label: "Bij ouder 2" },
  { value: "wisselend", label: "Wisselend per week" },
  IN_OVERLEG,
  NVT,
];

const VAKANTIE_OPTIES: SelectOption[] = [
  { value: "om_jaar_helft", label: "Bij helfte verdeeld, ouders wisselen jaarlijks de eerste helft" },
  { value: "splitsen", label: "Splitsen: eerste week / tweede week, jaarlijks wisselend" },
  { value: "om_jaar_volledig", label: "Volledig om en om: even jaren bij ouder 1, oneven bij ouder 2" },
  { value: "altijd_ouder1", label: "Altijd bij ouder 1" },
  { value: "altijd_ouder2", label: "Altijd bij ouder 2" },
  { value: "altijd_hoofdverblijf", label: "Bij de hoofdverblijfouder" },
  IN_OVERLEG,
  NVT,
  { value: "anders", label: "Anders (specificeren)" },
];

const FEESTDAG_OPTIES: SelectOption[] = [
  { value: "ouder1", label: "Bij ouder 1" },
  { value: "ouder2", label: "Bij ouder 2" },
  { value: "om_jaar", label: "Om en om: even jaren ouder 1, oneven ouder 2" },
  { value: "samen", label: "Samen vieren (waar mogelijk)" },
  IN_OVERLEG,
  NVT,
];

// ---------- Antwoord-shape ----------

export type Kind = {
  voornaam: string;
  achternaam: string;
  geboortedatum: string;
  geboorteplaats: string;
  hoofdverblijf: "ouder1" | "ouder2" | "co_ouderschap";
  inschrijfadres?: "ouder1" | "ouder2";
};

export type Answers = {
  // === Stap 1 — Burgerlijke staat ===
  burgerlijke_staat: "gehuwd" | "geregistreerd_partnerschap" | "samenwonend";
  datum_huwelijk_gp?: string;
  plaats_huwelijk_gp?: string;
  datum_uiteen: string;
  echtscheidingsverzoek: "ingediend" | "nog_niet" | "nvt_samenwonend";

  // === Stap 2 — Gezag ===
  gezag: "samen" | "ouder1" | "ouder2";

  // === Stap 3 — Personalia ouder 1 ===
  ouder1_voornaam: string;
  ouder1_achternaam: string;
  ouder1_geboortedatum: string;
  ouder1_geboorteplaats: string;
  ouder1_adres: string;
  ouder1_postcode: string;
  ouder1_woonplaats: string;
  ouder1_telefoon?: string;
  ouder1_email?: string;

  // === Stap 4 — Personalia ouder 2 ===
  ouder2_voornaam: string;
  ouder2_achternaam: string;
  ouder2_geboortedatum: string;
  ouder2_geboorteplaats: string;
  ouder2_adres: string;
  ouder2_postcode: string;
  ouder2_woonplaats: string;
  ouder2_telefoon?: string;
  ouder2_email?: string;

  // === Stap 5 — Kinderen ===
  aantal_kinderen: number;
  kinderen: Kind[];

  // === Stap 6 — Zorgregeling reguliere week ===
  zorg_type: "standaard_week_om_week" | "standaard_5_2_2_5" | "per_dag" | "vrij" | "in_overleg";
  zorg_per_dag_maandag?: string;
  zorg_per_dag_dinsdag?: string;
  zorg_per_dag_woensdag?: string;
  zorg_per_dag_donderdag?: string;
  zorg_per_dag_vrijdag?: string;
  zorg_per_dag_zaterdag?: string;
  zorg_per_dag_zondag?: string;
  zorg_vrij_beschrijving?: string;
  overdracht_locatie: "ouder1_huis" | "ouder2_huis" | "school" | "neutraal" | "anders" | "in_overleg";
  overdracht_locatie_anders?: string;
  overdracht_tijd?: string;
  ophalen_brengen: "ouder1_haalt" | "ouder2_haalt" | "wisselend" | "in_overleg" | "nvt";

  // === Stap 7 — Vakanties (Nederlandse schoolvakanties) ===
  vakantie_zomer: string;
  vakantie_zomer_anders?: string;
  vakantie_kerst: string;
  vakantie_kerst_anders?: string;
  vakantie_voorjaar: string;
  vakantie_voorjaar_anders?: string;
  vakantie_mei: string;
  vakantie_mei_anders?: string;
  vakantie_herfst: string;
  vakantie_herfst_anders?: string;

  // === Stap 8 — Feestdagen ===
  // Christelijke / nationale feestdagen
  feestdag_kerst_eerste: string;
  feestdag_kerst_tweede: string;
  feestdag_oudjaar_nieuwjaar: string;
  feestdag_pasen: string;
  feestdag_hemelvaart: string;
  feestdag_pinksteren: string;
  feestdag_koningsdag: string;
  feestdag_sinterklaas: string;

  // Religieuze feestdagen (optioneel — vraag eerst of relevant)
  religieuze_feestdagen_relevant: "ja_islamitisch" | "ja_joods" | "ja_hindoe" | "ja_anders" | "nee";
  feestdag_eid_al_fitr?: string;
  feestdag_eid_al_adha?: string;
  feestdag_ramadan_overleg?: string;
  feestdag_religieus_anders?: string;

  // Verjaardagen
  verjaardag_kind: string;
  verjaardag_ouder1: string;
  verjaardag_ouder2: string;
  moederdag_vaderdag: string;

  // === Stap 9 — School & opvoeding ===
  school_relevant: "ja" | "nog_niet";
  school_naam?: string;
  school_keuze: "samen" | "hoofdverblijfouder" | "in_overleg";
  school_wijziging: "samen" | "hoofdverblijfouder" | "in_overleg";
  oudergesprekken: "samen" | "om_beurten" | "in_overleg";
  ouderavonden: "samen" | "om_beurten" | "in_overleg";
  rapporten_delen: "automatisch" | "op_verzoek" | "via_school";
  huiswerk_verantwoordelijk: "verblijfouder" | "in_overleg" | "nvt";
  ouderbijdrage_verdeling: "samen_helft" | "naar_rato_inkomen" | "verblijfouder_betaalt" | "in_overleg";

  // Opvoeding & levensbeschouwing
  levensbeschouwing_relevant: "ja" | "nee";
  levensbeschouwing_beschrijving?: string;
  taalonderwijs_relevant: "ja" | "nee";
  taalonderwijs_beschrijving?: string;

  // === Stap 10 — Medische zaken ===
  huisarts_keuze: "gezamenlijk" | "verblijfouder_kiest" | "kind_houdt_huidige" | "in_overleg";
  tandarts_keuze: "gezamenlijk" | "verblijfouder_kiest" | "kind_houdt_huidige" | "in_overleg";
  medische_beslissingen: "samen_alle" | "verblijfouder_klein_samen_groot" | "in_overleg";
  vaccinaties: "volgens_rivm" | "samen_beslissen" | "in_overleg" | "anders";
  vaccinaties_anders?: string;
  ggz_jeugdhulp: "samen_beslissen" | "verblijfouder" | "in_overleg" | "nvt";
  spoedgeval_protocol: "elke_ouder_handelt" | "altijd_informeren" | "in_overleg";

  // === Stap 11 — Communicatie ===
  communicatie_kanaal: "ouder_app" | "whatsapp" | "email" | "anders";
  communicatie_kanaal_anders?: string;
  ouderoverleg_frequentie: "wekelijks" | "maandelijks" | "elk_kwartaal" | "halfjaarlijks" | "op_verzoek";
  informeren_belangrijk: "binnen_24u" | "binnen_week" | "in_overleg";

  // Communicatie kind ↔ andere ouder tijdens 'niet-week'
  contact_andere_ouder: "vrij" | "vaste_belmomenten" | "in_overleg" | "nvt";
  contact_andere_ouder_frequentie?: string;

  // === Stap 12 — Reizen & paspoort ===
  reizen_relevant: "ja" | "nee_skip";
  reizen_binnenland: "vrij" | "informeren" | "in_overleg";
  reizen_buitenland_eu: "vrij" | "informeren_vooraf" | "toestemming_vereist" | "in_overleg";
  reizen_buitenland_buiten_eu: "vrij" | "informeren_vooraf" | "toestemming_vereist" | "in_overleg";
  paspoort_id_bewaring: "verblijfouder" | "afwisselend" | "anders" | "in_overleg";
  paspoort_id_anders?: string;
  verhuizen_minimum_afstand: "geen_eis" | "max_50km" | "max_100km" | "anders";
  verhuizen_minimum_afstand_anders?: string;
  verhuizen_buitenland: "niet_zonder_toestemming" | "in_overleg";

  // === Stap 13 — Nieuwe partners ===
  nieuwe_partners_relevant: "ja" | "nee_skip";
  partner_introductie_termijn: "geen_termijn" | "na_3_maanden" | "na_6_maanden" | "in_overleg";
  partner_overnachten: "vrij" | "in_overleg" | "niet_eerste_jaar";
  partner_op_vakantie: "vrij" | "informeren" | "in_overleg";

  // === Stap 14 — Kinderalimentatie en kosten ===
  alimentatie_geregeld: "ja_vast_bedrag" | "nee_co_ouderschap_gelijk" | "nog_te_berekenen_trema" | "in_overleg";
  alimentatie_bedrag_per_kind?: number;
  alimentatie_betaler?: "ouder1" | "ouder2";
  alimentatie_ingangsdatum?: string;
  alimentatie_indexering: "ja_wettelijk" | "nee_vast";
  alimentatie_betaaldag?: number;

  // Kostenverdeling
  kinderbijslag_ontvanger: "ouder1" | "ouder2" | "verdeeld";
  kgb_ontvanger: "ouder1" | "ouder2" | "verdeeld" | "nvt";
  zorgverzekering: "ouder1_sluit_af" | "ouder2_sluit_af" | "in_overleg";
  zorgverzekering_premie: "betaler_alimentatie" | "verblijfouder" | "samen_helft";
  spaarrekening_kind: "ouder1_beheert" | "ouder2_beheert" | "samen_beheer" | "geen_spaarrekening";

  buitengewone_kosten: "samen_naar_rato" | "vooraf_overleg" | "drempelbedrag" | "verblijfouder_draagt";
  drempelbedrag_buitengewoon?: number;
  kleding_sport_school: "verblijfouder_draagt" | "samen_naar_rato" | "in_overleg";
  schoolreis_kamp: "samen_naar_rato" | "verblijfouder" | "vooraf_overleg";

  // === Stap 15 — Wijziging en geschillen ===
  wijziging_evaluatie: "jaarlijks" | "tweejaarlijks" | "elke_5_jaar" | "op_verzoek";
  wijziging_initiatief: "elke_ouder" | "in_overleg";
  geschil_route: "mediation_eerst" | "ouderschapsbemiddeling" | "direct_rechter";
  geschil_mediator: "vrije_keuze" | "uit_lijst_advocaat" | "vfas_geregistreerd";

  // === Stap 16 — Slotbepalingen ===
  ondertekening_plaats: string;
  ondertekening_datum: string;
};

// ---------- Wizard stappen ----------

export type WizardStep = {
  id: string;
  title: string;
  description?: string;
  questions: Question[];
};

export const wizardSteps: WizardStep[] = [
  // ============ Stap 1 ============
  {
    id: "burgerlijke_staat",
    title: "Burgerlijke staat",
    description:
      "We beginnen met de juridische status van uw relatie en de datum waarop u uit elkaar bent gegaan.",
    questions: [
      {
        id: "burgerlijke_staat",
        type: "select",
        label: "Wat was/is uw juridische status?",
        required: true,
        options: [
          { value: "gehuwd", label: "Gehuwd" },
          { value: "geregistreerd_partnerschap", label: "Geregistreerd partnerschap" },
          { value: "samenwonend", label: "Samenwonend (zonder formele registratie)" },
        ],
      },
      {
        id: "datum_huwelijk_gp",
        type: "date",
        label: "Datum huwelijk / partnerschap",
        required: true,
        showIf: (a) =>
          a.burgerlijke_staat === "gehuwd" ||
          a.burgerlijke_staat === "geregistreerd_partnerschap",
      },
      {
        id: "plaats_huwelijk_gp",
        type: "text",
        label: "Plaats huwelijk / partnerschap",
        required: true,
        showIf: (a) =>
          a.burgerlijke_staat === "gehuwd" ||
          a.burgerlijke_staat === "geregistreerd_partnerschap",
      },
      {
        id: "datum_uiteen",
        type: "date",
        label: "Datum feitelijke uiteengaan",
        hint: "De datum waarop u feitelijk uit elkaar bent gegaan (kan vóór de echtscheidingsdatum liggen).",
        required: true,
      },
      {
        id: "echtscheidingsverzoek",
        type: "select",
        label: "Status echtscheidingsverzoek",
        required: true,
        options: [
          { value: "ingediend", label: "Reeds ingediend bij rechtbank" },
          { value: "nog_niet", label: "Nog niet ingediend" },
          { value: "nvt_samenwonend", label: "Niet van toepassing (waren niet getrouwd / GP)" },
        ],
      },
    ],
  },

  // ============ Stap 2 ============
  {
    id: "gezag",
    title: "Ouderlijk gezag",
    description:
      "Wie heeft het ouderlijk gezag over de kinderen? Bij gehuwde ouders is dit standaard samen.",
    questions: [
      {
        id: "gezag",
        type: "select",
        label: "Het ouderlijk gezag wordt uitgeoefend door:",
        required: true,
        options: [
          { value: "samen", label: "Beide ouders gezamenlijk" },
          { value: "ouder1", label: "Alleen ouder 1" },
          { value: "ouder2", label: "Alleen ouder 2" },
        ],
      },
    ],
  },

  // ============ Stap 3 ============
  {
    id: "ouder1",
    title: "Personalia ouder 1",
    questions: [
      { id: "ouder1_voornaam", type: "text", label: "Voornaam (volledig)", required: true },
      { id: "ouder1_achternaam", type: "text", label: "Achternaam", required: true },
      { id: "ouder1_geboortedatum", type: "date", label: "Geboortedatum", required: true },
      { id: "ouder1_geboorteplaats", type: "text", label: "Geboorteplaats", required: true },
      { id: "ouder1_adres", type: "text", label: "Straat en huisnummer", required: true },
      { id: "ouder1_postcode", type: "text", label: "Postcode", required: true, placeholder: "1234 AB" },
      { id: "ouder1_woonplaats", type: "text", label: "Woonplaats", required: true },
      { id: "ouder1_telefoon", type: "text", label: "Telefoonnummer (optioneel)" },
      { id: "ouder1_email", type: "text", label: "E-mailadres (optioneel)" },
    ],
  },

  // ============ Stap 4 ============
  {
    id: "ouder2",
    title: "Personalia ouder 2",
    questions: [
      { id: "ouder2_voornaam", type: "text", label: "Voornaam (volledig)", required: true },
      { id: "ouder2_achternaam", type: "text", label: "Achternaam", required: true },
      { id: "ouder2_geboortedatum", type: "date", label: "Geboortedatum", required: true },
      { id: "ouder2_geboorteplaats", type: "text", label: "Geboorteplaats", required: true },
      { id: "ouder2_adres", type: "text", label: "Straat en huisnummer", required: true },
      { id: "ouder2_postcode", type: "text", label: "Postcode", required: true, placeholder: "1234 AB" },
      { id: "ouder2_woonplaats", type: "text", label: "Woonplaats", required: true },
      { id: "ouder2_telefoon", type: "text", label: "Telefoonnummer (optioneel)" },
      { id: "ouder2_email", type: "text", label: "E-mailadres (optioneel)" },
    ],
  },

  // ============ Stap 5 ============
  {
    id: "kinderen",
    title: "Kinderen",
    description: "Vul de gegevens in van alle minderjarige kinderen waarover dit plan gaat.",
    questions: [
      {
        id: "aantal_kinderen",
        type: "number",
        label: "Aantal kinderen",
        required: true,
        min: 1,
        max: 10,
      },
      // Per-kind velden worden in de UI dynamisch gerenderd (incl. hoofdverblijf per kind).
    ],
  },

  // ============ Stap 6 ============
  {
    id: "zorgregeling",
    title: "Zorg- en opvoedingsregeling (reguliere week)",
    description:
      "Hoe is de zorg in de reguliere schoolweek verdeeld? Het kan een vast schema zijn of per dag verschillen — kies wat het beste past.",
    questions: [
      {
        id: "zorg_type",
        type: "select",
        label: "Type zorgregeling",
        required: true,
        options: [
          { value: "standaard_week_om_week", label: "Week om week (één hele week bij ouder 1, dan bij ouder 2)" },
          { value: "standaard_5_2_2_5", label: "5/2-2/5 schema (door de week bij hoofdverblijfouder, weekenden bij andere ouder)" },
          { value: "per_dag", label: "Per dag van de week (drie dagen bij de één, vier bij de ander, etc.)" },
          { value: "vrij", label: "Aangepast schema in vrije tekst" },
          IN_OVERLEG,
        ],
      },
      {
        id: "zorg_per_dag_maandag",
        type: "select",
        label: "Maandag",
        required: true,
        options: ZORG_DAG_OPTIES,
        showIf: (a) => a.zorg_type === "per_dag",
      },
      {
        id: "zorg_per_dag_dinsdag",
        type: "select",
        label: "Dinsdag",
        required: true,
        options: ZORG_DAG_OPTIES,
        showIf: (a) => a.zorg_type === "per_dag",
      },
      {
        id: "zorg_per_dag_woensdag",
        type: "select",
        label: "Woensdag",
        required: true,
        options: ZORG_DAG_OPTIES,
        showIf: (a) => a.zorg_type === "per_dag",
      },
      {
        id: "zorg_per_dag_donderdag",
        type: "select",
        label: "Donderdag",
        required: true,
        options: ZORG_DAG_OPTIES,
        showIf: (a) => a.zorg_type === "per_dag",
      },
      {
        id: "zorg_per_dag_vrijdag",
        type: "select",
        label: "Vrijdag",
        required: true,
        options: ZORG_DAG_OPTIES,
        showIf: (a) => a.zorg_type === "per_dag",
      },
      {
        id: "zorg_per_dag_zaterdag",
        type: "select",
        label: "Zaterdag",
        required: true,
        options: ZORG_DAG_OPTIES,
        showIf: (a) => a.zorg_type === "per_dag",
      },
      {
        id: "zorg_per_dag_zondag",
        type: "select",
        label: "Zondag",
        required: true,
        options: ZORG_DAG_OPTIES,
        showIf: (a) => a.zorg_type === "per_dag",
      },
      {
        id: "zorg_vrij_beschrijving",
        type: "textarea",
        label: "Beschrijving aangepast schema",
        hint: "Beschrijf in eigen woorden hoe de week wordt verdeeld, inclusief eventuele wisselende patronen.",
        required: true,
        showIf: (a) => a.zorg_type === "vrij",
      },
      {
        id: "overdracht_locatie",
        type: "select",
        label: "Waar vindt de overdracht plaats?",
        required: true,
        options: [
          { value: "ouder1_huis", label: "Bij ouder 1 thuis" },
          { value: "ouder2_huis", label: "Bij ouder 2 thuis" },
          { value: "school", label: "Op school of opvang" },
          { value: "neutraal", label: "Op een neutrale plek (bv. supermarkt)" },
          { value: "anders", label: "Anders (specificeren)" },
          IN_OVERLEG,
        ],
      },
      {
        id: "overdracht_locatie_anders",
        type: "text",
        label: "Specificeer overdrachtslocatie",
        required: true,
        showIf: (a) => a.overdracht_locatie === "anders",
      },
      {
        id: "overdracht_tijd",
        type: "text",
        label: "Vaste overdrachtstijd (optioneel)",
        placeholder: "Bijv. vrijdag 18:00",
      },
      {
        id: "ophalen_brengen",
        type: "select",
        label: "Wie haalt en brengt?",
        required: true,
        options: [
          { value: "ouder1_haalt", label: "Ouder 1 haalt, ouder 2 brengt" },
          { value: "ouder2_haalt", label: "Ouder 2 haalt, ouder 1 brengt" },
          { value: "wisselend", label: "Wisselend" },
          IN_OVERLEG,
          NVT,
        ],
      },
    ],
  },

  // ============ Stap 7 ============
  {
    id: "vakanties",
    title: "Schoolvakanties",
    description:
      "Per Nederlandse schoolvakantie kunt u een eigen regeling kiezen, of 'In overleg' / 'Niet van toepassing' indien gewenst.",
    questions: [
      {
        id: "vakantie_zomer",
        type: "select",
        label: "Zomervakantie (6 weken)",
        required: true,
        options: VAKANTIE_OPTIES,
      },
      {
        id: "vakantie_zomer_anders",
        type: "textarea",
        label: "Specificeer zomervakantie-verdeling",
        required: true,
        showIf: (a) => a.vakantie_zomer === "anders",
      },
      {
        id: "vakantie_kerst",
        type: "select",
        label: "Kerstvakantie (2 weken)",
        required: true,
        options: VAKANTIE_OPTIES,
      },
      {
        id: "vakantie_kerst_anders",
        type: "textarea",
        label: "Specificeer kerstvakantie-verdeling",
        required: true,
        showIf: (a) => a.vakantie_kerst === "anders",
      },
      {
        id: "vakantie_voorjaar",
        type: "select",
        label: "Voorjaarsvakantie (1 week, februari/maart)",
        required: true,
        options: VAKANTIE_OPTIES,
      },
      {
        id: "vakantie_voorjaar_anders",
        type: "textarea",
        label: "Specificeer voorjaarsvakantie-verdeling",
        required: true,
        showIf: (a) => a.vakantie_voorjaar === "anders",
      },
      {
        id: "vakantie_mei",
        type: "select",
        label: "Meivakantie (1 of 2 weken)",
        required: true,
        options: VAKANTIE_OPTIES,
      },
      {
        id: "vakantie_mei_anders",
        type: "textarea",
        label: "Specificeer meivakantie-verdeling",
        required: true,
        showIf: (a) => a.vakantie_mei === "anders",
      },
      {
        id: "vakantie_herfst",
        type: "select",
        label: "Herfstvakantie (1 week, oktober)",
        required: true,
        options: VAKANTIE_OPTIES,
      },
      {
        id: "vakantie_herfst_anders",
        type: "textarea",
        label: "Specificeer herfstvakantie-verdeling",
        required: true,
        showIf: (a) => a.vakantie_herfst === "anders",
      },
    ],
  },

  // ============ Stap 8 ============
  {
    id: "feestdagen",
    title: "Feestdagen, verjaardagen en bijzondere dagen",
    description:
      "Per dag kunt u kiezen wat past — gebruik 'Niet van toepassing' als een dag voor uw gezin geen rol speelt.",
    questions: [
      // Christelijke / nationale
      { id: "feestdag_kerst_eerste", type: "select", label: "Eerste Kerstdag (25 dec)", required: true, options: FEESTDAG_OPTIES },
      { id: "feestdag_kerst_tweede", type: "select", label: "Tweede Kerstdag (26 dec)", required: true, options: FEESTDAG_OPTIES },
      { id: "feestdag_oudjaar_nieuwjaar", type: "select", label: "Oudjaar / Nieuwjaarsdag", required: true, options: FEESTDAG_OPTIES },
      { id: "feestdag_pasen", type: "select", label: "Pasen (1e en 2e Paasdag)", required: true, options: FEESTDAG_OPTIES },
      { id: "feestdag_hemelvaart", type: "select", label: "Hemelvaartsdag", required: true, options: FEESTDAG_OPTIES },
      { id: "feestdag_pinksteren", type: "select", label: "Pinksteren (1e en 2e)", required: true, options: FEESTDAG_OPTIES },
      { id: "feestdag_koningsdag", type: "select", label: "Koningsdag (27 april)", required: true, options: FEESTDAG_OPTIES },
      { id: "feestdag_sinterklaas", type: "select", label: "Sinterklaasavond (5 dec)", required: true, options: FEESTDAG_OPTIES },

      // Religieuze feestdagen — eerst vragen of relevant
      {
        id: "religieuze_feestdagen_relevant",
        type: "select",
        label: "Religieuze feestdagen — gezin viert:",
        required: true,
        hint: "Bepaalt welke aanvullende feestdagen relevant zijn.",
        options: [
          { value: "ja_islamitisch", label: "Islamitische feestdagen (Eid al-Fitr, Eid al-Adha)" },
          { value: "ja_joods", label: "Joodse feestdagen" },
          { value: "ja_hindoe", label: "Hindoeïstische feestdagen (Diwali, Holi)" },
          { value: "ja_anders", label: "Andere religieuze feestdagen — specificeren" },
          { value: "nee", label: "Geen aanvullende religieuze feestdagen" },
        ],
      },
      {
        id: "feestdag_eid_al_fitr",
        type: "select",
        label: "Eid al-Fitr (Suikerfeest)",
        required: true,
        options: FEESTDAG_OPTIES,
        showIf: (a) => a.religieuze_feestdagen_relevant === "ja_islamitisch",
      },
      {
        id: "feestdag_eid_al_adha",
        type: "select",
        label: "Eid al-Adha (Offerfeest)",
        required: true,
        options: FEESTDAG_OPTIES,
        showIf: (a) => a.religieuze_feestdagen_relevant === "ja_islamitisch",
      },
      {
        id: "feestdag_ramadan_overleg",
        type: "select",
        label: "Ramadan (vasten — afspraken indien relevant)",
        required: true,
        options: [
          { value: "kind_doet_mee", label: "Kind doet mee, beide ouders ondersteunen" },
          { value: "in_overleg", label: "Per jaar in overleg, afhankelijk van leeftijd kind" },
          NVT,
        ],
        showIf: (a) => a.religieuze_feestdagen_relevant === "ja_islamitisch",
      },
      {
        id: "feestdag_religieus_anders",
        type: "textarea",
        label: "Beschrijf de religieuze feestdagen en regeling",
        required: true,
        showIf: (a) =>
          a.religieuze_feestdagen_relevant === "ja_joods" ||
          a.religieuze_feestdagen_relevant === "ja_hindoe" ||
          a.religieuze_feestdagen_relevant === "ja_anders",
      },

      // Verjaardagen
      {
        id: "verjaardag_kind",
        type: "select",
        label: "Verjaardag van het kind / de kinderen",
        required: true,
        options: [
          { value: "om_jaar", label: "Om en om: één jaar bij ouder 1, volgend jaar bij ouder 2" },
          { value: "altijd_hoofdverblijf", label: "Altijd bij hoofdverblijfouder, andere ouder bezoekt" },
          { value: "samen_vieren", label: "Samen vieren (waar mogelijk)" },
          IN_OVERLEG,
        ],
      },
      {
        id: "verjaardag_ouder1",
        type: "select",
        label: "Verjaardag ouder 1 — bezoekt het kind?",
        required: true,
        options: [
          { value: "ja_indien_zorgdag", label: "Ja, indien op zorgdag van ouder 1" },
          { value: "ja_altijd", label: "Ja, altijd op verjaardag" },
          { value: "in_overleg", label: "In overleg" },
          NVT,
        ],
      },
      {
        id: "verjaardag_ouder2",
        type: "select",
        label: "Verjaardag ouder 2 — bezoekt het kind?",
        required: true,
        options: [
          { value: "ja_indien_zorgdag", label: "Ja, indien op zorgdag van ouder 2" },
          { value: "ja_altijd", label: "Ja, altijd op verjaardag" },
          { value: "in_overleg", label: "In overleg" },
          NVT,
        ],
      },
      {
        id: "moederdag_vaderdag",
        type: "select",
        label: "Moederdag / Vaderdag",
        required: true,
        options: [
          { value: "bij_betreffende_ouder", label: "Steeds bij de betreffende ouder" },
          { value: "in_overleg", label: "In overleg" },
          NVT,
        ],
      },
    ],
  },

  // ============ Stap 9 ============
  {
    id: "school",
    title: "School en opvoeding",
    questions: [
      {
        id: "school_relevant",
        type: "select",
        label: "Gaat het kind / gaan de kinderen naar school?",
        required: true,
        options: [
          { value: "ja", label: "Ja" },
          { value: "nog_niet", label: "Nog niet (te jong)" },
        ],
      },
      {
        id: "school_naam",
        type: "text",
        label: "Naam van de school",
        showIf: (a) => a.school_relevant === "ja",
      },
      {
        id: "school_keuze",
        type: "select",
        label: "Keuze van school",
        required: true,
        showIf: (a) => a.school_relevant === "ja" || a.school_relevant === "nog_niet",
        options: [
          { value: "samen", label: "Beide ouders kiezen samen" },
          { value: "hoofdverblijfouder", label: "Hoofdverblijfouder kiest, na consultatie" },
          IN_OVERLEG,
        ],
      },
      {
        id: "school_wijziging",
        type: "select",
        label: "Wijziging van school",
        required: true,
        showIf: (a) => a.school_relevant === "ja" || a.school_relevant === "nog_niet",
        options: [
          { value: "samen", label: "Alleen met instemming van beide ouders" },
          { value: "hoofdverblijfouder", label: "Hoofdverblijfouder beslist na overleg" },
          IN_OVERLEG,
        ],
      },
      {
        id: "oudergesprekken",
        type: "select",
        label: "Oudergesprekken op school",
        required: true,
        showIf: (a) => a.school_relevant === "ja",
        options: [
          { value: "samen", label: "Beide ouders, indien mogelijk samen" },
          { value: "om_beurten", label: "Om en om" },
          IN_OVERLEG,
        ],
      },
      {
        id: "ouderavonden",
        type: "select",
        label: "Algemene ouderavonden / informatieavonden",
        required: true,
        showIf: (a) => a.school_relevant === "ja",
        options: [
          { value: "samen", label: "Beide ouders" },
          { value: "om_beurten", label: "Om en om" },
          IN_OVERLEG,
        ],
      },
      {
        id: "rapporten_delen",
        type: "select",
        label: "Hoe worden rapporten en schoolinformatie gedeeld?",
        required: true,
        showIf: (a) => a.school_relevant === "ja",
        options: [
          { value: "automatisch", label: "School stuurt automatisch naar beide ouders" },
          { value: "op_verzoek", label: "Hoofdverblijfouder deelt op verzoek" },
          { value: "via_school", label: "Beide ouders hebben toegang tot ouderportaal" },
        ],
      },
      {
        id: "huiswerk_verantwoordelijk",
        type: "select",
        label: "Huiswerkbegeleiding",
        required: true,
        showIf: (a) => a.school_relevant === "ja",
        options: [
          { value: "verblijfouder", label: "De ouder bij wie het kind die week verblijft" },
          IN_OVERLEG,
          NVT,
        ],
      },
      {
        id: "ouderbijdrage_verdeling",
        type: "select",
        label: "Ouderbijdrage school",
        required: true,
        showIf: (a) => a.school_relevant === "ja",
        options: [
          { value: "samen_helft", label: "Beide ouders elk de helft" },
          { value: "naar_rato_inkomen", label: "Naar rato van draagkracht" },
          { value: "verblijfouder_betaalt", label: "Hoofdverblijfouder betaalt" },
          IN_OVERLEG,
        ],
      },
      {
        id: "levensbeschouwing_relevant",
        type: "select",
        label: "Afspraken over levensbeschouwelijke / religieuze opvoeding nodig?",
        required: true,
        options: [
          { value: "ja", label: "Ja" },
          { value: "nee", label: "Nee" },
        ],
      },
      {
        id: "levensbeschouwing_beschrijving",
        type: "textarea",
        label: "Beschrijf de afspraken",
        required: true,
        showIf: (a) => a.levensbeschouwing_relevant === "ja",
      },
      {
        id: "taalonderwijs_relevant",
        type: "select",
        label: "Afspraken over taalonderwijs (bv. moedertaal-onderwijs) nodig?",
        required: true,
        options: [
          { value: "ja", label: "Ja" },
          { value: "nee", label: "Nee" },
        ],
      },
      {
        id: "taalonderwijs_beschrijving",
        type: "textarea",
        label: "Beschrijf de afspraken",
        required: true,
        showIf: (a) => a.taalonderwijs_relevant === "ja",
      },
    ],
  },

  // ============ Stap 10 ============
  {
    id: "medisch",
    title: "Medische zaken",
    description:
      "Afspraken over zorg, beslissingen en spoedgevallen.",
    questions: [
      {
        id: "huisarts_keuze",
        type: "select",
        label: "Keuze van huisarts",
        required: true,
        options: [
          { value: "gezamenlijk", label: "Gezamenlijke keuze" },
          { value: "verblijfouder_kiest", label: "Hoofdverblijfouder kiest" },
          { value: "kind_houdt_huidige", label: "Kind houdt huidige huisarts" },
          IN_OVERLEG,
        ],
      },
      {
        id: "tandarts_keuze",
        type: "select",
        label: "Keuze van tandarts",
        required: true,
        options: [
          { value: "gezamenlijk", label: "Gezamenlijke keuze" },
          { value: "verblijfouder_kiest", label: "Hoofdverblijfouder kiest" },
          { value: "kind_houdt_huidige", label: "Kind houdt huidige tandarts" },
          IN_OVERLEG,
        ],
      },
      {
        id: "medische_beslissingen",
        type: "select",
        label: "Medische beslissingen (operaties, behandelingen, medicatie)",
        required: true,
        options: [
          { value: "samen_alle", label: "Alle beslissingen samen" },
          { value: "verblijfouder_klein_samen_groot", label: "Kleine zorg door verblijfouder, grote ingrepen samen" },
          IN_OVERLEG,
        ],
      },
      {
        id: "vaccinaties",
        type: "select",
        label: "Vaccinaties",
        required: true,
        options: [
          { value: "volgens_rivm", label: "Volgens Rijksvaccinatieprogramma" },
          { value: "samen_beslissen", label: "Per vaccinatie samen beslissen" },
          IN_OVERLEG,
          { value: "anders", label: "Anders (specificeren)" },
        ],
      },
      {
        id: "vaccinaties_anders",
        type: "textarea",
        label: "Specificeer afspraken vaccinaties",
        required: true,
        showIf: (a) => a.vaccinaties === "anders",
      },
      {
        id: "ggz_jeugdhulp",
        type: "select",
        label: "GGZ / jeugdhulp / therapie",
        required: true,
        options: [
          { value: "samen_beslissen", label: "Samen beslissen over inschakelen" },
          { value: "verblijfouder", label: "Hoofdverblijfouder beslist" },
          IN_OVERLEG,
          NVT,
        ],
      },
      {
        id: "spoedgeval_protocol",
        type: "select",
        label: "Spoedgevallen — wat is het protocol?",
        required: true,
        options: [
          { value: "elke_ouder_handelt", label: "De aanwezige ouder handelt zelfstandig en informeert daarna" },
          { value: "altijd_informeren", label: "Altijd zo snel mogelijk de andere ouder informeren" },
          IN_OVERLEG,
        ],
      },
    ],
  },

  // ============ Stap 11 ============
  {
    id: "communicatie",
    title: "Communicatie",
    description: "Wettelijk verplicht (art. 815 Rv): hoe houden ouders elkaar op de hoogte en raadplegen ze elkaar?",
    questions: [
      {
        id: "communicatie_kanaal",
        type: "select",
        label: "Primair communicatiekanaal tussen ouders",
        required: true,
        options: [
          { value: "ouder_app", label: "Speciale ouder-app (bv. Cozi, FamilyWizard)" },
          { value: "whatsapp", label: "WhatsApp" },
          { value: "email", label: "E-mail" },
          { value: "anders", label: "Anders" },
        ],
      },
      {
        id: "communicatie_kanaal_anders",
        type: "text",
        label: "Specificeer communicatiekanaal",
        required: true,
        showIf: (a) => a.communicatie_kanaal === "anders",
      },
      {
        id: "ouderoverleg_frequentie",
        type: "select",
        label: "Frequentie van structureel ouderoverleg",
        required: true,
        options: [
          { value: "wekelijks", label: "Wekelijks" },
          { value: "maandelijks", label: "Maandelijks" },
          { value: "elk_kwartaal", label: "Elk kwartaal" },
          { value: "halfjaarlijks", label: "Halfjaarlijks" },
          { value: "op_verzoek", label: "Alleen op verzoek" },
        ],
      },
      {
        id: "informeren_belangrijk",
        type: "select",
        label: "Informeren bij belangrijke gebeurtenissen (ziekte, ongeval, school)",
        required: true,
        options: [
          { value: "binnen_24u", label: "Binnen 24 uur" },
          { value: "binnen_week", label: "Binnen één week" },
          IN_OVERLEG,
        ],
      },
      {
        id: "contact_andere_ouder",
        type: "select",
        label: "Contact tussen kind en niet-zorgouder tijdens 'andere week' (telefoon, videobellen)",
        required: true,
        options: [
          { value: "vrij", label: "Vrij — kind belt wanneer het wil" },
          { value: "vaste_belmomenten", label: "Vaste belmomenten" },
          IN_OVERLEG,
          NVT,
        ],
      },
      {
        id: "contact_andere_ouder_frequentie",
        type: "text",
        label: "Welke vaste belmomenten?",
        placeholder: "Bijv. dinsdag 19:00 en zondag 18:00",
        required: true,
        showIf: (a) => a.contact_andere_ouder === "vaste_belmomenten",
      },
    ],
  },

  // ============ Stap 12 ============
  {
    id: "reizen",
    title: "Reizen, paspoort en verhuizing",
    questions: [
      {
        id: "reizen_relevant",
        type: "select",
        label: "Afspraken over reizen en verhuizing nodig?",
        required: true,
        hint: "Sla over indien er nu geen specifieke afspraken nodig zijn — wettelijke regels blijven gelden.",
        options: [
          { value: "ja", label: "Ja, afspraken vastleggen" },
          { value: "nee_skip", label: "Nee, niet relevant — sla over" },
        ],
      },
      {
        id: "reizen_binnenland",
        type: "select",
        label: "Reizen binnen Nederland (weekend, vakantie)",
        required: true,
        showIf: (a) => a.reizen_relevant === "ja",
        options: [
          { value: "vrij", label: "Vrij — geen toestemming nodig" },
          { value: "informeren", label: "Vooraf informeren" },
          IN_OVERLEG,
        ],
      },
      {
        id: "reizen_buitenland_eu",
        type: "select",
        label: "Reizen binnen de Europese Unie",
        required: true,
        showIf: (a) => a.reizen_relevant === "ja",
        options: [
          { value: "vrij", label: "Vrij" },
          { value: "informeren_vooraf", label: "Minimaal X weken vooraf informeren" },
          { value: "toestemming_vereist", label: "Toestemming andere ouder vereist (schriftelijk)" },
          IN_OVERLEG,
        ],
      },
      {
        id: "reizen_buitenland_buiten_eu",
        type: "select",
        label: "Reizen buiten de Europese Unie",
        required: true,
        showIf: (a) => a.reizen_relevant === "ja",
        options: [
          { value: "vrij", label: "Vrij" },
          { value: "informeren_vooraf", label: "Vooraf informeren" },
          { value: "toestemming_vereist", label: "Schriftelijke toestemming vereist (incl. consent-formulier)" },
          IN_OVERLEG,
        ],
      },
      {
        id: "paspoort_id_bewaring",
        type: "select",
        label: "Bewaring van paspoort en ID-bewijs",
        required: true,
        showIf: (a) => a.reizen_relevant === "ja",
        options: [
          { value: "verblijfouder", label: "Bij hoofdverblijfouder" },
          { value: "afwisselend", label: "Afwisselend bij ouder waar het kind verblijft" },
          { value: "anders", label: "Anders (specificeren)" },
          IN_OVERLEG,
        ],
      },
      {
        id: "paspoort_id_anders",
        type: "text",
        label: "Specificeer regeling paspoort/ID",
        required: true,
        showIf: (a) =>
          a.reizen_relevant === "ja" && a.paspoort_id_bewaring === "anders",
      },
      {
        id: "verhuizen_minimum_afstand",
        type: "select",
        label: "Verhuizing binnen Nederland — afstandsgrens",
        required: true,
        showIf: (a) => a.reizen_relevant === "ja",
        hint: "Bij grote verhuizingen kan het hoofdverblijfsbeginsel onder druk komen.",
        options: [
          { value: "geen_eis", label: "Geen specifieke eis" },
          { value: "max_50km", label: "Maximaal 50 km zonder overleg" },
          { value: "max_100km", label: "Maximaal 100 km zonder overleg" },
          { value: "anders", label: "Anders (specificeren)" },
        ],
      },
      {
        id: "verhuizen_minimum_afstand_anders",
        type: "text",
        label: "Specificeer afstandsregeling",
        required: true,
        showIf: (a) =>
          a.reizen_relevant === "ja" &&
          a.verhuizen_minimum_afstand === "anders",
      },
      {
        id: "verhuizen_buitenland",
        type: "select",
        label: "Verhuizing naar het buitenland",
        required: true,
        showIf: (a) => a.reizen_relevant === "ja",
        options: [
          { value: "niet_zonder_toestemming", label: "Niet zonder schriftelijke toestemming andere ouder" },
          IN_OVERLEG,
        ],
      },
    ],
  },

  // ============ Stap 13 ============
  {
    id: "nieuwe_partners",
    title: "Nieuwe partners",
    questions: [
      {
        id: "nieuwe_partners_relevant",
        type: "select",
        label: "Afspraken over (toekomstige) nieuwe partners nodig?",
        required: true,
        options: [
          { value: "ja", label: "Ja" },
          { value: "nee_skip", label: "Nee, sla over" },
        ],
      },
      {
        id: "partner_introductie_termijn",
        type: "select",
        label: "Introductie nieuwe partner aan kind",
        required: true,
        showIf: (a) => a.nieuwe_partners_relevant === "ja",
        options: [
          { value: "geen_termijn", label: "Geen termijn — direct mogelijk" },
          { value: "na_3_maanden", label: "Pas na minimaal 3 maanden relatie" },
          { value: "na_6_maanden", label: "Pas na minimaal 6 maanden relatie" },
          IN_OVERLEG,
        ],
      },
      {
        id: "partner_overnachten",
        type: "select",
        label: "Overnachten nieuwe partner met kind in huis",
        required: true,
        showIf: (a) => a.nieuwe_partners_relevant === "ja",
        options: [
          { value: "vrij", label: "Vrij" },
          IN_OVERLEG,
          { value: "niet_eerste_jaar", label: "Niet binnen het eerste jaar van de relatie" },
        ],
      },
      {
        id: "partner_op_vakantie",
        type: "select",
        label: "Nieuwe partner mee op vakantie met kind",
        required: true,
        showIf: (a) => a.nieuwe_partners_relevant === "ja",
        options: [
          { value: "vrij", label: "Vrij" },
          { value: "informeren", label: "Vooraf informeren" },
          IN_OVERLEG,
        ],
      },
    ],
  },

  // ============ Stap 14 ============
  {
    id: "alimentatie",
    title: "Kinderalimentatie en kosten",
    description:
      "Wettelijk verplicht (art. 815 Rv): afspraken over de kosten van verzorging en opvoeding.",
    questions: [
      {
        id: "alimentatie_geregeld",
        type: "select",
        label: "Hoe is de bijdrage in de kosten geregeld?",
        required: true,
        options: [
          { value: "ja_vast_bedrag", label: "Vast maandelijks bedrag van één ouder aan de andere" },
          { value: "nee_co_ouderschap_gelijk", label: "Geen alimentatie — bij co-ouderschap gelijke verdeling kosten" },
          { value: "nog_te_berekenen_trema", label: "Definitief bedrag nog te berekenen volgens TREMA-normen" },
          IN_OVERLEG,
        ],
      },
      {
        id: "alimentatie_bedrag_per_kind",
        type: "money",
        label: "Bedrag per kind per maand (€)",
        required: true,
        min: 0,
        max: 5000,
        showIf: (a) => a.alimentatie_geregeld === "ja_vast_bedrag",
      },
      {
        id: "alimentatie_betaler",
        type: "select",
        label: "Wie betaalt de alimentatie?",
        required: true,
        showIf: (a) => a.alimentatie_geregeld === "ja_vast_bedrag",
        options: [
          { value: "ouder1", label: "Ouder 1" },
          { value: "ouder2", label: "Ouder 2" },
        ],
      },
      {
        id: "alimentatie_ingangsdatum",
        type: "date",
        label: "Ingangsdatum",
        required: true,
        showIf: (a) => a.alimentatie_geregeld === "ja_vast_bedrag",
      },
      {
        id: "alimentatie_betaaldag",
        type: "number",
        label: "Op welke dag van de maand wordt betaald?",
        min: 1,
        max: 28,
        required: true,
        showIf: (a) => a.alimentatie_geregeld === "ja_vast_bedrag",
        hint: "Tip: kies een dag tussen 1 en 28 om problemen met februari te voorkomen.",
      },
      {
        id: "alimentatie_indexering",
        type: "select",
        label: "Jaarlijkse wettelijke indexering toepassen?",
        required: true,
        showIf: (a) => a.alimentatie_geregeld === "ja_vast_bedrag",
        hint: "Standaard wordt alimentatie jaarlijks per 1 januari geïndexeerd.",
        options: [
          { value: "ja_wettelijk", label: "Ja, indexering volgens wettelijk percentage" },
          { value: "nee_vast", label: "Nee, vast bedrag (vereist motivering)" },
        ],
      },
      {
        id: "kinderbijslag_ontvanger",
        type: "select",
        label: "Wie ontvangt de kinderbijslag?",
        required: true,
        options: [
          { value: "ouder1", label: "Ouder 1" },
          { value: "ouder2", label: "Ouder 2" },
          { value: "verdeeld", label: "Verdeeld over beide ouders" },
        ],
      },
      {
        id: "kgb_ontvanger",
        type: "select",
        label: "Wie ontvangt het kindgebonden budget (KGB)?",
        required: true,
        options: [
          { value: "ouder1", label: "Ouder 1" },
          { value: "ouder2", label: "Ouder 2" },
          { value: "verdeeld", label: "Verdeeld" },
          NVT,
        ],
      },
      {
        id: "zorgverzekering",
        type: "select",
        label: "Zorgverzekering kind — wie sluit deze af?",
        required: true,
        options: [
          { value: "ouder1_sluit_af", label: "Ouder 1 sluit af" },
          { value: "ouder2_sluit_af", label: "Ouder 2 sluit af" },
          IN_OVERLEG,
        ],
      },
      {
        id: "zorgverzekering_premie",
        type: "select",
        label: "Wie betaalt de premie?",
        required: true,
        options: [
          { value: "betaler_alimentatie", label: "Inbegrepen in alimentatiebedrag" },
          { value: "verblijfouder", label: "Hoofdverblijfouder betaalt zelf" },
          { value: "samen_helft", label: "Beide ouders elk de helft" },
        ],
      },
      {
        id: "spaarrekening_kind",
        type: "select",
        label: "Spaarrekening van het kind",
        required: true,
        options: [
          { value: "ouder1_beheert", label: "Ouder 1 beheert" },
          { value: "ouder2_beheert", label: "Ouder 2 beheert" },
          { value: "samen_beheer", label: "Beide ouders gezamenlijk beheer" },
          { value: "geen_spaarrekening", label: "Geen spaarrekening" },
        ],
      },
      {
        id: "buitengewone_kosten",
        type: "select",
        label: "Buitengewone kosten (orthodontie, ernstige medische zorg)",
        required: true,
        options: [
          { value: "samen_naar_rato", label: "Beide ouders dragen bij naar rato draagkracht" },
          { value: "vooraf_overleg", label: "Per geval vooraf overleg en akkoord" },
          { value: "drempelbedrag", label: "Boven drempelbedrag overleg, daaronder zelf dragen" },
          { value: "verblijfouder_draagt", label: "Hoofdverblijfouder draagt" },
        ],
      },
      {
        id: "drempelbedrag_buitengewoon",
        type: "money",
        label: "Drempelbedrag (€)",
        required: true,
        min: 0,
        max: 5000,
        showIf: (a) => a.buitengewone_kosten === "drempelbedrag",
      },
      {
        id: "kleding_sport_school",
        type: "select",
        label: "Kleding, sportkleding, schoolspullen",
        required: true,
        options: [
          { value: "verblijfouder_draagt", label: "Hoofdverblijfouder draagt deze kosten" },
          { value: "samen_naar_rato", label: "Beide ouders naar rato draagkracht" },
          IN_OVERLEG,
        ],
      },
      {
        id: "schoolreis_kamp",
        type: "select",
        label: "Schoolreizen, schoolkampen, eindexamenfeest",
        required: true,
        options: [
          { value: "samen_naar_rato", label: "Naar rato draagkracht" },
          { value: "verblijfouder", label: "Hoofdverblijfouder" },
          { value: "vooraf_overleg", label: "Vooraf overleg per gelegenheid" },
        ],
      },
    ],
  },

  // ============ Stap 15 ============
  {
    id: "wijziging_geschillen",
    title: "Wijziging en geschillen",
    questions: [
      {
        id: "wijziging_evaluatie",
        type: "select",
        label: "Hoe vaak evalueren ouders dit plan?",
        required: true,
        options: [
          { value: "jaarlijks", label: "Jaarlijks structureel" },
          { value: "tweejaarlijks", label: "Elke twee jaar" },
          { value: "elke_5_jaar", label: "Elke vijf jaar" },
          { value: "op_verzoek", label: "Alleen op verzoek van een ouder" },
        ],
      },
      {
        id: "wijziging_initiatief",
        type: "select",
        label: "Wie kan een wijziging voorstellen?",
        required: true,
        options: [
          { value: "elke_ouder", label: "Elke ouder, per moment" },
          IN_OVERLEG,
        ],
      },
      {
        id: "geschil_route",
        type: "select",
        label: "Bij conflict over uitleg of uitvoering:",
        required: true,
        options: [
          { value: "mediation_eerst", label: "Eerst mediation; pas daarna naar de rechter" },
          { value: "ouderschapsbemiddeling", label: "Ouderschapsbemiddeling via gespecialiseerde bemiddelaar" },
          { value: "direct_rechter", label: "Direct naar de rechtbank (afgeraden)" },
        ],
      },
      {
        id: "geschil_mediator",
        type: "select",
        label: "Keuze van mediator",
        required: true,
        options: [
          { value: "vrije_keuze", label: "Vrije keuze, in onderling overleg" },
          { value: "uit_lijst_advocaat", label: "Uit lijst voorgesteld door (familie)advocaat" },
          { value: "vfas_geregistreerd", label: "vFAS-geregistreerde mediator (Vereniging Familie- en erfrecht Advocaten Scheidingsmediators)" },
        ],
      },
    ],
  },

  // ============ Stap 16 ============
  {
    id: "ondertekening",
    title: "Slotbepalingen",
    description: "Plaats en datum van ondertekening.",
    questions: [
      { id: "ondertekening_plaats", type: "text", label: "Plaats van ondertekening", required: true },
      { id: "ondertekening_datum", type: "date", label: "Datum van ondertekening", required: true },
    ],
  },
];

export function visibleSteps(answers: Partial<Answers>): WizardStep[] {
  return wizardSteps
    .map((step) => ({
      ...step,
      questions: step.questions.filter(
        (q) => !q.showIf || q.showIf(answers)
      ),
    }))
    .filter((step) => step.questions.length > 0);
}
