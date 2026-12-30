"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Popover } from "@accessdlsu/ui";
import styles from "./CalendarForm.module.css";

const initial = new Date(2026, 11, 13);
const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const fullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "full" });
const monthName = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" });

function CalendarIcon() {
  return (
    <svg aria-hidden="true" width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges">
      <path fill="#608639" d="M1 3h14v11h-1v1H2v-1H1z" />
      <path fill="#edf0bd" d="M2 5h12v8H2z" />
      <path fill="#9cde48" d="M1 2h14v3H1z" />
      <path fill="#284326" d="M3 1h2v3H3zm8 0h2v3h-2zM4 7h2v2H4zm3 0h2v2H7zm-3 3h2v2H4z" />
      <path fill="#fff6cf" d="M3 0h1v3H3zm8 0h1v3h-1z" />
      <path fill="#344424" d="M10 7h5v1h1v4h-2v2h-4v-2H8V9h2z" />
      <path fill="#ffca50" d="M11 8h3v1h1v2h-2v2h-2v-2H9v-1h2z" />
      <path fill="#fff7bc" d="M11 9h2v1h-2z" />
    </svg>
  );
}

export function DateFieldSpecimen() {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | null>(null);
  return (
    <div className={styles.field}>
      <span>Event date</span>
      <Popover
        label="Choose event date"
        open={open}
        onOpenChange={setOpen}
        className={styles.popup}
        trigger={
          <button type="button" className={styles.trigger}
            aria-label={date ? "Change event date, " + fullDate.format(date) : "Choose event date"}>
            <CalendarIcon />
            {date ? date.toLocaleDateString("en-US", { dateStyle: "medium" }) : "Choose a date"}
          </button>
        }
      >
        <Calendar selected={date} onSelect={value => {
          setDate(value);
          setOpen(false);
        }} />
      </Popover>
    </div>
  );
}

export function DatePickerSpecimen() {
  const [selected, setSelected] = useState<Date | null>(initial);
  return <Calendar selected={selected} onSelect={setSelected} />;
}

function Calendar({ selected, onSelect }: {
  selected: Date | null;
  onSelect: (date: Date | null) => void;
}) {
  const [cursor, setCursor] = useState(() => selected ?? new Date(new Date().setHours(0, 0, 0, 0)));
  const active = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const offset = new Date(year, month, 1).getDay();

  useLayoutEffect(() => {
    if (moveFocus.current) active.current?.focus();
    moveFocus.current = false;
  }, [cursor]);

  function turn(delta: number) {
    const last = new Date(year, month + delta + 1, 0).getDate();
    setCursor(new Date(year, month + delta, Math.min(cursor.getDate(), last)));
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const steps: Record<string, number> = {
      ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7,
      Home: -cursor.getDay(), End: 6 - cursor.getDay(),
    };
    const step = steps[event.key];
    if (step === undefined && event.key !== "PageUp" && event.key !== "PageDown") return;
    event.preventDefault();
    moveFocus.current = true;
    if (step !== undefined) setCursor(new Date(year, month, cursor.getDate() + step));
    else turn((event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1));
  }

  return (
    <div className={styles.calendar} role="group" aria-label="Event date">
      <div className={styles.readout}>
        <CalendarIcon />
        <span>Event date</span>
        <output>{selected ? selected.toLocaleDateString("en-US", { dateStyle: "medium" }) : "No date"}</output>
        <button type="button" aria-label="Clear event date" disabled={!selected} onClick={() => onSelect(null)}>
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 6 6">
            <path fill="currentColor" d="M0 0h2v2H0zm4 0h2v2H4zM2 2h2v2H2zM0 4h2v2H0zm4 0h2v2H4z" />
          </svg>
        </button>
      </div>
      <div className={styles.nav}>
        <button type="button" aria-label="Previous month" onClick={() => turn(-1)} />
        <strong aria-live="polite" aria-atomic="true">{monthName.format(cursor)}</strong>
        <button type="button" aria-label="Next month" onClick={() => turn(1)} />
      </div>
      <div className={styles.days} role="group" aria-label="Choose a date. Use arrow keys for days and Page Up or Page Down for months.">
        {weekdays.map(day => <span key={day} aria-hidden="true">{day}</span>)}
        {Array.from({ length: 42 }, (_, index) => {
          const date = new Date(year, month, index + 1 - offset);
          const focused = date.getTime() === cursor.getTime();
          return (
            <button
              key={index}
              type="button"
              ref={focused ? active : null}
              tabIndex={focused ? 0 : -1}
              aria-label={fullDate.format(date)}
              aria-pressed={date.getTime() === selected?.getTime()}
              data-outside={date.getMonth() !== month}
              onKeyDown={navigate}
              onClick={() => {
                moveFocus.current = true;
                setCursor(date);
                onSelect(date);
              }}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
