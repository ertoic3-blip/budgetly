import { shortMonthLabel, shiftMonth } from "@/lib/months";
import type { Category, CategoryKind, LedgerState } from "@/lib/types";

export type CategoryTotal = {
  category: Category;
  amount: number;
  budget: number | null;
  remaining: number | null;
  ratio: number | null;
};

export type MonthPoint = {
  month: string;
  label: string;
  income: number;
  expense: number;
};

export function monthTransactions(state: LedgerState, month: string) {
  return state.transactions.filter((transaction) => transaction.date.slice(0, 7) === month);
}

export function categoryTotals(state: LedgerState, month: string, kind: CategoryKind): CategoryTotal[] {
  const totals = new Map<string, number>();
  for (const transaction of monthTransactions(state, month)) {
    totals.set(transaction.categoryId, (totals.get(transaction.categoryId) ?? 0) + transaction.amount);
  }

  return state.categories
    .filter((category) => category.kind === kind)
    .map((category) => {
      const amount = totals.get(category.id) ?? 0;
      const budget = category.monthlyBudget;
      const remaining = budget == null ? null : budget - amount;
      const ratio = budget != null && budget > 0 ? amount / budget : null;
      return { category, amount, budget, remaining, ratio };
    });
}

export function monthTotals(state: LedgerState, month: string): { income: number; expense: number } {
  let income = 0;
  let expense = 0;
  const kindById = new Map(state.categories.map((category) => [category.id, category.kind]));
  for (const transaction of monthTransactions(state, month)) {
    const kind = kindById.get(transaction.categoryId);
    if (kind === "income") income += transaction.amount;
    if (kind === "expense") expense += transaction.amount;
  }
  return { income, expense };
}

export function budgetSnapshot(rows: CategoryTotal[]): {
  budgeted: number;
  spent: number;
  remaining: number;
  hasBudget: boolean;
} {
  const budgetedRows = rows.filter((row) => row.budget != null);
  const budgeted = budgetedRows.reduce((sum, row) => sum + (row.budget ?? 0), 0);
  const spent = budgetedRows.reduce((sum, row) => sum + row.amount, 0);
  return {
    budgeted,
    spent,
    remaining: budgeted - spent,
    hasBudget: budgetedRows.length > 0,
  };
}

export function monthlyTrend(state: LedgerState, endMonth: string, count = 6): MonthPoint[] {
  const points: MonthPoint[] = [];
  for (let offset = -(count - 1); offset <= 0; offset += 1) {
    const month = shiftMonth(endMonth, offset);
    const totals = monthTotals(state, month);
    points.push({
      month,
      label: shortMonthLabel(month, endMonth),
      income: totals.income,
      expense: totals.expense,
    });
  }
  return points;
}
