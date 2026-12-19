import { CloudRain, Cloud, Flame, HeartPulse, Moon, Target, Waves, Zap, type LucideIcon } from "lucide-react";
import type { EmotionCategory } from "@/types";

export const emotionIcons: Record<EmotionCategory["icon"], LucideIcon> = {
  Waves,
  Flame,
  Zap,
  CloudRain,
  Cloud,
  HeartPulse,
  Moon,
  Target,
};
