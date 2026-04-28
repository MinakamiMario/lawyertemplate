import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Akte-generator POC — Ouderschapsplan",
  description:
    "Proof-of-concept: schema-gedreven wizard die een juridisch document genereert.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="nl">
      <body>
        <header className="site">
          <div className="inner">
            <a className="brand" href="/">
              Akte-generator
            </a>
            <span className="badge">Proof of concept</span>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site">
          POC — Architectuur-demonstratie. Niet voor productie.
        </footer>
      </body>
    </html>
  );
}
