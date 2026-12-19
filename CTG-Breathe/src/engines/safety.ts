import { isQuickDuration } from "@/data/durations";
import type { SessionConfiguration } from "@/types";
import { allowedAnimations, allowedPacings, allowedRhythms, getBundle } from "./config";

export type ConfigErrorCode =
  | "unknown-session"
  | "protocol-mismatch"
  | "restricted-category"
  | "holds-not-allowed"
  | "holds-consent-required"
  | "duration-not-allowed"
  | "cycles-not-allowed"
  | "completion-kind-not-allowed"
  | "rhythm-not-allowed"
  | "pacing-not-allowed"
  | "animation-not-allowed"
  | "counting-mode-invalid";

export interface ConfigError {
  code: ConfigErrorCode;
  message: string;
}

/** Violação de segurança: a execução NUNCA prossegue quando esta exceção é lançada. */
export class SafetyViolationError extends Error {
  constructor(public readonly errors: ConfigError[]) {
    super(`Configuração insegura ou inválida: ${errors.map((e) => e.code).join(", ")}`);
    this.name = "SafetyViolationError";
  }
}

/**
 * Valida uma configuração contra protocolo, sessão e categoria. É a barreira de segurança
 * no nível dos dados/motor: as restrições de "Medo e ansiedade intensa" não dependem da
 * interface nem de parâmetros de URL.
 *
 * @param requireConsent exige a escolha explícita sobre retenções (necessária para iniciar).
 */
export function validateConfiguration(config: SessionConfiguration, requireConsent = true): ConfigError[] {
  const errors: ConfigError[] = [];
  const bundle = getBundle(config.sessionId);
  if (!bundle) return [{ code: "unknown-session", message: "Sessão desconhecida." }];
  const { session, protocol } = bundle;

  if (config.protocolId !== protocol.id || config.categoryId !== session.categoryId) {
    errors.push({ code: "protocol-mismatch", message: "Protocolo ou categoria não correspondem à sessão." });
  }

  if (protocol.safety.restrictedCategories.includes(session.categoryId)) {
    errors.push({ code: "restricted-category", message: `${protocol.id} não é permitido nesta categoria.` });
  }

  // Retenções
  if (config.holds === true && !protocol.safety.breathHolding) {
    errors.push({ code: "holds-not-allowed", message: "Este protocolo não admite retenções." });
  }
  if (config.holds === true && session.categoryId === "medo-ansiedade-intensa") {
    errors.push({ code: "holds-not-allowed", message: "Retenções não são permitidas nesta categoria." });
  }
  if (requireConsent && protocol.safety.requiresExplicitRetentionConsent && config.holds === undefined) {
    errors.push({ code: "holds-consent-required", message: "É necessária a escolha explícita sobre retenções." });
  }

  // Conclusão (tempo ou ciclos)
  if (config.completion.kind === "time") {
    const sec = config.completion.durationSec;
    const min = sec / 60;
    // 30 s e 1 min valem para todos os protocolos; as demais durações vêm de cada protocolo.
    const allowed = isQuickDuration(sec) || (Number.isInteger(min) && protocol.availableDurations.includes(min));
    if (!allowed) {
      errors.push({ code: "duration-not-allowed", message: `Duração de ${sec} s não autorizada para ${protocol.id}.` });
    }
  } else {
    if (!protocol.cycleOptions) {
      errors.push({ code: "completion-kind-not-allowed", message: "Este protocolo não possui modalidade por ciclos." });
    } else if (!protocol.cycleOptions.includes(config.completion.cycles)) {
      errors.push({ code: "cycles-not-allowed", message: "Número de ciclos não autorizado." });
    }
  }

  // Ritmo e cadência
  if (config.rhythmId !== undefined && !allowedRhythms({ session, protocol }).some((r) => r.id === config.rhythmId)) {
    errors.push({ code: "rhythm-not-allowed", message: "Ritmo não autorizado para esta sessão." });
  }
  if (!allowedPacings({ session, protocol }).includes(config.pacing)) {
    errors.push({ code: "pacing-not-allowed", message: "Cadência não autorizada para esta sessão/categoria." });
  }
  if (!allowedAnimations(protocol).includes(config.animation)) {
    errors.push({ code: "animation-not-allowed", message: "Visual não autorizado para este protocolo." });
  }
  if (config.countingMode && !protocol.countingModes?.includes(config.countingMode)) {
    errors.push({ code: "counting-mode-invalid", message: "Modalidade de contagem inválida." });
  }
  return errors;
}

export function assertConfigurationSafe(config: SessionConfiguration, requireConsent = true): void {
  const errors = validateConfiguration(config, requireConsent);
  if (errors.length > 0) throw new SafetyViolationError(errors);
}
