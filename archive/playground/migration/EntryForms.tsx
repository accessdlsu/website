"use client";

import { useId, useRef, useState } from "react";
import s from "./EntryForms.module.css";

function Prompt({ course = false }: { course?: boolean }) {
  const id = useId();
  const [value, setValue] = useState(course ? "CPE 311" : "");
  const [touched, setTouched] = useState(course);
  const invalid = course
    ? /^cpe\s*311$/i.test(value.trim())
    : touched && !!value && !/^[^@\s]+@dlsu\.edu\.ph$/i.test(value);

  return (
    <div className={s.field} data-error={invalid}>
      <label htmlFor={id}>{course ? "Course code" : "Email address"}</label>
      <div className={s.socket}>
        <svg aria-hidden="true" width="28" height="22" viewBox="0 0 14 11" fill="currentColor">
          <path d="M1 1h2v2h2v2h2v2H5v2H3v2H1V8h2V7h2V5H3V4H1zM7 9h6v2H7z" />
          <path fill="#fffad6" d="M1 1h2v2H1zM7 9h2v1H7z" />
        </svg>
        <input
          id={id}
          type={course ? "text" : "email"}
          placeholder={course ? "CPE 312" : "ada.reyes@dlsu.edu.ph"}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onBlur={() => setTouched(true)}
          onKeyDown={(event) => {
            if (event.key === "Enter") setTouched(true);
          }}
          aria-invalid={invalid}
          aria-describedby={id + "-note"}
        />
        <span aria-hidden="true">{invalid ? "ERR" : value && touched ? "OK" : "IN"}</span>
      </div>
      <div id={id + "-note"} aria-live="polite">
        {course
          ? invalid ? "CPE 311 is already filed for Term 3." : "Enter a course code for Term 3."
          : invalid ? "Enter a valid @dlsu.edu.ph address." : "Only @dlsu.edu.ph addresses are accepted."}
      </div>
    </div>
  );
}

export function TextFieldSpecimen() {
  return (
    <div className={s.prompts}>
      <Prompt />
      <Prompt course />
    </div>
  );
}

const limit = 280;

export function TextareaSpecimen() {
  const id = useId();
  const gutter = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("Green Code is ACCESS DLSU's\n24-hour sustainability hackathon\nfor CpE students.");
  const empty = !text.trim();

  return (
    <div className={s.field} data-error={empty}>
      <label htmlFor={id}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" fill="currentColor">
          <path d="M1 0h7v1h1v1h1v1h1v9H1z" />
          <path fill="#37644c" d="M7 0v4h4v7H2V1h5z" />
          <path fill="#e4ffc1" d="M3 2h3v1H3zM3 5h6v1H3zM3 7h4v1H3zM3 9h5v1H3z" />
        </svg>
        Event description
      </label>
      <div className={s.editor}>
        <div ref={gutter} aria-hidden="true">
          {text.split("\n").map((_, index) => String(index + 1).padStart(2, "0")).join("\n")}
        </div>
        <textarea
          id={id}
          rows={4}
          wrap="off"
          value={text}
          maxLength={limit}
          onChange={(event) => setText(event.target.value)}
          onScroll={(event) => {
            if (gutter.current) gutter.current.scrollTop = event.currentTarget.scrollTop;
          }}
          aria-invalid={empty}
          aria-describedby={id + "-note"}
        />
      </div>
      <div className={s.footer} id={id + "-note"}>
        <span aria-live="polite">
          {empty ? "Enter an event description." : text.length === limit ? "Character limit reached." : "Shown on the public events page."}
        </span>
        <span>{text.length}/{limit}</span>
      </div>
    </div>
  );
}
