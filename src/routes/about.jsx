import { createFileRoute, Link } from "@tanstack/react-router";
import studyPhoto from "@/assets/study.webp.asset.json";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/layouts/SiteLayout";
import { pageHead } from "@/lib/pageHead";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "About",
      "Why PrepMate exists and how it helps students prepare for campus placements.",
    ),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          Placement preparation should not need ten different websites
        </h1>
        <img
          src={studyPhoto.url}
          alt="Two students working through practice questions together in a college library"
          width="1200"
          height="900"
          className="mt-10 aspect-4/3 w-full rounded-2xl object-cover sm:aspect-21/9"
        />
        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <h2 className="text-2xl font-semibold">What we are building</h2>
          <div className="space-y-5 text-lg text-pretty text-muted-foreground">
            <p>
              Students preparing for campus drives usually collect aptitude sheets from one place,
              interview questions from another and a resume template from a third. It is hard to
              know what is finished and what is still weak.
            </p>
            <p>
              PrepMate is a final-year college project that puts that work in one platform. Students
              practise by topic, take timed tests, prepare for a chosen company and build a resume,
              then see which topics need more attention.
            </p>
            <p>
              Company names are used only to describe the hiring rounds students prepare for. Always
              check the official notice from the company or your placement cell for current rounds.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild>
                <Link to="/aptitude">Start practising</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/contact">Contact us</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
