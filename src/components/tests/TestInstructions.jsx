import { useState } from "react";
import { DifficultyBadge } from "@/components/common/DifficultyBadge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";

export function TestInstructions({ test, onStart }) {
  const [agreed, setAgreed] = useState(false);
  const facts = [
    { label: "Questions", value: test.questionCount },
    { label: "Time", value: `${test.durationMinutes} min` },
    { label: "Marks for each", value: 1 },
  ];
  return (
    <Card className="mx-auto max-w-3xl p-6 sm:p-10">
      <DifficultyBadge level={test.difficulty} />
      <h1 className="mt-3 text-3xl font-bold tracking-tight">{test.title}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{test.description}</p>
      <dl className="mt-8 grid grid-cols-3 divide-x rounded-lg border">
        {facts.map((fact) => (
          <div key={fact.label} className="px-3 py-4 text-center">
            <dt className="text-sm text-muted-foreground">{fact.label}</dt>
            <dd className="mt-1 font-display text-xl font-bold sm:text-2xl">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-8 text-lg font-semibold">Before you start</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li>Each question has one correct answer. There is no negative marking.</li>
        <li>Move in any order. Use the question palette to jump to a question.</li>
        <li>Mark a question for review if you want to come back to it. Its answer still counts.</li>
        <li>The clock keeps running if you reload or leave this page.</li>
        <li>The test submits by itself when the time is over.</li>
      </ul>
      <label className="mt-8 flex cursor-pointer items-center gap-3 py-2">
        <Checkbox checked={agreed} onCheckedChange={(checked) => setAgreed(checked === true)} />I
        have read the instructions
      </label>
      <Button size="lg" className="mt-4 w-full sm:w-auto" disabled={!agreed} onClick={onStart}>
        Start test
      </Button>
    </Card>
  );
}
