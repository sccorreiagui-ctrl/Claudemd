import type { SessionCompletionCondition } from "@/types";

/**
 * Início direto vindo do catálogo (30 s / 1 min / "Mais durações").
 *
 * Fica só em memória do módulo, durante a navegação do cliente: NÃO vai para a URL (parâmetros de URL nunca
 * configuram uma sessão) nem para o armazenamento. Quem consome ainda valida a configuração em `engines/safety.ts`.
 */
let pending: { sessionId: string; completion: SessionCompletionCondition } | null = null;

export function setPendingStart(sessionId: string, completion: SessionCompletionCondition): void {
  pending = { sessionId, completion };
}

/** Lê sem consumir (seguro em Strict Mode); só vale para a mesma sessão. */
export function peekPendingStart(sessionId: string): SessionCompletionCondition | null {
  return pending && pending.sessionId === sessionId ? pending.completion : null;
}

export function clearPendingStart(): void {
  pending = null;
}
