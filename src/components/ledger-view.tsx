"use client";

import { useMemo, useState } from "react";
import { Field, GhostButton, SaffronLabel, TriangleMark, VioletButton } from "@/components/chrome";
import { useLedger } from "@/components/ledger-context";
import { formatDayHeading } from "@/lib/months";
import { formatMoney } from "@/lib/format";
import { categoryTotals } from "@/lib/stats";
import type { CategoryKind } from "@/lib/types";

export function LedgerView() {
  const ledger = useLedger();
  const [kind, setKind] = useState<"all" | CategoryKind>("all");
  const [query, setQuery] = useState("");
  const overIds = useMemo(() => {
    return new Set(
      categoryTotals(ledger.state, ledger.month, "expense")
        .filter((row) => row.budget != null && row.amount > row.budget)
        .map((row) => row.category.id),
    );
  }, [ledger.state, ledger.month]);

  const categories = useMemo(
    () => new Map(ledger.state.categories.map((category) => [category.id, category])),
    [ledger.state.categories],
  );

  const transactions = ledger.state.transactions
    .filter((transaction) => transaction.date.slice(0, 7) === ledger.month)
    .filter((transaction) => {
      const category = categories.get(transaction.categoryId);
      if (kind !== "all" && category?.kind !== kind) return false;
      if (!query.trim()) return true;
      const haystack = `${category?.name ?? ""} ${transaction.note}`.toLowerCase();
      return haystack.includes(query.trim().toLowerCase());
    })
    .sort((a, b) => (a.date === b.date ? (a.id < b.id ? 1 : -1) : a.date < b.date ? 1 : -1));

  const groups = new Map<string, typeof transactions>();
  for (const transaction of transactions) {
    const list = groups.get(transaction.date) ?? [];
    list.push(transaction);
    groups.set(transaction.date, list);
  }

  return (
    <div>
      <SaffronLabel>記帳</SaffronLabel>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <h2 className="text-[32px] leading-[1.2] font-normal tracking-[-0.04em] text-white">這個月的紀錄</h2>
        <VioletButton type="button" onClick={ledger.openNewTransaction}>
          記一筆
        </VioletButton>
      </div>
      <div className="mt-6 flex flex-col gap-6">
        <div className="flex gap-8">
          {(
            [
              ["all", "全部"],
              ["expense", "支出"],
              ["income", "收入"],
            ] as const
          ).map(([value, label]) => (
            <GhostButton
              key={value}
              type="button"
              className={kind === value ? "text-white" : undefined}
              onClick={() => setKind(value)}
            >
              {label}
            </GhostButton>
          ))}
        </div>
        <Field
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜尋備註或分類"
          aria-label="搜尋紀錄"
          className="w-full"
        />
      </div>

      {transactions.length === 0 ? (
        <p className="mt-10 text-[18px] leading-[1.5] font-extralight text-[#bdbdbd]">
          {ledger.state.transactions.some((item) => item.date.slice(0, 7) === ledger.month)
            ? "沒有符合的紀錄。"
            : "這個月還沒有紀錄。記一筆之後，會出現在這裡。"}
        </p>
      ) : (
        <div data-testid="transaction-list" className="mt-10 flex flex-col gap-10">
          {[...groups.entries()].map(([date, items]) => (
            <section key={date}>
              <h3 className="text-2xl leading-[1.25] font-normal tracking-[-0.48px] text-white">
                {formatDayHeading(date)}
              </h3>
              <ul className="mt-6 flex flex-col gap-[18px]">
                {items.map((transaction) => {
                  const category = categories.get(transaction.categoryId);
                  const income = category?.kind === "income";
                  const over = overIds.has(transaction.categoryId);
                  return (
                    <li key={transaction.id} className="grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-2">
                      <div className="min-w-0">
                        <p className="flex items-center gap-3 text-base font-normal text-white">
                          <TriangleMark color={category?.color ?? "#9a9a9a"} />
                          {category?.name ?? "未分類"}
                        </p>
                        {transaction.note ? (
                          <p className="mt-1 pl-6 text-sm font-extralight text-[#bdbdbd]">{transaction.note}</p>
                        ) : null}
                      </div>
                      <p
                        className={`text-right text-base font-normal tabular-nums ${
                          over ? "text-[#ffb829]" : income ? "text-[#15846e]" : "text-white"
                        }`}
                      >
                        {income ? "+ " : "− "}
                        {formatMoney(transaction.amount)}
                      </p>
                      <div className="col-span-2 flex gap-6">
                        <GhostButton type="button" onClick={() => ledger.openEditTransaction(transaction)}>
                          修改
                        </GhostButton>
                        <GhostButton type="button" onClick={() => ledger.deleteTransaction(transaction.id)}>
                          刪除
                        </GhostButton>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
