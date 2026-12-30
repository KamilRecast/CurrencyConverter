import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { flagOf, POPULAR, REGIONS } from "../lib/currencies";
import { currencyName, regionName } from "../lib/format";
import { STRINGS, type Lang } from "../lib/i18n";

interface Props {
  lang: Lang;
  codes: string[];
  current?: string;
  onPick: (code: string) => void;
  onClose: () => void;
}

const plain = (text: string) => text.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/\p{M}/gu, "");

export function Picker({ lang, codes, current, onPick, onClose }: Props) {
  const t = STRINGS[lang];
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  // Both languages are searchable, so "dollar" also works in Polish.
  const entries = useMemo(
    () =>
      codes.map((code) => ({
        code,
        name: currencyName(code, lang),
        text: plain(
          [code, ...(["pl", "en"] as const).flatMap((each) => [currencyName(code, each), regionName(REGIONS[code], each)])].join(" "),
        ),
      })),
    [codes, lang],
  );

  const term = plain(query.trim());
  const groups = useMemo(() => {
    if (term) {
      const found = entries.filter((entry) => entry.text.includes(term));
      found.sort((a, b) => Number(plain(b.code).startsWith(term)) - Number(plain(a.code).startsWith(term)));
      return [{ title: "", items: found }];
    }
    const popular = POPULAR.flatMap((code) => entries.filter((entry) => entry.code === code));
    const rest = entries.filter((entry) => !POPULAR.includes(entry.code)).sort((a, b) => a.name.localeCompare(b.name, lang));
    return [
      { title: t.popular, items: popular },
      { title: t.all, items: rest },
    ];
  }, [entries, term, lang, t]);
  const flat = groups.flatMap((group) => group.items);

  const pick = (code: string) => {
    onPick(code);
    dialog.current?.close();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" && flat[active]) {
      event.preventDefault();
      pick(flat[active].code);
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = Math.max(0, Math.min(flat.length - 1, active + (event.key === "ArrowDown" ? 1 : -1)));
      setActive(next);
      document.getElementById(`currency-${flat[next]?.code}`)?.scrollIntoView({ block: "nearest" });
    }
  };

  return (
    <dialog ref={dialog} className="picker" aria-label={t.pick} onClose={onClose} onClick={(event) => event.target === dialog.current && dialog.current?.close()}>
      <div className="picker-body">
        <div className="picker-top">
          <input
            type="search"
            role="combobox"
            aria-expanded="true"
            aria-controls="currency-list"
            aria-activedescendant={flat[active] ? `currency-${flat[active].code}` : undefined}
            aria-label={t.pick}
            placeholder={t.search}
            autoComplete="off"
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
          />
          <button type="button" onClick={() => dialog.current?.close()}>{t.close}</button>
        </div>
        <div id="currency-list" role="listbox" aria-label={t.pick} className="picker-list">
          {flat.length === 0 && <p>{t.noMatch(query.trim())}</p>}
          {groups.map((group) => (
            <div key={group.title} role="group" aria-label={group.title || undefined}>
              {group.title && group.items.length > 0 && <h3>{group.title}</h3>}
              {group.items.map(({ code, name }) => (
                <button
                  key={code}
                  id={`currency-${code}`}
                  type="button"
                  role="option"
                  tabIndex={-1}
                  aria-selected={code === flat[active]?.code}
                  className={code === current ? "is-current" : undefined}
                  onClick={() => pick(code)}
                >
                  <span className="flag">{flagOf(code)}</span>
                  <span>{name}</span>
                  <b>{code}</b>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </dialog>
  );
}
