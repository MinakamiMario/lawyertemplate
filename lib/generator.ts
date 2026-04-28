/**
 * Generator-laag — Bouwt een DOCX-akte op basis van gevalideerde antwoorden.
 *
 * v0.3: Volledig ouderschapsplan met 16 artikelen, conditionele takken voor
 * alle NVT/in-overleg-paden, sekse-neutrale Nederlandse juridische taal.
 *
 * Architecturele invariant: pure functie van input naar output. Zelfde
 * antwoorden → bit-identieke akte (datum-metadata daargelaten).
 *
 * Productie-migratie: deze generator wordt vervangen door docxtemplater met
 * een Word-template die de advocaat zelf beheert. De drie-lagen-architectuur
 * blijft identiek.
 */

import {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Packer,
} from "docx";
import type { ValidatedAnswers } from "./validation";

// ---------- Hulpfuncties ----------

function formatDateNL(isoDate?: string): string {
  if (!isoDate) return "—";
  const d = new Date(isoDate);
  if (isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function fullName(voornaam: string, achternaam: string): string {
  return `${voornaam} ${achternaam}`.trim();
}

function adresVolledig(
  adres: string,
  postcode: string,
  woonplaats: string
): string {
  return `${adres}, ${postcode} ${woonplaats}`;
}

function pluralKind(n: number, s = "kind", p = "kinderen"): string {
  return n === 1 ? s : p;
}

function euroFormat(n?: number): string {
  if (n === undefined || n === null) return "€ —";
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(n);
}

// ---------- Tekst-vertaalkaarten ----------
// Deze maps zetten interne enum-waarden om naar leesbare juridische tekst.

const ZORG_DAG_TEKST: Record<string, string> = {
  ouder1: "ouder 1",
  ouder2: "ouder 2",
  wisselend: "wisselend per week",
  in_overleg: "in onderling overleg",
  nvt: "niet van toepassing",
};

const VAKANTIE_TEKST: Record<string, string> = {
  om_jaar_helft:
    "wordt bij helfte verdeeld; ouders wisselen jaarlijks de eerste helft",
  splitsen:
    "wordt gesplitst (eerste week / tweede week), waarbij de week-toedeling jaarlijks wisselt",
  om_jaar_volledig:
    "wordt volledig om en om verdeeld: in even kalenderjaren bij ouder 1, in oneven kalenderjaren bij ouder 2",
  altijd_ouder1: "wordt steeds doorgebracht bij ouder 1",
  altijd_ouder2: "wordt steeds doorgebracht bij ouder 2",
  altijd_hoofdverblijf:
    "wordt doorgebracht bij de hoofdverblijfouder",
  in_overleg: "wordt jaarlijks in onderling overleg vastgesteld",
  nvt:
    "is niet van toepassing voor dit gezin",
  anders: "wordt geregeld zoals hieronder beschreven",
};

const FEESTDAG_TEKST: Record<string, string> = {
  ouder1: "wordt doorgebracht bij ouder 1",
  ouder2: "wordt doorgebracht bij ouder 2",
  om_jaar:
    "wordt om en om verdeeld: in even jaren bij ouder 1, in oneven jaren bij ouder 2",
  samen: "wordt waar mogelijk gezamenlijk gevierd",
  in_overleg: "wordt jaarlijks in onderling overleg vastgesteld",
  nvt: "is niet van toepassing voor dit gezin",
};

// ---------- Paragraph builders ----------

const empty = () => new Paragraph({ text: "" });

function p(text: string, opts: { bold?: boolean; italic?: boolean } = {}): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text, bold: opts.bold, italics: opts.italic })],
  });
}

function h2(title: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [new TextRun({ text: title, bold: true })],
  });
}

// ============ Artikelen ============

function titel(): Paragraph[] {
  return [
    new Paragraph({
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: "OUDERSCHAPSPLAN", bold: true, size: 36 })],
    }),
    empty(),
  ];
}

function considerans(a: ValidatedAnswers): Paragraph[] {
  const naam1 = fullName(a.ouder1_voornaam, a.ouder1_achternaam);
  const naam2 = fullName(a.ouder2_voornaam, a.ouder2_achternaam);
  const lines: Paragraph[] = [
    h2("Considerans"),
    p(
      `Dit ouderschapsplan wordt opgesteld door ${naam1} en ${naam2} (hierna: "partijen") in het kader van de wettelijke verplichting bedoeld in artikel 815 lid 2 en lid 3 van het Wetboek van Burgerlijke Rechtsvordering.`
    ),
  ];

  if (a.burgerlijke_staat === "gehuwd") {
    lines.push(
      p(
        `Partijen zijn op ${formatDateNL(a.datum_huwelijk_gp)} te ${a.plaats_huwelijk_gp} met elkaar gehuwd.`
      )
    );
  } else if (a.burgerlijke_staat === "geregistreerd_partnerschap") {
    lines.push(
      p(
        `Partijen zijn op ${formatDateNL(a.datum_huwelijk_gp)} te ${a.plaats_huwelijk_gp} een geregistreerd partnerschap aangegaan.`
      )
    );
  } else {
    lines.push(p(`Partijen hebben samengewoond zonder formele registratie.`));
  }

  lines.push(
    p(
      `Op ${formatDateNL(a.datum_uiteen)} zijn partijen feitelijk uit elkaar gegaan.`
    )
  );

  if (a.echtscheidingsverzoek === "ingediend") {
    lines.push(
      p(
        `Een verzoek tot echtscheiding (dan wel ontbinding van het geregistreerd partnerschap) is reeds ingediend bij de bevoegde rechtbank.`
      )
    );
  }

  lines.push(empty());
  return lines;
}

function artikel1Partijen(a: ValidatedAnswers): Paragraph[] {
  return [
    h2("Artikel 1 — Partijen"),
    p(
      `1.1 ${fullName(a.ouder1_voornaam, a.ouder1_achternaam)}, geboren op ${formatDateNL(a.ouder1_geboortedatum)} te ${a.ouder1_geboorteplaats}, wonende te ${adresVolledig(a.ouder1_adres, a.ouder1_postcode, a.ouder1_woonplaats)}, hierna te noemen "ouder 1".`
    ),
    p(
      `1.2 ${fullName(a.ouder2_voornaam, a.ouder2_achternaam)}, geboren op ${formatDateNL(a.ouder2_geboortedatum)} te ${a.ouder2_geboorteplaats}, wonende te ${adresVolledig(a.ouder2_adres, a.ouder2_postcode, a.ouder2_woonplaats)}, hierna te noemen "ouder 2".`
    ),
    p(
      `Ouder 1 en ouder 2 worden tezamen aangeduid als "partijen" of "de ouders".`
    ),
    empty(),
  ];
}

