"use client";

import { useState } from "react";
import { Field, GhostButton, SaffronLabel, TriangleMark, VioletButton } from "@/components/chrome";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLedger } from "@/components/ledger-context";
import { CATEGORY_COLORS, nextColor } from "@/lib/categories";
import { parseAmount } from "@/lib/format";
import { createId } from "@/lib/ids";
import type { Category, CategoryKind } from "@/lib/types";

export function CategoryDialog({
  open,
  category,
  onClose,
}: {
  open: boolean;
  category: Category | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-24px)] w-[min(100%-1.5rem,430px)] overflow-y-auto bg-black p-6 text-white ring-0 sm:max-w-[430px]">
        {open ? <CategoryForm category={category} onClose={onClose} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function CategoryForm({ category, onClose }: { category: Category | null; onClose: () => void }) {
  const ledger = useLedger();
  const used = category
    ? ledger.state.transactions.some((transaction) => transaction.categoryId === category.id)
    : false;
  const [name, setName] = useState(category?.name ?? "");
  const [kind, setKind] = useState<CategoryKind>(category?.kind ?? "expense");
  const [color, setColor] = useState(category?.color ?? nextColor(ledger.state.categories));
  const [budget, setBudget] = useState(category?.monthlyBudget == null ? "" : String(category.monthlyBudget));
  const [error, setError] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("請填分類名稱。");
      return;
    }
    if (trimmed.length > 30) {
      setError("分類名稱請少於 30 個字。");
      return;
    }
    const monthlyBudget = budget.trim() === "" ? null : parseAmount(budget);
    if (budget.trim() !== "" && monthlyBudget == null) {
      setError("預算需要是 0 以上的數字，或留白。");
      return;
    }
    ledger.saveCategory(
      {
        id: category?.id ?? createId(),
        name: trimmed,
        kind,
        color,
        monthlyBudget,
      },
      category == null,
    );
    onClose();
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-8">
      <div>
        <SaffronLabel>{category ? "編輯分類" : "新增分類"}</SaffronLabel>
        <DialogTitle className="mt-4 pr-8 text-[32px] leading-[1.2] font-normal tracking-[-0.04em] text-white">
          {category ? category.name : "新的分類"}
        </DialogTitle>
        <DialogDescription className="mt-4 text-[18px] leading-[1.5] font-extralight text-[#bdbdbd]">
          {kind === "income" ? "每月預期可以留白。" : "每月預算可以留白，代表先不設上限。"}
        </DialogDescription>
      </div>
      <label className="block">
        <span className="text-sm font-semibold tracking-[0.025em] text-[#ffb829]">名稱</span>
        <Field className="mt-2" value={name} onChange={(event) => setName(event.target.value)} autoFocus />
      </label>
      <div>
        <p className="text-sm font-semibold tracking-[0.025em] text-[#ffb829]">類型</p>
        <div className="mt-3 flex gap-8">
          {(["expense", "income"] as const).map((value) => (
            <GhostButton
              key={value}
              type="button"
              disabled={used}
              className={kind === value ? "text-white" : undefined}
              onClick={() => setKind(value)}
            >
              {value === "expense" ? "支出" : "收入"}
            </GhostButton>
          ))}
        </div>
        {used ? <p className="mt-3 text-sm text-[#9a9a9a]">這個分類已有紀錄，類型先不能改。</p> : null}
      </div>
      <div>
        <p className="text-sm font-semibold tracking-[0.025em] text-[#ffb829]">顏色</p>
        <div className="mt-3 flex flex-wrap gap-4">
          {CATEGORY_COLORS.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={swatch}
              aria-pressed={color === swatch}
              className={`flex size-11 items-center justify-center ${color === swatch ? "opacity-100" : "opacity-40"}`}
              onClick={() => setColor(swatch)}
            >
              <TriangleMark color={swatch} className="size-5" />
            </button>
          ))}
        </div>
      </div>
      <label className="block">
        <span className="text-sm font-semibold tracking-[0.025em] text-[#ffb829]">
          {kind === "income" ? "每月預期" : "每月預算"}
        </span>
        <Field
          className="mt-2"
          inputMode="numeric"
          placeholder="不設上限"
          value={budget}
          onChange={(event) => setBudget(event.target.value)}
        />
      </label>
      {error ? <p className="text-sm text-[#ffb829]">{error}</p> : null}
      <div className="flex items-center gap-8">
        <VioletButton type="submit">儲存</VioletButton>
        <GhostButton type="button" onClick={onClose}>
          取消
        </GhostButton>
      </div>
    </form>
  );
}
