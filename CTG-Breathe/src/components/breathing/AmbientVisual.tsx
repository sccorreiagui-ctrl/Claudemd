"use client";

interface Props {
  /** Reduz a intensidade (ex.: BR-09 sem cadência, BR-07 para dormir). */
  dim?: boolean;
}

/** Campo ambiental lento, sem cadência respiratória. Nenhum ritmo é sugerido por ele. */
export function AmbientVisual({ dim = false }: Props) {
  return (
    <div className="ambient-field" aria-hidden="true" data-dim={dim} data-testid="ambient-visual">
      <div className="ambient-blob b1" />
      <div className="ambient-blob b2" />
      <div className="ambient-blob b3" />
    </div>
  );
}
