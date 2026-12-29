"use client";

import { useEffect, useId, useRef, useState } from "react";
import s from "./CommandDeck.module.css";

const resources = [
  { code: "CPE", title: "Course resources", href: "/academics/resources" },
  { code: "LAB", title: "Student projects", href: "/academics/projects" },
  { code: "DOC", title: "Tutorials", href: "/academics/tutorials" },
  { code: "CAL", title: "Upcoming events", href: "/events/upcoming" },
  { code: "LOG", title: "21st archives", href: "/about-us/21st-archives" },
  { code: "NAV", title: "Navigation experiment", href: "/playground/navbar" },
];

function Terminal() {
  return (
    <svg aria-hidden="true" width="72" height="60" viewBox="0 0 24 20" shapeRendering="crispEdges">
      <path fill="#43584d" d="M2 1h20v1h1v13h-1v1h-7v2h5v2H4v-2h5v-2H2z"/>
      <path fill="#b5cab1" d="M2 0h19v1h1v13H1V1h1zM5 17h14v1H5z"/>
      <path fill="#728b79" d="M2 13h20v2H2zM9 15h5v2H9z"/>
      <path fill="#091711" d="M3 2h17v10H3zM4 13h5v1H4z"/>
      <path fill="#244c39" d="M4 3h15v1H5v7H4z"/>
      <path fill="currentColor" d="M7 5h2v1h1v1h1v1h-1v1H9v1H7V9h1V8h1V7H8V6H7z"/>
      <path className={s.cursor} fill="currentColor" d="M12 9h5v1h-5z"/>
      <path fill="#ffca64" d="M18 13h2v1h-2z"/>
    </svg>
  );
}

export function CommandPaletteSpecimen() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [amber, setAmber] = useState(false);
  const commands = [...resources, {
    code: "SYS", title: `Switch to ${amber ? "green" : "amber"} display`, href: "",
  }].filter(({ code, title, href }) => {
    const label = `${href ? "Resources" : "Terminal"} ${code} ${title}`.toLowerCase();
    return query.toLowerCase().trim().split(/\s+/).every(word => label.includes(word));
  });

  function open() {
    dialog.current?.showModal();
    input.current?.focus();
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || !(event.ctrlKey || event.metaKey) ||
          event.altKey || event.shiftKey || event.key.toLowerCase() !== "k") return;
      if (!dialog.current?.open && document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) return;
      event.preventDefault();
      if (event.repeat) return;
      if (dialog.current?.open) dialog.current.close();
      else open();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  function run(href: string) {
    dialog.current?.close();
    if (href) window.location.assign(href);
    else setAmber(value => !value);
  }

  return (
    <div className={s.deck} data-amber={amber}>
      <button type="button" className={s.launch} onClick={open} aria-haspopup="dialog"
        aria-keyshortcuts="Control+k Meta+k">
        <Terminal />
        <span><small>ACCESS / SHELL</small>Open command palette</span>
        <kbd>Ctrl / ⌘ K</kbd>
      </button>
      <dialog ref={dialog} className={s.popup} aria-label="Command palette"
        onClose={() => { setQuery(""); setIndex(0); }}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className={s.panel}>
          <header><small>ACCESS / SHELL</small>
            <button type="button" aria-label="Close palette" onClick={() => dialog.current?.close()}>Esc</button>
          </header>
          <label className={s.search}>
            <span aria-hidden="true">&gt;_</span>
            <input ref={input} role="combobox" aria-label="Search commands and resources"
              aria-expanded="true" aria-controls={id} aria-autocomplete="list"
              aria-activedescendant={commands.length ? id + index : undefined}
              autoComplete="off" placeholder="Search commands and resources" value={query}
              onChange={event => { setQuery(event.target.value); setIndex(0); }}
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
          <div role="listbox" id={id} aria-label="Commands" className={s.list}>
            {commands.map(({ code, title, href }, i) => (
              <div key={code} id={id + i} role="option" aria-selected={index === i}
                onPointerMove={() => setIndex(i)} onClick={() => run(href)}>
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
          <footer role="status">{commands.length ? `${commands.length} found` : "No matches. Try CPE or SYS."}
            <span>↑ ↓ Select · Enter Run</span>
          </footer>
        </div>
      </dialog>
    </div>
  );
}