function artikel2Kinderen(a: ValidatedAnswers): Paragraph[] {
  const aantal = a.kinderen.length;
  const lijnen: Paragraph[] = [
    h2("Artikel 2 — Kinderen"),
    p(
      aantal === 1
        ? `2.1 Uit de relatie van partijen is het volgende minderjarige kind geboren:`
        : `2.1 Uit de relatie van partijen zijn de volgende minderjarige kinderen geboren:`
    ),
  ];
  a.kinderen.forEach((k, i) => {
    lijnen.push(
      p(
        `${i + 1}. ${fullName(k.voornaam, k.achternaam)}, geboren op ${formatDateNL(k.geboortedatum)} te ${k.geboorteplaats};`
      )
    );
  });
  lijnen.push(
    p(
      aantal === 1
        ? `hierna te noemen "het kind".`
        : `hierna gezamenlijk te noemen "de kinderen".`
    )
  );
  lijnen.push(empty());
  return lijnen;
}

function artikel3Gezag(a: ValidatedAnswers): Paragraph[] {
  let tekst: string;
  switch (a.gezag) {
    case "samen":
      tekst =
        "3.1 Partijen oefenen gezamenlijk het ouderlijk gezag uit en zullen dat blijven doen na het uiteengaan.";
      break;
    case "ouder1":
      tekst =
        "3.1 Het ouderlijk gezag wordt uitsluitend uitgeoefend door ouder 1.";
      break;
    case "ouder2":
      tekst =
        "3.1 Het ouderlijk gezag wordt uitsluitend uitgeoefend door ouder 2.";
      break;
  }
  return [h2("Artikel 3 — Ouderlijk gezag"), p(tekst), empty()];
}

function artikel4Hoofdverblijf(a: ValidatedAnswers): Paragraph[] {
  const lijnen: Paragraph[] = [h2("Artikel 4 — Hoofdverblijf en BRP-inschrijving")];
  const aantal = a.kinderen.length;

  // Per-kind hoofdverblijf
  a.kinderen.forEach((k, i) => {
    const naam = fullName(k.voornaam, k.achternaam);
    let tekst: string;
    switch (k.hoofdverblijf) {
      case "ouder1":
        tekst = `4.${i + 1} ${naam} heeft hoofdverblijf bij ouder 1 op het adres ${adresVolledig(a.ouder1_adres, a.ouder1_postcode, a.ouder1_woonplaats)}, en staat op dit adres ingeschreven in de Basisregistratie Personen.`;
        break;
      case "ouder2":
        tekst = `4.${i + 1} ${naam} heeft hoofdverblijf bij ouder 2 op het adres ${adresVolledig(a.ouder2_adres, a.ouder2_postcode, a.ouder2_woonplaats)}, en staat op dit adres ingeschreven in de Basisregistratie Personen.`;
        break;
      case "co_ouderschap":
        const inschrijfAdres =
          k.inschrijfadres === "ouder2"
            ? adresVolledig(a.ouder2_adres, a.ouder2_postcode, a.ouder2_woonplaats)
            : adresVolledig(a.ouder1_adres, a.ouder1_postcode, a.ouder1_woonplaats);
        tekst = `4.${i + 1} ${naam} verblijft beurtelings bij beide ouders (co-ouderschap), conform de zorgregeling als beschreven in artikel 5. Voor administratieve doeleinden (Basisregistratie Personen, kinderbijslag, zorgtoeslag) staat ${naam} ingeschreven op het adres ${inschrijfAdres}.`;
        break;
    }
    lijnen.push(p(tekst));
  });

  if (aantal > 1) {
    lijnen.push(
      p(
        `Partijen verklaren dat de keuze van het hoofdverblijf primair is gemaakt in het belang van ${pluralKind(aantal, "het kind", "de kinderen")}.`,
        { italic: true }
      )
    );
  }

  lijnen.push(empty());
  return lijnen;
}

function artikel5Zorgregeling(a: ValidatedAnswers): Paragraph[] {
  const lijnen: Paragraph[] = [h2("Artikel 5 — Zorg- en opvoedingsregeling")];

  switch (a.zorg_type) {
    case "standaard_week_om_week":
      lijnen.push(
        p(
          `5.1 Partijen komen overeen dat het kind / de kinderen week om week verblijft / verblijven bij ouder 1 en ouder 2. De wisseldag is een vaste dag in de week, in onderling overleg vast te stellen.`
        )
      );
      break;
    case "standaard_5_2_2_5":
      lijnen.push(
        p(
          `5.1 Partijen komen een 5/2-2/5-schema overeen: door de week verblijft het kind / verblijven de kinderen bij de hoofdverblijfouder; de weekenden worden gelijk verdeeld tussen partijen.`
        )
      );
      break;
    case "per_dag":
      lijnen.push(
        p(`5.1 Partijen komen de volgende vaste dagverdeling overeen:`)
      );
      const dagen: Array<[string, string | undefined]> = [
        ["maandag", a.zorg_per_dag_maandag],
        ["dinsdag", a.zorg_per_dag_dinsdag],
        ["woensdag", a.zorg_per_dag_woensdag],
        ["donderdag", a.zorg_per_dag_donderdag],
        ["vrijdag", a.zorg_per_dag_vrijdag],
        ["zaterdag", a.zorg_per_dag_zaterdag],
        ["zondag", a.zorg_per_dag_zondag],
      ];
      dagen.forEach(([dag, val]) => {
        if (val) {
          const tekst = ZORG_DAG_TEKST[val] || val;
          lijnen.push(p(`— ${dag.charAt(0).toUpperCase() + dag.slice(1)}: ${tekst}.`));
        }
      });
      break;
    case "vrij":
      lijnen.push(
        p(
          `5.1 Partijen komen de volgende zorgregeling overeen: ${a.zorg_vrij_beschrijving}`
        )
      );
      break;
    case "in_overleg":
      lijnen.push(
        p(
          `5.1 Partijen verdelen de zorg- en opvoedingstaken in onderling overleg, waarbij steeds het belang van het kind / de kinderen leidend is. Partijen streven naar een evenwichtige verdeling die past bij de actuele leef- en werkomstandigheden.`
        )
      );
      break;
  }

  // Overdracht
  let overdrachtTekst = "";
  switch (a.overdracht_locatie) {
    case "ouder1_huis":
      overdrachtTekst = `Overdracht vindt plaats bij de woning van ouder 1`;
      break;
    case "ouder2_huis":
      overdrachtTekst = `Overdracht vindt plaats bij de woning van ouder 2`;
      break;
    case "school":
      overdrachtTekst = `Overdracht vindt plaats op school of bij de kinderopvang`;
      break;
    case "neutraal":
      overdrachtTekst = `Overdracht vindt plaats op een neutrale locatie, in onderling overleg te bepalen`;
      break;
    case "anders":
      overdrachtTekst = `Overdracht vindt plaats: ${a.overdracht_locatie_anders}`;
      break;
    case "in_overleg":
      overdrachtTekst = `De plaats van overdracht wordt steeds in onderling overleg bepaald`;
      break;
  }
  if (a.overdracht_tijd && a.overdracht_tijd.trim()) {
    overdrachtTekst += `, met als vaste tijd ${a.overdracht_tijd}`;
  }
  lijnen.push(p(`5.2 ${overdrachtTekst}.`));

  // Halen / brengen
  let haalBrengTekst = "";
  switch (a.ophalen_brengen) {
    case "ouder1_haalt":
      haalBrengTekst = "Ouder 1 haalt het kind / de kinderen op; ouder 2 brengt.";
      break;
    case "ouder2_haalt":
      haalBrengTekst = "Ouder 2 haalt het kind / de kinderen op; ouder 1 brengt.";
      break;
    case "wisselend":
      haalBrengTekst = "Halen en brengen wisselt per overdracht.";
      break;
    case "in_overleg":
      haalBrengTekst = "Halen en brengen wordt per gelegenheid in onderling overleg geregeld.";
      break;
    case "nvt":
      haalBrengTekst = "Halen en brengen is niet van toepassing in dit zorgschema.";
      break;
  }
  lijnen.push(p(`5.3 ${haalBrengTekst}`));
  lijnen.push(empty());
  return lijnen;
}

