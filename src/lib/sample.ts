import { defaultCategories } from "@/lib/categories";
import type { LedgerState, Transaction } from "@/lib/types";

function tx(id: string, categoryId: string, amount: number, date: string, note: string): Transaction {
  return { id, categoryId, amount, date, note };
}

export function createSampleState(): LedgerState {
  const history: Array<[string, string, number, string, string]> = [
    ["tx-05-salary", "cat-salary", 65000, "2026-05-05", "五月薪資"],
    ["tx-05-side", "cat-side", 4000, "2026-05-20", "接案"],
    ["tx-05-home", "cat-home", 18000, "2026-05-01", "五月房租"],
    ["tx-05-dining", "cat-dining", 4200, "2026-05-18", "五月外食"],
    ["tx-05-groceries", "cat-groceries", 5100, "2026-05-12", "五月食材"],
    ["tx-05-transit", "cat-transit", 1800, "2026-05-03", "五月月票與交通"],
    ["tx-05-utilities", "cat-utilities", 2100, "2026-05-08", "水電與網路"],
    ["tx-05-fun", "cat-fun", 1500, "2026-05-22", "電影與串流"],
    ["tx-05-shopping", "cat-shopping", 2200, "2026-05-16", "日用品"],
    ["tx-05-health", "cat-health", 400, "2026-05-27", "藥局"],
    ["tx-05-other", "cat-other-exp", 600, "2026-05-29", "雜支"],

    ["tx-06-salary", "cat-salary", 65000, "2026-06-05", "六月薪資"],
    ["tx-06-home", "cat-home", 18000, "2026-06-01", "六月房租"],
    ["tx-06-dining", "cat-dining", 5600, "2026-06-19", "六月外食"],
    ["tx-06-groceries", "cat-groceries", 4800, "2026-06-11", "六月食材"],
    ["tx-06-transit", "cat-transit", 2300, "2026-06-04", "交通"],
    ["tx-06-utilities", "cat-utilities", 2300, "2026-06-08", "水電與網路"],
    ["tx-06-fun", "cat-fun", 2800, "2026-06-21", "週末活動"],
    ["tx-06-shopping", "cat-shopping", 4100, "2026-06-14", "衣物與日用品"],
    ["tx-06-learn", "cat-learn", 1200, "2026-06-25", "線上課程"],
    ["tx-06-other", "cat-other-exp", 900, "2026-06-28", "雜支"],

    ["tx-07-salary", "cat-salary", 65000, "2026-07-05", "七月薪資"],
    ["tx-07-bonus", "cat-bonus", 15000, "2026-07-15", "年中獎金"],
    ["tx-07-home", "cat-home", 18000, "2026-07-01", "七月房租"],
    ["tx-07-dining", "cat-dining", 6100, "2026-07-18", "七月外食"],
    ["tx-07-groceries", "cat-groceries", 5300, "2026-07-10", "七月食材"],
    ["tx-07-transit", "cat-transit", 2000, "2026-07-03", "交通"],
    ["tx-07-utilities", "cat-utilities", 2800, "2026-07-08", "夏月電費與網路"],
    ["tx-07-fun", "cat-fun", 3500, "2026-07-22", "旅行與娛樂"],
    ["tx-07-shopping", "cat-shopping", 5200, "2026-07-13", "家電小物"],
    ["tx-07-health", "cat-health", 800, "2026-07-26", "診所"],
    ["tx-07-other", "cat-other-exp", 1100, "2026-07-29", "雜支"],

    ["tx-08-salary", "cat-salary", 68000, "2026-08-05", "八月薪資"],
    ["tx-08-side", "cat-side", 6000, "2026-08-18", "接案"],
    ["tx-08-home", "cat-home", 18000, "2026-08-01", "八月房租"],
    ["tx-08-dining", "cat-dining", 4800, "2026-08-16", "八月外食"],
    ["tx-08-groceries", "cat-groceries", 5500, "2026-08-09", "八月食材"],
    ["tx-08-transit", "cat-transit", 1900, "2026-08-03", "交通"],
    ["tx-08-utilities", "cat-utilities", 3200, "2026-08-08", "電費與網路"],
    ["tx-08-fun", "cat-fun", 2200, "2026-08-20", "娛樂"],
    ["tx-08-shopping", "cat-shopping", 2600, "2026-08-14", "日用品"],
    ["tx-08-health", "cat-health", 600, "2026-08-24", "藥局"],
    ["tx-08-learn", "cat-learn", 1800, "2026-08-27", "書籍"],
    ["tx-08-other", "cat-other-exp", 400, "2026-08-30", "雜支"],

    ["tx-09-salary", "cat-salary", 68000, "2026-09-05", "九月薪資"],
    ["tx-09-side", "cat-side", 2500, "2026-09-19", "接案"],
    ["tx-09-home", "cat-home", 18000, "2026-09-01", "九月房租"],
    ["tx-09-dining", "cat-dining", 5200, "2026-09-17", "九月外食"],
    ["tx-09-groceries", "cat-groceries", 4900, "2026-09-11", "九月食材"],
    ["tx-09-transit", "cat-transit", 2100, "2026-09-03", "交通"],
    ["tx-09-utilities", "cat-utilities", 2000, "2026-09-08", "水電與網路"],
    ["tx-09-fun", "cat-fun", 1800, "2026-09-21", "娛樂"],
    ["tx-09-shopping", "cat-shopping", 3600, "2026-09-13", "日用品"],
    ["tx-09-health", "cat-health", 450, "2026-09-25", "診所"],
    ["tx-09-learn", "cat-learn", 900, "2026-09-27", "課程"],
    ["tx-09-other", "cat-other-exp", 700, "2026-09-28", "雜支"],
  ];

  const october: Transaction[] = [
    tx("tx-10-home", "cat-home", 18000, "2026-10-01", "十月房租"),
    tx("tx-10-dining-01", "cat-dining", 220, "2026-10-01", "早餐"),
    tx("tx-10-transit-01", "cat-transit", 800, "2026-10-01", "月票"),
    tx("tx-10-dining-02", "cat-dining", 185, "2026-10-02", "午餐"),
    tx("tx-10-dining-03", "cat-dining", 420, "2026-10-02", "和同事晚餐"),
    tx("tx-10-groceries-01", "cat-groceries", 860, "2026-10-02", "全聯"),
    tx("tx-10-dining-04", "cat-dining", 160, "2026-10-03", "早餐"),
    tx("tx-10-transit-02", "cat-transit", 120, "2026-10-03", "捷運"),
    tx("tx-10-shopping", "cat-shopping", 1280, "2026-10-03", "日用品"),
    tx("tx-10-dining-05", "cat-dining", 350, "2026-10-04", "午餐"),
    tx("tx-10-fun-01", "cat-fun", 280, "2026-10-04", "電影"),
    tx("tx-10-dining-06", "cat-dining", 680, "2026-10-05", "朋友聚餐"),
    tx("tx-10-salary", "cat-salary", 68000, "2026-10-05", "十月薪資"),
    tx("tx-10-transit-03", "cat-transit", 180, "2026-10-05", "公車"),
    tx("tx-10-other", "cat-other-exp", 200, "2026-10-05", "雜支"),
    tx("tx-10-dining-07", "cat-dining", 240, "2026-10-06", "午餐"),
    tx("tx-10-groceries-02", "cat-groceries", 640, "2026-10-06", "傳統市場"),
    tx("tx-10-dining-08", "cat-dining", 890, "2026-10-07", "週末早午餐"),
    tx("tx-10-transit-04", "cat-transit", 450, "2026-10-07", "計程車"),
    tx("tx-10-health", "cat-health", 350, "2026-10-07", "診所"),
    tx("tx-10-dining-09", "cat-dining", 310, "2026-10-08", "午餐"),
    tx("tx-10-side", "cat-side", 3200, "2026-10-08", "接案"),
    tx("tx-10-fun-02", "cat-fun", 320, "2026-10-08", "遊戲"),
    tx("tx-10-dining-10", "cat-dining", 1450, "2026-10-09", "家庭聚餐"),
    tx("tx-10-transit-05", "cat-transit", 450, "2026-10-09", "計程車"),
    tx("tx-10-groceries-03", "cat-groceries", 600, "2026-10-09", "超市補貨"),
    tx("tx-10-dining-11", "cat-dining", 1695, "2026-10-10", "晚餐"),
  ];

  return {
    demo: true,
    categories: defaultCategories(),
    transactions: [
      ...history.map(([id, categoryId, amount, date, note]) => tx(id, categoryId, amount, date, note)),
      ...october,
    ],
  };
}
