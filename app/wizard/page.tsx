"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  wizardSteps,
  type Answers,
  type Kind,
  type Question,
  type WizardStep,
} from "@/lib/schema";

type AnswersState = Partial<Answers>;
type Errors = Record<string, string>;

const REVIEW_ID = "__review__";

export default function WizardPage() {
  const router = useRouter();
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<AnswersState>({});
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitIssues, setSubmitIssues] = useState<
    Array<{ path: string; message: string }>
  >([]);

  // Steps die zichtbaar zijn (na showIf-filter), plus de virtuele review-stap.
  const steps: (WizardStep | { id: string; title: string })[] = useMemo(() => {
    const visible = wizardSteps
      .map((s) => ({
        ...s,
        questions: s.questions.filter((q) => !q.showIf || q.showIf(answers)),
      }))
      .filter((s) => s.questions.length > 0 || s.id === "kinderen"); // kinderen step heeft dynamische velden
    return [...visible, { id: REVIEW_ID, title: "Overzicht" }];
  }, [answers]);

  const currentStep = steps[stepIdx];
  const isReview = currentStep.id === REVIEW_ID;

  function update<K extends keyof Answers>(key: K, value: Answers[K]) {
    setAnswers((prev) => {
      const next: AnswersState = { ...prev, [key]: value };
      // Aantal kinderen → resize array
      if (key === "aantal_kinderen") {
        const n = Number(value) || 0;
        const current = (prev.kinderen as Kind[]) || [];
        if (n > current.length) {
          const blanco: Kind = {
            voornaam: "",
            achternaam: "",
            geboortedatum: "",
            geboorteplaats: "",
            hoofdverblijf: "ouder1",
          };
          next.kinderen = [
            ...current,
            ...Array.from({ length: n - current.length }, () => ({ ...blanco })),
          ];
        } else {
          next.kinderen = current.slice(0, n);
        }
      }
      return next;
    });
    setErrors({});
  }

  function updateKind<K extends keyof Kind>(
    index: number,
    field: K,
    value: Kind[K]
  ) {
    setAnswers((prev) => {
      const arr = ([...(prev.kinderen || [])] as Kind[]);
      arr[index] = { ...arr[index], [field]: value };
      return { ...prev, kinderen: arr };
    });
    setErrors({});
  }

  function validateCurrent(): boolean {
    if (isReview) return true;
    const step = currentStep as WizardStep;
    const errs: Errors = {};

    for (const q of step.questions) {
      if (!q.required) continue;
      const v = (answers as Record<string, unknown>)[q.id];
      if (v === undefined || v === null || v === "") {
        errs[q.id] = "Verplicht veld";
      }
    }

    // Specifiek voor kinderen-stap: per-kind velden
    if (step.id === "kinderen") {
      const arr = (answers.kinderen as Kind[]) || [];
      const aantal = answers.aantal_kinderen || 0;
      if (aantal > 0) {
        if (arr.length !== aantal) {
          errs._kinderen = `Vul gegevens in voor alle ${aantal} kinderen`;
        }
        arr.forEach((k, i) => {
          if (!k.voornaam || k.voornaam.length < 2)
            errs[`kinderen.${i}.voornaam`] = "Voornaam vereist";
          if (!k.achternaam || k.achternaam.length < 2)
            errs[`kinderen.${i}.achternaam`] = "Achternaam vereist";
          if (!k.geboortedatum)
            errs[`kinderen.${i}.geboortedatum`] = "Geboortedatum vereist";
          if (!k.geboorteplaats)
            errs[`kinderen.${i}.geboorteplaats`] = "Geboorteplaats vereist";
          if (!k.hoofdverblijf)
            errs[`kinderen.${i}.hoofdverblijf`] = "Hoofdverblijf vereist";
        });
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function next() {
    if (!validateCurrent()) return;
    if (stepIdx < steps.length - 1) setStepIdx(stepIdx + 1);
  }

  function back() {
    if (stepIdx > 0) setStepIdx(stepIdx - 1);
  }

  async function submit() {
    setSubmitting(true);
    setSubmitError(null);
    setSubmitIssues([]);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.issues) setSubmitIssues(data.issues);
        throw new Error(data.error || `Server gaf status ${res.status}`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "ouderschapsplan.docx";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      router.push("/resultaat");
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Onbekende fout");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container container--wide">
      <div className="progress" aria-label="Voortgang">
        {steps.map((s, i) => (
          <div
            key={s.id}
            className={`seg ${i < stepIdx ? "done" : i === stepIdx ? "active" : ""}`}
            title={s.title}
          />
        ))}
      </div>

      <div className="card">
        <h2>{currentStep.title}</h2>
        {!isReview && (currentStep as WizardStep).description && (
          <p className="muted">{(currentStep as WizardStep).description}</p>
        )}

        {!isReview ? (
          <StepFields
            step={currentStep as WizardStep}
            answers={answers}
            errors={errors}
            onUpdate={update}
            onUpdateKind={updateKind}
          />
        ) : (
          <ReviewSummary answers={answers} />
        )}

        {submitError && (
          <div className="banner error" role="alert" style={{ marginTop: 16 }}>
            <strong>Validatiefout:</strong> {submitError}
            {submitIssues.length > 0 && (
              <ul style={{ marginTop: 6, marginBottom: 0 }}>
                {submitIssues.map((iss, i) => (
                  <li key={i}>
                    <code>{iss.path}</code>: {iss.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="actions">
          <button className="secondary" onClick={back} disabled={stepIdx === 0 || submitting}>
            Terug
          </button>
          {!isReview ? (
            <button className="primary" onClick={next}>
              {stepIdx === steps.length - 2 ? "Naar overzicht" : "Volgende"}
            </button>
          ) : (
            <button className="primary" onClick={submit} disabled={submitting}>
              {submitting ? "Bezig met genereren..." : "Genereer akte"}
            </button>
          )}
        </div>
      </div>

      <p className="muted" style={{ marginTop: 12, fontSize: 13, textAlign: "right" }}>
        Stap {stepIdx + 1} van {steps.length}
      </p>
    </div>
  );
}

// ====================== Step renderer ======================

type StepFieldsProps = {
  step: WizardStep;
  answers: AnswersState;
  errors: Errors;
  onUpdate: <K extends keyof Answers>(key: K, value: Answers[K]) => void;
  onUpdateKind: <K extends keyof Kind>(index: number, field: K, value: Kind[K]) => void;
};

function StepFields({ step, answers, errors, onUpdate, onUpdateKind }: StepFieldsProps) {
  return (
    <>
      {step.questions.map((q) => (
        <QuestionField
          key={q.id}
          q={q}
          value={(answers as Record<string, unknown>)[q.id]}
          error={errors[q.id]}
          onChange={(v) => onUpdate(q.id as keyof Answers, v as Answers[keyof Answers])}
        />
      ))}

      {/* Speciale rendering: per-kind velden in de 'kinderen'-stap */}
      {step.id === "kinderen" && (answers.aantal_kinderen ?? 0) > 0 && (
        <KinderenFields
          kinderen={(answers.kinderen as Kind[]) || []}
          errors={errors}
          onUpdateKind={onUpdateKind}
        />
      )}

      {errors._kinderen && (
        <div className="banner error" role="alert">
          {errors._kinderen}
        </div>
      )}
    </>
  );
}

function KinderenFields({
  kinderen,
  errors,
  onUpdateKind,
}: {
  kinderen: Kind[];
  errors: Errors;
  onUpdateKind: <K extends keyof Kind>(index: number, field: K, value: Kind[K]) => void;
}) {
  return (
    <>
      {kinderen.map((k, i) => (
        <div className="kind-card" key={i}>
          <h3>Kind {i + 1}</h3>
          <div className="field-grid">
            <FieldText
              label="Voornaam"
              value={k.voornaam}
              error={errors[`kinderen.${i}.voornaam`]}
              onChange={(v) => onUpdateKind(i, "voornaam", v)}
            />
            <FieldText
              label="Achternaam"
              value={k.achternaam}
              error={errors[`kinderen.${i}.achternaam`]}
              onChange={(v) => onUpdateKind(i, "achternaam", v)}
            />
            <FieldDate
              label="Geboortedatum"
              value={k.geboortedatum}
              error={errors[`kinderen.${i}.geboortedatum`]}
              onChange={(v) => onUpdateKind(i, "geboortedatum", v)}
            />
            <FieldText
              label="Geboorteplaats"
              value={k.geboorteplaats}
              error={errors[`kinderen.${i}.geboorteplaats`]}
              onChange={(v) => onUpdateKind(i, "geboorteplaats", v)}
            />
          </div>
          <FieldSelect
            label="Hoofdverblijf"
            value={k.hoofdverblijf || ""}
            error={errors[`kinderen.${i}.hoofdverblijf`]}
            options={[
              { value: "ouder1", label: "Bij ouder 1" },
              { value: "ouder2", label: "Bij ouder 2" },
              { value: "co_ouderschap", label: "Co-ouderschap (beurtelings)" },
            ]}
            onChange={(v) => onUpdateKind(i, "hoofdverblijf", v as Kind["hoofdverblijf"])}
          />
          {k.hoofdverblijf === "co_ouderschap" && (
            <FieldSelect
              label="BRP-inschrijfadres"
              hint="Bij co-ouderschap moet het kind administratief op één adres ingeschreven staan."
              value={k.inschrijfadres || ""}
              options={[
                { value: "ouder1", label: "Adres ouder 1" },
                { value: "ouder2", label: "Adres ouder 2" },
              ]}
              onChange={(v) => onUpdateKind(i, "inschrijfadres", v as "ouder1" | "ouder2")}
            />
          )}
        </div>
      ))}
    </>
  );
}

// ====================== Generic question renderer ======================

function QuestionField({
  q,
  value,
  error,
  onChange,
}: {
  q: Question;
  value: unknown;
  error?: string;
  onChange: (v: unknown) => void;
}) {
  switch (q.type) {
    case "text":
      return (
        <FieldText
          label={q.label}
          hint={q.hint}
          placeholder={q.placeholder}
          value={(value as string) || ""}
          error={error}
          onChange={onChange}
        />
      );
    case "textarea":
      return (
        <FieldTextarea
          label={q.label}
          hint={q.hint}
          value={(value as string) || ""}
          error={error}
          onChange={onChange}
        />
      );
    case "date":
      return (
        <FieldDate
          label={q.label}
          hint={q.hint}
          value={(value as string) || ""}
          error={error}
          onChange={onChange}
        />
      );
    case "number":
    case "money":
      return (
        <FieldNumber
          label={q.label + (q.type === "money" ? " (€)" : "")}
          hint={q.hint}
          min={q.min}
          max={q.max}
          value={(value as number) ?? ""}
          error={error}
          onChange={onChange}
        />
      );
    case "select":
      return (
        <FieldSelect
          label={q.label}
          hint={q.hint}
          value={(value as string) || ""}
          options={q.options || []}
          error={error}
          onChange={onChange}
        />
      );
    default:
      return null;
  }
}

// ====================== Field primitives ======================

function FieldText({
  label,
  value,
  error,
  hint,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  error?: string;
  hint?: string;
  placeholder?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      {hint && <div className="hint">{hint}</div>}
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && <div className="err">{error}</div>}
    </div>
  );
}

function FieldTextarea({
  label,
  value,
  error,
  hint,
  onChange,
}: {
  label: string;
  value: string;
  error?: string;
  hint?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      {hint && <div className="hint">{hint}</div>}
      <textarea
        value={value}
        rows={3}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%",
          padding: "10px 12px",
          font: "inherit",
          border: "1px solid var(--c-border)",
          borderRadius: "var(--radius)",
          background: "var(--c-surface)",
          resize: "vertical",
        }}
      />
      {error && <div className="err">{error}</div>}
    </div>
  );
}

function FieldNumber({
  label,
  value,
  error,
  hint,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number | "";
  error?: string;
  hint?: string;
  min?: number;
  max?: number;
  onChange: (v: number | undefined) => void;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      {hint && <div className="hint">{hint}</div>}
      <input
        type="number"
        min={min}
        max={max}
        value={value === undefined ? "" : value}
        onChange={(e) => {
          const v = e.target.value;
          if (v === "") onChange(undefined);
          else onChange(Number(v));
        }}
      />
      {error && <div className="err">{error}</div>}
    </div>
  );
}

function FieldSelect({
  label,
  value,
  error,
  hint,
  options,
  onChange,
}: {
  label: string;
  value: string;
  error?: string;
  hint?: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      {hint && <div className="hint">{hint}</div>}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">— maak een keuze —</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <div className="err">{error}</div>}
    </div>
  );
}

function FieldDate({
  label,
  value,
  error,
  hint,
  onChange,
}: {
  label: string;
  value: string;
  error?: string;
  hint?: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      {hint && <div className="hint">{hint}</div>}
      <input type="date" value={value} onChange={(e) => onChange(e.target.value)} />
      {error && <div className="err">{error}</div>}
    </div>
  );
}

// ====================== Review summary ======================

function ReviewSummary({ answers }: { answers: AnswersState }) {
  const sections: Array<{ title: string; items: Array<{ label: string; value: string }> }> = [];

  // Loop through all wizard steps and pull in answered fields
  for (const step of wizardSteps) {
    const items: Array<{ label: string; value: string }> = [];
    for (const q of step.questions) {
      if (q.showIf && !q.showIf(answers)) continue;
      const raw = (answers as Record<string, unknown>)[q.id];
      if (raw === undefined || raw === null || raw === "") continue;
      let display: string;
      if (q.type === "select" && q.options) {
        const opt = q.options.find((o) => o.value === raw);
        display = opt?.label || String(raw);
      } else if (q.type === "money") {
        display = new Intl.NumberFormat("nl-NL", {
          style: "currency",
          currency: "EUR",
        }).format(Number(raw));
      } else if (q.type === "date" && typeof raw === "string") {
        const d = new Date(raw);
        display = isNaN(d.getTime())
          ? raw
          : d.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
      } else {
        display = String(raw);
      }
      items.push({ label: q.label, value: display });
    }
    if (step.id === "kinderen" && answers.kinderen) {
      (answers.kinderen as Kind[]).forEach((k, i) => {
        items.push({
          label: `Kind ${i + 1}`,
          value: `${k.voornaam} ${k.achternaam}, geboren ${k.geboortedatum} te ${k.geboorteplaats} — hoofdverblijf: ${k.hoofdverblijf}`,
        });
      });
    }
    if (items.length > 0) sections.push({ title: step.title, items });
  }

  return (
    <>
      <p className="muted">
        Controleer uw antwoorden hieronder. Klik op &laquo;Genereer akte&raquo; om
        het Word-document te downloaden.
      </p>
      {sections.map((sec) => (
        <div key={sec.title} className="summary" style={{ marginBottom: 14 }}>
          <h3 style={{ margin: "0 0 10px", fontSize: 15 }}>{sec.title}</h3>
          <dl>
            {sec.items.map((it, i) => (
              <span key={i} style={{ display: "contents" }}>
                <dt>{it.label}</dt>
                <dd>{it.value}</dd>
              </span>
            ))}
          </dl>
        </div>
      ))}
    </>
  );
}