function artikel6Vakanties(a: ValidatedAnswers): Paragraph[] {
  const lijnen: Paragraph[] = [h2("Artikel 6 — Schoolvakanties")];

  function vakantieRegel(label: string, val: string, anders?: string): string {
    if (val === "anders" && anders) return `${label} ${anders}`;
    const tekst = VAKANTIE_TEKST[val] || val;
    return `${label} ${tekst}.`;
  }

  lijnen.push(
    p(`6.1 De zomervakantie ${VAKANTIE_TEKST[a.vakantie_zomer] || a.vakantie_zomer}${a.vakantie_zomer === "anders" ? `, namelijk: ${a.vakantie_zomer_anders}` : ""}.`)
  );
  lijnen.push(
    p(`6.2 De kerstvakantie ${VAKANTIE_TEKST[a.vakantie_kerst] || a.vakantie_kerst}${a.vakantie_kerst === "anders" ? `, namelijk: ${a.vakantie_kerst_anders}` : ""}.`)
  );
  lijnen.push(
    p(`6.3 De voorjaarsvakantie ${VAKANTIE_TEKST[a.vakantie_voorjaar] || a.vakantie_voorjaar}${a.vakantie_voorjaar === "anders" ? `, namelijk: ${a.vakantie_voorjaar_anders}` : ""}.`)
  );
  lijnen.push(
    p(`6.4 De meivakantie ${VAKANTIE_TEKST[a.vakantie_mei] || a.vakantie_mei}${a.vakantie_mei === "anders" ? `, namelijk: ${a.vakantie_mei_anders}` : ""}.`)
  );
  lijnen.push(
    p(`6.5 De herfstvakantie ${VAKANTIE_TEKST[a.vakantie_herfst] || a.vakantie_herfst}${a.vakantie_herfst === "anders" ? `, namelijk: ${a.vakantie_herfst_anders}` : ""}.`)
  );
  lijnen.push(empty());
  return lijnen;
}

function artikel7Feestdagen(a: ValidatedAnswers): Paragraph[] {
  const lijnen: Paragraph[] = [
    h2("Artikel 7 — Feestdagen, verjaardagen en bijzondere dagen"),
  ];

  function regel(num: string, label: string, val: string): void {
    const tekst = FEESTDAG_TEKST[val] || val;
    lijnen.push(p(`${num} ${label} ${tekst}.`));
  }

  regel("7.1", "Eerste Kerstdag", a.feestdag_kerst_eerste);
  regel("7.2", "Tweede Kerstdag", a.feestdag_kerst_tweede);
  regel("7.3", "Oudjaarsavond / Nieuwjaarsdag", a.feestdag_oudjaar_nieuwjaar);
  regel("7.4", "Pasen (1e en 2e Paasdag)", a.feestdag_pasen);
  regel("7.5", "Hemelvaartsdag", a.feestdag_hemelvaart);
  regel("7.6", "Pinksteren (1e en 2e Pinksterdag)", a.feestdag_pinksteren);
  regel("7.7", "Koningsdag", a.feestdag_koningsdag);
  regel("7.8", "Sinterklaasavond (5 december)", a.feestdag_sinterklaas);

  // Religieuze feestdagen
  let nr = 9;
  if (a.religieuze_feestdagen_relevant === "ja_islamitisch") {
    if (a.feestdag_eid_al_fitr) {
      regel(`7.${nr++}`, "Eid al-Fitr (Suikerfeest)", a.feestdag_eid_al_fitr);
    }
    if (a.feestdag_eid_al_adha) {
      regel(`7.${nr++}`, "Eid al-Adha (Offerfeest)", a.feestdag_eid_al_adha);
    }
    if (a.feestdag_ramadan_overleg) {
      const ramTekst =
        a.feestdag_ramadan_overleg === "kind_doet_mee"
          ? "Ten aanzien van de Ramadan: het kind doet mee aan het vasten en beide ouders ondersteunen dit."
          : a.feestdag_ramadan_overleg === "in_overleg"
          ? "Ten aanzien van de Ramadan: afspraken per jaar in overleg, afhankelijk van de leeftijd en wens van het kind."
          : "Ten aanzien van de Ramadan: niet van toepassing.";
      lijnen.push(p(`7.${nr++} ${ramTekst}`));
    }
  } else if (
    (a.religieuze_feestdagen_relevant === "ja_joods" ||
      a.religieuze_feestdagen_relevant === "ja_hindoe" ||
      a.religieuze_feestdagen_relevant === "ja_anders") &&
    a.feestdag_religieus_anders
  ) {
    lijnen.push(
      p(
        `7.${nr++} Religieuze feestdagen: ${a.feestdag_religieus_anders}.`
      )
    );
  }

  // Verjaardagen
  let vjTekst = "";
  switch (a.verjaardag_kind) {
    case "om_jaar":
      vjTekst =
        "wordt om en om gevierd: in even jaren bij ouder 1, in oneven jaren bij ouder 2";
      break;
    case "altijd_hoofdverblijf":
      vjTekst =
        "wordt steeds gevierd bij de hoofdverblijfouder, met de mogelijkheid voor de andere ouder om langs te komen";
      break;
    case "samen_vieren":
      vjTekst = "wordt waar mogelijk gezamenlijk gevierd";
      break;
    case "in_overleg":
      vjTekst = "wordt jaarlijks in onderling overleg vastgesteld";
      break;
  }
  lijnen.push(
    p(`7.${nr++} De verjaardag van het kind / de kinderen ${vjTekst}.`)
  );

  // Verjaardagen ouders
  function ouderVjTekst(val: string): string {
    switch (val) {
      case "ja_indien_zorgdag":
        return "indien dit op een reguliere zorgdag valt";
      case "ja_altijd":
        return "altijd, ook indien geen zorgdag";
      case "in_overleg":
        return "in overleg";
      case "nvt":
        return "niet van toepassing";
      default:
        return val;
    }
  }
  lijnen.push(
    p(
      `7.${nr++} Op de verjaardag van ouder 1 bezoekt het kind / bezoeken de kinderen ouder 1: ${ouderVjTekst(a.verjaardag_ouder1)}.`
    )
  );
  lijnen.push(
    p(
      `7.${nr++} Op de verjaardag van ouder 2 bezoekt het kind / bezoeken de kinderen ouder 2: ${ouderVjTekst(a.verjaardag_ouder2)}.`
    )
  );

  // Moederdag/vaderdag
  let mvdTekst = "";
  switch (a.moederdag_vaderdag) {
    case "bij_betreffende_ouder":
      mvdTekst = "Op Moederdag verblijft het kind / verblijven de kinderen bij ouder 1 indien zij moeder is, dan wel bij ouder 2 indien hij/zij moeder is. Op Vaderdag geldt hetzelfde principe voor de vader. Bij gelijkgeslachtelijke ouders wordt de regeling in overleg ingevuld.";
      break;
    case "in_overleg":
      mvdTekst = "Moederdag en Vaderdag worden in onderling overleg ingevuld.";
      break;
    case "nvt":
      mvdTekst = "Moederdag en Vaderdag zijn niet van toepassing.";
      break;
  }
  lijnen.push(p(`7.${nr++} ${mvdTekst}`));
  lijnen.push(empty());
  return lijnen;
}

