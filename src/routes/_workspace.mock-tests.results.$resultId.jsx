import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { PillTabs } from "@/components/common/PillTabs";
import { QueryState } from "@/components/common/QueryState";
import { AnswerOptions } from "@/components/practice/AnswerOptions";
import { ExplanationPanel } from "@/components/practice/ExplanationPanel";
import { QuestionText } from "@/components/practice/QuestionText";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTestResult } from "@/hooks/useApi";
import { formatDate, formatDuration } from "@/lib/format";
import { pageHead } from "@/lib/pageHead";

export const Route = createFileRoute("/_workspace/mock-tests/results/$resultId")({
  head: () =>
    pageHead("Test result", "Score, accuracy and explanations for a finished mock test.", {
      noindex: true,
    }),
  component: ResultPage,
});

const statusOf = (item) =>
  item.selected === null ? "skipped" : item.correct ? "correct" : "incorrect";

function verdict(scorePercent) {
  if (scorePercent >= 80) return "Strong result. Try a harder test next.";
  if (scorePercent >= 50) return "Good base. Review the questions you missed.";
  return "Read each explanation, then practise these topics again.";
}

function ResultSummary({ result }) {
  const facts = [
    { label: "Accuracy", value: `${result.accuracyPercent}%` },
    { label: "Attempted", value: `${result.attempted}/${result.total}` },
    { label: "Time taken", value: formatDuration(result.timeTakenSeconds) },
    ...(result.marksObtained !== undefined && result.totalMarks !== undefined
      ? [{ label: "Marks", value: `${result.marksObtained}/${result.totalMarks}` }]
      : []),
    ...(result.incorrect !== undefined ? [{ label: "Incorrect", value: result.incorrect }] : []),
    ...(result.unanswered !== undefined ? [{ label: "Skipped", value: result.unanswered }] : []),
  ];
  return (
    <section className="grid gap-6 rounded-2xl bg-navy p-6 text-navy-foreground sm:p-8 md:grid-cols-[auto_1fr] md:items-center md:gap-12">
      <div>
        <p className="text-navy-muted">Your score</p>
        <p className="font-display text-6xl font-bold tabular-nums">
          {result.correct}
          <span className="text-3xl text-navy-muted">/{result.total}</span>
        </p>
      </div>
      <div>
        <p className="text-lg font-semibold">{verdict(result.scorePercent)}</p>
        <dl className="mt-5 grid grid-cols-3 gap-4">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-navy-muted">{fact.label}</dt>
              <dd className="mt-0.5 text-lg font-bold tabular-nums sm:text-xl">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function ResultReview({ review }) {
  const [filter, setFilter] = useState(undefined);
  const count = (status) => review.filter((item) => statusOf(item) === status).length;
  const items = [
    { id: undefined, label: `All (${review.length})` },
    { id: "correct", label: `Correct (${count("correct")})` },
    { id: "incorrect", label: `Incorrect (${count("incorrect")})` },
    { id: "skipped", label: `Skipped (${count("skipped")})` },
  ];
  const visible = review
    .map((item, index) => ({ ...item, number: index + 1 }))
    .filter((item) => !filter || statusOf(item) === filter);

  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold">Review your answers</h2>
      <PillTabs
        label="Filter answers"
        className="my-4"
        items={items}
        value={filter}
        onChange={setFilter}
      />
      {visible.length === 0 && (
        <p className="py-6 text-muted-foreground">No questions in this group.</p>
      )}
      <div className="space-y-5">
        {visible.map(({ question, selected, correct, number }) => (
          <Card
            key={question.id}
            role="article"
            aria-label={`Question ${number}`}
            className="p-5 sm:p-6"
          >
            <p className="mb-3 text-sm text-muted-foreground">
              <span className="mr-2 font-display text-lg font-bold text-primary">Q{number}</span>
              {question.topic}
            </p>
            <QuestionText question={question} />
            <div className="my-5">
              <AnswerOptions
                name={`review-${question.id}`}
                options={question.options}
                selected={selected}
                correctIndex={question.answer}
              />
            </div>
            <ExplanationPanel
              correct={correct}
              skipped={selected === null}
              explanation={question.explanation}
            />
          </Card>
        ))}
      </div>
    </section>
  );
}

function ResultPage() {
  const { resultId } = Route.useParams();
  const result = useTestResult(resultId);
  return (
    <QueryState query={result}>
      {(details) => (
        <>
          <PageHeader
            title={details.title}
            description={`Submitted on ${formatDate(details.submittedAt)}`}
          >
            <Button asChild variant="outline">
              <Link to="/mock-tests">All tests</Link>
            </Button>
            <Button asChild>
              <Link to="/mock-tests/$testId" params={{ testId: details.testId }}>
                Take it again
              </Link>
            </Button>
          </PageHeader>
          <ResultSummary result={details} />
          <ResultReview review={details.review} />
        </>
      )}
    </QueryState>
  );
}
