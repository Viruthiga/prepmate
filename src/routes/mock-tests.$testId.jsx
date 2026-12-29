import { createFileRoute, Link } from "@tanstack/react-router";
import { Logo } from "@/components/common/Logo";
import { QueryState } from "@/components/common/QueryState";
import { TestSession } from "@/components/tests/TestSession";
import { Button } from "@/components/ui/button";
import { useTest } from "@/hooks/useApi";
import { pageHead } from "@/lib/pageHead";

export const Route = createFileRoute("/mock-tests/$testId")({
  head: () =>
    pageHead("Mock test", "Read the instructions, then take a timed placement mock test."),
  component: TakeTestPage,
});

// The test opens without the side menu, so nothing competes with the questions.
function TakeTestPage() {
  const { testId } = Route.useParams();
  const test = useTest(testId);
  return (
    <div className="min-h-dvh">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <Button asChild variant="ghost">
            <Link to="/mock-tests">All tests</Link>
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <QueryState query={test}>
          {(details) => <TestSession key={details.id} test={details} />}
        </QueryState>
      </main>
    </div>
  );
}