function artikel8School(a: ValidatedAnswers): Paragraph[] {
  const lijnen: Paragraph[] = [h2("Artikel 8 — School en opvoeding")];

  if (a.school_relevant === "nog_niet") {
    lijnen.push(
      p(
        `8.1 Op het moment van ondertekening gaan / gaat het kind / de kinderen nog niet naar school. Onderstaande afspraken treden in werking zodra dit wel het geval is.`
      )
    );
  } else if (a.school_naam) {
    lijnen.push(
      p(`8.1 Het kind / de kinderen volgen onderwijs op ${a.school_naam}.`)
    );
  }

  const keuzeTekst: Record<string, string> = {
    samen: "wordt door beide ouders gezamenlijk gemaakt",
    hoofdverblijfouder: "wordt door de hoofdverblijfouder gemaakt, na consultatie van de andere ouder",
    in_overleg: "wordt in onderling overleg gemaakt",
  };
  lijnen.push(p(`8.2 De keuze van school ${keuzeTekst[a.school_keuze]}.`));
  lijnen.push(p(`8.3 Een wijziging van school ${keuzeTekst[a.school_wijziging]}.`));

  if (a.school_relevant === "ja") {
    const oudergespTekst: Record<string, string> = {
      samen: "wonen beide ouders bij, indien mogelijk gezamenlijk",
      om_beurten: "wonen ouders om en om bij",
      in_overleg: "worden in onderling overleg bijgewoond",
    };
    if (a.oudergesprekken) {
      lijnen.push(
        p(`8.4 Oudergesprekken op school ${oudergespTekst[a.oudergesprekken]}.`)
      );
    }

    const ouderavTekst: Record<string, string> = {
      samen: "wonen beide ouders bij",
      om_beurten: "wonen ouders om en om bij",
      in_overleg: "worden in onderling overleg bijgewoond",
    };
    if (a.ouderavonden) {
      lijnen.push(
        p(`8.5 Algemene ouderavonden ${ouderavTekst[a.ouderavonden]}.`)
      );
    }

    const rapportTekst: Record<string, string> = {
      automatisch: "Beide ouders ontvangen automatisch alle rapporten en schoolinformatie van school.",
      op_verzoek: "Hoofdverblijfouder deelt rapporten op verzoek van de andere ouder.",
      via_school: "Beide ouders hebben directe toegang tot het ouderportaal van de school.",
    };
    if (a.rapporten_delen) {
      lijnen.push(p(`8.6 ${rapportTekst[a.rapporten_delen]}`));
    }

    if (a.huiswerk_verantwoordelijk && a.huiswerk_verantwoordelijk !== "nvt") {
      const hwTekst: Record<string, string> = {
        verblijfouder: "Huiswerkbegeleiding gebeurt door de ouder bij wie het kind die week verblijft.",
        in_overleg: "Huiswerkbegeleiding wordt in onderling overleg geregeld.",
      };
      lijnen.push(p(`8.7 ${hwTekst[a.huiswerk_verantwoordelijk]}`));
    }

    if (a.ouderbijdrage_verdeling) {
      const obTekst: Record<string, string> = {
        samen_helft: "Beide ouders dragen elk de helft van de vrijwillige ouderbijdrage.",
        naar_rato_inkomen:
          "Beide ouders dragen bij naar rato van draagkracht.",
        verblijfouder_betaalt: "De hoofdverblijfouder voldoet de ouderbijdrage.",
        in_overleg: "De ouderbijdrage wordt in onderling overleg geregeld.",
      };
      lijnen.push(p(`8.8 ${obTekst[a.ouderbijdrage_verdeling]}`));
    }
  }

  if (a.levensbeschouwing_relevant === "ja" && a.levensbeschouwing_beschrijving) {
    lijnen.push(
      p(
        `8.9 Levensbeschouwelijke / religieuze opvoeding: ${a.levensbeschouwing_beschrijving}`
      )
    );
  }

  if (a.taalonderwijs_relevant === "ja" && a.taalonderwijs_beschrijving) {
    lijnen.push(
      p(`8.10 Taalonderwijs: ${a.taalonderwijs_beschrijving}`)
    );
  }

  lijnen.push(empty());
  return lijnen;
}

