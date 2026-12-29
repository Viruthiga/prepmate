import { createFileRoute } from "@tanstack/react-router";
import { ListFilter } from "lucide-react";
import { useRef } from "react";
import { FilterSelect } from "@/components/common/FilterSelect";
import { PageHeader } from "@/components/common/PageHeader";
import { PillTabs } from "@/components/common/PillTabs";
import { CardListSkeleton, QueryState } from "@/components/common/QueryState";
import { SearchInput } from "@/components/common/SearchInput";
import { StateMessage } from "@/components/common/StateMessage";
import { PracticeTimer } from "@/components/practice/PracticeTimer";
import { QuestionCard } from "@/components/practice/QuestionCard";
import { Button } from "@/components/ui/button";
import { DIFFICULTIES, QUESTION_CATEGORIES } from "@/data/constants";
import { useAttempts, useQuestions } from "@/hooks/useApi";
import { useElapsedTime } from "@/hooks/useElapsedTime";
import { pageHead } from "@/lib/pageHead";
import { pickKnown, pickText } from "@/lib/searchParams";

const STATUSES = [
  { id: "unanswered", label: "Not answered" },
  { id: "correct", label: "Answered correctly" },
  { id: "incorrect", label: "Answered incorrectly" },
];

export const Route = createFileRoute("/_workspace/aptitude")({
  validateSearch: (search) => ({
    ...pickKnown(search, "category", QUESTION_CATEGORIES),
    ...pickKnown(search, "difficulty", DIFFICULTIES),
    ...pickKnown(search, "status", STATUSES),
    ...pickText(search, "q"),
  }),
  head: () =>
    pageHead(
      "Aptitude practice",
      "Quantitative, logical, verbal and data interpretation questions with worked explanations.",
    ),
  component: AptitudePage,
});

function matchesStatus(attempt, status) {
  if (!status) return true;
  if (status === "unanswered") return !attempt;
  return Boolean(attempt) && attempt.correct === (status === "correct");
}

function AptitudePage() {
  const { category, difficulty, status, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const timer = useElapsedTime();
  const lastCheckedAt = useRef(0);
  const questions = useQuestions({ category, difficulty, search: q });
  const attempts = useAttempts();

  const setFilter = (changes) =>
    navigate({ to: ".", search: (current) => ({ ...current, ...changes }), replace: true });
  const hasFilters = Boolean(category || difficulty || status || q);

  const takeSeconds = () => {
    const spent = timer.seconds - lastCheckedAt.current;
    lastCheckedAt.current = timer.seconds;
    return spent;
  };

  return (
    <>
      <PageHeader
        title="Aptitude practice"
        description="Choose an answer, check it, then read the working. Your answers are kept for next time."
      />

      <div className="mb-6 space-y-4">
        <PillTabs
          label="Aptitude area"
          value={category}
          onChange={(next) => setFilter({ category: next })}
          items={[
            { id: undefined, label: "All areas" },
            ...QUESTION_CATEGORIES.map(({ id, label, icon }) => ({ id, label, icon })),
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem_13rem]">
          <SearchInput
            label="Search questions"
            placeholder="Search a topic or question"
            value={q}
            onChange={(next) => setFilter({ q: next })}
          />
          <FilterSelect
            label="Difficulty"
            allLabel="Any difficulty"
            value={difficulty}
            options={DIFFICULTIES}
            onChange={(next) => setFilter({ difficulty: next })}
          />
          <FilterSelect
            label="Answer status"
            allLabel="Any status"
            value={status}
            options={STATUSES}
            onChange={(next) => setFilter({ status: next })}
          />
        </div>
      </div>

      <QueryState query={attempts} loading={<CardListSkeleton className="h-72" />}>
        {(savedAttempts) => (
          <QueryState query={questions} loading={<CardListSkeleton className="h-72" />}>
            {(list) => {
              const visible = list.filter((item) => matchesStatus(savedAttempts[item.id], status));
              const answered = list.filter((item) => savedAttempts[item.id]).length;
              return (
                <>
                  <div className="sticky top-16 z-20 -mx-4 mb-4 flex items-center justify-between gap-3 bg-background px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
                    <p className="text-sm text-muted-foreground" aria-live="polite">
                      <strong className="text-foreground">
                        {visible.length} {visible.length === 1 ? "question" : "questions"}
                      </strong>
                      <span className="hidden sm:inline">, {answered} answered in this set</span>
                    </p>
                    <PracticeTimer
                      timer={timer}
                      onReset={() => {
                        timer.reset();
                        lastCheckedAt.current = 0;
                      }}
                    />
                  </div>
                  {visible.length === 0 ? (
                    <StateMessage
                      icon={ListFilter}
                      title="No questions match"
                      description="Try another area, difficulty or search word."
                    >
                      {hasFilters && (
                        <Button
                          variant="outline"
                          onClick={() => navigate({ to: ".", search: {}, replace: true })}
                        >
                          Clear filters
                        </Button>
                      )}
                    </StateMessage>
                  ) : (
                    <div className="space-y-5">
                      {visible.map((question, index) => (
                        <QuestionCard
                          key={question.id}
                          question={question}
                          number={index + 1}
                          attempt={savedAttempts[question.id]}
                          takeSeconds={takeSeconds}
                        />
                      ))}
                    </div>
                  )}
                </>
              );
            }}
          </QueryState>
        )}
      </QueryState>
    </>
  );
}
