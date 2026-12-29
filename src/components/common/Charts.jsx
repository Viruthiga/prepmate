import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/card";

const axis = {
  tickLine: false,
  axisLine: false,
  tick: { fill: "var(--muted-foreground)", fontSize: 12 },
};
const tooltip = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    fontSize: 13,
  },
  labelStyle: { fontWeight: 600 },
};
const percentAxis = {
  domain: [0, 100],
  ticks: [0, 50, 100],
  tickFormatter: (value) => `${value}%`,
};

/** A titled chart. `summary` gives screen readers the same information as the picture. */
export function ChartCard({ title, summary, className, children }) {
  return (
    <Card className={`p-5 ${className ?? ""}`}>
      <h2 className="font-semibold">{title}</h2>
      <p className="sr-only">{summary}</p>
      <div className="mt-4 h-56" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

const describe = (data, labelKey, valueKey, unit) =>
  data.map((item) => `${item[labelKey]}: ${item[valueKey]}${unit}`).join(", ");

export function TrendChart({ title, data, labelKey, valueKey, name, className }) {
  return (
    <ChartCard
      title={title}
      summary={describe(data, labelKey, valueKey, "%")}
      className={className}
    >
      <LineChart data={data} margin={{ left: -12, right: 12, top: 8 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis dataKey={labelKey} {...axis} minTickGap={16} />
        <YAxis {...axis} {...percentAxis} />
        <Tooltip {...tooltip} formatter={(value) => [`${value}%`, name]} />
        <Line
          dataKey={valueKey}
          type="monotone"
          stroke="var(--chart-1)"
          strokeWidth={2.5}
          dot={{ r: 4, fill: "var(--card)", strokeWidth: 2.5 }}
        />
      </LineChart>
    </ChartCard>
  );
}

export function ColumnChart({
  title,
  data,
  labelKey,
  valueKey,
  name,
  percent,
  color = "var(--chart-1)",
  className,
}) {
  const unit = percent ? "%" : "";
  return (
    <ChartCard
      title={title}
      summary={describe(data, labelKey, valueKey, unit)}
      className={className}
    >
      <BarChart data={data} margin={{ left: -12, right: 4, top: 8 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis dataKey={labelKey} {...axis} interval={0} />
        <YAxis {...axis} {...(percent ? percentAxis : { allowDecimals: false })} />
        <Tooltip
          {...tooltip}
          cursor={{ fill: "var(--muted)" }}
          formatter={(value) => [`${value}${unit}`, name]}
        />
        <Bar dataKey={valueKey} fill={color} radius={[6, 6, 0, 0]} maxBarSize={44} />
      </BarChart>
    </ChartCard>
  );
}
