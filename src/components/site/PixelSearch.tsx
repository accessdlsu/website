"use client";

import { useRef } from "react";
import s from "./PixelSearch.module.css";

export function PixelSearch({ value, onChange, placeholder, count, id }: {
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
  count: number;
  id?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  function clear() {
    onChange("");
    input.current?.focus();
  }
  return (
    <div className={s.search} data-empty={!count}>
      <svg width="24" height="24" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden>
        <path fill="currentColor" fillRule="evenodd" d="M2 0h5v1h1v1h1v5H8v1h2v1h1v1h1v2h-2v-1H9v-1H8V9H7V8H6v1H2V8H1V7H0V2h1V1h1zm0 2v5h5V2z"/>
        <path fill="#fff3ce" d="M3 3h2v1H4v1H3z"/>
      </svg>
      <input id={id} ref={input} type="search" value={value} placeholder={placeholder}
        aria-label={placeholder} onChange={event => onChange(event.target.value)}
        onKeyDown={event => {
          if (event.key === "Escape" && value) {
            event.preventDefault();
            clear();
          }
        }} />
      <output aria-live="polite">{count}<span className="sr-only"> results</span></output>
      {value && <button type="button" aria-label="Clear search" onClick={clear}>
        <svg width="14" height="14" viewBox="0 0 7 7" aria-hidden>
          <path fill="currentColor" d="M0 0h2v1h1v1h1V1h1V0h2v2H6v1H5v1h1v1h1v2H5V6H4V5H3v1H2v1H0V5h1V4h1V3H1V2H0z"/>
        </svg>
      </button>}
    </div>
  );
}
