import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { formatDate } from "@/lib/format";

export function ResultsList({ results }) {
  return (
    <ul className="divide-y">
      {results.map((result) => (
        <li key={result.id}>
          <Link
            to="/mock-tests/results/$resultId"
            params={{ resultId: result.id }}
            className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 rounded-md py-3.5 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className="min-w-0">
              <span className="block truncate font-semibold">{result.title}</span>
              <span className="text-sm text-muted-foreground">
                {formatDate(result.submittedAt)}
              </span>
            </span>
            <span className="text-right tabular-nums">
              <span className="block font-semibold">
                {result.correct}/{result.total}
              </span>
              <span className="text-sm text-muted-foreground">
                {result.accuracyPercent}% accuracy
              </span>
            </span>
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
