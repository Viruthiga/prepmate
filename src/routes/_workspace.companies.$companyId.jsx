import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { CompanyMark } from "@/components/companies/CompanyMark";
import { CompanyOverview } from "@/components/companies/CompanyOverview";
import { PillTabs } from "@/components/common/PillTabs";
import { QueryState } from "@/components/common/QueryState";
import { StateMessage } from "@/components/common/StateMessage";
import { InterviewList } from "@/components/interview/InterviewList";
import { QuestionCard } from "@/components/practice/QuestionCard";
import { TestCard } from "@/components/tests/TestCard";
import {
  useAttempts,
  useCompany,
  useInterviewQuestions,
  useQuestions,
  useTests,
} from "@/hooks/useApi";
import { pageHead } from "@/lib/pageHead";
import { pickKnown } from "@/lib/searchParams";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "aptitude", label: "Aptitude practice" },
  { id: "technical", label: "Technical questions" },
  { id: "hr", label: "HR questions" },
  { id: "tests", label: "Mock tests" },
];

export const Route = createFileRoute("/_workspace/companies/$companyId")({
  validateSearch: (search) => pickKnown(search, "tab", TABS),
  head: () =>
    pageHead(
      "Company preparation",
      "Hiring rounds, practice questions and a mock test for one company.",
    ),
  component: CompanyPage,
});

const nothingHere = (
  <StateMessage
    icon={FileQuestion}
    title="Nothing here yet"
    description="This section has no questions for this company yet. Try another tab."
  />
);

function CompanyAptitude({ companyId }) {
  const questions = useQuestions({ company: companyId });
  const attempts = useAttempts();
  return (
    <QueryState query={attempts}>
      {(saved) => (
        <QueryState query={questions} isEmpty={(list) => list.length === 0} empty={nothingHere}>
          {(list) => (
            <div className="space-y-5">
              {list.map((question, index) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  number={index + 1}
                  attempt={saved[question.id]}
                />
              ))}
            </div>
          )}
        </QueryState>
      )}
    </QueryState>
  );
}

function CompanyInterview({ companyId, type }) {
  const questions = useInterviewQuestions({ company: companyId, type });
  return (
    <QueryState query={questions} isEmpty={(list) => list.length === 0} empty={nothingHere}>
      {(list) => <InterviewList questions={list} />}
    </QueryState>
  );
}

function CompanyTests({ companyId }) {
  const tests = useTests();
  return (
    <QueryState
      query={tests}
      isEmpty={(list) => !list.some((test) => test.companyId === companyId)}
      empty={nothingHere}
    >
      {(list) => (
        <div className="grid gap-4 md:grid-cols-2">
          {list
            .filter((test) => test.companyId === companyId)
            .map((test) => (
              <TestCard key={test.id} test={test} />
            ))}
        </div>
      )}
    </QueryState>
  );
}

function CompanyPage() {
  const { companyId } = Route.useParams();
  const { tab = "overview" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const company = useCompany(companyId);

  return (
    <>
      <Link
        to="/companies"
        className="mb-5 inline-flex items-center gap-2 py-1 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All companies
      </Link>
      <QueryState query={company}>
        {(details) => (
          <>
            <div className="mb-6 flex items-center gap-4">
              <CompanyMark name={details.name} className="size-14 text-xl" />
              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{details.name}</h1>
                <p className="text-muted-foreground">{details.fullName}</p>
              </div>
            </div>
            <PillTabs
              label={`${details.name} preparation`}
              className="mb-6"
              items={TABS}
              value={tab}
              onChange={(next) => navigate({ to: ".", search: { tab: next }, replace: true })}
            />
            {tab === "overview" && <CompanyOverview company={details} />}
            {tab === "aptitude" && <CompanyAptitude companyId={companyId} />}
            {tab === "technical" && <CompanyInterview companyId={companyId} type="technical" />}
            {tab === "hr" && <CompanyInterview companyId={companyId} type="hr" />}
            {tab === "tests" && <CompanyTests companyId={companyId} />}
          </>
        )}
      </QueryState>
    </>
  );
}
