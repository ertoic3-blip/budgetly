import { defaultCategories } from "@/lib/categories";
import type { Category, LedgerState, Transaction } from "@/lib/types";

export function addTransaction(state: LedgerState, transaction: Transaction): LedgerState {
  return { ...state, transactions: [transaction, ...state.transactions] };
}

export function replaceTransaction(state: LedgerState, transaction: Transaction): LedgerState {
  return {
    ...state,
    transactions: state.transactions.map((item) => (item.id === transaction.id ? transaction : item)),
  };
}

export function removeTransaction(state: LedgerState, id: string): LedgerState {
  return {
    ...state,
    transactions: state.transactions.filter((item) => item.id !== id),
  };
}

export function addCategory(state: LedgerState, category: Category): LedgerState {
  return { ...state, categories: [...state.categories, category] };
}

export function replaceCategory(state: LedgerState, category: Category): LedgerState {
  return {
    ...state,
    categories: state.categories.map((item) => (item.id === category.id ? category : item)),
  };
}

export function removeCategory(
  state: LedgerState,
  id: string,
): { ok: true; state: LedgerState } | { ok: false; message: string } {
  const used = state.transactions.some((transaction) => transaction.categoryId === id);
  if (used) {
    return {
      ok: false,
      message: "這個分類還有紀錄。請先把那些紀錄改到別的分類，或刪掉它們。",
    };
  }
  return {
    ok: true,
    state: {
      ...state,
      categories: state.categories.filter((category) => category.id !== id),
    },
  };
}

export function createEmptyState(): LedgerState {
  return {
    demo: false,
    categories: defaultCategories(),
    transactions: [],
  };
}

export function dismissDemo(state: LedgerState): LedgerState {
  return { ...state, demo: false };
}
