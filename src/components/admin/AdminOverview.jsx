import { ClipboardList, FileQuestion, Users } from "lucide-react";
import { ColumnChart } from "@/components/common/Charts";
import { QueryState } from "@/components/common/QueryState";
import { StatCard } from "@/components/common/StatCard";
import { useAdminSummary } from "@/hooks/useApi";

export function AdminOverview() {
  const summary = useAdminSummary();
  return (
    <QueryState query={summary}>
      {(data) => (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard icon={Users} label="Total students" value={data.totalStudents} />
            <StatCard icon={FileQuestion} label="Total questions" value={data.totalQuestions} />
            <StatCard icon={ClipboardList} label="Total mock tests" value={data.totalTests} />
          </div>
          <ColumnChart
            title="New students each month"
            data={data.registrations}
            labelKey="month"
            valueKey="count"
            name="New students"
          />
        </div>
      )}
    </QueryState>
  );
}