function artikel9Medisch(a: ValidatedAnswers): Paragraph[] {
  const lijnen: Paragraph[] = [h2("Artikel 9 — Medische zaken")];

  const keuzeTekst: Record<string, string> = {
    gezamenlijk: "wordt gezamenlijk gemaakt",
    verblijfouder_kiest: "wordt gemaakt door de hoofdverblijfouder",
    kind_houdt_huidige: "blijft ongewijzigd: het kind houdt de huidige zorgverlener",
    in_overleg: "wordt in onderling overleg gemaakt",
  };

  lijnen.push(p(`9.1 De keuze van huisarts ${keuzeTekst[a.huisarts_keuze]}.`));
  lijnen.push(p(`9.2 De keuze van tandarts ${keuzeTekst[a.tandarts_keuze]}.`));

  const beslTekst: Record<string, string> = {
    samen_alle: "Alle medische beslissingen, inclusief medicatie en behandelingen, worden gezamenlijk genomen.",
    verblijfouder_klein_samen_groot:
      "Kleine medische beslissingen worden door de aanwezige ouder genomen; ingrijpende beslissingen (operaties, langdurige behandelingen) worden gezamenlijk genomen.",
    in_overleg: "Medische beslissingen worden in onderling overleg genomen.",
  };
  lijnen.push(p(`9.3 ${beslTekst[a.medische_beslissingen]}`));

  const vaccTekst: Record<string, string> = {
    volgens_rivm: "Het kind / de kinderen wordt / worden gevaccineerd volgens het Rijksvaccinatieprogramma.",
    samen_beslissen: "Per vaccinatie nemen partijen gezamenlijk een beslissing.",
    in_overleg: "Vaccinaties worden in onderling overleg geregeld.",
  };
  if (a.vaccinaties === "anders" && a.vaccinaties_anders) {
    lijnen.push(p(`9.4 Vaccinaties: ${a.vaccinaties_anders}`));
  } else {
    lijnen.push(p(`9.4 ${vaccTekst[a.vaccinaties] || ""}`));
  }

  if (a.ggz_jeugdhulp !== "nvt") {
    const ggzTekst: Record<string, string> = {
      samen_beslissen: "GGZ-zorg en jeugdhulp worden alleen na gezamenlijke beslissing van beide ouders ingeschakeld.",
      verblijfouder: "GGZ-zorg en jeugdhulp worden door de hoofdverblijfouder geregeld, met informatie naar de andere ouder.",
      in_overleg: "Inzet van GGZ-zorg en jeugdhulp gebeurt in onderling overleg.",
    };
    lijnen.push(p(`9.5 ${ggzTekst[a.ggz_jeugdhulp] || ""}`));
  }

  const spoedTekst: Record<string, string> = {
    elke_ouder_handelt:
      "In spoedgevallen handelt de aanwezige ouder zelfstandig en informeert direct daarna de andere ouder.",
    altijd_informeren: "In spoedgevallen wordt de andere ouder altijd zo snel mogelijk geïnformeerd.",
    in_overleg: "Spoedgevallen worden naar redelijkheid afgehandeld, in overleg waar mogelijk.",
  };
  lijnen.push(p(`9.6 ${spoedTekst[a.spoedgeval_protocol]}`));

  lijnen.push(empty());
  return lijnen;
}

function artikel10Communicatie(a: ValidatedAnswers): Paragraph[] {
  const lijnen: Paragraph[] = [
    h2("Artikel 10 — Informatieplicht, consultatie en communicatie"),
    p(
      `Conform artikel 815 lid 3 sub b en c Rv komen partijen het volgende overeen:`,
      { italic: true }
    ),
  ];

  const kanaalTekst: Record<string, string> = {
    ouder_app: "via een speciale ouder-app",
    whatsapp: "via WhatsApp",
    email: "via e-mail",
    anders: a.communicatie_kanaal_anders || "via een nader te bepalen kanaal",
  };
  lijnen.push(
    p(`10.1 Partijen communiceren over zaken die het kind betreffen ${kanaalTekst[a.communicatie_kanaal]}.`)
  );

  const freqTekst: Record<string, string> = {
    wekelijks: "wekelijks",
    maandelijks: "maandelijks",
    elk_kwartaal: "elk kwartaal",
    halfjaarlijks: "halfjaarlijks",
    op_verzoek: "op verzoek van een van beiden",
  };
  lijnen.push(
    p(`10.2 Partijen plegen ${freqTekst[a.ouderoverleg_frequentie]} structureel ouderoverleg.`)
  );

  const infoTekst: Record<string, string> = {
    binnen_24u:
      "Bij belangrijke gebeurtenissen (waaronder ziekte, ongevallen, schoolproblemen) informeren partijen elkaar binnen 24 uur.",
    binnen_week: "Bij belangrijke gebeurtenissen informeren partijen elkaar binnen één week.",
    in_overleg: "Bij belangrijke gebeurtenissen informeren partijen elkaar zo spoedig mogelijk, naar redelijkheid.",
  };
  lijnen.push(p(`10.3 ${infoTekst[a.informeren_belangrijk]}`));

  lijnen.push(
    p(
      `10.4 Partijen consulteren elkaar over belangrijke beslissingen die het kind aangaan, waaronder schoolkeuze, medische beslissingen, religieuze opvoeding en vakanties.`
    )
  );

  // Contact kind ↔ andere ouder
  if (a.contact_andere_ouder !== "nvt") {
    let contactTekst = "";
    switch (a.contact_andere_ouder) {
      case "vrij":
        contactTekst =
          "10.5 Het kind / de kinderen mag / mogen vrij contact opnemen met de andere ouder, ongeacht bij wie het kind op dat moment verblijft.";
        break;
      case "vaste_belmomenten":
        contactTekst = `10.5 Tijdens periodes waarin het kind / de kinderen niet bij een ouder verblijft, vinden vaste belmomenten plaats: ${a.contact_andere_ouder_frequentie || "in onderling overleg"}.`;
        break;
      case "in_overleg":
        contactTekst =
          "10.5 Contact tussen het kind / de kinderen en de niet-verblijfouder wordt in overleg geregeld.";
        break;
    }
    lijnen.push(p(contactTekst));
    lijnen.push(
      p(
        `Geen van beide partijen zal het contact tussen kind en andere ouder beletten of belemmeren.`,
        { italic: true }
      )
    );
  }

  lijnen.push(empty());
  return lijnen;
}

