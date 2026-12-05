export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function currentMonthKey(date = new Date()): string {
  return toISODate(date).slice(0, 7);
}

export function shiftMonth(month: string, delta: number): string {
  const [yearText, monthText] = month.split("-");
  const cursor = new Date(Number(yearText), Number(monthText) - 1 + delta, 1);
  return `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}`;
}

export function formatMonth(month: string): string {
  const [year, monthNumber] = month.split("-");
  return `${year} 年 ${Number(monthNumber)} 月`;
}

export function shortMonthLabel(month: string, endMonth: string): string {
  const [year, monthNumber] = month.split("-");
  const [endYear] = endMonth.split("-");
  const label = `${Number(monthNumber)}月`;
  return year === endYear ? label : `${year.slice(2)}/${label}`;
}

export function daysInMonth(month: string): number {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber, 0).getDate();
}

export function weekdayLabel(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const names = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];
  return names[new Date(year, month - 1, day).getDay()];
}

export function formatDayHeading(isoDate: string): string {
  const [, month, day] = isoDate.split("-");
  return `${Number(month)} 月 ${Number(day)} 日 ${weekdayLabel(isoDate)}`;
}

/** Days after `today` still left in `month`. Future months return the full length. */
export function daysRemainingAfter(month: string, todayISO: string): number {
  const todayMonth = todayISO.slice(0, 7);
  if (month > todayMonth) return daysInMonth(month);
  if (month < todayMonth) return 0;
  const today = Number(todayISO.slice(8, 10));
  return Math.max(0, daysInMonth(month) - today);
}

export function isValidISODate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1970 || year > 2100 || month < 1 || month > 12) return false;
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}
