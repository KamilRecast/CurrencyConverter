import { REGIONS } from "./lib/currencies";

// Frankfurter blends official rates from central banks. Free, no key.
const BASE = "https://api.frankfurter.dev/v2/rates";

interface Row {
  date: string;
  quote: string;
  rate: number;
}

export interface Rates {
  date: string;
  /** Units of each currency for 1 euro. */
  perEuro: Record<string, number>;
}

export interface Point {
  date: string;
  rate: number;
}

export type Range = "1M" | "3M" | "1Y" | "5Y";
const DAYS: Record<Range, number> = { "1M": 30, "3M": 91, "1Y": 365, "5Y": 1826 };

async function get(params: Record<string, string>, signal?: AbortSignal): Promise<Row[]> {
  const response = await fetch(`${BASE}?${new URLSearchParams(params)}`, { signal });
  if (!response.ok) throw new Error(`Rate service answered ${response.status}`);
  return (await response.json()) as Row[];
}

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);

export async function fetchRates(): Promise<Rates> {
  const rows = (await get({ base: "EUR" })).filter((row) => row.quote in REGIONS);
  const dates = rows.map((row) => row.date).sort();
  return {
    date: dates[dates.length - 1],
    perEuro: { ...Object.fromEntries(rows.map((row) => [row.quote, row.rate])), EUR: 1 },
  };
}

export async function fetchHistory(from: string, to: string, range: Range, signal: AbortSignal): Promise<Point[]> {
  const params = { base: from, quotes: to, from: daysAgo(DAYS[range]) };
  const rows = await get(range === "5Y" ? { ...params, group: "week" } : params, signal);
  return rows.map(({ date, rate }) => ({ date, rate }));
}

/** Last 30 days for several currencies at once, keyed by currency. */
export async function fetchTrends(from: string, quotes: string[], signal: AbortSignal): Promise<Record<string, number[]>> {
  const rows = await get({ base: from, quotes: quotes.join(","), from: daysAgo(30) }, signal);
  const trends: Record<string, number[]> = {};
  for (const row of rows) (trends[row.quote] ??= []).push(row.rate);
  return trends;
}
