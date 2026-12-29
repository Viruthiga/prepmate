import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { features } from "@/data/features";
import { SiteLayout } from "@/layouts/SiteLayout";
import { pageHead } from "@/lib/pageHead";

export const Route = createFileRoute("/features")({
  head: () =>
    pageHead(
      "Features",
      "Aptitude practice, timed mock tests, company preparation, interview questions, a resume builder and a student dashboard.",
    ),
  component: FeaturesPage,
});

function FeaturesPage() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
          Six tools for one placement season
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Use them in any order. Practice screens open without an account.
        </p>
        <div className="mt-12 divide-y border-y">
          {features.map(({ to, icon: Icon, title, summary, points, action }) => (
            <section
              key={to}
              className="grid gap-6 py-10 md:grid-cols-[1.2fr_1fr_auto] md:items-center"
            >
              <div className="flex gap-5">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-2xl font-semibold">{title}</h2>
                  <p className="mt-2 max-w-md text-pretty text-muted-foreground">{summary}</p>
                </div>
              </div>
              <ul className="space-y-2">
                {points.map((point) => (
                  <li key={point} className="flex gap-2.5">
                    <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline" className="justify-self-start">
                <Link to={to}>{action}</Link>
              </Button>
            </section>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
