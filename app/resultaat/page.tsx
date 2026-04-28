import Link from "next/link";

export default function ResultaatPage() {
  return (
    <div className="container">
      <div className="card">
        <h1>Akte gegenereerd</h1>
        <div className="banner success">
          Uw ouderschapsplan is gedownload als <code>ouderschapsplan.docx</code>
          .
        </div>
        <p>
          Open het document in Microsoft Word, Google Docs of LibreOffice. U
          kunt het verder aanpassen, opslaan en (laten) ondertekenen.
        </p>

        <h2>Wat dit POC laat zien</h2>
        <ul className="feature-list">
          <li>
            <strong>Schema-gedreven vragenlijst</strong> — vragen zijn data, niet
            code; toevoegen is JSON wijzigen.
          </li>
          <li>
            <strong>Conditionele logica</strong> — geen kinderen → geen artikel
            2/3; co-ouderschap → andere clausule.
          </li>
          <li>
            <strong>Type-safe data flow</strong> — schema → Zod-validatie →
            generator. Eén bron van waarheid.
          </li>
          <li>
            <strong>Audit-trail</strong> — elke generatie logt template-versie en
            geactiveerde branches (zie response-headers).
          </li>
          <li>
            <strong>Pre-render kruisvalidatie</strong> — geen akte zonder dat
            álle aanvullende voorwaarden kloppen.
          </li>
        </ul>

        <p className="muted">
          In productie wordt de Word-template door de advocaat zelf in Word
          beheerd via <code>docxtemplater</code>. De architectuur in deze POC
          (gescheiden lagen, deterministische generatie, branch-coverage)
          blijft identiek.
        </p>

        <div className="cta-row">
          <Link href="/wizard" className="btn-link">
            <button className="secondary">Nog een akte maken</button>
          </Link>
          <Link href="/" className="btn-link">
            <button className="secondary">Terug naar start</button>
          </Link>
        </div>
      </div>
    </div>
  );
}
