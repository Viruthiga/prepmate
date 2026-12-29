import { ArrowLeft, ArrowRight, Bookmark, Timer } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { FormError } from "@/components/common/FormError";
import { AnswerOptions } from "@/components/practice/AnswerOptions";
import { QuestionText } from "@/components/practice/QuestionText";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCountdown } from "@/hooks/useCountdown";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";
import { QuestionPalette } from "./QuestionPalette";

export function TestRunner({ test, attempt, update, onFinish, submitting, submitError }) {
  const [confirming, setConfirming] = useState(false);
  const remaining = useCountdown(attempt.endsAt, () => {
    setConfirming(false);
    onFinish();
  });
  const timeUp = remaining === 0;
  const locked = submitting || timeUp;

  const question = test.questions[attempt.current];
  const isLast = attempt.current === test.questions.length - 1;
  const isMarked = attempt.marked.includes(question.id);
  const answeredCount = Object.keys(attempt.answers).length;
  const unanswered = test.questions.length - answeredCount;

  const goTo = (index) => {
    const id = test.questions[index].id;
    update({
      current: index,
      visited: attempt.visited.includes(id) ? attempt.visited : [...attempt.visited, id],
    });
  };

  const clearAnswer = () => {
    const { [question.id]: _cleared, ...answers } = attempt.answers;
    update({ answers });
  };

  const toggleMark = () =>
    update({
      marked: isMarked
        ? attempt.marked.filter((id) => id !== question.id)
        : [...attempt.marked, question.id],
    });

  return (
    <>
      <div className="sticky top-0 z-20 -mx-4 mb-5 flex items-center justify-between gap-3 bg-background px-4 py-3 sm:-mx-6 sm:px-6">
        <h1 className="min-w-0 truncate text-lg font-bold sm:text-xl">{test.title}</h1>
        <div className="flex shrink-0 items-center gap-2">
          <p
            className={cn(
              "flex items-center gap-2 rounded-full border bg-card px-4 py-2 font-bold tabular-nums",
              remaining <= 60 && "border-destructive bg-destructive-soft text-destructive",
            )}
          >
            <Timer className="size-4" aria-hidden="true" />
            <span role="timer" aria-label="Time left">
              {formatClock(remaining)}
            </span>
          </p>
          <Button disabled={submitting} onClick={() => (timeUp ? onFinish() : setConfirming(true))}>
            {submitting ? "Submitting…" : "Submit"}
          </Button>
        </div>
      </div>

      {submitError && !submitting && (
        <div className="mb-5">
          <FormError title="Your test was not submitted">
            {submitError.message} Your answers are safe. Press Submit to try again.
          </FormError>
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18.5rem]">
        <Card className="p-5 sm:p-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="font-semibold text-primary">
              Question {attempt.current + 1} of {test.questions.length}
            </p>
            <Button variant="ghost" aria-pressed={isMarked} disabled={locked} onClick={toggleMark}>
              <Bookmark
                className={cn(isMarked && "fill-chart-2 text-chart-2")}
                aria-hidden="true"
              />
              {isMarked ? "Marked" : "Mark for review"}
            </Button>
          </div>
          <QuestionText question={question} />
          <div className="mt-6">
            <AnswerOptions
              name={`test-${question.id}`}
              options={question.options}
              selected={attempt.answers[question.id] ?? null}
              onSelect={(index) =>
                update({ answers: { ...attempt.answers, [question.id]: index } })
              }
              disabled={locked}
            />
          </div>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
            <Button
              variant="outline"
              disabled={attempt.current === 0 || locked}
              onClick={() => goTo(attempt.current - 1)}
            >
              <ArrowLeft aria-hidden="true" />
              Previous
            </Button>
            <Button
              variant="ghost"
              className="order-last w-full sm:order-none sm:w-auto"
              disabled={attempt.answers[question.id] === undefined || locked}
              onClick={clearAnswer}
            >
              Clear answer
            </Button>
            <Button disabled={isLast || locked} onClick={() => goTo(attempt.current + 1)}>
              Next
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </Card>
        <Card className="p-5 lg:sticky lg:top-20">
          <QuestionPalette questions={test.questions} attempt={attempt} onJump={goTo} />
        </Card>
      </div>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Submit this test?"
        description={
          unanswered === 0
            ? "You have answered every question. You can't change answers after you submit."
            : `${unanswered} of ${test.questions.length} questions have no answer. You can't change answers after you submit.`
        }
        confirmLabel="Submit test"
        cancelLabel="Keep working"
        onConfirm={onFinish}
      />
    </>
  );
}
