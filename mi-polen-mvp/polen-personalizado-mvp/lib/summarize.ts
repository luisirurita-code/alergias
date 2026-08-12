import { POLLEN_KEYS, type PollenKey } from "./pollen";
import type { DailySummary, PollenApiResponse } from "./types";

export function dailySummaries(data: PollenApiResponse): DailySummary[] {
  const byDate = new Map<string, Record<PollenKey, number>>();

  data.hourly.time.forEach((iso, i) => {
    const date = iso.slice(0, 10);

    if (!byDate.has(date)) {
      byDate.set(date, Object.fromEntries(POLLEN_KEYS.map(k => [k, 0])) as Record<PollenKey, number>);
    }

    const row = byDate.get(date)!;
    for (const key of POLLEN_KEYS) {
      const value = data.hourly[key]?.[i] ?? 0;
      row[key] = Math.max(row[key], Number(value) || 0);
    }
  });

  return Array.from(byDate.entries()).map(([date, maxima]) => ({ date, maxima }));
}
