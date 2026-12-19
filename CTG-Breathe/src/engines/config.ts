import { getEmotion } from "@/data/emotions";
import { getProtocol } from "@/data/protocols";
import { getSession } from "@/data/sessions";
import type {
  AnimationType,
  BreathingPreset,
  BreathingProtocol,
  CountingMode,
  EmotionCategory,
  ExerciseSession,
  PacingType,
  SessionCompletionCondition,
  SessionConfiguration,
} from "@/types";
import type { ResolvedContent } from "./types";

export interface SessionBundle {
  session: ExerciseSession;
  protocol: BreathingProtocol;
  category: EmotionCategory;
}

export function getBundle(sessionId: string): SessionBundle | null {
  const session = getSession(sessionId);
  if (!session) return null;
  const protocol = getProtocol(session.protocolId);
  const category = getEmotion(session.categoryId);
  if (!protocol || !category) return null;
  return { session, protocol, category };
}

export function mustGetBundle(sessionId: string): SessionBundle {
  const b = getBundle(sessionId);
  if (!b) throw new Error(`Sessão desconhecida: ${sessionId}`);
  return b;
}

/** Conteúdo textual efetivo: aplica a variante (suave/adaptada) quando existir. */
export function resolveContent(protocol: BreathingProtocol, variant: "standard" | "soft" | "adapted"): ResolvedContent {
  const v = variant === "standard" ? undefined : protocol.variants?.[variant];
  return {
    preparation: v?.preparation ?? protocol.preparation,
    instructions: v?.instructions ?? protocol.instructions,
    closing: v?.closing ?? protocol.closing,
    safetyNotes: [...protocol.safetyNotes, ...(v?.safetyNotes ?? [])],
  };
}

/** Ritmos que a sessão pode usar (a sessão só pode ESTREITAR o que o protocolo autoriza). */
export function allowedRhythms({ session, protocol }: Pick<SessionBundle, "session" | "protocol">): BreathingPreset[] {
  const ids = session.constraints?.rhythmIds;
  return ids ? protocol.rhythms.filter((r) => ids.includes(r.id)) : protocol.rhythms;
}

/** Cadências permitidas, combinando protocolo, sessão e restrições da categoria. */
export function allowedPacings({ session, protocol }: Pick<SessionBundle, "session" | "protocol">): PacingType[] {
  let base: PacingType[];
  if (protocol.pacing === "manual") base = ["manual"];
  else if (protocol.engine === "M01") base = protocol.safety.allowNaturalPacing ? ["timed", "natural"] : ["timed"];
  else if (protocol.engine === "M02") base = ["timed"];
  else if (protocol.engine === "M05" && protocol.optionalRhythm) base = ["natural", "timed"];
  else base = ["natural"];

  if (session.constraints?.pacing) base = base.filter((p) => session.constraints!.pacing!.includes(p));
  if (protocol.safety.naturalOnlyCategories?.includes(session.categoryId)) base = base.filter((p) => p === "natural");
  return base;
}

export function allowedAnimations(protocol: BreathingProtocol): AnimationType[] {
  return [protocol.animation, ...(protocol.animationOptions ?? [])];
}

export interface PreferenceInputs {
  preferredDuration?: number | null;
  reducedMotion?: boolean;
}

/** Duração preferencial só vale quando o PROTOCOLO a autoriza; a modalidade por ciclos é preservada. */
export function resolveCompletion(
  session: ExerciseSession,
  protocol: BreathingProtocol,
  preferredMin?: number | null,
): SessionCompletionCondition {
  if (session.completion.kind === "cycles") return session.completion;
  if (preferredMin && protocol.availableDurations.includes(preferredMin)) {
    return { kind: "time", durationSec: preferredMin * 60 };
  }
  return session.completion;
}

/** Configuração padrão: pronta para uso, sem exigir ajustes manuais. */
export function defaultConfiguration(sessionId: string, prefs: PreferenceInputs = {}): SessionConfiguration {
  const { session, protocol } = mustGetBundle(sessionId);
  const pacings = allowedPacings({ session, protocol });
  const rhythms = allowedRhythms({ session, protocol });

  let pacing: PacingType = session.defaultPacing && pacings.includes(session.defaultPacing) ? session.defaultPacing : protocol.pacing;
  if (!pacings.includes(pacing)) pacing = pacings[0] ?? "natural";

  const rhythmId = rhythms.find((r) => r.id === session.defaultRhythmId)?.id ?? rhythms.find((r) => r.id === protocol.defaultRhythmId)?.id ?? rhythms[0]?.id;

  const countingMode: CountingMode | undefined = protocol.countingModes ? "interactive" : undefined;

  return {
    sessionId,
    protocolId: protocol.id,
    categoryId: session.categoryId,
    variant: session.variant,
    completion: resolveCompletion(session, protocol, prefs.preferredDuration),
    rhythmId,
    pacing,
    // Retenções: a escolha é sempre explícita (undefined = ainda não escolhido).
    holds: protocol.safety.breathHolding ? undefined : false,
    countingMode,
    animation: protocol.animation,
    reducedMotion: prefs.reducedMotion ?? false,
    skipTransition: false,
  };
}

export function getRhythm(protocol: BreathingProtocol, rhythmId?: string): BreathingPreset | undefined {
  return protocol.rhythms.find((r) => r.id === rhythmId) ?? protocol.rhythms.find((r) => r.id === protocol.defaultRhythmId);
}

export function targetsFor(config: SessionConfiguration): { targetMs?: number; targetCycles?: number } {
  return config.completion.kind === "time"
    ? { targetMs: config.completion.durationSec * 1000 }
    : { targetCycles: config.completion.cycles };
}
