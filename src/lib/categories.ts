import type { Category, CategoryKind } from "@/lib/types";

export const CATEGORY_COLORS = [
  "#ffb829",
  "#15846e",
  "#4c8dff",
  "#8052ff",
  "#2ee6c8",
  "#ff4d8d",
  "#c084fc",
  "#ff7a45",
  "#7c9cff",
  "#bdbdbd",
  "#e456a0",
  "#9a9a9a",
];

export function nextColor(categories: Category[]): string {
  const used = new Set(categories.map((category) => category.color));
  return (
    CATEGORY_COLORS.find((color) => !used.has(color)) ??
    CATEGORY_COLORS[categories.length % CATEGORY_COLORS.length]
  );
}

export function defaultCategories(): Category[] {
  const expense: Array<[string, string, string, number]> = [
    ["cat-dining", "外食", "#ffb829", 5000],
    ["cat-groceries", "食材", "#15846e", 6000],
    ["cat-transit", "交通", "#4c8dff", 2500],
    ["cat-home", "居住", "#8052ff", 18000],
    ["cat-utilities", "水電網路", "#2ee6c8", 2200],
    ["cat-fun", "娛樂", "#ff4d8d", 3000],
    ["cat-shopping", "購物", "#c084fc", 4000],
    ["cat-health", "醫療", "#ff7a45", 1500],
    ["cat-learn", "教育", "#7c9cff", 2000],
    ["cat-other-exp", "其他支出", "#bdbdbd", 1500],
  ];
  const income: Array<[string, string, string, number | null]> = [
    ["cat-salary", "薪資", "#8052ff", 68000],
    ["cat-side", "副業", "#15846e", 8000],
    ["cat-bonus", "獎金", "#ffb829", null],
    ["cat-other-inc", "其他收入", "#9a9a9a", null],
  ];

  return [
    ...expense.map(([id, name, color, monthlyBudget]) => ({
      id,
      name,
      kind: "expense" as const,
      color,
      monthlyBudget,
    })),
    ...income.map(([id, name, color, monthlyBudget]) => ({
      id,
      name,
      kind: "income" as const,
      color,
      monthlyBudget,
    })),
  ];
}

export function kindLabel(kind: CategoryKind): string {
  return kind === "income" ? "收入" : "支出";
}
