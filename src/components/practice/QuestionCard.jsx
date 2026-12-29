import { Bookmark, Sparkles } from "lucide-react";
import { useState } from "react";
import { AiAssistantDialog } from "@/components/common/AiAssistantDialog";
import { DifficultyBadge } from "@/components/common/DifficultyBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSession } from "@/context/SessionContext";
import { useBookmarks, useClearAttempt, useSetBookmarked, useSubmitAttempt } from "@/hooks/useApi";
import { cn } from "@/lib/utils";
import { aiService } from "@/services/aiService";
import { isBackendConnected } from "@/services/config";
import { AnswerOptions } from "./AnswerOptions";
import { ExplanationPanel } from "./ExplanationPanel";
import { QuestionText } from "./QuestionText";

/**
 * A practice question. `attempt` is the saved answer, if there is one.
 * `takeSeconds` returns the time spent since the last checked answer.
 */
export function QuestionCard({ question, number, attempt, takeSeconds }) {
  const { user } = useSession();
  const [draft, setDraft] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);
  const submit = useSubmitAttempt();
  const clear = useClearAttempt();
  const bookmarks = useBookmarks();
  const setBookmarked = useSetBookmarked();
  const isSaved = (bookmarks.data ?? []).includes(question.id);

  return (
    <Card
      role="article"
      aria-label={number ? `Question ${number}` : question.topic}
      className="p-5 sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {number && <span className="font-display text-lg font-bold text-primary">Q{number}</span>}
          <span className="text-sm text-muted-foreground">{question.topic}</span>
          <DifficultyBadge level={question.difficulty} />
        </div>
        {isBackendConnected && user && (
          <Button
            variant="ghost"
            size="icon"
            aria-pressed={isSaved}
            aria-label={isSaved ? "Remove bookmark" : "Bookmark question"}
            disabled={setBookmarked.isPending}
            onClick={() => setBookmarked.mutate({ id: question.id, saved: !isSaved })}
          >
            <Bookmark
              className={cn("size-4", isSaved ? "fill-primary text-primary" : "text-muted-foreground")}
            />
          </Button>
        )}
      </div>
      <QuestionText question={question} />
      <div className="mt-5">
        <AnswerOptions
          name={`practice-${question.id}`}
          options={question.options}
          selected={attempt ? attempt.selected : draft}
          onSelect={setDraft}
          correctIndex={attempt?.correctIndex}
          disabled={submit.isPending}
        />
      </div>
      <div className="mt-5 space-y-4">
        {attempt ? (
          <>
            <ExplanationPanel {...attempt} />
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={clear.isPending}
                onClick={() => clear.mutate(question.id, { onSuccess: () => setDraft(null) })}
              >
                Try again
              </Button>
              {isBackendConnected && (
                <Button variant="ghost" onClick={() => setAiOpen(true)}>
                  <Sparkles className="size-4" aria-hidden="true" />
                  Explain with AI
                </Button>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={draft === null || submit.isPending}
              onClick={() =>
                submit.mutate({
                  questionId: question.id,
                  selected: draft,
                  secondsTaken: takeSeconds?.() ?? 0,
                })
              }
            >
              {submit.isPending ? "Checking…" : "Check answer"}
            </Button>
            {isBackendConnected && (
              <Button variant="ghost" onClick={() => setAiOpen(true)}>
                <Sparkles className="size-4" aria-hidden="true" />
                AI hint
              </Button>
            )}
          </div>
        )}
      </div>
      {aiOpen && (
        <AiAssistantDialog
          open={aiOpen}
          onOpenChange={setAiOpen}
          title={attempt ? "AI step-by-step explanation" : "AI aptitude hint"}
          description={
            attempt
              ? "Ask a follow-up about the method or shortcut for this problem."
              : "Get a conceptual hint without immediately revealing the answer."
          }
          promptLabel="Optional follow-up question"
          promptPlaceholder="e.g., Is there a faster mental-math shortcut?"
          actionLabel={attempt ? "Explain step by step" : "Get a hint"}
          onSubmit={(userPrompt) =>
            aiService.aptitudeHelp({
              questionId: question.id,
              userPrompt,
              mode: attempt ? "explain" : "hint",
            })
          }
        />
      )}
    </Card>
  );
}
