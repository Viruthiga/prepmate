import { formatDuration } from "@/lib/format";

export function ExplanationPanel({ correct, skipped, explanation, secondsTaken }) {
  const heading = skipped ? "You skipped this one" : correct ? "Correct" : "Not quite";
  return (
    <div role="status" className="rounded-lg bg-muted p-4">
      <div className="flex items-center justify-between gap-3">
        <p
          className={`font-semibold ${correct ? "text-success" : skipped ? "" : "text-destructive"}`}
        >
          {heading}
        </p>
        {secondsTaken > 0 && (
          <p className="text-sm text-muted-foreground">
            Answered in {formatDuration(secondsTaken)}
          </p>
        )}
      </div>
      <p className="mt-1.5 text-pretty">{explanation}</p>
    </div>
  );
}
