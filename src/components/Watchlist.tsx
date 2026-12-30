import { useEffect, useState } from "react";
import { fetchTrends } from "../api";
import { flagOf } from "../lib/currencies";
import { currencyName, formatAmount, formatPercent } from "../lib/format";
import { STRINGS, type Lang } from "../lib/i18n";

interface Props {
  lang: Lang;
  from: string;
  amount: number;
  codes: string[];
  convert: (to: string) => number;
  onOpen: (code: string) => void;
  onRemove: (code: string) => void;
  onAdd: () => void;
}

function Spark({ rates }: { rates: number[] }) {
  const high = Math.max(...rates);
  const span = high - Math.min(...rates) || 1;
  const line = rates.map((rate, i) => `${i ? "L" : "M"}${((i / (rates.length - 1)) * 96 + 2).toFixed(1)} ${(3 + ((high - rate) / span) * 22).toFixed(1)}`).join("");
  return <svg className="spark" width="100" height="28" viewBox="0 0 100 28" aria-hidden="true"><path d={line} /></svg>;
}

export function Watchlist({ lang, from, amount, codes, convert, onOpen, onRemove, onAdd }: Props) {
  const t = STRINGS[lang];
  const [trends, setTrends] = useState<{ from: string; rates: Record<string, number[]> }>({ from: "", rates: {} });
  const shown = codes.filter((code) => code !== from);
  const wanted = shown.join(",");

  useEffect(() => {
    if (!wanted) return;
    const controller = new AbortController();
    // Without the trend the list still works, so a failure here stays quiet.
    fetchTrends(from, wanted.split(","), controller.signal).then((rates) => setTrends({ from, rates }), () => undefined);
    return () => controller.abort();
  }, [from, wanted]);

  return (
    <section className="watchlist">
      <h2>{t.list}</h2>
      <p className="quiet">{shown.length > 0 ? t.listFor(`${formatAmount(amount, from, lang)} ${from}`) : t.emptyList}</p>
      <ul>
        {shown.map((code) => {
          const rates = trends.from === from ? trends.rates[code] : undefined;
          const change = rates && rates.length > 1 ? rates[rates.length - 1] / rates[0] - 1 : null;
          return (
            <li key={code}>
              <button type="button" className="row" onClick={() => onOpen(code)} title={t.open(code)}>
                <span className="flag">{flagOf(code)}</span>
                <span className="row-name"><b>{code}</b><span>{currencyName(code, lang)}</span></span>
                {rates && rates.length > 1 ? <Spark rates={rates} /> : <span className="spark" />}
                <span className="row-amount">
                  <b>{formatAmount(convert(code), code, lang)}</b>
                  <span>{change === null ? "\u00a0" : `${change > 0.0005 ? "↑" : change < -0.0005 ? "↓" : ""} ${formatPercent(Math.abs(change), lang)}, ${t.monthChange}`}</span>
                </span>
              </button>
              <button type="button" className="remove" onClick={() => onRemove(code)} aria-label={t.remove(code)} title={t.remove(code)}>
                <svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m2 2 10 10M12 2 2 12" /></svg>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="add" onClick={onAdd}>{t.add}</button>
    </section>
  );
}
