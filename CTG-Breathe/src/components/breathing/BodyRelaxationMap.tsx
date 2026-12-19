"use client";

import type { BodyRegionId } from "@/types";

interface Props {
  active?: BodyRegionId;
}

const LABELS: Record<BodyRegionId, string> = {
  face: "rosto e mandíbula",
  neck: "pescoço",
  shoulders: "ombros",
  arms: "mãos e braços",
  abdomen: "abdômen",
  legs: "pernas",
  feet: "pés",
};

/** Mapa corporal esquemático e vetorial (BR-11). A região ativa também é descrita em texto. */
export function BodyRelaxationMap({ active }: Props) {
  const on = (r: BodyRegionId) => String(active === r);
  return (
    <div className="visual-box" style={{ width: "min(46vw, 36dvh, 15rem)", aspectRatio: "1 / 1.5" }} data-testid="body-map">
      <svg
        viewBox="0 0 120 180"
        width="100%"
        height="100%"
        role="img"
        aria-label={active ? `Mapa corporal. Região em foco: ${LABELS[active]}` : "Mapa corporal"}
      >
        <ellipse className="body-region" data-active={on("face")} cx="60" cy="18" rx="14" ry="16" />
        <rect className="body-region" data-active={on("neck")} x="54" y="33" width="12" height="10" rx="4" />
        <path className="body-region" data-active={on("shoulders")} d="M30 46 Q60 38 90 46 L88 58 Q60 52 32 58 Z" />
        <rect className="body-region" data-active={on("arms")} x="16" y="52" width="14" height="62" rx="7" />
        <rect className="body-region" data-active={on("arms")} x="90" y="52" width="14" height="62" rx="7" />
        <rect className="body-region" data-active={on("abdomen")} x="36" y="58" width="48" height="50" rx="14" />
        <rect className="body-region" data-active={on("legs")} x="38" y="110" width="20" height="46" rx="9" />
        <rect className="body-region" data-active={on("legs")} x="62" y="110" width="20" height="46" rx="9" />
        <ellipse className="body-region" data-active={on("feet")} cx="48" cy="166" rx="12" ry="7" />
        <ellipse className="body-region" data-active={on("feet")} cx="72" cy="166" rx="12" ry="7" />
      </svg>
    </div>
  );
}
