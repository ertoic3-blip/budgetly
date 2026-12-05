"use client";

import { useState } from "react";
import { Field, GhostButton, LightCopy, SaffronLabel, TriangleMark, VioletButton } from "@/components/chrome";
import { CategoryDialog } from "@/components/category-dialog";
import { useLedger } from "@/components/ledger-context";
import { formatMoney, parseAmount } from "@/lib/format";
import { categoryTotals } from "@/lib/stats";
import type { Category, CategoryKind } from "@/lib/types";

export function BudgetView() {
  const ledger = useLedger();
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const expense = categoryTotals(ledger.state, ledger.month, "expense").sort(sortRows);
  const income = categoryTotals(ledger.state, ledger.month, "income").sort((a, b) =>
    a.category.name.localeCompare(b.category.name, "zh-Hant"),
  );

  return (
    <div>
      <SaffronLabel>預算</SaffronLabel>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <h2 className="text-[32px] leading-[1.2] font-normal tracking-[-0.04em] text-white">
          每個分類這個月的上限
        </h2>
        <VioletButton type="button" onClick={() => setEditing("new")}>
          新增分類
        </VioletButton>
      </div>
      <LightCopy className="mt-6 text-[#bdbdbd]">
        支出分類的數字是每月上限。收入分類則是你預期會進帳的金額。留白代表先不設。
      </LightCopy>

      <BudgetSection
        label="支出"
        kind="expense"
        rows={expense}
        onEdit={(category) => setEditing(category)}
      />
      <BudgetSection
        label="收入"
        kind="income"
        rows={income}
        onEdit={(category) => setEditing(category)}
      />

      <CategoryDialog
        open={editing !== null}
        category={editing === "new" ? null : editing}
        onClose={() => setEditing(null)}
      />
    </div>
  );
}

function sortRows(
  a: { amount: number; budget: number | null; category: Category },
  b: { amount: number; budget: number | null; category: Category },
) {
  const aOver = a.budget != null && a.amount > a.budget ? 1 : 0;
  const bOver = b.budget != null && b.amount > b.budget ? 1 : 0;
  if (aOver !== bOver) return bOver - aOver;
  return a.category.name.localeCompare(b.category.name, "zh-Hant");
}

function BudgetSection({
  label,
  kind,
  rows,
  onEdit,
}: {
  label: string;
  kind: CategoryKind;
  rows: ReturnType<typeof categoryTotals>;
  onEdit: (category: Category) => void;
}) {
  const ledger = useLedger();
  return (
    <section className="mt-14">
      <SaffronLabel>{label}</SaffronLabel>
      {rows.length === 0 ? (
        <p className="mt-8 text-[18px] font-extralight text-[#bdbdbd]">還沒有{label}分類。</p>
      ) : (
        <ul className="mt-6 flex flex-col gap-10">
          {rows.map((row) => {
            const over = row.budget != null && row.amount > row.budget;
            const ratio =
              row.budget != null && row.budget > 0 ? Math.min(row.amount / row.budget, 1) : row.amount > 0 ? 1 : 0;
            const count = ledger.state.transactions.filter((item) => item.categoryId === row.category.id).length;
            return (
              <li key={row.category.id} className="grid items-end gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <h3 className="flex items-center gap-3 text-[27px] leading-none font-normal text-white">
                      <TriangleMark color={row.category.color} className="size-3.5" />
                      {row.category.name}
                    </h3>
                    <GhostButton type="button" onClick={() => onEdit(row.category)}>
                      編輯
                    </GhostButton>
                    <GhostButton type="button" onClick={() => ledger.deleteCategory(row.category.id)}>
                      刪除
                    </GhostButton>
                  </div>
                  <p className="mt-4 text-[18px] leading-[1.5] font-extralight text-[#bdbdbd]">
                    已{kind === "income" ? "入帳" : "花"} {formatMoney(row.amount)}
                    {row.remaining == null
                      ? "，未設上限"
                      : over
                        ? ""
                        : `，還剩 ${formatMoney(row.remaining)}`}
                    {over ? (
                      <span className="text-[#ffb829]">，超出 {formatMoney(Math.abs(row.remaining ?? 0))}</span>
                    ) : null}
                    {count > 0 ? <span className="text-[#9a9a9a]"> · {count} 筆紀錄</span> : null}
                  </p>
                  <div className="mt-4 h-px w-full bg-white/15">
                    <div
                      className="h-px"
                      style={{
                        width: `${Math.round(ratio * 100)}%`,
                        background: over ? "#ffb829" : row.category.color,
                      }}
                    />
                  </div>
                </div>
                <BudgetField
                  key={`${row.category.id}-${row.category.monthlyBudget ?? "none"}`}
                  label={kind === "income" ? "每月預期" : "每月預算"}
                  value={row.category.monthlyBudget}
                  onCommit={(value) => ledger.setCategoryBudget(row.category.id, value)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function BudgetField({
  label,
  value,
  onCommit,
}: {
  label: string;
  value: number | null;
  onCommit: (value: number | null) => void;
}) {
  const [text, setText] = useState(value == null ? "" : String(value));

  return (
    <label className="block">
      <span className="text-sm font-semibold tracking-[0.025em] text-[#ffb829]">{label}</span>
      <Field
        className="mt-2"
        inputMode="numeric"
        value={text}
        aria-label={label}
        placeholder="不設上限"
        onChange={(event) => setText(event.target.value)}
        onBlur={() => {
          if (text.trim() === "") {
            onCommit(null);
            return;
          }
          const parsed = parseAmount(text);
          if (parsed == null) {
            setText(value == null ? "" : String(value));
            return;
          }
          onCommit(parsed);
          setText(String(parsed));
        }}
      />
    </label>
  );
}