function artikel11Reizen(a: ValidatedAnswers): Paragraph[] {
  if (a.reizen_relevant === "nee_skip") {
    return [
      h2("Artikel 11 — Reizen, paspoort en verhuizing"),
      p(
        `11.1 Partijen hebben geen specifieke afspraken vastgelegd. De wettelijke regels rondom reizen met minderjarigen, paspoortaanvraag en verhuizing zijn van toepassing.`
      ),
      empty(),
    ];
  }

  const lijnen: Paragraph[] = [h2("Artikel 11 — Reizen, paspoort en verhuizing")];

  const binnenTekst: Record<string, string> = {
    vrij: "Reizen binnen Nederland is vrij, zonder voorafgaande toestemming van de andere ouder.",
    informeren: "Reizen binnen Nederland gebeurt na voorafgaande informatie aan de andere ouder.",
    in_overleg: "Reizen binnen Nederland gebeurt in overleg met de andere ouder.",
  };
  if (a.reizen_binnenland) {
    lijnen.push(p(`11.1 ${binnenTekst[a.reizen_binnenland]}`));
  }

  const euTekst: Record<string, string> = {
    vrij: "Reizen binnen de Europese Unie is vrij toegestaan.",
    informeren_vooraf: "Reizen binnen de Europese Unie gebeurt na voorafgaande informatie.",
    toestemming_vereist: "Voor reizen binnen de Europese Unie is schriftelijke toestemming van de andere ouder vereist.",
    in_overleg: "Reizen binnen de Europese Unie gebeurt in onderling overleg.",
  };
  if (a.reizen_buitenland_eu) {
    lijnen.push(p(`11.2 ${euTekst[a.reizen_buitenland_eu]}`));
  }

  const buitenTekst: Record<string, string> = {
    vrij: "Reizen buiten de Europese Unie is vrij toegestaan.",
    informeren_vooraf: "Reizen buiten de Europese Unie gebeurt na voorafgaande informatie.",
    toestemming_vereist:
      "Voor reizen buiten de Europese Unie is schriftelijke toestemming van de andere ouder vereist, inclusief het standaard 'consent letter'.",
    in_overleg: "Reizen buiten de Europese Unie gebeurt in onderling overleg.",
  };
  if (a.reizen_buitenland_buiten_eu) {
    lijnen.push(p(`11.3 ${buitenTekst[a.reizen_buitenland_buiten_eu]}`));
  }

  const paspTekst: Record<string, string> = {
    verblijfouder: "Het paspoort en/of identiteitsbewijs van het kind wordt bewaard bij de hoofdverblijfouder.",
    afwisselend:
      "Het paspoort en/of identiteitsbewijs reist mee met het kind, afhankelijk van bij wie het kind verblijft.",
    anders: a.paspoort_id_anders
      ? `Bewaring van paspoort en/of identiteitsbewijs: ${a.paspoort_id_anders}`
      : "",
    in_overleg: "Bewaring van paspoort en/of identiteitsbewijs wordt in overleg geregeld.",
  };
  if (a.paspoort_id_bewaring) {
    lijnen.push(p(`11.4 ${paspTekst[a.paspoort_id_bewaring]}`));
  }

  const afstTekst: Record<string, string> = {
    geen_eis: "Geen specifieke afstandsgrens bij verhuizing.",
    max_50km:
      "Een verhuizing van meer dan 50 kilometer vereist voorafgaand overleg met de andere ouder.",
    max_100km:
      "Een verhuizing van meer dan 100 kilometer vereist voorafgaand overleg met de andere ouder.",
    anders: a.verhuizen_minimum_afstand_anders
      ? `Verhuizing: ${a.verhuizen_minimum_afstand_anders}`
      : "",
  };
  if (a.verhuizen_minimum_afstand) {
    lijnen.push(p(`11.5 ${afstTekst[a.verhuizen_minimum_afstand]}`));
  }

  if (a.verhuizen_buitenland) {
    const bvTekst: Record<string, string> = {
      niet_zonder_toestemming:
        "Verhuizing met het kind naar het buitenland is niet toegestaan zonder voorafgaande schriftelijke toestemming van de andere ouder.",
      in_overleg: "Verhuizing met het kind naar het buitenland gebeurt in overleg.",
    };
    lijnen.push(p(`11.6 ${bvTekst[a.verhuizen_buitenland]}`));
  }

  lijnen.push(empty());
  return lijnen;
}

function artikel12Partners(a: ValidatedAnswers): Paragraph[] {
  if (a.nieuwe_partners_relevant === "nee_skip") {
    return [];
  }

  const lijnen: Paragraph[] = [h2("Artikel 12 — Nieuwe partners")];

  const introTekst: Record<string, string> = {
    geen_termijn:
      "Een nieuwe partner kan zonder vaste termijn aan het kind / de kinderen worden voorgesteld.",
    na_3_maanden:
      "Een nieuwe partner wordt pas na minimaal 3 maanden serieuze relatie aan het kind / de kinderen voorgesteld.",
    na_6_maanden:
      "Een nieuwe partner wordt pas na minimaal 6 maanden serieuze relatie aan het kind / de kinderen voorgesteld.",
    in_overleg:
      "Introductie van een nieuwe partner gebeurt in overleg tussen partijen.",
  };
  if (a.partner_introductie_termijn) {
    lijnen.push(p(`12.1 ${introTekst[a.partner_introductie_termijn]}`));
  }

  const overnTekst: Record<string, string> = {
    vrij: "Een nieuwe partner mag overnachten in de woning waar het kind / de kinderen verblijft / verblijven.",
    in_overleg: "Overnachten van een nieuwe partner gebeurt in overleg.",
    niet_eerste_jaar:
      "Een nieuwe partner overnacht niet in de woning binnen het eerste jaar van de relatie wanneer het kind / de kinderen aanwezig is / zijn.",
  };
  if (a.partner_overnachten) {
    lijnen.push(p(`12.2 ${overnTekst[a.partner_overnachten]}`));
  }

  const vakTekst: Record<string, string> = {
    vrij: "Een nieuwe partner mag mee op vakantie met het kind / de kinderen.",
    informeren: "Een nieuwe partner gaat mee op vakantie na voorafgaande informatie aan de andere ouder.",
    in_overleg: "Meegaan van een nieuwe partner op vakantie gebeurt in overleg.",
  };
  if (a.partner_op_vakantie) {
    lijnen.push(p(`12.3 ${vakTekst[a.partner_op_vakantie]}`));
  }

  lijnen.push(empty());
  return lijnen;
}

