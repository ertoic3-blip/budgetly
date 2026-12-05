import { formatMoney, formatPercent } from "@/lib/format";
import { daysRemainingAfter, shiftMonth } from "@/lib/months";
import { budgetSnapshot, categoryTotals, monthTotals } from "@/lib/stats";
import type { Insight, LedgerState } from "@/lib/types";

export function buildInsights(state: LedgerState, month: string, todayISO: string): Insight[] {
  const expenseRows = categoryTotals(state, month, "expense");
  const totals = monthTotals(state, month);
  const budget = budgetSnapshot(expenseRows);
  const daysLeft = daysRemainingAfter(month, todayISO);
  const viewingPast = month < todayISO.slice(0, 7);

  if (totals.income === 0 && totals.expense === 0) {
    const notes: Insight[] = [
      {
        id: "empty",
        tone: "neutral",
        text: "這個月還沒有收支紀錄。記一筆之後，這裡會告訴你哪裡超支、還剩多少。",
      },
    ];
    if (budget.hasBudget) {
      notes.push({
        id: "budget-untouched",
        tone: "good",
        text: `支出預算一共 ${formatMoney(budget.budgeted)}，都還沒動用。`,
      });
    }
    return notes;
  }

  const insights: Insight[] = [];

  const overs = expenseRows
    .filter((row) => row.budget != null && row.amount > row.budget)
    .sort(
      (a, b) => b.amount - (b.budget ?? 0) - (a.amount - (a.budget ?? 0)),
    )
    .map((row) => {
      const over = row.amount - (row.budget ?? 0);
      const pct = row.budget && row.budget > 0 ? formatPercent(over / row.budget) : 0;
      const text =
        pct >= 1
          ? `${row.category.name}超出預算 ${pct}%`
          : `${row.category.name}稍微超出預算 ${formatMoney(over)}`;
      return { id: `over-${row.category.id}`, tone: "alert" as const, text };
    });

  const warns = expenseRows
    .filter((row) => row.budget != null && row.budget > 0 && row.amount > 0 && row.amount <= row.budget)
    .filter((row) => (row.ratio ?? 0) >= 0.8)
    .sort((a, b) => (b.ratio ?? 0) - (a.ratio ?? 0))
    .slice(0, 2)
    .map((row) => {
      const pct = formatPercent(row.ratio ?? 0);
      const text =
        row.amount === row.budget
          ? `${row.category.name}剛好用完本月預算`
          : `${row.category.name}已用掉預算的 ${pct}%，還剩 ${formatMoney(row.remaining ?? 0)}`;
      return { id: `warn-${row.category.id}`, tone: "warn" as const, text };
    });

  insights.push(...overs, ...warns);

  if (budget.hasBudget) {
    if (budget.remaining < 0) {
      insights.push({
        id: "budget-over",
        tone: "alert",
        text: `這個月的支出預算已經超出 ${formatMoney(-budget.remaining)}`,
      });
    } else if (!viewingPast && daysLeft > 0) {
      const perDay = Math.floor(budget.remaining / daysLeft);
      insights.push({
        id: "daily",
        tone: budget.remaining === 0 ? "warn" : "good",
        text: `支出預算還剩 ${formatMoney(budget.remaining)}，接下來 ${daysLeft} 天每天約可再花 ${formatMoney(perDay)}`,
      });
    } else if (budget.remaining === 0) {
      insights.push({
        id: "budget-exact",
        tone: "warn",
        text: "這個月的支出預算剛好用完",
      });
    } else {
      insights.push({
        id: "budget-left",
        tone: "good",
        text: `這個月的支出預算還剩 ${formatMoney(budget.remaining)}`,
      });
    }
  }

  if (viewingPast) {
    const previous = monthTotals(state, shiftMonth(month, -1));
    if (previous.expense > 0 && totals.expense > 0) {
      const delta = (totals.expense - previous.expense) / previous.expense;
      const pct = formatPercent(Math.abs(delta));
      insights.push({
        id: "compare",
        tone: "neutral",
        text:
          pct === 0
            ? "支出和前一個月差不多"
            : `支出比前一個月${delta > 0 ? "多" : "少"} ${pct}%`,
      });
    }
  }

  const largest = expenseRows.filter((row) => row.amount > 0).sort((a, b) => b.amount - a.amount)[0];
  if (largest && totals.expense > 0) {
    insights.push({
      id: "largest",
      tone: "neutral",
      text: `${largest.category.name}是本月最大支出，佔 ${formatPercent(largest.amount / totals.expense)}%`,
    });
  }

  if (totals.income > 0 || totals.expense > 0) {
    const balance = totals.income - totals.expense;
    insights.push({
      id: "balance",
      tone: balance >= 0 ? "good" : "alert",
      text:
        balance >= 0
          ? `本月目前結餘 ${formatMoney(balance)}`
          : `本月支出比收入多 ${formatMoney(-balance)}`,
    });
  }

  const alerts = insights.filter((insight) => insight.tone === "alert");
  const rest = insights.filter((insight) => insight.tone !== "alert");
  return [...alerts, ...rest].slice(0, Math.max(4, alerts.length));
}
