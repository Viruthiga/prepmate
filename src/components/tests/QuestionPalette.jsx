import { cn } from "@/lib/utils";

const STATES = {
  answered: { label: "Answered", className: "border-primary bg-primary text-primary-foreground" },
  skipped: {
    label: "Not answered",
    className: "border-destructive bg-destructive-soft text-destructive",
  },
  unseen: { label: "Not visited", className: "border-input bg-card text-muted-foreground" },
};

function stateOf(question, attempt) {
  if (attempt.answers[question.id] !== undefined) return "answered";
  return attempt.visited.includes(question.id) ? "skipped" : "unseen";
}

const reviewDot = (
  <span
    aria-hidden="true"
    className="absolute -right-0.5 -top-0.5 size-3.5 rounded-full border-2 border-card bg-chart-2"
  />
);

export function QuestionPalette({ questions, attempt, onJump }) {
  return (
    <div>
      <h2 className="font-semibold">Questions</h2>
      <ol className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-2.5 lg:grid-cols-5">
        {questions.map((question, index) => {
          const state = stateOf(question, attempt);
          const marked = attempt.marked.includes(question.id);
          const isCurrent = index === attempt.current;
          return (
            <li key={question.id} className="flex justify-center">
              <button
                type="button"
                onClick={() => onJump(index)}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`Question ${index + 1}, ${STATES[state].label.toLowerCase()}${marked ? ", marked for review" : ""}`}
                className={cn(
                  "relative flex size-11 cursor-pointer items-center justify-center rounded-full border-2 text-sm font-bold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  STATES[state].className,
                  isCurrent && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
                )}
              >
                {index + 1}
                {marked && reviewDot}
              </button>
            </li>
          );
        })}
      </ol>
      <ul className="mt-5 grid grid-cols-2 gap-2 text-sm text-muted-foreground lg:grid-cols-1">
        {Object.values(STATES).map((state) => (
          <li key={state.label} className="flex items-center gap-2">
            <span
              className={cn("size-4 shrink-0 rounded-full border-2", state.className)}
              aria-hidden="true"
            />
            {state.label}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span className="size-4 shrink-0 rounded-full bg-chart-2" aria-hidden="true" />
          Marked for review
        </li>
      </ul>
    </div>
  );
}
