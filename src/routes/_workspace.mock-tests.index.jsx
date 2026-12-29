import { createFileRoute } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { PillTabs } from "@/components/common/PillTabs";
import { CardListSkeleton, QueryState } from "@/components/common/QueryState";
import { StateMessage } from "@/components/common/StateMessage";
import { ResultsList } from "@/components/tests/ResultsList";
import { TestCard } from "@/components/tests/TestCard";
import { Card } from "@/components/ui/card";
import { TEST_CATEGORIES } from "@/data/constants";
import { useTestResults, useTests } from "@/hooks/useApi";
import { pageHead } from "@/lib/pageHead";
import { pickKnown } from "@/lib/searchParams";

export const Route = createFileRoute("/_workspace/mock-tests/")({
  validateSearch: (search) => pickKnown(search, "category", TEST_CATEGORIES),
  head: () =>
    pageHead(
      "Mock tests",
      "Timed aptitude, technical, company and full-length placement mock tests.",
    ),
  component: MockTestsPage,
});

function MockTestsPage() {
  const { category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const tests = useTests();
  const results = useTestResults();

  return (
    <>
      <PageHeader
        title="Mock tests"
        description="Each test shows its instructions first. The clock starts only when you say so."
      />
      <PillTabs
        label="Test category"
        className="mb-6"
        items={[{ id: undefined, label: "All tests" }, ...TEST_CATEGORIES]}
        value={category}
        onChange={(next) =>
          navigate({ to: ".", search: next ? { category: next } : {}, replace: true })
        }
      />
      <QueryState
        query={tests}
        isEmpty={(list) => !list.some((test) => !category || test.category === category)}
        empty={
          <StateMessage
            icon={ClipboardList}
            title="No tests in this category"
            description="Choose another category to find a test."
          />
        }
      >
        {(list) => (
          <div className="grid gap-4 md:grid-cols-2">
            {list
              .filter((test) => !category || test.category === category)
              .map((test) => (
                <TestCard key={test.id} test={test} />
              ))}
          </div>
        )}
      </QueryState>

      <section className="mt-12">
        <h2 className="mb-4 text-xl font-semibold">Your recent results</h2>
        <QueryState
          query={results}
          loading={<CardListSkeleton count={1} className="h-24" />}
          isEmpty={(list) => list.length === 0}
          empty={
            <p className="text-muted-foreground">Finish a test and its result will appear here.</p>
          }
        >
          {(list) => (
            <Card className="px-6 py-2">
              <ResultsList results={list.slice(0, 5)} />
            </Card>
          )}
        </QueryState>
      </section>
    </>
  );
}
