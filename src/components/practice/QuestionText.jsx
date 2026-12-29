import { DataTable } from "./DataTable";

export function QuestionText({ question }) {
  return (
    <div className="space-y-4">
      <p className="whitespace-pre-line text-pretty text-lg font-medium leading-relaxed">
        {question.text}
      </p>
      {question.table && <DataTable table={question.table} />}
    </div>
  );
}
