import { Bookmark, Sparkles } from "lucide-react";
import { useState } from "react";
import { AiAssistantDialog } from "@/components/common/AiAssistantDialog";
import { DifficultyBadge } from "@/components/common/DifficultyBadge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useSavedQuestions, useSetQuestionSaved } from "@/hooks/useApi";
import { cn } from "@/lib/utils";
import { aiService } from "@/services/aiService";
import { isBackendConnected } from "@/services/config";

function SaveButton({ question, saved }) {
  const setSaved = useSetQuestionSaved();
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      aria-pressed={saved}
      aria-label={`${saved ? "Remove from saved" : "Save"}: ${question.question}`}
      disabled={setSaved.isPending}
      onClick={() => setSaved.mutate({ id: question.id, saved: !saved })}
    >
      <Bookmark
        className={cn("size-5", saved ? "fill-primary text-primary" : "text-muted-foreground")}
      />
    </Button>
  );
}

export function InterviewList({ questions }) {
  const saved = useSavedQuestions();
  const [coachQuestion, setCoachQuestion] = useState(null);
  return (
    <>
      <Accordion type="multiple" className="space-y-3">
      {questions.map((item) => (
        <AccordionItem
          key={item.id}
          value={item.id}
          className="rounded-xl border bg-card px-4 shadow-card sm:px-6"
        >
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
            <AccordionTrigger className="items-start gap-4 py-5 text-left text-base hover:no-underline">
              <span className="min-w-0">
                <span className="block font-semibold leading-snug">{item.question}</span>
                <span className="mt-2 flex flex-wrap items-center gap-2.5 text-sm font-normal text-muted-foreground">
                  {item.topic}
                  <DifficultyBadge level={item.difficulty} />
                </span>
              </span>
            </AccordionTrigger>
            <SaveButton question={item} saved={(saved.data ?? []).includes(item.id)} />
          </div>
          <AccordionContent className="space-y-4 pb-6 text-base">
            <p className="max-w-3xl text-pretty">{item.answer}</p>
            {item.code && (
              <pre
                tabIndex={0}
                className="overflow-x-auto rounded-lg bg-navy p-4 text-sm leading-relaxed text-navy-foreground"
              >
                <code>{item.code}</code>
              </pre>
            )}
            {item.tips?.length > 0 && (
              <div className="rounded-lg bg-secondary p-4 text-secondary-foreground">
                <p className="font-semibold">{item.tips.length === 1 ? "Tip" : "Tips"}</p>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  {item.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
            {isBackendConnected && (
              <Button variant="outline" size="sm" onClick={() => setCoachQuestion(item)}>
                <Sparkles className="size-4" aria-hidden="true" />
                Practice answer with AI
              </Button>
            )}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
    {coachQuestion && (
      <AiAssistantDialog
        open
        onOpenChange={() => setCoachQuestion(null)}
        title="AI interview coach"
        description={coachQuestion.question}
        promptLabel="Your draft answer (leave blank for a speaking framework)"
        promptPlaceholder="Write how you would answer this in an interview…"
        actionLabel="Get feedback"
        onSubmit={(studentAnswer) =>
          aiService.coachInterview({
            question: coachQuestion.question,
            studentAnswer,
            category: coachQuestion.type || "technical",
          })
        }
      />
    )}
    </>
  );
}
