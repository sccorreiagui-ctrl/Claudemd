import type { EmotionCategory } from "@/types";

/**
 * Oito categorias emocionais. A identificação é por nome e ícone (sem cor própria por sentimento).
 */
export const emotions: EmotionCategory[] = [
  {
    id: "ansiedade",
    name: "Ansiedade",
    short: "Ansiedade",
    icon: "Waves",
    order: 1,
    guidance: "Práticas para desacelerar e voltar ao momento presente.",
  },
  {
    id: "raiva-irritabilidade",
    name: "Raiva e irritabilidade",
    short: "Raiva",
    icon: "Flame",
    order: 2,
    guidance: "Práticas para reduzir a intensidade e soltar a tensão do corpo.",
  },
  {
    id: "estresse",
    name: "Estresse",
    short: "Estresse",
    icon: "Zap",
    order: 3,
    guidance: "Práticas para aliviar a sensação de pressão e restabelecer o ritmo.",
  },
  {
    id: "tristeza",
    name: "Tristeza",
    short: "Tristeza",
    icon: "CloudRain",
    order: 4,
    guidance: "Práticas de acolhimento e de presença. Sentir tristeza não é uma falha.",
  },
  {
    id: "melancolia-ruminacao",
    name: "Melancolia e ruminação",
    short: "Melancolia",
    icon: "Cloud",
    order: 5,
    guidance: "Práticas para observar os pensamentos e redirecionar a atenção, sem exigir que eles cessem.",
  },
  {
    id: "medo-ansiedade-intensa",
    name: "Medo e ansiedade intensa",
    short: "Medo",
    icon: "HeartPulse",
    order: 6,
    guidance: "Práticas com atenção ao ambiente e respiração natural. Nenhuma usa retenção, e você pode encerrar a qualquer momento.",
    note: "Esta categoria não inclui exercícios com retenção, suspiro cíclico ou respiração em caixa.",
  },
  {
    id: "dificuldade-dormir",
    name: "Dificuldade para dormir",
    short: "Sono",
    icon: "Moon",
    order: 7,
    guidance: "Práticas para desacelerar à noite, com luz ambiente reduzida. Não há garantia de que induzam o sono.",
  },
  {
    id: "dispersao-concentracao",
    name: "Dispersão e falta de concentração",
    short: "Foco",
    icon: "Target",
    order: 8,
    guidance: "Práticas para reunir a atenção antes de começar uma tarefa.",
  },
];

/** Categoria com restrições de segurança reforçadas. */
export const FEAR_CATEGORY_ID = "medo-ansiedade-intensa";
export const SLEEP_CATEGORY_ID = "dificuldade-dormir";

export const getEmotion = (id: string): EmotionCategory | undefined => emotions.find((e) => e.id === id);
