import { EMERGENCY } from "./labels";

/** Mensagem exibida ao selecionar "Estou sentindo desconforto". */
export const DISCOMFORT_MESSAGE =
  "Interrompa o exercício e retorne à sua respiração natural. Não tente compensar com inspirações profundas ou rápidas.";

export interface GroundingOption {
  id: string;
  label: string;
  guidance: string;
}

/** Opções oferecidas após o desconforto. O exercício nunca reinicia automaticamente. */
export const DISCOMFORT_OPTIONS: GroundingOption[] = [
  {
    id: "natural",
    label: "Respirar naturalmente",
    guidance: "Deixe a respiração acontecer sozinha, no ritmo que for confortável. Não é necessário fazer mais nada.",
  },
  {
    id: "support",
    label: "Perceber os pontos de apoio do corpo",
    guidance: "Sinta o contato dos pés com o chão e do corpo com a cadeira ou o apoio, sem pressa.",
  },
  {
    id: "environment",
    label: "Observar o ambiente",
    guidance: "Olhe ao redor e identifique alguns objetos, cores ou sons. Se for confortável, mantenha os olhos abertos.",
  },
];

export const EMERGENCY_TEXT = `Se houver dor no peito, desmaio ou falta de ar intensa, procure atendimento de urgência (SAMU ${EMERGENCY.samu}).`;

export const SUICIDE_RISK_TEXT = `Se houver risco de autoagressão ou suicídio, procure ajuda imediata (SAMU ${EMERGENCY.samu}) ou vá ao serviço de emergência mais próximo. O CVV, pelo número ${EMERGENCY.cvv}, oferece apoio emocional, mas não substitui atendimento de emergência.`;

export interface SafetySituation {
  situation: string;
  behavior: string;
}

/** Tratamento de situações específicas (espelha docs/SAFETY.md). */
export const SAFETY_SITUATIONS: SafetySituation[] = [
  { situation: "Ritmo desconfortável", behavior: "Oferecemos respiração natural." },
  { situation: "Tontura ou formigamento", behavior: "Interrompa a técnica estruturada e respire naturalmente." },
  { situation: "Desconforto com retenção", behavior: "Removemos as retenções ou você encerra a sessão." },
  { situation: "Aumento da ansiedade", behavior: "Oferecemos aterramento externo (olhar o ambiente) ou o encerramento." },
  { situation: "Desejo de sair", behavior: "Encerramento imediato, sem confirmação e sem julgamento." },
  { situation: "Dor no peito, desmaio ou falta de ar intensa", behavior: `Procure atendimento de urgência (SAMU ${EMERGENCY.samu}).` },
  { situation: "Sintomas emocionais persistentes", behavior: "Recomendamos avaliação profissional." },
];

export const ACTIVITY_WARNING =
  "Não pratique enquanto dirige, opera máquinas, está na água ou realiza atividades que exigem atenção integral.";

export const MEDICAL_NOTE =
  "Pessoas com condições médicas relevantes, especialmente respiratórias ou cardiovasculares, devem procurar orientação profissional antes de práticas com retenção ou com manipulação respiratória que cause desconforto.";
