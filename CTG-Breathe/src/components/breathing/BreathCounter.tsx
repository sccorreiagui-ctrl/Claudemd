"use client";

import { COUNT_MAX } from "@/engines/counting";
import type { SessionRuntime } from "@/types";

interface Props {
  count: NonNullable<SessionRuntime["count"]>;
}

/** Nove indicadores circulares sequenciais (BR-08). Sem pontuação, ranking ou metas. */
export function BreathCounter({ count }: Props) {
  const dots = Array.from({ length: COUNT_MAX }, (_, i) => i + 1);
  return (
    <div className="flex flex-col items-center gap-4" data-testid="breath-counter">
      <div className="flex flex-wrap justify-center gap-2" role="img" aria-label={`Respiração ${count.current} de ${COUNT_MAX} na sequência atual`}>
        {dots.map((n) => (
          <span key={n} className="count-dot" data-on={n <= count.current || count.flash}>
            {n}
          </span>
        ))}
      </div>
      {count.interactive ? (
        <p className="type-meta" data-testid="count-totals">
          Sequências completas: {count.sequences}
        </p>
      ) : null}
    </div>
  );
}
