"use client";

import { useMemo, useState } from "react";
import { fieldClass, Field, GhostButton, SaffronLabel, VioletButton } from "@/components/chrome";
import { useLedger } from "@/components/ledger-context";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { parseAmount } from "@/lib/format";
import { isValidISODate } from "@/lib/months";
import type { CategoryKind } from "@/lib/types";

export function TransactionDialog() {
  const ledger = useLedger();
  const open = ledger.editor !== null;
  return (
    <Dialog open={open} onOpenChange={(next) => !next && ledger.closeEditor()}>
      <DialogContent className="max-h-[calc(100dvh-24px)] w-[min(100%-1.5rem,430px)] overflow-y-auto bg-black p-6 text-white ring-0 sm:max-w-[430px]">
        {ledger.editor ? (
          <TransactionForm
            key={ledger.editor.mode === "edit" ? ledger.editor.transaction.id : "new"}
            onClose={ledger.closeEditor}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function TransactionForm({ onClose }: { onClose: () => void }) {
  const ledger = useLedger();
  const editing = ledger.editor?.mode === "edit" ? ledger.editor.transaction : null;
  const existingCategory = ledger.state.categories.find((category) => category.id === editing?.categoryId);
  const [kind, setKind] = useState<CategoryKind>(existingCategory?.kind ?? "expense");
  const options = useMemo(
    () => ledger.state.categories.filter((category) => category.kind === kind),
    [ledger.state.categories, kind],
  );
  const [categoryId, setCategoryId] = useState(editing?.categoryId && existingCategory?.kind === kind ? editing.categoryId : options[0]?.id ?? "");
  const [amount, setAmount] = useState(editing ? String(editing.amount) : "");
  const [date, setDate] = useState(editing?.date ?? defaultDate(ledger.month, ledger.today));
  const [note, setNote] = useState(editing?.note ?? "");
  const [error, setError] = useState("");
  const items = Object.fromEntries(options.map((category) => [category.id, category.name]));

  const changeKind = (next: CategoryKind) => {
    setKind(next);
    const nextOptions = ledger.state.categories.filter((category) => category.kind === next);
    setCategoryId(nextOptions[0]?.id ?? "");
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = parseAmount(amount);
    if (parsed == null || parsed <= 0) {
      setError("金額需要是大於 0 的數字。");
      return;
    }
    if (!categoryId) {
      setError(kind === "income" ? "先新增一個收入分類。" : "先新增一個支出分類。");
      return;
    }
    if (!isValidISODate(date)) {
      setError("日期不正確。");
      return;
    }
    if (note.trim().length > 200) {
      setError("備註請少於 200 個字。");
      return;
    }
    ledger.saveTransaction({
      id: editing?.id,
      categoryId,
      amount: parsed,
      date,
      note,
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-8">
      <div>
        <SaffronLabel>{editing ? "修改紀錄" : "記一筆"}</SaffronLabel>
        <DialogTitle className="mt-4 pr-8 text-[32px] leading-[1.2] font-normal tracking-[-0.04em] text-white">
          {editing ? "改這筆帳" : "今天花了，或進帳了"}
        </DialogTitle>
        <DialogDescription className="sr-only">填寫類型、分類、金額、日期和備註。</DialogDescription>
      </div>
      <div>
        <p className="text-sm font-semibold tracking-[0.025em] text-[#ffb829]">類型</p>
        <div className="mt-3 flex gap-8">
          <GhostButton type="button" className={kind === "expense" ? "text-white" : undefined} onClick={() => changeKind("expense")}>
            支出
          </GhostButton>
          <GhostButton type="button" className={kind === "income" ? "text-white" : undefined} onClick={() => changeKind("income")}>
            收入
          </GhostButton>
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold tracking-[0.025em] text-[#ffb829]">分類</p>
        {options.length === 0 ? (
          <p className="mt-3 text-sm text-[#bdbdbd]">還沒有{kind === "income" ? "收入" : "支出"}分類。請先到預算頁新增。</p>
        ) : (
          <Select items={items} value={categoryId} onValueChange={(value) => value && setCategoryId(value)}>
            <SelectTrigger className={`${fieldClass} mt-2 w-full`}>
              <SelectValue placeholder="選擇分類" />
            </SelectTrigger>
            <SelectContent className="bg-black text-white ring-0">
              {options.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      <label className="block">
        <span className="text-sm font-semibold tracking-[0.025em] text-[#ffb829]">金額</span>
        <Field
          className="mt-2 h-auto border-b py-2 text-[36px] leading-[1.2] tracking-[-0.04em]"
          inputMode="decimal"
          placeholder="0"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          autoFocus
        />
      </label>
      <label className="block">
        <span className="text-sm font-semibold tracking-[0.025em] text-[#ffb829]">日期</span>
        <Field className="mt-2" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </label>
      <label className="block">
        <span className="text-sm font-semibold tracking-[0.025em] text-[#ffb829]">備註</span>
        <Field
          className="mt-2"
          placeholder="例如午餐"
          value={note}
          onChange={(event) => setNote(event.target.value)}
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

function defaultDate(month: string, today: string): string {
  return today.slice(0, 7) === month ? today : `${month}-01`;
}
