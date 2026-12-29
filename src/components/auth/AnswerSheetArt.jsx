import { cn } from "@/lib/utils";

// One filled option for each row of a small answer sheet.
const rows = [2, 0, 3, 1, 1, 2, 0, 3];

export function AnswerSheetArt() {
  return (
    <div aria-hidden="true" className="space-y-3.5">
      {rows.map((filled, row) => (
        <div key={row} className="flex items-center gap-4">
          <span className="w-6 text-right text-sm tabular-nums text-navy-muted">{row + 1}</span>
          {["A", "B", "C", "D"].map((letter, index) => (
            <span
              key={letter}
              className={cn(
                "flex size-10 items-center justify-center rounded-full border text-sm font-semibold",
                index === filled
                  ? "border-lilac bg-lilac text-lilac-foreground"
                  : "border-navy-foreground/25 text-navy-muted",
              )}
            >
              {letter}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
