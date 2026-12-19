import { Check } from "lucide-react";
import type { EmotionCategory } from "@/types";
import { emotionIcons } from "@/components/emotions/icons";

interface Props {
  emotion: EmotionCategory;
  selected: boolean;
  onSelect: () => void;
}

/**
 * Cartão compacto de sentimento: ícone + nome. Identificação por nome e ícone (nunca por cor própria);
 * o estado selecionado combina borda, fundo suave e marca de verificação.
 */
export function FeelingCard({ emotion, selected, onSelect }: Props) {
  const Icon = emotionIcons[emotion.icon];
  return (
    <button type="button" className="feel-card" aria-pressed={selected} aria-controls="exercicios" onClick={onSelect} data-testid={`emotion-${emotion.id}`}>
      <Icon size={26} className="feel-icon" aria-hidden="true" />
      <span className="feel-name">{emotion.name}</span>
      <Check size={20} className="feel-check" aria-hidden="true" />
    </button>
  );
}
