"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppSkeleton } from "@/components/app-skeleton";
import { BudgetView } from "@/components/budget-view";
import { Constellation } from "@/components/constellation";
import { GhostButton, LogoMark } from "@/components/chrome";
import { DashboardView } from "@/components/dashboard-view";
import { DataView } from "@/components/data-view";
import { LedgerProvider, useLedger, type ViewId } from "@/components/ledger-context";
import { LedgerView } from "@/components/ledger-view";
import { TransactionDialog } from "@/components/transaction-dialog";
import { InstallServiceWorker } from "@/components/install-service-worker";
import { Toaster } from "@/components/ui/sonner";
import { currentMonthKey, formatMonth, shiftMonth } from "@/lib/months";
import { loadState } from "@/lib/storage";
import type { LedgerState } from "@/lib/types";

const NAV: Array<{ id: ViewId; label: string }> = [
  { id: "dashboard", label: "儀表板" },
  { id: "ledger", label: "記帳" },
  { id: "budgets", label: "預算" },
  { id: "data", label: "資料" },
];

export function BudgetApp() {
  const [initial, setInitial] = useState<LedgerState | null>(null);

  useEffect(() => {
    // localStorage is only available in the browser, after the server HTML hydrates.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInitial(loadState());
  }, []);

  if (!initial) return <AppSkeleton />;

  return (
    <LedgerProvider initialState={initial}>
      <Shell />
      <InstallServiceWorker />
      <Toaster position="bottom-center" offset={{ bottom: "96px" }} mobileOffset={{ bottom: "96px" }} />
    </LedgerProvider>
  );
}

function Shell() {
  const ledger = useLedger();
  const current = currentMonthKey();

  return (
    <div className="relative min-h-dvh bg-black text-white">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <Constellation mode="ambient" className="h-full w-full" />
      </div>
      <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col">
        <header className="sticky top-0 z-30 bg-black/90 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 backdrop-blur-md">
          <button type="button" className="flex min-h-11 items-center gap-3" onClick={() => ledger.setView("dashboard")}>
            <LogoMark />
            <span className="text-sm font-normal tracking-[0.025em] text-white">月記</span>
          </button>
          <div className="flex items-center justify-between">
            <GhostButton
              type="button"
              aria-label="上個月"
              className="flex size-11 items-center justify-center"
              onClick={() => ledger.setMonth(shiftMonth(ledger.month, -1))}
            >
              <ChevronLeft className="size-5" />
            </GhostButton>
            <div className="text-center">
              <p data-testid="month-label" className="text-lg leading-none font-normal tracking-[-0.02em] text-white">
                {formatMonth(ledger.month)}
              </p>
              {ledger.month !== current ? (
                <GhostButton type="button" className="mt-2 text-[#ffb829]" onClick={() => ledger.setMonth(current)}>
                  回到本月
                </GhostButton>
              ) : null}
            </div>
            <GhostButton
              type="button"
              aria-label="下個月"
              className="flex size-11 items-center justify-center"
              onClick={() => ledger.setMonth(shiftMonth(ledger.month, 1))}
            >
              <ChevronRight className="size-5" />
            </GhostButton>
          </div>
          {ledger.storageError ? <p className="pb-2 text-sm text-[#ffb829]">{ledger.storageError}</p> : null}
        </header>
        <main className="flex-1 px-5 pt-6 pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
          {ledger.view === "dashboard" ? <DashboardView /> : null}
          {ledger.view === "ledger" ? <LedgerView /> : null}
          {ledger.view === "budgets" ? <BudgetView /> : null}
          {ledger.view === "data" ? <DataView /> : null}
        </main>
      </div>
      <nav
        aria-label="主要"
        className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-[430px] -translate-x-1/2 bg-black/90 px-2 pt-1 backdrop-blur-md pb-[max(0.4rem,env(safe-area-inset-bottom))]"
      >
        {NAV.map((item) => {
          const active = ledger.view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`nav-${item.id}`}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-1 items-center justify-center text-sm tracking-[0.025em] ${
                active ? "font-semibold text-white" : "font-normal text-[#9a9a9a]"
              }`}
              onClick={() => ledger.setView(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
      <TransactionDialog />
    </div>
  );
}
