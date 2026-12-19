import type { ExerciseSession, SessionCompletionCondition, SessionVariant } from "@/types";

/**
 * Catálogo definitivo: 8 categorias × 4 sessões = 32 entradas.
 * Cada sessão tem identificador único, mesmo quando compartilha o protocolo.
 * Os nomes expressam objetivos pretendidos, não resultados garantidos.
 */

const min = (m: number): SessionCompletionCondition => ({ kind: "time", durationSec: m * 60 });
const cycles = (n: number): SessionCompletionCondition => ({ kind: "cycles", cycles: n });

type Row = [
  id: string,
  name: string,
  protocolId: string,
  completion: SessionCompletionCondition,
  extra?: Partial<ExerciseSession> & { variant?: SessionVariant },
];

function build(categoryId: string, rows: Row[]): ExerciseSession[] {
  return rows.map(([id, name, protocolId, completion, extra], i) => ({
    id,
    categoryId,
    order: i + 1,
    name,
    protocolId,
    variant: "standard" as SessionVariant,
    completion,
    suggestedFirst: i === 0,
    ...extra,
  }));
}

export const sessions: ExerciseSession[] = [
  // 01 — Ansiedade
  ...build("ansiedade", [
    ["ansiedade-desacelerar", "Desacelerar", "BR-01", min(5)],
    ["ansiedade-soltar-a-tensao", "Soltar a tensão", "BR-03", min(5)],
    ["ansiedade-encontrar-equilibrio", "Encontrar equilíbrio", "BR-05", min(5)],
    ["ansiedade-voltar-ao-presente", "Voltar ao presente", "BR-09", min(3)],
  ]),
  // 02 — Raiva e irritabilidade
  ...build("raiva-irritabilidade", [
    ["raiva-reduzir-a-intensidade", "Reduzir a intensidade", "BR-03", min(5)],
    ["raiva-liberar-a-tensao-fisica", "Liberar a tensão física", "BR-11", min(5)],
    ["raiva-recuperar-a-calma", "Recuperar a calma", "BR-01", min(5)],
    ["raiva-interromper-o-impulso", "Interromper o impulso", "BR-02", cycles(3)],
  ]),
  // 03 — Estresse
  ...build("estresse", [
    ["estresse-aliviar-a-pressao", "Aliviar a pressão", "BR-02", min(5)],
    ["estresse-restabelecer-o-ritmo", "Restabelecer o ritmo", "BR-05", min(5)],
    ["estresse-desacelerar-o-corpo", "Desacelerar o corpo", "BR-01", min(5)],
    ["estresse-relaxamento-profundo", "Relaxamento profundo", "BR-11", min(10)],
  ]),
  // 04 — Tristeza
  ...build("tristeza", [
    ["tristeza-acolher-o-sentimento", "Acolher o sentimento", "BR-12", min(5)],
    ["tristeza-um-momento-comigo", "Um momento comigo", "BR-07", min(5)],
    ["tristeza-reconectar-se-ao-presente", "Reconectar-se ao presente", "BR-09", min(3)],
    ["tristeza-redirecionar-a-atencao", "Redirecionar a atenção", "BR-08", min(5)],
  ]),
  // 05 — Melancolia e ruminação
  ...build("melancolia-ruminacao", [
    ["melancolia-redirecionar-os-pensamentos", "Redirecionar os pensamentos", "BR-08", min(5)],
    ["melancolia-observar-sem-julgar", "Observar sem julgar", "BR-07", min(10)],
    ["melancolia-retornar-ao-agora", "Retornar ao agora", "BR-09", min(5)],
    ["melancolia-acolher-o-momento", "Acolher o momento", "BR-12", min(10)],
  ]),
  // 06 — Medo e ansiedade intensa (restrições reforçadas: ver protocolos e safety.ts)
  ...build("medo-ansiedade-intensa", [
    ["medo-reconectar-se-ao-ambiente", "Reconectar-se ao ambiente", "BR-09", min(3)],
    ["medo-respirar-naturalmente", "Respirar naturalmente", "BR-07", min(3), { variant: "adapted" }],
    [
      "medo-estabilizar-a-respiracao",
      "Estabilizar a respiração",
      "BR-01",
      min(5),
      {
        variant: "soft",
        defaultPacing: "natural",
        // Qualquer orientação temporizada depende de escolha explícita; apenas o ritmo mais suave.
        constraints: { pacing: ["natural", "timed"], rhythmIds: ["3-4"] },
        defaultRhythmId: "3-4",
      },
    ],
    [
      "medo-relaxar-o-corpo",
      "Relaxar o corpo",
      "BR-11",
      min(5),
      { variant: "soft", defaultPacing: "natural", constraints: { pacing: ["natural"] } },
    ],
  ]),
  // 07 — Dificuldade para dormir
  ...build("dificuldade-dormir", [
    ["sono-desacelerar-para-dormir", "Desacelerar para dormir", "BR-03", min(5)],
    ["sono-ritmo-noturno", "Ritmo noturno", "BR-05", min(10)],
    ["sono-relaxamento-noturno", "Relaxamento noturno", "BR-11", min(10)],
    ["sono-descansar-a-mente", "Descansar a mente", "BR-07", min(10)],
  ]),
  // 08 — Dispersão e falta de concentração
  ...build("dispersao-concentracao", [
    ["foco-recuperar-o-foco", "Recuperar o foco", "BR-08", min(5)],
    ["foco-organizar-a-atencao", "Organizar a atenção", "BR-04", min(3)],
    ["foco-atencao-ao-presente", "Atenção ao presente", "BR-07", min(5)],
    ["foco-preparar-se-para-comecar", "Preparar-se para começar", "BR-01", min(5)],
  ]),
];

export const getSession = (id: string): ExerciseSession | undefined => sessions.find((s) => s.id === id);

export const sessionsByCategory = (categoryId: string): ExerciseSession[] =>
  sessions.filter((s) => s.categoryId === categoryId).sort((a, b) => a.order - b.order);