function artikel13Alimentatie(a: ValidatedAnswers): Paragraph[] {
  const lijnen: Paragraph[] = [
    h2("Artikel 13 — Kinderalimentatie en kosten"),
    p(
      `Conform artikel 815 lid 3 sub d Rv komen partijen het volgende overeen ten aanzien van de kosten van verzorging en opvoeding:`,
      { italic: true }
    ),
  ];

  switch (a.alimentatie_geregeld) {
    case "ja_vast_bedrag":
      const betaler = a.alimentatie_betaler === "ouder1" ? "ouder 1" : "ouder 2";
      const ontvanger = a.alimentatie_betaler === "ouder1" ? "ouder 2" : "ouder 1";
      lijnen.push(
        p(
          `13.1 ${betaler === "ouder 1" ? "Ouder 1" : "Ouder 2"} betaalt aan ${ontvanger} een bijdrage van ${euroFormat(a.alimentatie_bedrag_per_kind)} per kind per maand, met ingang van ${formatDateNL(a.alimentatie_ingangsdatum)}.`
        )
      );
      if (a.alimentatie_betaaldag) {
        lijnen.push(
          p(
            `13.2 Het bedrag wordt steeds bij vooruitbetaling voldaan, op of vóór de ${a.alimentatie_betaaldag}e dag van de maand.`
          )
        );
      }
      const idxTekst: Record<string, string> = {
        ja_wettelijk:
          "13.3 Het alimentatiebedrag wordt jaarlijks per 1 januari geïndexeerd volgens het wettelijk indexeringspercentage (Wet wijziging alimentatiebedragen).",
        nee_vast:
          "13.3 Partijen wijken af van wettelijke indexering: het bedrag blijft vast tot wijziging in onderling overleg.",
      };
      lijnen.push(p(idxTekst[a.alimentatie_indexering]));
      break;
    case "nee_co_ouderschap_gelijk":
      lijnen.push(
        p(
          `13.1 Bij gelijke verdeling (co-ouderschap) dragen partijen elk hun eigen kosten gedurende de zorgtijd. Aanvullende kosten worden naar rato van draagkracht gedragen.`
        )
      );
      break;
    case "nog_te_berekenen_trema":
      lijnen.push(
        p(
          `13.1 Het definitieve alimentatiebedrag wordt door partijen, in overleg met een (familie)advocaat, berekend volgens de TREMA-normen. Tot het moment van vaststelling betaalt de meest draagkrachtige ouder een voorlopige bijdrage in onderling overleg.`
        )
      );
      break;
    case "in_overleg":
      lijnen.push(
        p(
          `13.1 Partijen verdelen de kosten van het kind / de kinderen in onderling overleg, op basis van actuele draagkracht en behoefte.`
        )
      );
      break;
  }

  // Toeslagen
  let nr = 4;
  const kbTekst: Record<string, string> = {
    ouder1: "Ouder 1 ontvangt de kinderbijslag.",
    ouder2: "Ouder 2 ontvangt de kinderbijslag.",
    verdeeld: "De kinderbijslag wordt tussen partijen verdeeld.",
  };
  lijnen.push(p(`13.${nr++} ${kbTekst[a.kinderbijslag_ontvanger]}`));

  if (a.kgb_ontvanger !== "nvt") {
    const kgbTekst: Record<string, string> = {
      ouder1: "Ouder 1 ontvangt het kindgebonden budget.",
      ouder2: "Ouder 2 ontvangt het kindgebonden budget.",
      verdeeld: "Het kindgebonden budget wordt verdeeld.",
    };
    lijnen.push(p(`13.${nr++} ${kgbTekst[a.kgb_ontvanger] || ""}`));
  }

  const zvTekst: Record<string, string> = {
    ouder1_sluit_af: "Ouder 1 sluit de zorgverzekering voor het kind / de kinderen af.",
    ouder2_sluit_af: "Ouder 2 sluit de zorgverzekering voor het kind / de kinderen af.",
    in_overleg: "De zorgverzekering wordt in overleg afgesloten.",
  };
  lijnen.push(p(`13.${nr++} ${zvTekst[a.zorgverzekering]}`));

  const zvpTekst: Record<string, string> = {
    betaler_alimentatie: "De premie is inbegrepen in het alimentatiebedrag.",
    verblijfouder: "De hoofdverblijfouder voldoet de premie zelf.",
    samen_helft: "Beide ouders voldoen elk de helft van de premie.",
  };
  lijnen.push(p(`13.${nr++} ${zvpTekst[a.zorgverzekering_premie]}`));

  if (a.spaarrekening_kind !== "geen_spaarrekening") {
    const spTekst: Record<string, string> = {
      ouder1_beheert: "De spaarrekening van het kind wordt beheerd door ouder 1.",
      ouder2_beheert: "De spaarrekening van het kind wordt beheerd door ouder 2.",
      samen_beheer: "De spaarrekening van het kind wordt door beide ouders gezamenlijk beheerd.",
    };
    lijnen.push(p(`13.${nr++} ${spTekst[a.spaarrekening_kind]}`));
  }

  // Buitengewone kosten
  let bgTekst = "";
  switch (a.buitengewone_kosten) {
    case "samen_naar_rato":
      bgTekst = "Buitengewone kosten (zoals orthodontie en ernstige medische zorg) worden door partijen naar rato van draagkracht gedragen.";
      break;
    case "vooraf_overleg":
      bgTekst = "Buitengewone kosten worden alleen aangegaan na voorafgaand overleg en akkoord van beide partijen.";
      break;
    case "drempelbedrag":
      bgTekst = `Boven een drempelbedrag van ${euroFormat(a.drempelbedrag_buitengewoon)} per gelegenheid is overleg vereist; daaronder draagt de partij die de kosten maakt deze zelf.`;
      break;
    case "verblijfouder_draagt":
      bgTekst = "Buitengewone kosten worden door de hoofdverblijfouder gedragen.";
      break;
  }
  lijnen.push(p(`13.${nr++} ${bgTekst}`));

  const ksTekst: Record<string, string> = {
    verblijfouder_draagt:
      "Kleding, sportkleding en standaard schoolspullen worden door de hoofdverblijfouder gedragen.",
    samen_naar_rato: "Kleding en standaard schoolspullen worden door beide ouders naar rato van draagkracht gedragen.",
    in_overleg: "Kleding en standaard schoolspullen worden in onderling overleg verdeeld.",
  };
  lijnen.push(p(`13.${nr++} ${ksTekst[a.kleding_sport_school]}`));

  const skTekst: Record<string, string> = {
    samen_naar_rato:
      "Kosten van schoolreizen, schoolkampen en eindexamenfeesten worden naar rato van draagkracht gedeeld.",
    verblijfouder: "Kosten van schoolreizen en schoolkampen worden door de hoofdverblijfouder gedragen.",
    vooraf_overleg: "Kosten van schoolreizen en schoolkampen worden per gelegenheid in overleg verdeeld.",
  };
  lijnen.push(p(`13.${nr++} ${skTekst[a.schoolreis_kamp]}`));

  lijnen.push(empty());
  return lijnen;
}

function artikel14Wijziging(a: ValidatedAnswers): Paragraph[] {
  const lijnen: Paragraph[] = [
    h2("Artikel 14 — Wijziging en evaluatie van het plan"),
  ];

  const evalTekst: Record<string, string> = {
    jaarlijks: "jaarlijks",
    tweejaarlijks: "elke twee jaar",
    elke_5_jaar: "elke vijf jaar",
    op_verzoek: "op verzoek van een ouder",
  };
  lijnen.push(
    p(
      `14.1 Partijen evalueren dit plan ${evalTekst[a.wijziging_evaluatie]} en passen het zo nodig aan, met inachtneming van de actuele behoeften van het kind / de kinderen.`
    )
  );

  const initTekst: Record<string, string> = {
    elke_ouder: "Elke ouder kan op elk moment een wijzigingsvoorstel doen.",
    in_overleg: "Wijzigingen komen tot stand in onderling overleg.",
  };
  lijnen.push(p(`14.2 ${initTekst[a.wijziging_initiatief]}`));

  lijnen.push(
    p(
      `14.3 Wijzigingen van dit plan worden steeds schriftelijk vastgelegd en door beide ouders ondertekend.`
    )
  );
  lijnen.push(empty());
  return lijnen;
}

