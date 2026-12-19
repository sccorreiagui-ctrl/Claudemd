import { ExternalLink } from "lucide-react";
import type { BreathingProtocol, EvidenceKind } from "@/types";

const KIND_LABEL: Record<EvidenceKind, string> = {
  direct: "Respaldo direto",
  indirect: "Respaldo indireto",
  adaptation: "Adaptação funcional",
  none: "Sem referência verificada",
};

/** Transparência sobre o respaldo de cada técnica. Nunca promete resultado. */
export function EvidencePanel({ protocol }: { protocol: BreathingProtocol }) {
  const { evidenceSummary: ev, evidence } = protocol;
  return (
    <details className="inset group" data-testid="evidence-panel">
      <summary className="type-body cursor-pointer font-medium">Sobre esta técnica e as evidências</summary>
      <div className="mt-3 flex flex-col gap-3">
        <p className="type-body">
          <span className="tag tag-accent mr-2">{KIND_LABEL[ev.kind]}</span>
          {protocol.technicalName} ({protocol.id})
        </p>
        <p className="type-secondary">{ev.note}</p>
        {evidence.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {evidence.map((r) => (
              <li key={r.id} className="type-secondary">
                {r.authors ? `${r.authors}. ` : ""}
                <em>{r.title}</em>
                {r.journal ? `. ${r.journal}` : ""}
                {r.year ? `, ${r.year}` : ""}.{" "}
                {r.doi ? (
                  <a
                    className="link-underline inline-flex items-center gap-1 text-text"
                    href={`https://doi.org/${r.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    DOI <ExternalLink size={12} aria-hidden="true" />
                  </a>
                ) : null}
                {r.limitations ? <span className="mt-1 block text-muted">Limitações: {r.limitations}</span> : null}
              </li>
            ))}
          </ul>
        ) : null}
        <p className="type-meta">Estas referências não garantem resultados individuais.</p>
      </div>
    </details>
  );
}
