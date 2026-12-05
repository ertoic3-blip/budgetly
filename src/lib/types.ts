export type CategoryKind = "income" | "expense";

export type Category = {
  id: string;
  name: string;
  kind: CategoryKind;
  color: string;
  /** Expense: monthly spending cap. Income: expected amount. Null means unset. */
  monthlyBudget: number | null;
};

export type Transaction = {
  id: string;
  categoryId: string;
  amount: number;
  /** YYYY-MM-DD */
  date: string;
  note: string;
};

export type LedgerState = {
  categories: Category[];
  transactions: Transaction[];
  /** True while the bundled sample household is still loaded. */
  demo: boolean;
};

export type InsightTone = "alert" | "warn" | "good" | "neutral";

export type Insight = {
  id: string;
  tone: InsightTone;
  text: string;
};
