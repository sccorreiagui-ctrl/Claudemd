import type { BreathingProtocol, SequenceStep } from "@/types";
import { FEAR_CATEGORY_ID } from "./emotions";
import { getReference } from "./references";

/**
 * Dez protocolos do MVP. BR-06 e BR-10 permanecem RESERVADOS (técnicas adiadas)
 * e não devem ser implementados nesta versão.
 *
 * Todos os ritmos são configurações propostas para práticas de bem-estar,
 * não prescrições clínicas individualizadas.
 */

const balban = getReference("balban-2023");
const fincham = getReference("fincham-2023");
const who = getReference("who-2020");

/* ------------------------------------------------------------------ */
/* Etapas sequenciais                                                  */
/* ------------------------------------------------------------------ */

/** BR-09 — Intervalos do protocolo de 3 min: 6 etapas de 30 s (proporcionais em 2 e 5 min). */
const groundingSteps: SequenceStep[] = [
  { id: "g1", title: "Pontos de apoio", instruction: "Perceba os pés no chão e o contato do corpo com a cadeira." },
  { id: "g2", title: "Objetos ao redor", instruction: "Observe três objetos ao seu redor." },
  { id: "g3", title: "Sons do ambiente", instruction: "Identifique os sons presentes no ambiente." },
  { id: "g4", title: "Respiração sem esforço", instruction: "Permita que a respiração aconteça sem esforço." },
  { id: "g5", title: "Pontos de apoio", instruction: "Observe novamente os pontos de apoio do corpo." },
  { id: "g6", title: "Ambiente", instruction: "Continue observando o ambiente no seu próprio ritmo." },
];

const RELAX_LINE = "Durante a expiração, permita que essa região relaxe, sem forçar.";

/** BR-11 — Sequência corporal + período final de retorno à respiração natural. */
const relaxationSteps: SequenceStep[] = [
  { id: "r1", title: "Rosto e mandíbula", instruction: `Perceba o rosto e a mandíbula. ${RELAX_LINE}`, region: "face" },
  { id: "r2", title: "Pescoço", instruction: `Perceba o pescoço. ${RELAX_LINE}`, region: "neck" },
  { id: "r3", title: "Ombros", instruction: `Perceba os ombros. ${RELAX_LINE}`, region: "shoulders" },
  { id: "r4", title: "Mãos e braços", instruction: `Perceba as mãos e os braços. ${RELAX_LINE}`, region: "arms" },
  { id: "r5", title: "Abdômen", instruction: `Perceba o abdômen. ${RELAX_LINE}`, region: "abdomen" },
  { id: "r6", title: "Pernas", instruction: `Perceba as pernas. ${RELAX_LINE}`, region: "legs" },
  { id: "r7", title: "Pés", instruction: `Perceba os pés. ${RELAX_LINE}`, region: "feet" },
  {
    id: "r8",
    title: "Retorno à respiração natural",
    instruction: "Retorne à respiração natural e perceba o corpo como um todo.",
    weight: 0.7,
  },
];

/** BR-12 — Cinco etapas proporcionais à duração. */
const acceptanceSteps: SequenceStep[] = [
  { id: "a1", title: "Reconhecimento", instruction: "Perceba o que está sentindo, sem precisar encontrar uma explicação." },
  {
    id: "a2",
    title: "Observação",
    instruction: "Observe sua respiração e as sensações presentes no corpo, se isso for confortável.",
  },
  {
    id: "a3",
    title: "Aceitação",
    instruction: "Permita que o sentimento esteja presente, sem tentar afastá-lo à força.",
  },
  {
    id: "a4",
    title: "Redirecionamento",
    instruction: "Retorne sua atenção à respiração ou aos pontos de apoio do corpo.",
  },
  { id: "a5", title: "Encerramento", instruction: "Retome suas atividades quando se sentir preparado." },
];

/* ------------------------------------------------------------------ */
/* Protocolos                                                          */
/* ------------------------------------------------------------------ */

