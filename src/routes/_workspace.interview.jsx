import { createFileRoute } from "@tanstack/react-router";
import { Bookmark, SearchX } from "lucide-react";
import { FilterSelect } from "@/components/common/FilterSelect";
import { PageHeader } from "@/components/common/PageHeader";
import { PillTabs } from "@/components/common/PillTabs";
import { QueryState } from "@/components/common/QueryState";
import { SearchInput } from "@/components/common/SearchInput";
import { StateMessage } from "@/components/common/StateMessage";
import { InterviewList } from "@/components/interview/InterviewList";
import { Button } from "@/components/ui/button";
import { INTERVIEW_TYPES } from "@/data/constants";
import { useInterviewQuestions, useSavedQuestions } from "@/hooks/useApi";
import { pageHead } from "@/lib/pageHead";
import { pickKnown, pickText } from "@/lib/searchParams";

export const Route = createFileRoute("/_workspace/interview")({
  validateSearch: (search) => ({
    ...pickKnown(search, "type", INTERVIEW_TYPES),
    ...pickText(search, "topic"),
    ...pickText(search, "q"),
    ...(search.saved === true ? { saved: true } : {}),
  }),
  head: () =>
    pageHead(
      "Interview preparation",
      "Technical, HR and programming interview questions with model answers and tips.",
    ),
  component: InterviewPage,
});

function InterviewPage() {
  const { type = "technical", topic, q, saved: savedOnly } = Route.useSearch();
  const navigate = Route.useNavigate();
  // Every question of this type is loaded, so the topic list always shows all of its topics.
  const questions = useInterviewQuestions({ type });
  const saved = useSavedQuestions();

  const setSearch = (changes) =>
    navigate({ to: ".", search: (current) => ({ ...current, ...changes }), replace: true });

  return (
    <>
      <PageHeader
        title="Interview preparation"
        description="Answer aloud first, then open the question to compare. Save the ones you want to revise."
      />
      <PillTabs
        label="Interview type"
        className="mb-4"
        items={INTERVIEW_TYPES}
        value={type}
        onChange={(next) => setSearch({ type: next, topic: undefined })}
      />
      <QueryState query={saved}>
        {(savedIds) => (
          <QueryState query={questions}>
            {(list) => {
              const topics = [...new Set(list.map((item) => item.topic))];
              const text = (q ?? "").trim().toLowerCase();
              const visible = list.filter(
                (item) =>
                  (!topic || item.topic === topic) &&
                  (!savedOnly || savedIds.includes(item.id)) &&
                  (!text || `${item.question} ${item.topic}`.toLowerCase().includes(text)),
              );
              return (
                <>
                  <div className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_13rem_auto]">
                    <SearchInput
                      label="Search interview questions"
                      placeholder="Search questions"
                      value={q}
                      onChange={(next) => setSearch({ q: next })}
                    />
                    <FilterSelect
                      label="Topic"
                      allLabel="All topics"
                      value={topics.includes(topic) ? topic : undefined}
                      options={topics.map((name) => ({ id: name, label: name }))}
                      onChange={(next) => setSearch({ topic: next })}
                    />
                    <Button
                      variant={savedOnly ? "default" : "outline"}
                      aria-pressed={Boolean(savedOnly)}
                      onClick={() => setSearch({ saved: savedOnly ? undefined : true })}
                    >
                      <Bookmark aria-hidden="true" />
                      Saved only
                    </Button>
                  </div>
                  {visible.length > 0 ? (
                    <InterviewList questions={visible} />
                  ) : (
                    <StateMessage
                      icon={savedOnly ? Bookmark : SearchX}
                      title={savedOnly ? "No saved questions here" : "No questions match"}
                      description={
                        savedOnly
                          ? "Use the bookmark beside a question to keep it for revision."
                          : "Try another topic or search word."
                      }
                    >
                      <Button
                        variant="outline"
                        onClick={() => navigate({ to: ".", search: { type }, replace: true })}
                      >
                        Show all questions
                      </Button>
                    </StateMessage>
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
