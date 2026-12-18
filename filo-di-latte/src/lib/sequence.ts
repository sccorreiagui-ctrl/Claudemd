export type SequenceConfig = {
  enabled: boolean;
  count: number;
  dir: string;
  pattern: string;
  pad: number;
  width: number;
  height: number;
  turns: number;
  shape: "free" | "circle";
};

/** URL do quadro `i` (0-based): `{n}` do padrão vira o número com zeros à esquerda, começando em 1. */
export function frameUrl(cfg: Pick<SequenceConfig, "dir" | "pattern" | "pad">, i: number): string {
  return `${cfg.dir}/${cfg.pattern.replace("{n}", String(i + 1).padStart(cfg.pad, "0"))}`;
}

/**
 * Quadro exibido para o progresso do giro `spin` (0..1). `turns` voltas completas; com número inteiro de voltas o
 * último ponto volta ao quadro 0 (produto de frente), como no giro de moeda atual.
 */
export function frameIndex(spin: number, count: number, turns = 1): number {
  if (!Number.isFinite(spin) || count <= 0) return 0;
  const t = Math.min(Math.max(spin, 0), 1) * turns;
  const f = t - Math.floor(t);
  return Math.min(count - 1, Math.floor(f * count));
}
