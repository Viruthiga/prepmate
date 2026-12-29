import { labelFor, DIFFICULTIES } from "@/data/constants";
import { cn } from "@/lib/utils";

const tones = {
  easy: "bg-success-soft text-success",
  medium: "bg-warning-soft text-warning",
  hard: "bg-destructive-soft text-destructive",
};

export function DifficultyBadge({ level }) {
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[level])}>
      {labelFor(DIFFICULTIES, level)}
    </span>
  );
}
