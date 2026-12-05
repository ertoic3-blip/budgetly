"use client";

import { useState } from "react";
import { toast } from "sonner";
import { GhostButton, LightCopy, SaffronLabel, VioletButton } from "@/components/chrome";
import { useLedger } from "@/components/ledger-context";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { parseCsv, templateCsv, transactionsToCsv, type CsvError, type ParsedRow } from "@/lib/csv";
import { kindLabel } from "@/lib/categories";
import { formatMoney } from "@/lib/format";
import { toISODate } from "@/lib/months";

type Preview = {
  name: string;
  rows: ParsedRow[];
  errors: CsvError[];
};

export function DataView() {
  const ledger = useLedger();
  const [preview, setPreview] = useState<Preview | null>(null);
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [confirm, setConfirm] = useState<null | "clear" | "sample">(null);

  const readFile = async (file: File) => {
    if (file.size > 2_000_000) {
      toast("檔案太大。請用 2MB 以內的 CSV。");
      return;
    }
    const text = await file.text();
    const parsed = parseCsv(text);
    setReplaceExisting(ledger.state.demo);
    setPreview({ name: file.name, rows: parsed.rows, errors: parsed.errors });
  };

  const exportCsv = () => {
    download(`月記-${toISODate(new Date())}.csv`, transactionsToCsv(ledger.state));
    toast("已匯出全部紀錄");
  };

  const importNow = () => {
    if (!preview || preview.rows.length === 0) return;
    const replace = ledger.state.demo || replaceExisting;
    const outcome = ledger.importRows(preview.rows, replace);
    const created = outcome.created.length > 0 ? `，新分類 ${outcome.created.join("、")}` : "";
    toast(`已匯入 ${outcome.added} 筆${outcome.skipped ? `，略過 ${outcome.skipped} 筆重複` : ""}${created}`);
    setPreview(null);
    ledger.setView("ledger");
  };

  return (
    <div>
      <SaffronLabel>資料</SaffronLabel>
      <h2 className="mt-4 text-[32px] leading-[1.2] font-normal tracking-[-0.04em] text-white">留在這支手機</h2>
      <LightCopy className="mt-5 text-[#bdbdbd]">
        紀錄、分類和預算都存在這支手機裡，不會上傳。加到主畫面後會全螢幕打開，像一般 app。清除瀏覽器資料或換手機之前，先匯出一份 CSV。
      </LightCopy>
      <LightCopy className="mt-4 text-[#9a9a9a]">
        iPhone 用 Safari 打開，按分享，再選「加入主畫面」。Android 用 Chrome 打開，選單裡選「安裝應用程式」或「加到主畫面」。
      </LightCopy>
      <div className="mt-[36px]">
        {preview ? (
          <GhostButton type="button" className="text-white" onClick={exportCsv}>
            匯出全部紀錄
          </GhostButton>
        ) : (
          <VioletButton type="button" onClick={exportCsv}>
            匯出全部紀錄
          </VioletButton>
        )}
      </div>

      <section
        className="mt-14"
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const file = event.dataTransfer.files[0];
          if (file) void readFile(file);
        }}
      >
        <SaffronLabel>匯入</SaffronLabel>
        <h3 className="mt-6 text-[27px] leading-none font-normal text-white">
          {dragging ? "放開以讀取" : "把 CSV 拖到這裡"}
        </h3>
        <LightCopy className="mt-6 text-[#bdbdbd]">
          標題列是「日期,類型,分類,金額,備註」。類型填支出或收入。還沒有的分類會自動建立，預算留空。
        </LightCopy>
        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
          <GhostButton type="button" className="text-white" onClick={() => document.getElementById("csv-file")?.click()}>
            選擇檔案
          </GhostButton>
          <GhostButton
            type="button"
            onClick={() => download("月記-範本.csv", templateCsv())}
          >
            下載空白範本
          </GhostButton>
          <input
            id="csv-file"
            type="file"
            accept=".csv,text/csv,text/plain"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void readFile(file);
              event.target.value = "";
            }}
          />
        </div>

        {preview ? (
          <div className="mt-[36px] max-w-[720px]">
            <p className="text-base text-white">{preview.name}</p>
            <p className="mt-3 text-[18px] leading-[1.5] font-extralight text-[#bdbdbd]">
              可以匯入 {preview.rows.length} 筆
              {preview.errors.length > 0 ? `，有 ${preview.errors.length} 列讀不了` : ""}。
              {ledger.state.demo
                ? " 目前是示範資料，匯入會先清掉示範紀錄。"
                : replaceExisting
                  ? " 會先清掉現有紀錄再匯入。"
                  : " 會加在現有紀錄後面，完全相同的列會略過。"}
            </p>
            {ledger.state.demo ? null : (
              <GhostButton type="button" className="mt-4 text-white" onClick={() => setReplaceExisting((value) => !value)}>
                {replaceExisting ? "改為加在現有紀錄後面" : "先清掉現有紀錄再匯入"}
              </GhostButton>
            )}
            <ul className="mt-6 flex flex-col gap-2 text-sm text-[#bdbdbd]">
              {preview.rows.slice(0, 6).map((row, index) => (
                <li key={`${row.date}-${row.categoryName}-${index}`}>
                  {row.date}　{kindLabel(row.kind)}　{row.categoryName}　{formatMoney(row.amount)}
                  {row.note ? `　${row.note}` : ""}
                </li>
              ))}
              {preview.rows.length > 6 ? <li>另外還有 {preview.rows.length - 6} 筆。</li> : null}
            </ul>
            {preview.errors.length > 0 ? (
              <ul className="mt-6 flex flex-col gap-2 text-sm text-[#ffb829]">
                {preview.errors.slice(0, 8).map((error) => (
                  <li key={`${error.line}-${error.message}`}>第 {error.line} 列：{error.message}</li>
                ))}
              </ul>
            ) : null}
            <div className="mt-8 flex gap-8">
              <VioletButton type="button" disabled={preview.rows.length === 0} onClick={importNow}>
                匯入
              </VioletButton>
              <GhostButton type="button" onClick={() => setPreview(null)}>
                取消
              </GhostButton>
            </div>
          </div>
        ) : null}
      </section>

      <section className="mt-14">
        <SaffronLabel>重來</SaffronLabel>
        <div className="mt-6 flex flex-col items-start gap-4">
          <GhostButton type="button" className="text-white" onClick={() => setConfirm("sample")}>
            載入示範資料
          </GhostButton>
          <GhostButton type="button" onClick={() => setConfirm("clear")}>
            清除所有紀錄
          </GhostButton>
        </div>
      </section>

      <Dialog open={confirm !== null} onOpenChange={(open) => !open && setConfirm(null)}>
        <DialogContent className="w-[min(100%-1.5rem,430px)] bg-black p-6 text-white ring-0 sm:max-w-[430px]">
          <SaffronLabel>{confirm === "clear" ? "清除紀錄" : "載入示範"}</SaffronLabel>
          <DialogTitle className="mt-4 text-[28px] leading-[1.2] font-normal tracking-[-0.02em] text-white">
            {confirm === "clear" ? "紀錄會消失" : "用示範資料蓋過現在的帳"}
          </DialogTitle>
          <DialogDescription className="mt-4 text-[18px] leading-[1.5] font-extralight text-[#bdbdbd]">
            {confirm === "clear"
              ? "所有收支會刪掉。分類和預算會留下。這個動作不能復原。"
              : "現在的紀錄、分類和預算會換成內建的示範家計。這個動作不能復原。"}
          </DialogDescription>
          <div className="mt-8 flex gap-8">
            <VioletButton
              type="button"
              onClick={() => {
                if (confirm === "clear") ledger.clearTransactions();
                if (confirm === "sample") ledger.loadSample();
                setConfirm(null);
              }}
            >
              {confirm === "clear" ? "清除紀錄" : "載入示範"}
            </VioletButton>
            <GhostButton type="button" onClick={() => setConfirm(null)}>
              取消
            </GhostButton>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function download(filename: string, contents: string) {
  const blob = new Blob([contents], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
