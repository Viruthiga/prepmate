import { Link } from "@tanstack/react-router";
import { Clock, ListChecks } from "lucide-react";
import { DifficultyBadge } from "@/components/common/DifficultyBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function TestCard({ test }) {
  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold">{test.title}</h3>
        <DifficultyBadge level={test.difficulty} />
      </div>
      <p className="mt-2 flex-1 text-pretty text-muted-foreground">{test.description}</p>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="flex gap-4 text-sm">
          <span className="flex items-center gap-1.5">
            <ListChecks className="size-4 text-primary" aria-hidden="true" />
            {test.questionCount} questions
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-4 text-primary" aria-hidden="true" />
            {test.durationMinutes} min
          </span>
        </p>
        <Button asChild>
          <Link
            to="/mock-tests/$testId"
            params={{ testId: test.id }}
            aria-label={`Open ${test.title}`}
          >
            Open test
          </Link>
        </Button>
      </div>
    </Card>
  );
}
