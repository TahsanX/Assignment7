"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface BarDatum {
  label: string;
  value: number;
}

interface Props {
  title: string;
  description?: string;
  data: BarDatum[];
  valueLabel?: string;
  layout?: "vertical" | "horizontal";
  formatValue?: (v: number) => string;
}

/** Single-series bar chart: one hue, hover tooltip, data table for screen readers. */
export function BarChartCard({ title, description, data, valueLabel = "Count", layout = "horizontal", formatValue = String }: Props) {
  const horizontalBars = layout === "vertical";
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {data.length === 0 || data.every((d) => d.value === 0) ? (
          <p className="py-16 text-center text-sm text-muted-foreground">No data yet</p>
        ) : (
          <div className="h-64" aria-hidden>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout={layout} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="0" vertical={horizontalBars} horizontal={!horizontalBars} />
                {horizontalBars ? (
                  <>
                    <XAxis type="number" allowDecimals={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="label" width={110} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  </>
                ) : (
                  <>
                    <XAxis dataKey="label" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} interval={0} />
                    <YAxis allowDecimals={false} width={36} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  </>
                )}
                <Tooltip
                  cursor={{ fill: "var(--muted)", opacity: 0.6 }}
                  formatter={(v) => [formatValue(Number(v)), valueLabel]}
                  contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--popover-foreground)", fontSize: 12 }}
                  labelStyle={{ color: "var(--foreground)", fontWeight: 600 }}
                />
                <Bar dataKey="value" fill="var(--series-1)" radius={horizontalBars ? [0, 4, 4, 0] : [4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        <table className="sr-only">
          <caption>{title}</caption>
          <tbody>
            {data.map((d) => (
              <tr key={d.label}>
                <th scope="row">{d.label}</th>
                <td>{formatValue(d.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
