import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { AnswerOptions } from "@/components/practice/AnswerOptions";
import { Button } from "@/components/ui/button";

const question = {
  text: "A can finish a job in 12 days and B in 18 days. Working together, how many days will they take?",
  options: ["6", "7.5", "7.2", "9"],
  correctIndex: 2,
  explanation: "1/12 + 1/18 = 5/36 of the job each day, so it takes 36/5 = 7.2 days.",
};

/** A real question visitors can answer without leaving the home page. */
export function TryQuestion() {
  const [selected, setSelected] = useState(null);
  const answered = selected !== null;
  return (
    <div className="rounded-2xl bg-card p-5 text-card-foreground shadow-raised sm:p-7">
      <p className="text-sm font-semibold text-primary">Try one now: time and work</p>
      <p className="mt-2 text-lg font-semibold leading-snug">{question.text}</p>
      <div className="mt-5">
        <AnswerOptions
          name="try-question"
          options={question.options}
          selected={selected}
          onSelect={setSelected}
          correctIndex={answered ? question.correctIndex : undefined}
        />
      </div>
      <div aria-live="polite" className="mt-4 min-h-24 text-sm">
        {answered ? (
          <>
            <p>
              <strong>{selected === question.correctIndex ? "Correct." : "Not quite."}</strong>{" "}
              {question.explanation}
            </p>
            <Button asChild variant="link" className="mt-1 h-10 px-0">
              <Link to="/aptitude" search={{ category: "quantitative" }}>
                Practise more like this
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </>
        ) : (
          <p className="text-muted-foreground">Choose an answer to see the explanation.</p>
        )}
      </div>
    </div>
  );
}
