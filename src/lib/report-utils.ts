export interface DateRangeResult {
  start: Date;
  end: Date;
  label: string;
}

export function getDateRange(
  period: string,
  fromParam?: string,
  toParam?: string
): DateRangeResult {
  const now = new Date();
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);

  if (period === "daily") {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    return { start, end: endOfToday, label: "Hari Ini" };
  }

  if (period === "weekly") {
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    return { start, end: endOfToday, label: "7 Hari Terakhir" };
  }

  if (period === "yearly") {
    const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    return { start, end: endOfToday, label: `Tahun ${now.getFullYear()}` };
  }

  if (period === "custom" && fromParam && toParam) {
    const start = new Date(fromParam);
    const end = new Date(toParam);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return { start, end, label: `${fromParam} s.d. ${toParam}` };
    }
  }

  // Default: monthly
  const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(now);
  return { start, end: endOfToday, label: monthLabel };
}
