"use client";

import { CategoryChart, TrendChart } from "@/components/charts";
import { Constellation } from "@/components/constellation";
import { EmphasisText, GhostButton, LightCopy, SaffronLabel, TriangleMark, VioletButton } from "@/components/chrome";
import { useLedger } from "@/components/ledger-context";
import { formatMoney, formatPercent } from "@/lib/format";
import { buildInsights } from "@/lib/insights";
import { budgetSnapshot, categoryTotals, monthlyTrend, monthTotals } from "@/lib/stats";
import type { CategoryKind } from "@/lib/types";
import { useState } from "react";

export function DashboardView() {
  const ledger = useLedger();
  const [kind, setKind] = useState<CategoryKind>("expense");
  const totals = monthTotals(ledger.state, ledger.month);
  const expenseRows = categoryTotals(ledger.state, ledger.month, "expense");
  const rows = categoryTotals(ledger.state, ledger.month, kind);
  const budget = budgetSnapshot(expenseRows);
  const insights = buildInsights(ledger.state, ledger.month, ledger.today);
  const trend = monthlyTrend(ledger.state, ledger.month, 6);
  const visibleRows = rows.filter((row) => row.amount > 0).sort((a, b) => b.amount - a.amount);
  const kindTotal = kind === "income" ? totals.income : totals.expense;
  const balance = totals.income - totals.expense;
  const overBudget = budget.hasBudget && budget.remaining < 0;

  return (
    <div className="flex flex-col gap-14">
      <section className="flex flex-col gap-6">
        <div>
          <SaffronLabel>{overBudget ? "本月預算已超出" : budget.hasBudget ? "本月預算還剩" : "本月結餘"}</SaffronLabel>
          <p
            data-testid="budget-remaining"
            className={`mt-4 text-[44px] leading-[1.1] font-normal tracking-[-0.04em] ${overBudget ? "text-[#ffb829]" : "text-white"}`}
          >
            {formatMoney(budget.hasBudget ? Math.abs(budget.remaining) : balance)}
          </p>
          <LightCopy className="mt-5 text-[#bdbdbd]">
            收入 {formatMoney(totals.income)}，支出 {formatMoney(totals.expense)}，結餘 {formatMoney(balance)}。
            {budget.hasBudget
              ? ` 支出預算 ${formatMoney(budget.budgeted)}，已用 ${formatMoney(budget.spent)}。`
              : " 還沒有設定支出預算。"}
          </LightCopy>
          <div className="mt-6">
            <VioletButton type="button" data-testid="add-transaction" onClick={ledger.openNewTransaction}>
              記一筆
            </VioletButton>
          </div>
        </div>
        <div className="relative h-36 w-full">
          <Constellation mode="hero" className="absolute inset-0 h-full w-full" />
        </div>
      </section>

      {ledger.state.demo ? (
        <section className="max-w-[640px]">
          <SaffronLabel>示範資料</SaffronLabel>
          <LightCopy className="mt-6 text-[#bdbdbd]">
            這是一個十月上旬的家計例子，存在這支手機裡。你可以改它，或清掉後改記自己的帳。
          </LightCopy>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <GhostButton type="button" className="text-white" onClick={ledger.dismissDemo}>
              留下這些資料
            </GhostButton>
            <GhostButton type="button" onClick={ledger.clearTransactions}>
              清除示範紀錄
            </GhostButton>
          </div>
        </section>
      ) : null}

      <section>
        <SaffronLabel>這個月看得出來的事</SaffronLabel>
        <ul data-testid="insight-list" className="mt-6 flex flex-col gap-5">
          {insights.map((insight) => (
            <li
              key={insight.id}
              className="text-[22px] leading-[1.35] font-normal tracking-[-0.02em] text-white"
            >
              <EmphasisText text={insight.text} />
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-8">
        <div>
          <SaffronLabel>{kind === "expense" ? "各分類支出" : "各分類收入"}</SaffronLabel>
          <h2 className="mt-4 text-[32px] leading-[1.2] font-normal tracking-[-0.04em] text-white">錢花到哪裡</h2>
          <LightCopy className="mt-6 text-[#bdbdbd]">
            {kind === "expense"
              ? "每一類花了多少。顏色只是為了辨認，不是另一套按鈕。"
              : "這個月各項收入的佔比。"}
          </LightCopy>
          <div className="mt-[30px] flex gap-8">
            <GhostButton
              type="button"
              className={kind === "expense" ? "text-white" : undefined}
              onClick={() => setKind("expense")}
            >
              支出
            </GhostButton>
            <GhostButton
              type="button"
              className={kind === "income" ? "text-white" : undefined}
              onClick={() => setKind("income")}
            >
              收入
            </GhostButton>
          </div>
        </div>
        {visibleRows.length === 0 ? (
          <p className="text-[18px] leading-[1.5] font-extralight text-[#bdbdbd]">
            這個月還沒有{kind === "expense" ? "支出" : "收入"}。
          </p>
        ) : (
          <div className="flex flex-col items-start gap-6">
            <CategoryChart rows={visibleRows} />
            <ul className="flex w-full flex-col gap-[18px]">
              {visibleRows.map((row) => (
                <li key={row.category.id} className="flex items-center justify-between gap-6">
                  <span className="flex items-center gap-3 text-base font-normal text-white">
                    <TriangleMark color={row.category.color} />
                    {row.category.name}
                  </span>
                  <span className="text-base font-normal text-white tabular-nums">
                    {formatMoney(row.amount)}
                    <span className="ml-3 text-[#9a9a9a]">
                      {kindTotal > 0 ? `${formatPercent(row.amount / kindTotal)}%` : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="flex flex-col gap-8">
        <div>
          <SaffronLabel>逐月趨勢</SaffronLabel>
          <h2 className="mt-4 text-[32px] leading-[1.2] font-normal tracking-[-0.04em] text-white">近六個月</h2>
          <LightCopy className="mt-6 text-[#bdbdbd]">
            紫色是收入，琥珀色是支出。進行中的月份只算到今天。
          </LightCopy>
          <div className="mt-8 flex gap-8 text-sm text-[#9a9a9a]">
            <span className="flex items-center gap-2">
              <TriangleMark color="#8052ff" />
              收入
            </span>
            <span className="flex items-center gap-2">
              <TriangleMark color="#ffb829" />
              支出
            </span>
          </div>
        </div>
        <TrendChart points={trend} />
      </section>
    </div>
  );
}
