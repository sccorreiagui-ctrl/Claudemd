import type { SessionConfiguration } from "@/types";
import { mustGetBundle, resolveContent, targetsFor } from "./config";
import { createCombinedLogic } from "./combined";
import { createCountingLogic } from "./counting";
import { createMultiphaseLogic } from "./multiphase";
import { createNaturalLogic } from "./natural";
import { assertConfigurationSafe } from "./safety";
import { createSequentialLogic } from "./sequential";
import { createTimedLogic } from "./timed";
import type { EngineContext, EngineLogic } from "./types";

export function buildContext(config: SessionConfiguration): EngineContext {
  const { session, protocol } = mustGetBundle(config.sessionId);
  return {
    protocol,
    session,
    config,
    content: resolveContent(protocol, config.variant),
    ...targetsFor(config),
  };
}

/** Cria o motor correto para o protocolo. Falha fechada se a configuração for insegura. */
export function createEngineLogic(config: SessionConfiguration, requireConsent = true): { ctx: EngineContext; logic: EngineLogic } {
  assertConfigurationSafe(config, requireConsent);
  const ctx = buildContext(config);
  switch (ctx.protocol.engine) {
    case "M01":
      return { ctx, logic: createTimedLogic(ctx) };
    case "M02":
      return { ctx, logic: createMultiphaseLogic(ctx) };
    case "M03":
      return { ctx, logic: createNaturalLogic(ctx) };
    case "M04":
      return { ctx, logic: createCountingLogic(ctx) };
    case "M05":
      return { ctx, logic: createSequentialLogic(ctx) };
    case "M06":
      return { ctx, logic: createCombinedLogic(ctx) };
  }
}
