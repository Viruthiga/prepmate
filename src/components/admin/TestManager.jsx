import { Plus } from "lucide-react";
import { useState } from "react";
import { DifficultyBadge } from "@/components/common/DifficultyBadge";
import { QueryState } from "@/components/common/QueryState";
import { Button } from "@/components/ui/button";
import { labelFor, TEST_CATEGORIES } from "@/data/constants";
import { useAdminAction, useAdminQuestions, useAdminTests } from "@/hooks/useApi";
import { adminService } from "@/services/adminService";
import { AdminTable } from "./AdminTable";
import { DeleteButton, EditButton } from "./RowActions";
import { TestFormDialog } from "./TestFormDialog";

const columns = [
  { header: "Test", cell: (test) => <p className="min-w-48 font-semibold">{test.title}</p> },
  { header: "Category", cell: (test) => labelFor(TEST_CATEGORIES, test.category) },
  { header: "Questions", cell: (test) => test.questionIds.length },
  {
    header: "Time",
    cell: (test) => <span className="whitespace-nowrap">{test.durationMinutes} min</span>,
  },
  { header: "Difficulty", cell: (test) => <DifficultyBadge level={test.difficulty} /> },
];

export function TestManager() {
  const tests = useAdminTests();
  const questions = useAdminQuestions();
  const remove = useAdminAction(adminService.deleteTest, "Mock test deleted");
  // null: closed, {}: a new test, a test: editing it
  const [editing, setEditing] = useState(null);

  return (
    <QueryState query={questions}>
      {(allQuestions) => (
        <QueryState query={tests}>
          {(rows) => (
            <>
              <AdminTable
                rows={rows}
                columns={columns}
                searchLabel="Search mock tests"
                searchText={(test) => `${test.title} ${labelFor(TEST_CATEGORIES, test.category)}`}
                emptyTitle="No mock tests yet"
                toolbar={
                  <Button onClick={() => setEditing({})}>
                    <Plus aria-hidden="true" />
                    Add mock test
                  </Button>
                }
                actions={(test) => (
                  <>
                    <EditButton name={test.title} onClick={() => setEditing(test)} />
                    <DeleteButton
                      name={test.title}
                      warning="Students will no longer be able to take it. This can't be undone."
                      onConfirm={() => remove.mutate(test.id)}
                    />
                  </>
                )}
              />
              {editing && (
                <TestFormDialog
                  test={editing}
                  questions={allQuestions}
                  onClose={() => setEditing(null)}
                />
              )}
            </>
          )}
        </QueryState>
      )}
    </QueryState>
  );
}