export const protocols: BreathingProtocol[] = [
  {
    id: "BR-01",
    technicalName: "Respiração diafragmática",
    shortName: "Diafragmática",
    engine: "M01",
    availableDurations: [3, 5, 10],
    defaultDuration: 5,
    pacing: "timed",
    phases: [
      { type: "inhale", duration: 4 },
      { type: "exhale", duration: 6 },
    ],
    rhythms: [
      { id: "4-6", label: "Inspirar 4 s · Expirar 6 s", inhale: 4, exhale: 6 },
      { id: "3-4", label: "Inspirar 3 s · Expirar 4 s", inhale: 3, exhale: 4 },
    ],
    defaultRhythmId: "4-6",
    preparation: [
      "Encontre uma posição confortável, relaxe os ombros e, se desejar, apoie uma mão sobre o abdômen.",
    ],
    instructions: [
      { id: "in", phase: "inhale", text: "Inspire suavemente. Perceba o movimento do abdômen." },
      { id: "ex", phase: "exhale", text: "Solte o ar sem esforço." },
    ],
    naturalInstruction: "Respire no seu próprio ritmo. Se desejar, perceba o movimento do abdômen.",
    closing: ["Retorne ao seu ritmo natural."],
    comfortNote:
      "A movimentação abdominal e o conforto são mais importantes que acompanhar precisamente a animação.",
    safetyNotes: ["Inspire apenas o que for confortável. Não é necessário respirar fundo."],
    animation: "orb",
    difficulty: "beginner",
    safety: {
      breathHolding: false,
      allowNaturalPacing: true,
      allowImmediateStop: true,
      restrictedCategories: [],
    },
    variants: {
      soft: {
        preparation: [
          "Encontre uma posição confortável. Você começa respirando no seu ritmo natural, sem nenhuma cadência guiada.",
        ],
        safetyNotes: [
          "Nesta variante suave não há cadência imposta. Se quiser acompanhar um ritmo, a escolha é sua e pode ser desfeita a qualquer momento.",
        ],
      },
    },
    summary: "Respiração lenta com atenção ao movimento do abdômen, em ritmo confortável.",
    evidence: [fincham],
    evidenceSummary: {
      kind: "indirect",
      note: "Evidência indireta: práticas de respiração lenta em geral (metanálise). Os ritmos 4–6 s e 3–4 s são configurações propostas pelo CTG Breathe, não protocolos validados individualmente.",
    },
  },
  {
    id: "BR-02",
    technicalName: "Suspiro fisiológico cíclico",
    shortName: "Suspiro cíclico",
    engine: "M02",
    availableDurations: [3, 5],
    defaultDuration: 5,
    cycleOptions: [1, 2, 3],
    defaultCycles: 3,
    pacing: "manual",
    phases: [{ type: "inhale" }, { type: "supplementary-inhale" }, { type: "exhale" }],
    rhythms: [],
    preparation: [
      "Sente-se ou fique em pé de forma confortável.",
      "Você conduz o ritmo: avance de uma fase para a seguinte apenas quando se sentir pronto.",
    ],
    instructions: [
      { id: "in", phase: "inhale", text: "Faça uma primeira inspiração confortável." },
      { id: "in2", phase: "supplementary-inhale", text: "Complete com uma pequena inspiração adicional." },
      { id: "ex", phase: "exhale", text: "Expire lenta e confortavelmente." },
    ],
    closing: ["Retorne ao seu ritmo natural."],
    safetyNotes: [
      "Não é necessário inspirar ao máximo.",
      "Não repita rapidamente: respire normalmente entre os ciclos, quando quiser.",
      "Se sentir tontura, formigamento ou desconforto, interrompa a técnica e respire naturalmente.",
    ],
    animation: "orb-two-step",
    difficulty: "intermediate",
    safety: {
      breathHolding: false,
      allowNaturalPacing: false,
      allowImmediateStop: true,
      restrictedCategories: [FEAR_CATEGORY_ID],
    },
    summary: "Duas inspirações curtas seguidas de uma expiração longa, no seu próprio ritmo.",
    evidence: [balban],
    evidenceSummary: {
      kind: "direct",
      note: "Evidência direta, porém limitada: a prática de 5 minutos diários de suspiro cíclico foi comparada a mindfulness em estudo remoto e exploratório. A modalidade breve de 1–3 ciclos e a progressão manual do aplicativo são adaptações sem estudo específico.",
    },
  },
  {
    id: "BR-03",
    technicalName: "Expiração prolongada",
    shortName: "Expiração prolongada",
    engine: "M01",
    availableDurations: [1, 3, 5, 10],
    defaultDuration: 5,
    pacing: "timed",
    phases: [
      { type: "inhale", duration: 4 },
      { type: "exhale", duration: 6 },
    ],
    rhythms: [
      { id: "4-6", label: "Inspirar 4 s · Expirar 6 s", inhale: 4, exhale: 6 },
      { id: "3-5", label: "Introdutório: inspirar 3 s · expirar 5 s", inhale: 3, exhale: 5, introductory: true },
    ],
    defaultRhythmId: "4-6",
    preparation: ["Acomode-se com os ombros soltos. Respire pelo caminho que for mais confortável para você."],
    instructions: [
      { id: "in", phase: "inhale", text: "Inspire confortavelmente." },
      { id: "ex", phase: "exhale", text: "Permita que a expiração seja um pouco mais longa." },
    ],
    naturalInstruction: "Respire no seu ritmo. Se desejar, deixe a expiração um pouco mais longa que a inspiração.",
    closing: ["Retorne ao seu ritmo natural."],
    comfortNote: "Inspire confortavelmente e permita que a expiração seja um pouco mais longa.",
    safetyNotes: ["Não é necessário esvaziar completamente os pulmões."],
    animation: "orb",
    difficulty: "beginner",
    safety: {
      breathHolding: false,
      allowNaturalPacing: true,
      allowImmediateStop: true,
      restrictedCategories: [],
    },
    summary: "Respiração com expiração um pouco mais longa que a inspiração, sem esforço.",
    evidence: [balban, fincham],
    evidenceSummary: {
      kind: "indirect",
      note: "Evidência indireta: práticas centradas em expirações prolongadas (suspiro cíclico) e respiração lenta em geral. Os ritmos 4–6 s e 3–5 s são configurações propostas pelo CTG Breathe.",
    },
  },
  {
    id: "BR-04",
    technicalName: "Respiração em caixa",
    shortName: "Em caixa",
    engine: "M02",
    availableDurations: [3, 5],
    defaultDuration: 3,
    pacing: "timed",
    phases: [
      { type: "inhale", duration: 4 },
      { type: "hold-in", duration: 4 },
      { type: "exhale", duration: 4 },
      { type: "hold-out", duration: 4 },
    ],
    rhythms: [
      { id: "4-4-4-4", label: "4–4–4–4 s (tradicional)", inhale: 4, holdIn: 4, exhale: 4, holdOut: 4 },
      {
        id: "3-3-3-3",
        label: "3–3–3–3 s (introdutório)",
        inhale: 3,
        holdIn: 3,
        exhale: 3,
        holdOut: 3,
        introductory: true,
      },
    ],
    defaultRhythmId: "4-4-4-4",
    preparation: [
      "Esta técnica pode incluir pausas com o ar retido. Antes de começar, escolha se deseja ou não incluí-las.",
    ],
    instructions: [
      { id: "in", phase: "inhale", text: "Inspire." },
      { id: "hi", phase: "hold-in", text: "Pause, sem forçar." },
      { id: "ex", phase: "exhale", text: "Expire." },
      { id: "ho", phase: "hold-out", text: "Pause, sem forçar." },
    ],
    closing: ["Retorne ao seu ritmo natural."],
    comfortNote:
      "Sem retenções, a prática vira uma respiração regular simétrica (4–4 ou 3–3 s): uma adaptação, não o protocolo tradicional completo.",
    safetyNotes: [
      "Nunca force uma retenção. Se houver desconforto, volte à respiração natural ou escolha a modalidade sem retenções.",
      "Pessoas com condições respiratórias ou cardiovasculares relevantes devem buscar orientação profissional antes de praticar com retenção.",
    ],
    animation: "box",
    difficulty: "intermediate",
    safety: {
      breathHolding: true,
      allowNaturalPacing: false,
      allowImmediateStop: true,
      restrictedCategories: [FEAR_CATEGORY_ID],
      requiresExplicitRetentionConsent: true,
    },
    summary: "Quatro tempos iguais — inspirar, pausar, expirar, pausar — com retenções opcionais.",
    evidence: [balban],
    evidenceSummary: {
      kind: "indirect",
      note: "Evidência indireta: a respiração em caixa (5 min/dia) foi um braço de comparação no estudo de Balban et al.; a sessão do aplicativo (3–5 min, retenções opcionais) é uma adaptação.",
    },
  },
  {
    id: "BR-05",
    technicalName: "Respiração coerente",
    shortName: "Coerente",
    engine: "M01",
    availableDurations: [5, 10, 15],
    defaultDuration: 5,
    pacing: "timed",
    phases: [
      { type: "inhale", duration: 5 },
      { type: "exhale", duration: 5 },
    ],
    rhythms: [
      { id: "5-5", label: "Inspirar 5 s · Expirar 5 s", inhale: 5, exhale: 5 },
      { id: "4-4", label: "Inspirar 4 s · Expirar 4 s", inhale: 4, exhale: 4 },
    ],
    defaultRhythmId: "5-5",
    preparation: ["Sente-se com a coluna confortável. Deixe a respiração fluir de forma regular e suave."],
    instructions: [
      { id: "in", phase: "inhale", text: "Inspire suavemente." },
      { id: "ex", phase: "exhale", text: "Expire suavemente." },
    ],
    naturalInstruction: "Respire no seu próprio ritmo, de forma suave e regular.",
    closing: ["Retorne ao seu ritmo natural."],
    comfortNote: "A regularidade e o conforto são mais importantes que a precisão absoluta.",
    safetyNotes: [
      "O ritmo de 5 s por fase é uma configuração proposta e não representa uma frequência de ressonância individual determinada cientificamente.",
    ],
    animation: "wave",
    animationOptions: ["orb"],
    difficulty: "beginner",
    safety: {
      breathHolding: false,
      allowNaturalPacing: true,
      allowImmediateStop: true,
      restrictedCategories: [],
    },
    summary: "Respiração regular e suave, com fases de mesma duração.",
    evidence: [fincham],
    evidenceSummary: {
      kind: "indirect",
      note: "Evidência indireta: respiração lenta em geral. O ritmo de seis respirações por minuto não é apresentado como frequência de ressonância individual cientificamente determinada.",
    },
  },
  {
    id: "BR-07",
    technicalName: "Respiração consciente",
    shortName: "Consciente",
    engine: "M03",
    availableDurations: [3, 5, 10, 15],
    defaultDuration: 5,
    pacing: "natural",
    rhythms: [],
    preparation: ["Acomode-se. Você pode manter os olhos abertos ou fechados, como preferir."],
    instructions: [
      { id: "start", atSec: 0, text: "Perceba sua respiração como ela está." },
      { id: "air", atSec: 30, text: "Observe as sensações do ar entrando e saindo." },
      { id: "wander", atSec: 60, text: "Se sua atenção se dispersar, retorne gentilmente." },
      { id: "nochange", atSec: 100, text: "Não é necessário mudar o que você sente." },
    ],
    closing: ["Volte sua atenção ao ambiente."],
    safetyNotes: ["Se prestar atenção às sensações internas causar desconforto, abra os olhos e observe o ambiente."],
    animation: "ambient",
    difficulty: "beginner",
    safety: {
      breathHolding: false,
      allowNaturalPacing: true,
      allowImmediateStop: true,
      restrictedCategories: [],
    },
    variants: {
      adapted: {
        preparation: [
          "Mantenha os olhos abertos. A atenção fica nos elementos do ambiente, não nas sensações internas.",
        ],
        instructions: [
          { id: "start", atSec: 0, text: "Mantenha os olhos abertos e perceba o ambiente ao seu redor." },
          { id: "see", atSec: 30, text: "Observe objetos, cores e formas ao seu redor." },
          { id: "hear", atSec: 60, text: "Perceba os sons presentes no ambiente." },
          {
            id: "natural",
            atSec: 100,
            text: "Sua respiração pode seguir o ritmo natural. Não é necessário alterá-la.",
          },
        ],
        safetyNotes: [
          "Nesta variante a atenção vai para o ambiente externo. Você pode encerrar a qualquer momento.",
        ],
      },
    },
    summary: "Atenção à respiração como ela está, sem impor ritmo.",
    evidence: [balban],
    evidenceSummary: {
      kind: "indirect",
      note: "Evidência indireta: meditação mindfulness foi o grupo de comparação no estudo de Balban et al., com redução de ansiedade-estado e afeto negativo. A sessão do aplicativo é uma adaptação.",
    },
  },
  {
    id: "BR-08",
    technicalName: "Respiração com contagem",
    shortName: "Com contagem",
    engine: "M04",
    availableDurations: [3, 5, 10],
    defaultDuration: 5,
    pacing: "natural",
    rhythms: [],
    preparation: ["Acomode-se e respire no seu ritmo. Você escolhe se conta mentalmente ou registra cada respiração."],
    instructions: [
      { id: "main", text: "Conte cada respiração completa. Ao chegar a nove, recomece." },
      { id: "lost", text: "Se perder a contagem, não há problema: basta recomeçar." },
    ],
    closing: ["Retorne ao seu ritmo natural."],
    safetyNotes: [],
    animation: "counter",
    countingModes: ["mental", "interactive"],
    difficulty: "beginner",
    safety: {
      breathHolding: false,
      allowNaturalPacing: true,
      allowImmediateStop: true,
      restrictedCategories: [],
    },
    summary: "Contagem de respirações de um a nove, para sustentar a atenção. Sem pontuação nem metas.",
    evidence: [],
    evidenceSummary: {
      kind: "none",
      note: "Sem referência verificada neste inventário para esta técnica específica. É uma adaptação funcional de práticas tradicionais de atenção à respiração.",
    },
  },
  {
    id: "BR-09",
    technicalName: "Respiração com aterramento",
    shortName: "Aterramento",
    engine: "M05",
    availableDurations: [2, 3, 5],
    defaultDuration: 3,
    pacing: "natural",
    rhythms: [],
    preparation: ["Mantenha os olhos preferencialmente abertos. Você pode pular qualquer instrução que cause desconforto."],
    instructions: [],
    steps: groundingSteps,
    // Versões breves: menos etapas, cada uma com tempo para ser lida e percebida.
    quickSteps: { 30: ["g1", "g2", "g4"], 60: ["g1", "g2", "g3", "g4"] },
    closing: ["Retorne ao seu ritmo natural."],
    safetyNotes: [
      "Esta prática de aterramento não é um tratamento para crises de pânico. Se pular alguma instrução, tudo bem.",
    ],
    animation: "ambient",
    animationOptions: ["none"],
    difficulty: "beginner",
    safety: {
      breathHolding: false,
      allowNaturalPacing: true,
      allowImmediateStop: true,
      restrictedCategories: [],
    },
    summary: "Atenção aos pontos de apoio do corpo e ao ambiente, em seis etapas.",
    evidence: [who],
    evidenceSummary: {
      kind: "indirect",
      note: "Evidência indireta: a ferramenta \"Aterramento\" do guia da OMS. As seis etapas e suas durações são uma adaptação funcional do CTG Breathe, não uma reprodução do guia.",
    },
  },
  {
    id: "BR-11",
    technicalName: "Respiração com relaxamento muscular",
    shortName: "Relaxamento muscular",
    engine: "M05",
    availableDurations: [5, 10, 15],
    defaultDuration: 5,
    pacing: "natural",
    phases: [
      { type: "inhale", duration: 4 },
      { type: "exhale", duration: 6 },
    ],
    rhythms: [{ id: "4-6", label: "Inspirar 4 s · Expirar 6 s", inhale: 4, exhale: 6 }],
    defaultRhythmId: "4-6",
    optionalRhythm: true,
    preparation: [
      "Acomode-se. Não é necessário contrair os músculos com força: apenas perceba cada região e deixe-a soltar na expiração.",
    ],
    instructions: [
      { id: "in", phase: "inhale", text: "Inspire confortavelmente." },
      { id: "ex", phase: "exhale", text: "Solte o ar e permita que a região relaxe, sem forçar." },
    ],
    steps: relaxationSteps,
    quickSteps: { 30: ["r3", "r5", "r8"], 60: ["r1", "r3", "r5", "r7", "r8"] },
    closing: ["Retorne ao seu ritmo natural."],
    safetyNotes: [
      "Esta é uma adaptação de atenção ao corpo e não reproduz o protocolo clínico de relaxamento muscular progressivo.",
      "Evite tensionar músculos com força, principalmente em caso de dor ou lesão.",
    ],
    animation: "body-map",
    difficulty: "beginner",
    safety: {
      breathHolding: false,
      allowNaturalPacing: true,
      allowImmediateStop: true,
      restrictedCategories: [],
      naturalOnlyCategories: [FEAR_CATEGORY_ID],
    },
    variants: {
      soft: {
        preparation: ["Acomode-se. Nesta variante suave a respiração permanece natural, sem nenhum ritmo guiado."],
      },
    },
    summary: "Atenção sequencial a sete regiões do corpo, deixando cada uma soltar na expiração.",
    evidence: [],
    evidenceSummary: {
      kind: "adaptation",
      note: "Adaptação funcional do CTG Breathe. Não reproduz o relaxamento muscular progressivo clínico e não há referência verificada para esta versão.",
    },
  },
  {
    id: "BR-12",
    technicalName: "Respiração com acolhimento emocional",
    shortName: "Acolhimento",
    engine: "M06",
    availableDurations: [5, 10],
    defaultDuration: 5,
    pacing: "natural",
    rhythms: [],
    preparation: [
      "Acomode-se. Você não precisa se sentir melhor ao final: a prática é de presença. Pode pular qualquer etapa.",
    ],
    instructions: [],
    steps: acceptanceSteps,
    quickSteps: { 30: ["a1", "a4", "a5"], 60: ["a1", "a3", "a4", "a5"] },
    closing: ["Retome suas atividades quando se sentir preparado."],
    safetyNotes: [
      "Se a prática intensificar pensamentos repetitivos ou desconforto, use o apoio do ambiente ou encerre a sessão.",
    ],
    animation: "ambient",
    difficulty: "beginner",
    safety: {
      breathHolding: false,
      allowNaturalPacing: true,
      allowImmediateStop: true,
      restrictedCategories: [],
    },
    summary: "Cinco etapas de presença: reconhecer, observar, aceitar, redirecionar e encerrar.",
    evidence: [who],
    evidenceSummary: {
      kind: "indirect",
      note: "Evidência indireta: a ferramenta \"Abrir espaço\" do guia da OMS trata de permitir sentimentos difíceis. As cinco etapas são uma adaptação funcional do CTG Breathe.",
    },
  },
];

export const getProtocol = (id: string): BreathingProtocol | undefined => protocols.find((p) => p.id === id);

export const mustGetProtocol = (id: string): BreathingProtocol => {
  const p = getProtocol(id);
  if (!p) throw new Error(`Protocolo desconhecido: ${id}`);
  return p;
};

/** Técnicas adiadas: reservadas, nunca implementadas no MVP. */
export const RESERVED_PROTOCOL_IDS = ["BR-06", "BR-10"] as const;
