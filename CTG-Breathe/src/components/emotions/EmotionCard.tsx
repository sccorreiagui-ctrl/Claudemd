import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { CSSProperties } from "react";
import type { EmotionCategory } from "@/types";
import { emotionIcons } from "./icons";

interface Props {
  emotion: EmotionCategory;
  sessionCount: number;
}

export function EmotionCard({ emotion, sessionCount }: Props) {
  const Icon = emotionIcons[emotion.icon];
  return (
    <Link
      href={`/explorar/${emotion.id}/`}
      prefetch={false}
      className="card card-link flex h-full w-full min-h-[132px] flex-col gap-3"
      style={{ "--accent": emotion.color } as CSSProperties}
      data-testid={`emotion-${emotion.id}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="accent-badge" aria-hidden="true">
          <Icon size={24} />
        </span>
        <ChevronRight size={20} className="text-muted" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="type-component">{emotion.name}</h3>
        <p className="type-secondary">{emotion.guidance}</p>
      </div>
      <p className="type-meta mt-auto">{sessionCount} exercícios</p>
    </Link>
  );
}
