import type { Lang } from "./i18n";

const digitsOf = (code: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency: code }).resolvedOptions().maximumFractionDigits ?? 2;

/** Money the way people write it: 2 decimals (0 for yen), more only for tiny amounts. */
export function formatAmount(value: number, code: string, lang: Lang): string {
  const digits = digitsOf(code);
  if (value !== 0 && Math.abs(value) < 0.1) {
    return new Intl.NumberFormat(lang, { maximumSignificantDigits: 4 }).format(value);
  }
  return new Intl.NumberFormat(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
}

export const formatRate = (value: number, lang: Lang) =>
  new Intl.NumberFormat(lang, value >= 1000 ? { maximumFractionDigits: 1 } : value >= 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : value >= 0.1 ? { minimumFractionDigits: 4, maximumFractionDigits: 4 } : { maximumSignificantDigits: 4 }).format(value);

export const formatPercent = (ratio: number, lang: Lang) =>
  new Intl.NumberFormat(lang, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(ratio);

export const formatDate = (date: string, lang: Lang, year = true) =>
  new Intl.DateTimeFormat(lang, { day: "numeric", month: year ? "long" : "short", year: year ? "numeric" : undefined, timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

/** Reads "1 234,50", "1,234.50" or "12,5". Returns null when it isn't a number. */
export function parseAmount(text: string, lang: Lang): number | null {
  let clean = text.replace(/\s/g, "");
  if (clean === "") return 0;
  const grouped = lang === "en" ? /^\d{1,3}(,\d{3})+(\.\d*)?$/ : /^\d{1,3}(\.\d{3}){2,}(,\d*)?$/;
  if (grouped.test(clean)) clean = clean.replace(lang === "en" ? /,/g : /\./g, "");
  clean = clean.replace(",", ".");
  return /^(\d+\.?\d*|\.\d+)$/.test(clean) ? Number(clean) : null;
}

export function currencyName(code: string, lang: Lang): string {
  const name = new Intl.DisplayNames(lang, { type: "currency" }).of(code) ?? code;
  return name[0].toUpperCase() + name.slice(1);
}

export const regionName = (region: string, lang: Lang) => new Intl.DisplayNames(lang, { type: "region" }).of(region) ?? region;
