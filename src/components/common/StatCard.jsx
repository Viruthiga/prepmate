import { Card } from "@/components/ui/card";

export function StatCard({ icon: Icon, label, value, detail }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <Icon className="size-5 text-primary" aria-hidden="true" />
      </div>
      <p className="mt-2 font-display text-3xl font-bold tabular-nums">{value}</p>
      {detail && <p className="mt-1 text-sm text-muted-foreground">{detail}</p>}
    </Card>
  );
}
