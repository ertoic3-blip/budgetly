export function formatMoney(amount: number): string {
  const rounded = Math.round(amount);
  const body = new Intl.NumberFormat("zh-HK", {
    maximumFractionDigits: 0,
  }).format(Math.abs(rounded));
  return `${rounded < 0 ? "-" : ""}HK$${body}`;
}

export function formatCompactMoney(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const abs = Math.abs(rounded);
  if (abs >= 10000) {
    const wan = abs / 10000;
    const text = wan >= 10 ? String(Math.round(wan)) : wan.toFixed(1).replace(/\.0$/, "");
    return `${sign}${text}萬`;
  }
  return `${sign}${new Intl.NumberFormat("zh-HK").format(abs)}`;
}

/** Parses a money field. Empty input returns null. Invalid input returns null. */
export function parseAmount(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/hkd|hk\$|nt\$|hk|nt/gi, "")
    .replace(/[$,\s元]/g, "");
  if (!cleaned) return null;
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < 0 || value > 1_000_000_000) return null;
  return Math.round(value);
}

export function formatPercent(ratio: number): number {
  return Math.round(ratio * 100);
}
