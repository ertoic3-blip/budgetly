"use client";

import { Bar, BarChart, Cell, Pie, PieChart, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { formatMoney } from "@/lib/format";
import type { CategoryTotal, MonthPoint } from "@/lib/stats";

function seriesLabel(name: unknown) {
  if (name === "income" || name === "收入") return "收入";
  if (name === "expense" || name === "支出") return "支出";
  return String(name ?? "");
}

const trendConfig = {
  income: { label: "收入", color: "#8052ff" },
  expense: { label: "支出", color: "#ffb829" },
};

export function TrendChart({ points }: { points: MonthPoint[] }) {
  const empty = points.every((point) => point.income === 0 && point.expense === 0);
  if (empty) {
    return <p className="text-[18px] leading-[1.5] font-extralight text-[#bdbdbd]">還沒有足夠的紀錄可以畫趨勢。</p>;
  }

  return (
    <ChartContainer config={trendConfig} className="aspect-auto h-72 w-full">
      <BarChart data={points} barGap={6} barCategoryGap="28%">
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "#9a9a9a", fontSize: 12 }}
        />
        <ChartTooltip
          cursor={{ fill: "transparent" }}
          content={
            <ChartTooltipContent
              formatter={(value, name) => (
                <div className="flex w-full min-w-32 items-center justify-between gap-6">
                  <span className="text-[#9a9a9a]">{seriesLabel(name)}</span>
                  <span className="font-normal text-white tabular-nums">{formatMoney(Number(value))}</span>
                </div>
              )}
            />
          }
        />
        <Bar dataKey="income" fill="var(--color-income)" radius={[6, 6, 0, 0]} maxBarSize={42} />
        <Bar dataKey="expense" fill="var(--color-expense)" radius={[6, 6, 0, 0]} maxBarSize={42} />
      </BarChart>
    </ChartContainer>
  );
}

export function CategoryChart({ rows }: { rows: CategoryTotal[] }) {
  const data = rows
    .filter((row) => row.amount > 0)
    .map((row) => ({
      name: row.category.name,
      amount: row.amount,
      fill: row.category.color,
    }));

  if (data.length === 0) return null;

  const config = Object.fromEntries(data.map((item) => [item.name, { label: item.name, color: item.fill }]));

  return (
    <ChartContainer config={config} className="aspect-square h-[220px] w-[220px]">
      <PieChart>
        <Pie data={data} dataKey="amount" nameKey="name" innerRadius={68} outerRadius={96} paddingAngle={3} stroke="none">
          {data.map((item) => (
            <Cell key={item.name} fill={item.fill} />
          ))}
        </Pie>
        <ChartTooltip
          content={
            <ChartTooltipContent
              hideLabel
              formatter={(value, name) => (
                <div className="flex w-full min-w-32 items-center justify-between gap-6">
                  <span className="text-[#9a9a9a]">{String(name)}</span>
                  <span className="font-normal text-white tabular-nums">{formatMoney(Number(value))}</span>
                </div>
              )}
            />
          }
        />
      </PieChart>
    </ChartContainer>
  );
}
