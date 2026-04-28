import Link from "next/link";

export default function Home() {
  return (
    <div className="container">
      <h1>Ouderschapsplan opstellen</h1>
      <p className="muted">
        Beantwoord een korte vragenlijst en ontvang direct een Word-document
        met de bepalingen voor uw situatie. Gemiddeld ingevuld in 3 minuten.
      </p>

      <div className="card">
        <h2>Wat krijgt u?</h2>
        <ul className="feature-list">
          <li>
            Een Word-document met artikelen voor partijen, kinderen en
            hoofdverblijf — afgestemd op uw antwoorden.
          </li>
          <li>
            Conditionele logica: alleen secties die op uw situatie van
            toepassing zijn worden opgenomen.
          </li>
          <li>
            Direct downloadbaar in <code>.docx</code>-formaat zodat u of uw
            advocaat het kan aanpassen.
          </li>
        </ul>

        <div className="cta-row">
          <Link href="/wizard" className="btn-link">
            <button className="primary">Start vragenlijst</button>
          </Link>
        </div>
      </div>

      <div className="card">
        <h2>Belangrijk om te weten</h2>
        <p className="muted">
          Dit is een <strong>proof-of-concept</strong>. Het demonstreert hoe
          een schema-gedreven wizard een juridische akte genereert met
          conditionele logica. De gegenereerde tekst is illustratief en niet
          door een advocaat juridisch gevalideerd.
        </p>
        <p className="muted">
          In productie wordt elke clausule per logische tak (branch) getest en
          getekend door een advocaat voordat de template live gaat.
        </p>
      </div>
    </div>
  );
}
