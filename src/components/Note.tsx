import type { CSSProperties, ReactNode } from "react";
import { flagOf } from "../lib/currencies";
import { currencyName } from "../lib/format";
import { STRINGS, type Lang } from "../lib/i18n";
import { Guilloche } from "./Guilloche";

interface Props {
  lang: Lang;
  code: string;
  ink: string;
  value: string;
  invalid?: boolean;
  onChange: (text: string) => void;
  onChoose: () => void;
  children: ReactNode;
}

/** One half of the converter, printed like a banknote. */
export function Note({ lang, code, ink, value, invalid, onChange, onChoose, children }: Props) {
  const t = STRINGS[lang];
  const name = currencyName(code, lang);
  return (
    <section className="note" style={{ "--ink": ink, "--length": Math.max(value.length, 4) } as CSSProperties}>
      <Guilloche code={code} />
      <div className="note-body">
        <button type="button" className="choose" onClick={onChoose} aria-label={t.change(code)}>
          <span className="flag">{flagOf(code)}</span>
          <b>{code}</b>
          <span className="choose-name">{name}</span>
          <svg width="14" height="9" viewBox="0 0 14 9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1.5 1.5 7 7l5.5-5.5" /></svg>
        </button>
        <input
          className="amount"
          inputMode="decimal"
          autoComplete="off"
          maxLength={18}
          aria-label={t.amountIn(name)}
          aria-invalid={invalid}
          value={value}
          onFocus={(event) => event.target.select()}
          onChange={(event) => onChange(event.target.value.replace(/[^\d\s.,]/g, ""))}
        />
        <div className="note-foot">{children}</div>
      </div>
    </section>
  );
}
