import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { fetchHistory, type Point, type Range } from "../api";
import { formatDate, formatPercent, formatRate } from "../lib/format";
import { STRINGS, type Lang } from "../lib/i18n";

interface Props {
  lang: Lang;
  from: string;
  to: string;
  ink: string;
}

const RANGES: Range[] = ["1M", "3M", "1Y", "5Y"];
const HEIGHT = 240;
const PAD = 14;

export function History({ lang, from, to, ink }: Props) {
  const t = STRINGS[lang];
  const [range, setRange] = useState<Range>("3M");
  const [points, setPoints] = useState<Point[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const plot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    setHover(null);
    fetchHistory(from, to, range, controller.signal)
      .then(setPoints)
      .catch(() => {
        if (controller.signal.aborted) return;
        setPoints(null);
        setFailed(true);
      });
    return () => controller.abort();
  }, [from, to, range]);

  const move = (event: PointerEvent) => {
    const box = plot.current?.getBoundingClientRect();
    if (!box || !points) return;
    const share = (event.clientX - box.left) / box.width;
    setHover(Math.max(0, Math.min(points.length - 1, Math.round(share * (points.length - 1)))));
  };

  const ready = points !== null && points.length > 1;
  let chart = null;
  let summary = "";
  if (ready) {
    const rates = points.map((point) => point.rate);
    const high = Math.max(...rates);
    const low = Math.min(...rates);
    const span = high - low || high * 0.01;
    const x = (i: number) => (i / (points.length - 1)) * 100;
    const y = (rate: number) => PAD + ((high - rate) / span) * (HEIGHT - PAD * 2);
    const line = points.map((point, i) => `${i ? "L" : "M"}${x(i).toFixed(2)} ${y(point.rate).toFixed(1)}`).join("");
    const change = rates[rates.length - 1] / rates[0] - 1;
    const flat = Math.abs(change) < 0.0005;
    summary = flat ? t.flat(from) : t.moved(from, formatPercent(Math.abs(change), lang), change > 0);
    const at = hover ?? points.length - 1;
    const shown = points[Math.min(at, points.length - 1)];

    chart = (
      <>
        <p className="history-summary">{summary}</p>
        <p className="quiet">
          {t.high} {formatRate(high, lang)}. {t.low} {formatRate(low, lang)}.
        </p>
        <div
          ref={plot}
          className="plot"
          style={{ height: HEIGHT }}
          tabIndex={0}
          role="img"
          aria-label={`${from}/${to}, ${t.ranges[range]}. ${summary}. ${t.high} ${formatRate(high, lang)}, ${t.low} ${formatRate(low, lang)}.`}
          onPointerMove={move}
          onPointerDown={move}
          onPointerLeave={() => setHover(null)}
          onBlur={() => setHover(null)}
          onKeyDown={(event) => {
            const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
            if (!step) return;
            event.preventDefault();
            setHover(Math.max(0, Math.min(points.length - 1, at + step)));
          }}
        >
          <svg viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
            <path className="grid" d={`M0 ${y(high)}H100M0 ${y(low)}H100`} />
            <path className="area" d={`${line}L100 ${HEIGHT}L0 ${HEIGHT}Z`} />
            <path className="line" d={line} />
          </svg>
          {hover !== null && <span className="crosshair" style={{ left: `${x(at)}%` }} />}
          <span className="dot" style={{ left: `${x(at)}%`, top: y(shown.rate) }} />
          <span className="tip" style={{ left: `clamp(70px, ${x(at)}%, calc(100% - 70px))` }}>
            <b>{formatRate(shown.rate, lang)}</b> {formatDate(shown.date, lang, range === "5Y" || range === "1Y")}
          </span>
        </div>
        <div className="axis">
          <span>{formatDate(points[0].date, lang)}</span>
          <span>{formatDate(points[points.length - 1].date, lang)}</span>
        </div>
        <details>
          <summary>{t.asTable}</summary>
          <div className="history-table">
            <table>
              <thead><tr><th>{t.date}</th><th>{t.rate}</th></tr></thead>
              <tbody>
                {[...points].reverse().map((point) => (
                  <tr key={point.date}><td>{formatDate(point.date, lang)}</td><td>{formatRate(point.rate, lang)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </>
    );
  }

  return (
    <section className="history" style={{ "--ink": ink } as CSSProperties}>
      <h2>{t.history}</h2>
      <div className="ranges">
        {RANGES.map((option) => (
          <button key={option} type="button" aria-pressed={option === range} onClick={() => setRange(option)}>{t.ranges[option]}</button>
        ))}
      </div>
      {chart ?? <p className="quiet history-empty">{failed ? t.historyFailed : points ? t.noHistory : ""}</p>}
    </section>
  );
}
