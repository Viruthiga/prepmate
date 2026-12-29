import { Plus } from "lucide-react";
import { useState } from "react";
import { DifficultyBadge } from "@/components/common/DifficultyBadge";
import { QueryState } from "@/components/common/QueryState";
import { Button } from "@/components/ui/button";
import { categoryLabel } from "@/data/constants";
import { useAdminAction, useAdminQuestions } from "@/hooks/useApi";
import { adminService } from "@/services/adminService";
import { AdminTable } from "./AdminTable";
import { QuestionFormDialog } from "./QuestionFormDialog";
import { DeleteButton, EditButton } from "./RowActions";

const columns = [
  {
    header: "Question",
    cell: (question) => <p className="line-clamp-2 min-w-64 font-medium">{question.text}</p>,
  },
  {
    header: "Category",
    cell: (question) => <p className="min-w-36">{categoryLabel(question.category)}</p>,
  },
  { header: "Topic", cell: (question) => <p className="min-w-28">{question.topic}</p> },
  { header: "Difficulty", cell: (question) => <DifficultyBadge level={question.difficulty} /> },
];

export function QuestionManager() {
  const questions = useAdminQuestions();
  const remove = useAdminAction(adminService.deleteQuestion, "Question deleted");
  // null: closed, {}: a new question, a question: editing it
  const [editing, setEditing] = useState(null);

  return (
    <QueryState query={questions}>
      {(rows) => (
        <>
          <AdminTable
            rows={rows}
            columns={columns}
            searchLabel="Search questions"
            searchText={(question) =>
              `${question.text} ${question.topic} ${categoryLabel(question.category)}`
            }
            emptyTitle="No questions yet"
            toolbar={
              <Button onClick={() => setEditing({})}>
                <Plus aria-hidden="true" />
                Add question
              </Button>
            }
            actions={(question) => (
              <>
                <EditButton name={question.text} onClick={() => setEditing(question)} />
                <DeleteButton
                  name={question.text}
                  warning="It will also leave every mock test that uses it. This can't be undone."
                  onConfirm={() => remove.mutate(question.id)}
                />
              </>
            )}
          />
          {editing && <QuestionFormDialog question={editing} onClose={() => setEditing(null)} />}
        </>
      )}
    </QueryState>
  );
}
