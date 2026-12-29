import { createFileRoute } from "@tanstack/react-router";
import { RequireAccount } from "@/components/auth/RequireAccount";
import { CardListSkeleton, QueryState } from "@/components/common/QueryState";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { useSession } from "@/context/SessionContext";
import { useDashboard } from "@/hooks/useApi";
import { pageHead } from "@/lib/pageHead";

export const Route = createFileRoute("/_workspace/dashboard")({
  head: () =>
    pageHead("Dashboard", "Your placement preparation progress, accuracy and next topics.", {
      noindex: true,
    }),
  component: DashboardPage,
});

function Dashboard() {
  const { user } = useSession();
  const dashboard = useDashboard();
  return (
    <QueryState query={dashboard} loading={<CardListSkeleton count={4} />}>
      {(data) => <DashboardView user={user} data={data} />}
    </QueryState>
  );
}

function DashboardPage() {
  return (
    <RequireAccount title="Log in to see your dashboard">
      <Dashboard />
    </RequireAccount>
  );
}
