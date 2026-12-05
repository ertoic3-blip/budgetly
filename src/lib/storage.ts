import { createSampleState } from "@/lib/sample";
import type { LedgerState } from "@/lib/types";

export const STORAGE_KEY = "yueji.ledger.v1";

export function loadState(): LedgerState {
  if (typeof window === "undefined") return createSampleState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSampleState();
    const parsed = JSON.parse(raw) as Partial<LedgerState>;
    if (!parsed || !Array.isArray(parsed.categories) || !Array.isArray(parsed.transactions)) {
      return createSampleState();
    }
    return {
      demo: Boolean(parsed.demo),
      categories: parsed.categories,
      transactions: parsed.transactions,
    };
  } catch {
    return createSampleState();
  }
}

export function saveState(state: LedgerState): { ok: true } | { ok: false; error: string } {
  if (typeof window === "undefined") return { ok: true };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "瀏覽器無法儲存這份資料。可能是儲存空間已滿，或這個視窗不允許網站儲存。",
    };
  }
}
