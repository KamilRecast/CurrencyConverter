import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchRates, type Rates } from "./api";
import { History } from "./components/History";
import { Logo } from "./components/Logo";
import { Note } from "./components/Note";
import { Picker } from "./components/Picker";
import { Watchlist } from "./components/Watchlist";
import { inksFor, REGIONS } from "./lib/currencies";
import { formatAmount, formatDate, formatRate, parseAmount } from "./lib/format";
import { STRINGS, type Lang } from "./lib/i18n";
import { read, write } from "./lib/storage";

type Side = "from" | "to";
interface Pair {
  from: string;
  to: string;
}

const known = (code: string | null | undefined): code is string => !!code && code in REGIONS;

/** A shared link wins over the last visit, which wins over the default. */
function initialPair(lang: Lang): Pair {
  const link = new URLSearchParams(window.location.search);
  const last = read<Partial<Pair>>("pair", {});
  const from = [link.get("from")?.toUpperCase(), last.from].find(known) ?? (lang === "pl" ? "PLN" : "GBP");
  const to = [link.get("to")?.toUpperCase(), last.to].find(known) ?? "EUR";
  return from === to ? { from, to: from === "EUR" ? "USD" : "EUR" } : { from, to };
}

const initialLang = (): Lang => {
  const saved = read<string>("lang", "");
  if (saved === "pl" || saved === "en") return saved;
  return navigator.language.toLowerCase().startsWith("pl") ? "pl" : "en";
};

export function App() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [pair, setPair] = useState<Pair>(() => initialPair(lang));
  // The side the person typed in stays exactly as typed; the other is calculated.
  const [typed, setTyped] = useState<{ side: Side; text: string }>(() => {
    const link = new URLSearchParams(window.location.search).get("amount") ?? "";
    return { side: "from", text: /^\d{1,12}(\.\d{1,4})?$/.test(link) ? link.replace(".", lang === "pl" ? "," : ".") : "100" };
  });
  const [rates, setRates] = useState<Rates | null>(() => read<Rates | null>("rates", null));
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [list, setList] = useState<string[]>(() => read<string[]>("list", ["EUR", "USD", "GBP", "CHF", "PLN", "CZK"]).filter(known));
  const [picking, setPicking] = useState<Side | "list" | null>(null);
  const [copied, setCopied] = useState(false);
  const t = STRINGS[lang];

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const fresh = await fetchRates();
      setRates(fresh);
      write("rates", fresh);
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }, []);

  useEffect(() => void load(), [load]);

  const codes = useMemo(() => (rates ? Object.keys(rates.perEuro) : Object.keys(REGIONS)), [rates]);
  const rate = rates ? rates.perEuro[pair.to] / rates.perEuro[pair.from] : null;
  const amount = parseAmount(typed.text, lang);
  const [fromInk, toInk] = inksFor(pair.from, pair.to);

  const fromAmount = amount === null || !rate ? null : typed.side === "from" ? amount : amount / rate;
  const toAmount = amount === null || !rate ? null : typed.side === "to" ? amount : amount * rate;
  const show = (side: Side) => {
    if (typed.side === side) return typed.text;
    const value = side === "from" ? fromAmount : toAmount;
    return value === null ? "" : formatAmount(value, pair[side], lang);
  };

  useEffect(() => {
    write("pair", pair);
    const params = new URLSearchParams({ from: pair.from, to: pair.to });
    if (typed.side === "from" && amount) params.set("amount", String(amount));
    window.history.replaceState(null, "", `?${params}`);
  }, [pair, typed.side, amount]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = rate ? `1 ${pair.from} = ${formatRate(rate, lang)} ${pair.to} | MoneyMate` : "MoneyMate";
  }, [lang, rate, pair]);

  const changeLang = (next: Lang) => {
    write("lang", next);
    // "12,5" and "12.5" are the same amount: rewrite it for the new language.
    if (amount !== null) setTyped({ side: typed.side, text: String(amount).replace(".", next === "pl" ? "," : ".") });
    setLang(next);
  };

  const swap = () => {
    setPair({ from: pair.to, to: pair.from });
    setTyped({ side: "from", text: typed.side === "from" ? typed.text : show("to") });
  };

  const choose = (side: Side, code: string) => {
    const other = side === "from" ? "to" : "from";
    if (code === pair[other]) setPair({ from: pair.to, to: pair.from });
    else setPair({ ...pair, [side]: code });
  };

  const updateList = (next: string[]) => {
    setList(next);
    write("list", next);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${show("to")} ${pair.to}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <header>
        <Logo />
        <select aria-label={t.language} value={lang} onChange={(event) => changeLang(event.target.value as Lang)}>
          <option value="pl">PL</option>
          <option value="en">EN</option>
        </select>
      </header>
      <main>
        <div className="notes">
          <Note lang={lang} code={pair.from} ink={fromInk} value={show("from")} invalid={typed.side === "from" && amount === null} onChange={(text) => setTyped({ side: "from", text })} onChoose={() => setPicking("from")}>
            <span>{rate ? `1 ${pair.from} = ${formatRate(rate, lang)} ${pair.to}` : ""}</span>
          </Note>
          <button type="button" className="swap" onClick={swap} aria-label={t.swap} title={t.swap}>
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 25V6M4 11l6-6 6 6M20 5v19M14 19l6 6 6-6" />
            </svg>
          </button>
          <Note lang={lang} code={pair.to} ink={toInk} value={show("to")} invalid={typed.side === "to" && amount === null} onChange={(text) => setTyped({ side: "to", text })} onChoose={() => setPicking("to")}>
            <span>{rate ? `1 ${pair.to} = ${formatRate(1 / rate, lang)} ${pair.from}` : ""}</span>
            {toAmount !== null && <button type="button" onClick={() => void copy()}>{copied ? t.copied : t.copy}</button>}
          </Note>
        </div>
        <p className="rate-note" role="status">
          {status === "failed" ? (
            <>
              {rates ? t.offline(formatDate(rates.date, lang)) : t.failed} <button type="button" onClick={() => void load()}>{t.retry}</button>
            </>
          ) : rates ? (
            t.asOf(formatDate(rates.date, lang))
          ) : (
            t.loading
          )}
        </p>
        {rates && (
          <div className="below">
            <History lang={lang} from={pair.from} to={pair.to} ink={toInk} />
            <Watchlist
              lang={lang}
              from={pair.from}
              amount={fromAmount ?? 0}
              codes={list.filter((code) => code in rates.perEuro)}
              convert={(code) => ((fromAmount ?? 0) * rates.perEuro[code]) / rates.perEuro[pair.from]}
              onOpen={(code) => {
                choose("to", code);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onRemove={(code) => updateList(list.filter((other) => other !== code))}
              onAdd={() => setPicking("list")}
            />
          </div>
        )}
      </main>
      <footer>
        {t.credit} <a href="https://frankfurter.dev/">Frankfurter</a>
      </footer>
      {picking && (
        <Picker
          lang={lang}
          codes={picking === "list" ? codes.filter((code) => !list.includes(code)) : codes}
          current={picking === "list" ? undefined : pair[picking]}
          onPick={(code) => (picking === "list" ? updateList([...list, code]) : choose(picking, code))}
          onClose={() => setPicking(null)}
        />
      )}
    </>
  );
}
