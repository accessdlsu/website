"use client";

import { useId, useState, type RefObject } from "react";
import type { Language } from "@/lib/locale";
import s from "./CommandDeck.module.css";

const labels = {
  en: ["Search pages", "Close", "Switch to amber display", "Switch to green display", "Results", "No matching pages", "↑ ↓ Select · Enter Run"],
  fil: ["Maghanap ng pahina", "Isara", "Gawing amber ang display", "Gawing berde ang display", "Mga resulta", "Walang katugmang pahina", "↑ ↓ Piliin · Enter Buksan"],
  "zh-Hans": ["搜索页面", "关闭", "切换为琥珀色显示", "切换为绿色显示", "结果", "没有匹配的页面", "↑ ↓ 选择 · Enter 执行"],
  "zh-Hant": ["搜尋頁面", "關閉", "切換為琥珀色顯示", "切換為綠色顯示", "結果", "沒有符合的頁面", "↑ ↓ 選擇 · Enter 執行"],
};

export function CommandDeck({ dialog, pages, language, navigate }: {
  dialog: RefObject<HTMLDialogElement | null>;
  pages: { code: string; title: string; href: string; keywords: string }[];
  language: Language;
  navigate: (href: string) => void;
}) {
  const [search, close, toAmber, toGreen, results, empty, help] = labels[language];
  const id = useId();
  const [query, setQuery] = useState("");
  const [selection, setIndex] = useState(0);
  const [amber, setAmber] = useState(false);
  const words = query.toLowerCase().trim().split(/\s+/);
  const commands = [...pages, {
    code: "SYS", title: amber ? toGreen : toAmber, href: "", keywords: "Terminal",
  }].filter(({ code, title, href, keywords }) => {
    const label = [code, title, href, keywords].join(" ").toLowerCase();
    return words.every(word => label.includes(word));
  });
  const index = Math.min(selection, commands.length - 1);

  function run(href: string) {
    if (!href) {
      setAmber(value => !value);
      return;
    }
    dialog.current?.close();
    navigate(href);
  }

  return (
    <dialog ref={dialog} className={[s.deck, s.popup].join(" ")} data-amber={amber} lang={language} aria-label={search}
      onClose={() => { setQuery(""); setIndex(0); document.getElementById(id)?.scrollTo(0, 0); }}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className={s.panel}>
        <header><small>ACCESS / SHELL</small>
          <button type="button" aria-label={close} onClick={() => dialog.current?.close()}>Esc</button>
        </header>
        <label className={s.search}>
          <span aria-hidden="true">&gt;_</span>
          <input role="combobox" aria-label={search}
            aria-expanded="true" aria-controls={id} aria-autocomplete="list"
            aria-activedescendant={commands.length ? id + index : undefined}
            autoComplete="off" placeholder={search} value={query}
            onChange={event => { setQuery(event.target.value); setIndex(0); document.getElementById(id)?.scrollTo(0, 0); }}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing || !commands.length) return;
              if (event.key === "Enter") {
                event.preventDefault();
                run(commands[index].href);
              } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const next = (index + (event.key === "ArrowDown" ? 1 : -1) + commands.length) % commands.length;
                setIndex(next);
                document.getElementById(id + next)?.scrollIntoView({ block: "nearest" });
              }
            }} />
        </label>
        <div role="listbox" id={id} aria-label={results} className={s.list}>
          {commands.map(({ code, title, href }, i) => (
            <div key={href || code} id={id + i} role="option" aria-selected={index === i}
              onPointerEnter={() => setIndex(i)} onClick={() => run(href)}>
              <svg width="24" height="24" viewBox="0 0 12 12" aria-hidden="true" shapeRendering="crispEdges">
                <path fill="currentColor" d={href
                  ? "M1 1h4v1h6v2H2v5h8V5h1v5H1zM3 5h6v1H3zM3 7h4v1H3z"
                  : "M3 0h1v2H3zM7 0h1v2H7zM2 2h8v8H2zM0 4h2v1H0zM10 4h2v1h-2zM0 7h2v1H0zM10 7h2v1h-2zM3 10h1v2H3zM7 10h1v2H7z"} />
                {!href && <path fill="#112419" d="M4 4h4v4H4z"/>}
              </svg>
              <span><small>{code}</small>{title}</span>
              {index === i && <b aria-hidden="true">↵</b>}
            </div>
          ))}
        </div>
        <footer role="status">{commands.length ? results + " · " + commands.length : empty}
          <span>{help}</span>
        </footer>
      </div>
    </dialog>
  );
}
