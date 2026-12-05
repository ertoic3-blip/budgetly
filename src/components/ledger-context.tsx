"use client";

import { createContext, useContext, useState } from "react";
import { toast } from "sonner";
import { applyImport, type ImportOutcome, type ParsedRow } from "@/lib/csv";
import { createId } from "@/lib/ids";
import {
  addCategory,
  addTransaction,
  dismissDemo,
  removeCategory,
  removeTransaction,
  replaceCategory,
  replaceTransaction,
} from "@/lib/mutate";
import { currentMonthKey, toISODate } from "@/lib/months";
import { createSampleState } from "@/lib/sample";
import { saveState } from "@/lib/storage";
import type { Category, LedgerState, Transaction } from "@/lib/types";

export type ViewId = "dashboard" | "ledger" | "budgets" | "data";

export type EditorState = null | { mode: "create" } | { mode: "edit"; transaction: Transaction };

export type TransactionInput = {
  id?: string;
  categoryId: string;
  amount: number;
  date: string;
  note: string;
};

type LedgerApi = {
  state: LedgerState;
  month: string;
  today: string;
  view: ViewId;
  storageError: string | null;
  editor: EditorState;
  setMonth: (month: string) => void;
  setView: (view: ViewId) => void;
  openNewTransaction: () => void;
  openEditTransaction: (transaction: Transaction) => void;
  closeEditor: () => void;
  saveTransaction: (input: TransactionInput) => void;
  deleteTransaction: (id: string) => void;
  saveCategory: (category: Category, isNew: boolean) => void;
  deleteCategory: (id: string) => void;
  setCategoryBudget: (id: string, budget: number | null) => void;
  importRows: (rows: ParsedRow[], replace: boolean) => ImportOutcome;
  clearTransactions: () => void;
  loadSample: () => void;
  dismissDemo: () => void;
};

const LedgerContext = createContext<LedgerApi | null>(null);

export function LedgerProvider({
  initialState,
  children,
}: {
  initialState: LedgerState;
  children: React.ReactNode;
}) {
  const [bundle, setBundle] = useState(() => {
    const result = saveState(initialState);
    return {
      state: initialState,
      storageError: result.ok ? null : result.error,
    };
  });
  const [month, setMonth] = useState(() => currentMonthKey());
  const [view, setView] = useState<ViewId>("dashboard");
  const [editor, setEditor] = useState<EditorState>(null);
  const { state, storageError } = bundle;
  const today = toISODate(new Date());

  const commit = (recipe: (current: LedgerState) => LedgerState) => {
    setBundle((current) => {
      const next = recipe(current.state);
      if (next === current.state) return current;
      const result = saveState(next);
      return { state: next, storageError: result.ok ? null : result.error };
    });
  };

  const api: LedgerApi = {
    state,
    month,
    today,
    view,
    storageError,
    editor,
    setMonth,
    setView,
    openNewTransaction: () => setEditor({ mode: "create" }),
    openEditTransaction: (transaction) => setEditor({ mode: "edit", transaction }),
    closeEditor: () => setEditor(null),
    saveTransaction: (input) => {
      const category = state.categories.find((item) => item.id === input.categoryId);
      if (!category) {
        toast("找不到這個分類");
        return;
      }
      const transaction: Transaction = {
        id: input.id ?? createId(),
        categoryId: input.categoryId,
        amount: input.amount,
        date: input.date,
        note: input.note.trim(),
      };
      commit((current) =>
        input.id ? replaceTransaction(current, transaction) : addTransaction(current, transaction),
      );
      setMonth(input.date.slice(0, 7));
      setEditor(null);
      toast(input.id ? "已更新這筆紀錄" : "已記下這筆");
    },
    deleteTransaction: (id) => {
      const transaction = state.transactions.find((item) => item.id === id);
      if (!transaction) return;
      commit((current) => removeTransaction(current, id));
      setEditor((current) =>
        current?.mode === "edit" && current.transaction.id === id ? null : current,
      );
      toast("已刪除這筆紀錄", {
        action: {
          label: "復原",
          onClick: () => commit((current) => addTransaction(current, transaction)),
        },
      });
    },
    saveCategory: (category, isNew) => {
      commit((current) => (isNew ? addCategory(current, category) : replaceCategory(current, category)));
      toast(isNew ? "已新增分類" : "已更新分類");
    },
    deleteCategory: (id) => {
      const result = removeCategory(state, id);
      if (!result.ok) {
        toast(result.message);
        return;
      }
      commit(() => result.state);
      toast("已刪除分類");
    },
    setCategoryBudget: (id, budget) => {
      commit((current) => {
        const category = current.categories.find((item) => item.id === id);
        if (!category || category.monthlyBudget === budget) return current;
        return replaceCategory(current, { ...category, monthlyBudget: budget });
      });
    },
    importRows: (rows, replace) => {
      const outcome = applyImport(state, rows, { replace });
      commit(() => outcome.state);
      if (outcome.added > 0) {
        const newest = [...outcome.state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
        if (newest) setMonth(newest.date.slice(0, 7));
      }
      return outcome;
    },
    clearTransactions: () => {
      commit((current) => ({
        demo: false,
        categories: current.categories.map((category) => ({ ...category })),
        transactions: [],
      }));
      toast("紀錄已清除，分類和預算還在");
    },
    loadSample: () => {
      const sample = createSampleState();
      commit(() => sample);
      const latest = sample.transactions.reduce((max, item) => (item.date > max ? item.date : max), "");
      if (latest) setMonth(latest.slice(0, 7));
      setView("dashboard");
      toast("已載入示範資料");
    },
    dismissDemo: () => {
      commit((current) => dismissDemo(current));
    },
  };

  return <LedgerContext.Provider value={api}>{children}</LedgerContext.Provider>;
}

export function useLedger() {
  const value = useContext(LedgerContext);
  if (!value) throw new Error("useLedger 必須在月記裡使用");
  return value;
}