function artikel15Geschillen(a: ValidatedAnswers): Paragraph[] {
  const lijnen: Paragraph[] = [h2("Artikel 15 — Geschillen")];

  const routeTekst: Record<string, string> = {
    mediation_eerst:
      "Bij geschillen over uitleg of uitvoering van dit plan zullen partijen in eerste instantie mediation inschakelen alvorens zich tot de rechter te wenden.",
    ouderschapsbemiddeling:
      "Bij geschillen schakelen partijen ouderschapsbemiddeling in via een gespecialiseerde bemiddelaar.",
    direct_rechter:
      "Bij geschillen kunnen partijen zich rechtstreeks tot de bevoegde rechter wenden.",
  };
  lijnen.push(p(`15.1 ${routeTekst[a.geschil_route]}`));

  if (a.geschil_route !== "direct_rechter") {
    const medTekst: Record<string, string> = {
      vrije_keuze: "De keuze van mediator wordt door partijen in onderling overleg gemaakt.",
      uit_lijst_advocaat: "De mediator wordt gekozen uit een door de (familie)advocaat van partijen voorgestelde shortlist.",
      vfas_geregistreerd:
        "Partijen kiezen een vFAS-geregistreerde mediator (Vereniging Familie- en erfrecht Advocaten Scheidingsmediators).",
    };
    lijnen.push(p(`15.2 ${medTekst[a.geschil_mediator]}`));
  }

  lijnen.push(
    p(
      `15.3 De Nederlandse rechter en het Nederlandse recht zijn van toepassing op de uitvoering van dit plan.`
    )
  );
  lijnen.push(empty());
  return lijnen;
}

function artikel16Slot(a: ValidatedAnswers): Paragraph[] {
  return [
    h2("Artikel 16 — Slotbepalingen"),
    p(
      `16.1 Dit plan treedt in werking op de datum van ondertekening en geldt totdat het kind / het jongste kind meerderjarig wordt, behoudens eerdere wijziging of beëindiging in onderling overleg.`
    ),
    p(
      `16.2 Indien één of meer bepalingen van dit plan in strijd komen te staan met dwingendrechtelijke regelgeving of jurisprudentie, blijven de overige bepalingen onverkort van toepassing.`
    ),
    p(
      `16.3 Partijen verklaren dat dit plan tot stand is gekomen op basis van zorgvuldige onderlinge afstemming en dat zij begrijpen dat in geval van twijfel juridisch advies van een advocaat raadzaam is.`
    ),
    empty(),
  ];
}

function ondertekening(a: ValidatedAnswers): Paragraph[] {
  const naam1 = fullName(a.ouder1_voornaam, a.ouder1_achternaam);
  const naam2 = fullName(a.ouder2_voornaam, a.ouder2_achternaam);
  return [
    empty(),
    h2("Ondertekening"),
    p(
      `Aldus overeengekomen en in tweevoud opgemaakt te ${a.ondertekening_plaats} op ${formatDateNL(a.ondertekening_datum)}.`
    ),
    empty(),
    empty(),
    p(`_________________________            _________________________`),
    p(`${naam1.padEnd(38, " ")}${naam2}`),
    p(`Ouder 1${" ".repeat(31)}Ouder 2`, { italic: true }),
  ];
}

function disclaimer(): Paragraph[] {
  return [
    empty(),
    new Paragraph({
      children: [
        new TextRun({
          text:
            "— Deze akte is gegenereerd door een geautomatiseerd systeem op basis van een gestandaardiseerde vragenlijst. Voor uw specifieke situatie kan juridisch advies van een advocaat aangewezen zijn. De inhoud is opgesteld voor demonstratiedoeleinden en is niet gevalideerd door een advocaat per branch.",
          italics: true,
          size: 18,
          color: "555555",
        }),
      ],
    }),
  ];
}

// ---------- Hoofdfunctie ----------

export async function generateOuderschapsplan(
  a: ValidatedAnswers
): Promise<Buffer> {
  const doc = new Document({
    creator: "Akte-generator (lawyertemplate POC)",
    title: "Ouderschapsplan",
    description:
      "Gegenereerd ouderschapsplan op basis van wizard-antwoorden conform art. 815 Rv",
    sections: [
      {
        properties: {},
        children: [
          ...titel(),
          ...considerans(a),
          ...artikel1Partijen(a),
          ...artikel2Kinderen(a),
          ...artikel3Gezag(a),
          ...artikel4Hoofdverblijf(a),
          ...artikel5Zorgregeling(a),
          ...artikel6Vakanties(a),
          ...artikel7Feestdagen(a),
          ...artikel8School(a),
          ...artikel9Medisch(a),
          ...artikel10Communicatie(a),
          ...artikel11Reizen(a),
          ...artikel12Partners(a),
          ...artikel13Alimentatie(a),
          ...artikel14Wijziging(a),
          ...artikel15Geschillen(a),
          ...artikel16Slot(a),
          ...ondertekening(a),
          ...disclaimer(),
        ],
      },
    ],
  });

  return await Packer.toBuffer(doc);
}

// ---------- Audit ----------

export type GenerationAudit = {
  template: "ouderschapsplan-volledig";
  templateVersion: string;
  generatedAt: string;
  branchesActivated: string[];
};

export const TEMPLATE_VERSION = "0.3.0-poc";

export function buildAudit(a: ValidatedAnswers): GenerationAudit {
  const branches: string[] = [
    "considerans",
    "artikel1_partijen",
    "artikel2_kinderen",
    `artikel3_gezag_${a.gezag}`,
    "artikel4_hoofdverblijf",
    `artikel5_zorgregeling_${a.zorg_type}`,
    "artikel6_vakanties",
    "artikel7_feestdagen",
    `artikel8_school_${a.school_relevant}`,
    "artikel9_medisch",
    "artikel10_communicatie",
    `artikel11_reizen_${a.reizen_relevant}`,
  ];
  if (a.nieuwe_partners_relevant === "ja") branches.push("artikel12_partners");
  branches.push(
    `artikel13_alimentatie_${a.alimentatie_geregeld}`,
    "artikel14_wijziging",
    `artikel15_geschillen_${a.geschil_route}`,
    "artikel16_slot",
    "ondertekening"
  );
  return {
    template: "ouderschapsplan-volledig",
    templateVersion: TEMPLATE_VERSION,
    generatedAt: new Date().toISOString(),
    branchesActivated: branches,
  };
}
