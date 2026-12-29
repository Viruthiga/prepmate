import { createFileRoute } from "@tanstack/react-router";
import { AdminOverview } from "@/components/admin/AdminOverview";
import { QuestionManager } from "@/components/admin/QuestionManager";
import { TestManager } from "@/components/admin/TestManager";
import { UserManager } from "@/components/admin/UserManager";
import { RequireAccount } from "@/components/auth/RequireAccount";
import { PageHeader } from "@/components/common/PageHeader";
import { PillTabs } from "@/components/common/PillTabs";
import { pageHead } from "@/lib/pageHead";
import { pickKnown } from "@/lib/searchParams";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "users", label: "Students" },
  { id: "questions", label: "Questions" },
  { id: "tests", label: "Mock tests" },
];

export const Route = createFileRoute("/_workspace/admin")({
  validateSearch: (search) => pickKnown(search, "tab", TABS),
  head: () =>
    pageHead("Admin", "Manage PrepMate students, questions and mock tests.", { noindex: true }),
  component: AdminPage,
});

function AdminPage() {
  const { tab = "overview" } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <RequireAccount role="admin" title="Log in as an admin">
      <PageHeader title="Admin" description="Manage students, questions and mock tests." />
      <PillTabs
        label="Admin section"
        className="mb-6"
        items={TABS}
        value={tab}
        onChange={(next) => navigate({ to: ".", search: { tab: next } })}
      />
      {tab === "overview" && <AdminOverview />}
      {tab === "users" && <UserManager />}
      {tab === "questions" && <QuestionManager />}
      {tab === "tests" && <TestManager />}
    </RequireAccount>
  );
}
