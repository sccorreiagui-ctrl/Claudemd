import type { SessionController } from "./runtime";

export interface RafApi {
  request(cb: () => void): number;
  cancel(id: number): void;
}

export const browserRaf: RafApi = {
  request: (cb) => window.requestAnimationFrame(() => cb()),
  cancel: (id) => window.cancelAnimationFrame(id),
};

/**
 * Chama `controller.tick()` a cada quadro enquanto — e somente enquanto — o controlador
 * precisa de relógio. Garante um único loop: chamadas repetidas de `start()` ou cliques
 * repetidos nunca criam loops duplicados.
 */
export class FrameDriver {
  private id: number | null = null;
  private unsubscribe: (() => void) | null = null;
  private stopped = false;
  /** Quantidade de loops agendados simultaneamente (sempre 0 ou 1). Útil em testes. */
  scheduled = 0;

  constructor(
    private readonly controller: SessionController,
    private readonly raf: RafApi = browserRaf,
  ) {}

  start(): void {
    if (this.stopped || this.unsubscribe) return;
    this.unsubscribe = this.controller.subscribe(this.sync);
    this.sync();
  }

  private sync = (): void => {
    if (this.stopped) return;
    if (this.controller.isTicking) {
      if (this.id === null) this.schedule();
    } else if (this.id !== null) {
      this.raf.cancel(this.id);
      this.id = null;
      this.scheduled = 0;
    }
  };

  private schedule(): void {
    this.scheduled = 1;
    this.id = this.raf.request(this.loop);
  }

  private loop = (): void => {
    this.id = null;
    this.scheduled = 0;
    if (this.stopped) return;
    this.controller.tick();
    if (this.controller.isTicking) this.schedule();
  };

  /** Cancela animações, remove inscrições. Idempotente. */
  stop(): void {
    this.stopped = true;
    if (this.id !== null) this.raf.cancel(this.id);
    this.id = null;
    this.scheduled = 0;
    this.unsubscribe?.();
    this.unsubscribe = null;
  }
}

/**
 * Pausa automaticamente quando a aba vai para segundo plano ou a página é congelada/oculta
 * (inclui o bloqueio de tela na maioria dos navegadores móveis). A retomada é sempre voluntária.
 * Retorna uma função que remove todos os listeners.
 */
export function attachLifecycle(
  controller: SessionController,
  doc: Pick<Document, "addEventListener" | "removeEventListener" | "visibilityState">,
  win: Pick<Window, "addEventListener" | "removeEventListener">,
): () => void {
  const onVisibility = () => {
    if (doc.visibilityState === "hidden") controller.pause("hidden");
  };
  const onHide = () => controller.pause("hidden");
  doc.addEventListener("visibilitychange", onVisibility);
  doc.addEventListener("freeze", onHide);
  win.addEventListener("pagehide", onHide);
  return () => {
    doc.removeEventListener("visibilitychange", onVisibility);
    doc.removeEventListener("freeze", onHide);
    win.removeEventListener("pagehide", onHide);
  };
}
