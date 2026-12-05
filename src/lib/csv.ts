import { nextColor } from "@/lib/categories";
import { parseAmount } from "@/lib/format";
import { createId } from "@/lib/ids";
import { isValidISODate } from "@/lib/months";
import type { CategoryKind, LedgerState, Transaction } from "@/lib/types";

export type ParsedRow = {
  date: string;
  kind: CategoryKind;
  categoryName: string;
  amount: number;
  note: string;
};

export type CsvError = {
  line: number;
  message: string;
};

export type ImportOutcome = {
  state: LedgerState;
  added: number;
  skipped: number;
  created: string[];
};

const HEADER_FIELDS = {
  日期: "date",
  date: "date",
  類型: "kind",
  类型: "kind",
  type: "kind",
  kind: "kind",
  分類: "category",
  分类: "category",
  category: "category",
  金額: "amount",
  金额: "amount",
  amount: "amount",
  備註: "note",
  备注: "note",
  note: "note",
  memo: "note",
} as const;

type Field = (typeof HEADER_FIELDS)[keyof typeof HEADER_FIELDS];

export function transactionsToCsv(state: LedgerState): string {
  const categories = new Map(state.categories.map((category) => [category.id, category]));
  const lines = ["日期,類型,分類,金額,備註"];
  const sorted = [...state.transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    return a.id < b.id ? -1 : 1;
  });

  for (const transaction of sorted) {
    const category = categories.get(transaction.categoryId);
    if (!category) continue;
    lines.push(
      [
        transaction.date,
        category.kind === "income" ? "收入" : "支出",
        csvCell(category.name),
        String(transaction.amount),
        csvCell(transaction.note),
      ].join(","),
    );
  }

  return `\uFEFF${lines.join("\n")}\n`;
}

export function templateCsv(): string {
  return "\uFEFF日期,類型,分類,金額,備註\n2026-10-01,支出,外食,120,午餐\n2026-10-05,收入,薪資,68000,十月薪資\n";
}

export function parseCsv(text: string): { rows: ParsedRow[]; errors: CsvError[] } {
  const table = parseCsvTable(text.replace(/^\uFEFF/, ""));
  if (table.length === 0) {
    return { rows: [], errors: [{ line: 1, message: "檔案是空的。" }] };
  }

  const header = table[0].map((cell) => cell.trim().toLowerCase());
  const indexes = new Map<Field, number>();
  header.forEach((cell, index) => {
    const field = HEADER_FIELDS[cell as keyof typeof HEADER_FIELDS];
    if (field && !indexes.has(field)) indexes.set(field, index);
  });

  for (const required of ["date", "kind", "category", "amount"] as const) {
    if (!indexes.has(required)) {
      return {
        rows: [],
        errors: [
          {
            line: 1,
            message: "找不到標題列。請使用「日期,類型,分類,金額,備註」。",
          },
        ],
      };
    }
  }

  const rows: ParsedRow[] = [];
  const errors: CsvError[] = [];

  table.slice(1).forEach((cells, index) => {
    const line = index + 2;
    const read = (field: Field) => {
      const position = indexes.get(field);
      return position == null ? "" : (cells[position] ?? "").trim();
    };

    const date = normalizeDate(read("date"));
    const kind = normalizeKind(read("kind"));
    const categoryName = read("category");
    const amount = parseAmount(read("amount"));
    const note = read("note");

    if (!date) {
      errors.push({ line, message: "日期需要是 2026-10-01 這種格式。" });
      return;
    }
    if (!kind) {
      errors.push({ line, message: "類型請填「支出」或「收入」。" });
      return;
    }
    if (!categoryName) {
      errors.push({ line, message: "分類不能空白。" });
      return;
    }
    if (categoryName.length > 30) {
      errors.push({ line, message: "分類名稱請少於 30 個字。" });
      return;
    }
    if (amount == null || amount <= 0) {
      errors.push({ line, message: "金額需要是大於 0 的數字。" });
      return;
    }
    if (note.length > 200) {
      errors.push({ line, message: "備註請少於 200 個字。" });
      return;
    }

    rows.push({ date, kind, categoryName, amount, note });
  });

  return { rows, errors };
}

export function applyImport(
  state: LedgerState,
  rows: ParsedRow[],
  options?: { replace?: boolean; idFactory?: () => string },
): ImportOutcome {
  const idFactory = options?.idFactory ?? createId;
  const categories = state.categories.map((category) => ({ ...category }));
  const transactions: Transaction[] = options?.replace
    ? []
    : state.transactions.map((transaction) => ({ ...transaction }));
  const seen = new Set(transactions.map((transaction) => duplicateKey(transaction, categories)));
  const created: string[] = [];
  let added = 0;
  let skipped = 0;

  for (const row of rows) {
    let category = categories.find(
      (item) => item.kind === row.kind && item.name === row.categoryName,
    );
    if (!category) {
      category = {
        id: idFactory(),
        name: row.categoryName,
        kind: row.kind,
        color: nextColor(categories),
        monthlyBudget: null,
      };
      categories.push(category);
      created.push(row.categoryName);
    }

    const transaction: Transaction = {
      id: idFactory(),
      categoryId: category.id,
      amount: row.amount,
      date: row.date,
      note: row.note,
    };
    const key = duplicateKey(transaction, categories);
    if (seen.has(key)) {
      skipped += 1;
      continue;
    }
    seen.add(key);
    transactions.push(transaction);
    added += 1;
  }

  return {
    state: {
      categories,
      transactions,
      demo: false,
    },
    added,
    skipped,
    created,
  };
}

function duplicateKey(transaction: Transaction, categories: LedgerState["categories"]): string {
  const category = categories.find((item) => item.id === transaction.categoryId);
  return [
    transaction.date,
    category?.kind ?? "",
    category?.name ?? transaction.categoryId,
    transaction.amount,
    transaction.note.trim(),
  ].join("|");
}

function csvCell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

export function parseCsvTable(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
      continue;
    }
    if (char === ",") {
      row.push(field);
      field = "";
      continue;
    }
    if (char === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      continue;
    }
    if (char === "\r") continue;
    field += char;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((cells) => cells.some((cell) => cell.trim() !== ""));
}

function normalizeDate(raw: string): string | null {
  const match = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(raw.trim());
  if (!match) return null;
  const iso = `${match[1]}-${match[2].padStart(2, "0")}-${match[3].padStart(2, "0")}`;
  return isValidISODate(iso) ? iso : null;
}

function normalizeKind(raw: string): CategoryKind | null {
  const value = raw.trim().toLowerCase();
  if (value === "支出" || value === "expense" || value === "out") return "expense";
  if (value === "收入" || value === "income" || value === "in") return "income";
  return null;
}
