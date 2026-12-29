import { Info } from "lucide-react";
import { Card } from "@/components/ui/card";

function TagList({ title, items }) {
  return (
    <div>
      <h3 className="font-sans text-sm font-semibold">{title}</h3>
      <ul className="mt-2.5 flex flex-wrap gap-2">
        {items.map((item) => (
          <li
            key={item}
            className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CompanyOverview({ company }) {
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
      <Card className="p-6">
        <p className="text-pretty text-lg">{company.summary}</p>
        <h2 className="mt-8 text-xl font-semibold">Hiring rounds</h2>
        <ol className="mt-4">
          {company.rounds.map((round, index) => (
            <li key={round.name} className="relative flex gap-4 pb-6 last:pb-0">
              {index < company.rounds.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute left-[17px] top-9 h-[calc(100%-2.25rem)] w-px bg-border"
                />
              )}
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {index + 1}
              </span>
              <div>
                <h3 className="pt-1.5 text-base font-semibold">{round.name}</h3>
                <p className="mt-1 text-pretty text-muted-foreground">{round.detail}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 flex gap-2.5 rounded-lg bg-muted p-4 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          Rounds change from season to season. Check the official notice or your placement cell
          before you apply.
        </p>
      </Card>
      <Card className="space-y-6 p-6">
        <dl className="grid grid-cols-2 gap-4">
          <div>
            <dt className="text-sm text-muted-foreground">Headquarters</dt>
            <dd className="mt-0.5 font-semibold">{company.headquarters}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Founded</dt>
            <dd className="mt-0.5 font-semibold">{company.founded}</dd>
          </div>
        </dl>
        <TagList title="Graduate roles" items={company.roles} />
        <TagList title="Skills to prepare" items={company.skills} />
        <TagList title="Topics to revise first" items={company.focus} />
      </Card>
    </div>
  );
}
