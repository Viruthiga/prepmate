import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, FileText, PencilLine } from "lucide-react";
import interviewPhoto from "@/assets/interview.webp.asset.json";
import { Button } from "@/components/ui/button";
import { features } from "@/data/features";
import { SiteLayout } from "@/layouts/SiteLayout";
import { TryQuestion } from "./TryQuestion";

const steps = [
  {
    title: "Practise by topic",
    text: "Pick an area and a difficulty. Read the explanation after each answer, right or wrong.",
  },
  {
    title: "Test yourself against the clock",
    text: "Sit a timed mock test, then review every question to see where the marks went.",
  },
  {
    title: "Get ready for the interview",
    text: "Revise the questions companies ask and finish your resume before the drive.",
  },
];

const reasons = [
  {
    title: "One place for the whole drive",
    text: "Aptitude, technical, HR and resume work sit together, so you stop switching between apps.",
  },
  {
    title: "Every answer is explained",
    text: "You see the working behind each question, not only which option was correct.",
  },
  {
    title: "Practice that matches the company",
    text: "Prepare for the rounds and topics of the company that is visiting your campus.",
  },
];

function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy text-navy-foreground">
      <div
        aria-hidden="true"
        className="omr-grid absolute inset-y-0 right-0 w-1/2 mask-[linear-gradient(to_left,black,transparent)]"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-20">
        <div>
          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.5rem]">
            Your Journey to Placement Success Starts Here
          </h1>
          <p className="mt-5 max-w-lg text-lg text-pretty text-navy-muted">
            Practise aptitude, sit timed mock tests, prepare for interviews and build a resume that
            is ready for campus drives.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="lilac">
              <Link to="/aptitude">
                <PencilLine aria-hidden="true" />
                Start Practising
              </Link>
            </Button>
            <Button asChild size="lg" variant="onNavy">
              <Link to="/resume">
                <FileText aria-hidden="true" />
                Build Your Resume
              </Link>
            </Button>
          </div>
        </div>
        <TryQuestion />
      </div>
    </section>
  );
}

function FeatureCards() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
      <h2 className="max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
        Everything between now and your offer letter
      </h2>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map(({ to, icon: Icon, title, summary }) => (
          <Link
            key={to}
            to={to}
            className="group flex flex-col rounded-xl border bg-card p-6 shadow-card transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-5 flex items-center justify-between gap-2 text-lg font-semibold">
              {title}
              <ArrowRight
                className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary"
                aria-hidden="true"
              />
            </h3>
            <p className="mt-2 text-pretty text-muted-foreground">{summary}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="border-y bg-secondary/60">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How it works</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title}>
              <div className="flex items-center gap-2" aria-hidden="true">
                {steps.map((_, bubble) => (
                  <span
                    key={bubble}
                    className={`flex size-9 items-center justify-center rounded-full border-2 border-primary text-sm font-bold ${
                      bubble === index
                        ? "bg-primary text-primary-foreground"
                        : "opacity-35 text-primary"
                    }`}
                  >
                    {bubble + 1}
                  </span>
                ))}
              </div>
              <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-pretty text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function WhyChoose() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-24">
      <img
        src={interviewPhoto.url}
        alt="A graduate in a navy blazer answering a question in a placement interview"
        width="1200"
        height="900"
        loading="lazy"
        className="aspect-4/3 w-full rounded-2xl object-cover"
      />
      <div>
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Why choose PrepMate</h2>
        <ul className="mt-8 space-y-6">
          {reasons.map((reason) => (
            <li key={reason.title} className="flex gap-4">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-semibold">{reason.title}</h3>
                <p className="mt-1 text-pretty text-muted-foreground">{reason.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HomePage() {
  return (
    <SiteLayout>
      <Hero />
      <FeatureCards />
      <HowItWorks />
      <WhyChoose />
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary p-8 text-primary-foreground sm:p-12 lg:flex-row lg:items-center">
          <h2 className="max-w-lg text-3xl font-bold tracking-tight">
            Ten questions, twelve minutes. See where you stand.
          </h2>
          <Button asChild size="lg" variant="lilac">
            <Link to="/mock-tests/$testId" params={{ testId: "aptitude-sprint" }}>
              Take the aptitude sprint
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>
    </SiteLayout>
  );
}
