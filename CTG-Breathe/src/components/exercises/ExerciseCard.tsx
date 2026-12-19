import Link from "next/link";
import { Clock, Play } from "lucide-react";
import type { CSSProperties } from "react";
import type { BreathingProtocol, EmotionCategory, ExerciseSession } from "@/types";
import { formatCompletion } from "@/utils/format";

interface Props {
  session: ExerciseSession;
  protocol: BreathingProtocol;
  category: EmotionCategory;
}

export function ExerciseCard({ session, protocol, category }: Props) {
  return (
    <Link
      href={`/sessao/${session.id}/`}
      prefetch={false}
      className="card card-link flex h-full w-full min-h-[132px] flex-col gap-3"
      style={{ "--accent": category.color } as CSSProperties}
      data-testid={`session-${session.id}`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="type-component">{session.name}</h3>
        <span className="accent-badge" style={{ width: 36, height: 36 }} aria-hidden="true">
          <Play size={18} />
        </span>
      </div>
      <p className="type-secondary">{protocol.summary}</p>
      <div className="mt-auto flex flex-wrap items-center gap-2">
        <span className="tag">
          <Clock size={14} aria-hidden="true" />
          {formatCompletion(session.completion)}
        </span>
        <span className="tag">{protocol.shortName}</span>
        {session.suggestedFirst ? <span className="tag tag-accent">Sugerido para começar</span> : null}
      </div>
    </Link>
  );
}
