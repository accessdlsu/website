"use client";

import { Popover } from "@accessdlsu/ui";
import Link from "next/link";
import { useId, useState } from "react";
import s from "./RouteControls.module.css";

export function BreadcrumbSpecimen() {
  return (
    <nav aria-label="Breadcrumb" className={s.trail}>
      <ol>
        <li>
          <Link href="/">
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path fill="#69944c" d="M2 7h12v8H2z" />
              <path fill="#e6e7ad" d="M3 7h10v7H3z" />
              <path fill="#a4e653" d="M0 7h2V5h2V3h2V1h4v2h2v2h2v2h2v2h-4V7h-2V5H6v2H4v2H0z" />
              <path fill="#33482e" d="M6 10h4v5H6zm5-9h2v3h-2z" />
              <path fill="#ffcf60" d="M7 6h2v2H7z" />
            </svg>
            Home
          </Link>
        </li>
        <li>
          <Link href="/academics">
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path fill="#b87936" d="M0 2h6v2h9v10H0z" />
              <path fill="#fff1bd" d="M2 5h11v6H2z" />
              <path fill="#ffcb63" d="M0 7h16v4h-1v2H1v-2H0z" />
              <path fill="#885729" d="M9 9h4v1H9z" />
            </svg>
            Academics
          </Link>
        </li>
        <li>
          <span aria-current="page">
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path fill="#edebcf" d="M2 1h2v13H2z" />
              <path fill="#92db45" d="M4 2h6v1h5v7h-5V9H4zM0 14h6v2H0z" />
              <path fill="#355728" d="M6 4h2v2H6zm2 2h2v2H8zm2-2h2v2h-2z" />
            </svg>
            CPE 312
          </span>
        </li>
      </ol>
    </nav>
  );
}

const cartridges = [
  { label: "Reviewers", title: "Bitwise operators", text: "AND keeps a bit only when both inputs are 1.", code: "1100 & 1010 = 1000",
    art: "M1 2h6v1h2V2h6v11H9v1H7v-1H1z", ink: "M7 4h2v8H7zM3 5h3v1H3zm0 3h3v1H3zm7-3h3v1h-3zm0 3h3v1h-3z" },
  { label: "Exams", title: "Practice problem", text: "Which bits change when you apply the XOR mask?", code: "1100 ^ 1010 = ????",
    art: "M2 1h9v2h2v2h1v10H2z", ink: "M4 4h5v1H4zm0 3h7v1H4zm1 3h2v2H5zm2 2h2v1H7zm2-2h2v2H9zm2-2h2v2h-2z" },
  { label: "Labs", title: "LED register", text: "Set bit 3 high while preserving the other output pins.", code: "PORTB |= 0b00001000;",
    art: "M3 3h10v10H3zM1 4h14v2H1zm0 6h14v2H1zM4 1h2v14H4zm6 0h2v14h-2z", ink: "M5 5h6v6H5z" },
];

export function TabsSpecimen() {
  const id = useId();
  const [active, setActive] = useState(0);
  return (
    <div className={s.deck}>
      <div role="tablist" aria-label="Course resources" className={s.slots}>
        {cartridges.map(({ label, art, ink }, index) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            aria-selected={active === index}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={event => {
              const count = cartridges.length;
              let next;
              switch (event.key) {
                case "ArrowRight": next = (index + 1) % count; break;
                case "ArrowLeft": next = (index + count - 1) % count; break;
                case "Home": next = 0; break;
                case "End": next = count - 1; break;
                default: return;
              }
              event.preventDefault();
              setActive(next);
              document.getElementById(`${id}-tab-${next}`)?.focus();
            }}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path fill="currentColor" d={art} />
              <path fill="#213321" d={ink} />
            </svg>
            {label}
          </button>
        ))}
      </div>
      {cartridges.map(({ label, title, text, code }, index) => (
        <div key={label} role="tabpanel" tabIndex={0} hidden={active !== index}
          id={`${id}-panel-${index}`} aria-labelledby={`${id}-tab-${index}`} className={s.panel}>
          <strong>{title}</strong>
          <p>{text}</p>
          <code>{code}</code>
        </div>
      ))}
    </div>
  );
}

export function PaginationSpecimen() {
  const [page, setPage] = useState(3);
  const [size, setSize] = useState(10);
  const [open, setOpen] = useState(false);
  const total = 120;
  const count = Math.ceil(total / size);
  const start = (page - 1) * size;
  return (
    <nav aria-label="Pagination" className={s.pager}>
      <div className={s.status}>
        <span>Level select</span>
        <output>{start + 1}–{Math.min(page * size, total)} of {total}</output>
      </div>
      <div className={s.levels}>
        {Array.from({ length: count }, (_, index) => (
          <button key={index} type="button" aria-label={`Page ${index + 1}`}
            aria-current={page === index + 1 ? "page" : undefined}
            aria-disabled={page === index + 1} onClick={() => setPage(index + 1)}>
            {String(index + 1).padStart(2, "0")}
          </button>
        ))}
      </div>
      <div className={s.controls}>
        <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)} />
        <Popover
          open={open}
          onOpenChange={setOpen}
          label="Items per page"
          className={s.sizePopup}
          align="center"
          trigger={
            <button type="button" className={s.pageSize}>
              <svg aria-hidden width="18" height="18" viewBox="0 0 12 12" shapeRendering="crispEdges">
                <path fill="#70945a" d="M0 4h2v6h6v2H0zM2 2h2v6h6v2H2z"/>
                <path fill="#ffda7e" d="M4 0h8v8H4z"/>
                <path fill="#553819" d="M6 2h4v1H6zm0 2h3v1H6z"/>
              </svg>
              {size} per page
            </button>
          }
        >
          <div className={s.sizeOptions}>
            {[10, 20, 30, 60].map((next, i) => (
              <button key={next} type="button" aria-pressed={next === size}
                onClick={() => {
                  setSize(next);
                  setPage(Math.floor(start / next) + 1);
                  setOpen(false);
                }}>
                <span aria-hidden className={s.capacity}>
                  {[0, 1, 2, 3].map(bit => <i key={bit} data-lit={bit <= i} />)}
                </span>
                <strong>{next}</strong>
                <span>{Math.ceil(total / next)} pages</span>
                {next === size && <svg aria-hidden width="16" height="12" viewBox="0 0 8 6">
                  <path fill="currentColor" d="M0 2h2v1h1v1h1V3h1V2h1V1h2v2H7v1H6v1H5v1H2V5H1V4H0z"/>
                </svg>}
              </button>
            ))}
          </div>
        </Popover>
        <button type="button" aria-label="Next page" disabled={page === count} onClick={() => setPage(page + 1)} />
      </div>
    </nav>
  );
}
