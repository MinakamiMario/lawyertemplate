/**
 * API route — POST /api/generate
 *
 * Ontvangt antwoorden, valideert via answersSchema (pre-render, kruisvalidatie),
 * en streamt een DOCX terug. Bij validatiefout: 400 met details.
 *
 * Logging: in productie wordt hier een audit-record geschreven. Voor de POC
 * loggen we naar de console.
 */

import { NextResponse } from "next/server";
import { answersSchema } from "@/lib/validation";
import { generateOuderschapsplan, buildAudit } from "@/lib/generator";

export const runtime = "nodejs"; // docx package vereist Node.js, niet edge

export async function POST(req: Request) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Ongeldige JSON" }, { status: 400 });
  }

  const result = answersSchema.safeParse(payload);
  if (!result.success) {
    return NextResponse.json(
      {
        error: "Validatiefout",
        issues: result.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  try {
    const buffer = await generateOuderschapsplan(result.data);
    const audit = buildAudit(result.data);
    // In productie: schrijf audit + answers (encrypted) naar de database.
    console.log("[generate]", JSON.stringify(audit));

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition":
          'attachment; filename="ouderschapsplan.docx"',
        "X-Template-Version": audit.templateVersion,
        "X-Branches-Activated": audit.branchesActivated.join(","),
      },
    });
  } catch (err) {
    console.error("[generate] error", err);
    return NextResponse.json(
      { error: "Fout bij genereren akte" },
      { status: 500 }
    );
  }
}
