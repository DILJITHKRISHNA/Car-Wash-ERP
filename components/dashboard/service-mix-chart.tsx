"use client";

import { Cell, Pie, PieChart } from "recharts";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { serviceMixChart } from "@/lib/mock-data";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

const chartConfig = {
  value: { label: "Share" },
} satisfies ChartConfig;

export function ServiceMixChart() {
  return (
    <div className="flex items-center gap-4">
      <ChartContainer config={chartConfig} className="aspect-square h-[120px] w-[120px]">
        <PieChart>
          <Pie
            data={serviceMixChart}
            dataKey="value"
            nameKey="name"
            innerRadius={34}
            outerRadius={56}
            strokeWidth={3}
            stroke="var(--card)"
          >
            {serviceMixChart.map((entry, i) => (
              <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
      <div className="flex flex-col gap-1.5">
        {serviceMixChart.map((s, i) => (
          <div key={s.name} className="flex items-center gap-2 text-xs">
            <span
              className="size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: COLORS[i % COLORS.length] }}
            />
            <span className="text-muted-foreground">{s.name}</span>
            <span className="ml-auto font-medium tabular-nums">{s.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
