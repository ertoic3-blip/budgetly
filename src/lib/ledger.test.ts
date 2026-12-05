import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { applyImport, parseCsv, transactionsToCsv } from "./csv";
import { formatMoney, parseAmount } from "./format";
import { buildInsights } from "./insights";
import { shiftMonth } from "./months";
import { createEmptyState } from "./mutate";
import { createSampleState } from "./sample";
import { budgetSnapshot, categoryTotals, monthTotals } from "./stats";

describe("months", () => {
  it("shifts across year boundaries", () => {
    assert.equal(shiftMonth("2026-01", -1), "2025-12");
    assert.equal(shiftMonth("2026-12", 1), "2027-01");
  });
});

describe("money", () => {
  it("formats and parses Hong Kong dollars", () => {
    assert.equal(formatMoney(14570), "HK$14,570");
    assert.equal(parseAmount("HK$1,200"), 1200);
    assert.equal(parseAmount("HKD 800"), 800);
    assert.equal(parseAmount(""), null);
    assert.equal(parseAmount("abc"), null);
  });
});

describe("sample october", () => {
  const state = createSampleState();

  it("puts dining 32% over its budget", () => {
    const dining = state.transactions
      .filter((item) => item.categoryId === "cat-dining" && item.date.startsWith("2026-10"))
      .reduce((sum, item) => sum + item.amount, 0);
    assert.equal(dining, 6600);
    const insights = buildInsights(state, "2026-10", "2026-10-10");
    assert.ok(insights.some((insight) => insight.text === "外食超出預算 32%"));
    assert.ok(insights.some((insight) => insight.text.includes("交通已用掉預算的 80%")));
    assert.ok(insights.some((insight) => insight.text.includes("接下來 21 天每天約可再花 HK$693")));
  });

  it("keeps the october totals that the dashboard shows", () => {
    const totals = monthTotals(state, "2026-10");
    assert.equal(totals.expense, 31130);
    assert.equal(totals.income, 71200);
    const budget = budgetSnapshot(categoryTotals(state, "2026-10", "expense"));
    assert.equal(budget.remaining, 14570);
  });
});

describe("insights", () => {
  it("explains an empty month", () => {
    const insights = buildInsights(createEmptyState(), "2026-10", "2026-10-10");
    assert.match(insights[0].text, /還沒有收支紀錄/);
  });

  it("compares a finished month with the previous one", () => {
    const state = createEmptyState();
    state.categories = [
      { id: "e", name: "外食", kind: "expense", color: "#ffb829", monthlyBudget: 2000 },
    ];
    state.transactions = [
      { id: "1", categoryId: "e", amount: 800, date: "2026-08-02", note: "" },
      { id: "2", categoryId: "e", amount: 1000, date: "2026-09-02", note: "" },
    ];
    const insights = buildInsights(state, "2026-09", "2026-10-10");
    assert.ok(insights.some((insight) => insight.text === "支出比前一個月多 25%"));
  });
});

describe("csv", () => {
  it("round-trips notes that contain commas", () => {
    const state = createEmptyState();
    state.transactions = [
      { id: "1", categoryId: "cat-dining", amount: 180, date: "2026-10-03", note: "午餐, 便當" },
    ];
    const parsed = parseCsv(transactionsToCsv(state));
    assert.equal(parsed.errors.length, 0);
    assert.equal(parsed.rows[0]?.note, "午餐, 便當");
    assert.equal(parsed.rows[0]?.categoryName, "外食");
    assert.equal(parsed.rows[0]?.kind, "expense");
  });

  it("creates missing categories and skips duplicates", () => {
    const state = createEmptyState();
    const csv = "日期,類型,分類,金額,備註\n2026-10-02,收入,紅包,500,阿姨\n2026-10-02,收入,紅包,500,阿姨\n2026-10-03,支出,外食,0,不算\n";
    const parsed = parseCsv(csv);
    assert.equal(parsed.rows.length, 2);
    assert.equal(parsed.errors.length, 1);
    const outcome = applyImport(state, parsed.rows, { idFactory: sequence() });
    assert.equal(outcome.added, 1);
    assert.equal(outcome.skipped, 1);
    assert.deepEqual(outcome.created, ["紅包"]);
    assert.equal(outcome.state.categories.some((category) => category.name === "紅包"), true);
  });

  it("rejects a file without the header row", () => {
    const parsed = parseCsv("2026-10-01,支出,外食,100,午餐\n");
    assert.equal(parsed.rows.length, 0);
    assert.match(parsed.errors[0]?.message ?? "", /標題列/);
  });
});

function sequence() {
  let index = 0;
  return () => `id-${index++}`;
}
