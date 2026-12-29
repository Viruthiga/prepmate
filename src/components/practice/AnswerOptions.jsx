import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

const letters = ["A", "B", "C", "D", "E", "F"];

/**
 * Multiple-choice options drawn as answer-sheet bubbles.
 * With `correctIndex` set, the options are locked and show which one was right.
 */
export function AnswerOptions({ name, options, selected, onSelect, correctIndex, disabled }) {
  const revealed = correctIndex !== undefined && correctIndex !== null;
  return (
    <div role="radiogroup" aria-label="Answer options" className="grid gap-2.5">
      {options.map((option, index) => {
        const isSelected = selected === index;
        const isCorrect = revealed && index === correctIndex;
        const isWrong = revealed && isSelected && !isCorrect;
        return (
          <label
            key={index}
            className={cn(
              "flex min-h-12 items-center gap-3 rounded-lg border bg-card px-3 py-2.5 text-card-foreground transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              !revealed && !disabled && "cursor-pointer hover:border-primary",
              isSelected && !revealed && "border-primary bg-secondary",
              isCorrect && "border-success bg-success-soft",
              isWrong && "border-destructive bg-destructive-soft",
            )}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={isSelected}
              disabled={revealed || disabled}
              onChange={() => onSelect(index)}
            />
            <span
              aria-hidden="true"
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-input text-sm font-bold text-muted-foreground",
                isSelected && !revealed && "border-primary bg-primary text-primary-foreground",
                isCorrect && "border-success bg-success text-success-foreground",
                isWrong && "border-destructive bg-destructive text-destructive-foreground",
              )}
            >
              {isCorrect ? (
                <Check className="size-4" />
              ) : isWrong ? (
                <X className="size-4" />
              ) : (
                letters[index]
              )}
            </span>
            <span className="min-w-0 flex-1">{option}</span>
            {isCorrect && <span className="text-sm font-semibold text-success">Correct</span>}
            {isWrong && <span className="text-sm font-semibold text-destructive">Your answer</span>}
          </label>
        );
      })}
    </div>
  );
}
