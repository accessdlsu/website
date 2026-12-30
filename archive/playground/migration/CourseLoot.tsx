"use client";

import { useState } from "react";
import { PixelSearch } from "./PixelSearch";
import { courses } from "./cpeCourses";
import { softwarePractice } from "./softwarePractice";
import { hardwarePractice } from "./hardwarePractice";
import { electivePractice } from "./electivePractice";
import s from "./CourseLoot.module.css";

const terms = [...new Set(courses.map(course => course.term))];
const practice = { ...softwarePractice, ...hardwarePractice, ...electivePractice };
const pageSize = 6;

type Course = typeof courses[number];
const years = ["2026–2027", "2025–2026", "2024–2025"];

function practiceFiles(course: Course, year: number) {
  const questions = practice[course.code];
  const groups = year ? ["Quiz 1", "Quiz 2", "Exam"] : ["Quiz 1", "Quiz 2", "Quiz 3", "Quiz 4", "Quiz 5"];
  return groups.map((label, index) => {
    const start = (index + year * 2) % questions.length;
    const content = [
      `${course.code} - ${course.title} | A.Y. ${years[year]} | ${label}`,
      "ACCESS playground - sample practice material", "",
      ...Array.from({ length: label === "Exam" ? 5 : 2 }, (_, n) =>
        `${n+1}. ${questions[(start+n * (1 + year % (questions.length - 1))) % questions.length]}`),
    ].join("\n");
    return { label, content, filename: `${course.code}_${years[year]}_${label}.txt` };
  });
}

function Files({ course, year }: { course: Course; year: number }) {
  return (
    <div className={s.files}>
      {practiceFiles(course, year).map(({ label, content, filename }) => (
        <a key={label} href={`data:text/plain;charset=utf-8,${encodeURIComponent(content)}`}
          download={filename} aria-label={`Download ${course.code} ${label}, ${years[year]} sample`}>
          {label}
          <svg viewBox="0 0 14 14" width="14" height="14" fill="currentColor" aria-hidden shapeRendering="crispEdges">
            <path d="M6 0h2v6h2V4h2v3h-2v2H8v2H6V9H4V7H2V4h2v2h2zM0 10h2v2h10v-2h2v4H0z"/>
          </svg>
        </a>
      ))}
    </div>
  );
}

function CourseCard({ course }: { course: Course }) {
  const [archive, setArchive] = useState(false);
  const { code, title, units, term } = course;
  return (
    <article className={s.card} data-theme={course.theme} data-archive={archive} aria-label={code}>
      <div className={s.rotor}>
        <div className={s.face} inert={archive}>
          <header>
            <h3>{code}</h3>
            <p>A.Y. {years[0]}</p>
          </header>
          <div className={s.body}>
            <strong className={s.title}>{title}</strong>
            <h4>Quizzes</h4>
            <Files course={course} year={0}/>
          </div>
        </div>
        <div className={s.reverse} inert={!archive}>
          <h3>{code} archives</h3>
          <div className={s.history} role="region" aria-label={`${code} past academic years`} tabIndex={0}>
            {years.slice(1).map((label, index) => (
              <section key={label}>
                <h4>A.Y. {label}</h4>
                <Files course={course} year={index + 1}/>
              </section>
            ))}
          </div>
        </div>
      </div>
      <footer>
        <span>Term {term} · {units} {units === 1 ? "unit" : "units"}</span>
        <button type="button" onClick={() => setArchive(!archive)}
          aria-label={`Show ${archive ? "current quizzes" : "archives"} for ${code}`}>
          <svg width="18" height="16" viewBox="0 0 18 16" fill="currentColor" aria-hidden>
            <path d="M1 7V3h2V2h8V0h2v2h2v2h2v1h-2v2h-2v1h-2V5H4v2zm16 2v4h-2v1H7v2H5v-2H3v-2H1v-1h2V9h2V8h2v3h7V9z"/>
          </svg>
          {archive ? "Current" : "Archives"}
        </button>
      </footer>
    </article>
  );
}

export function ResourceCardSpecimen() {
  const [query, setQuery] = useState("");
  const [term, setTerm] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const needle = query.trim().toLowerCase();
  const matches = courses.filter(course =>
    (!term || String(course.term) === term) &&
    `${course.code} ${course.title}`.toLowerCase().includes(needle)
  );

  return (
    <>
      <div className={s.tools}>
        <PixelSearch value={query} count={matches.length} placeholder="Find a CpE course or code"
          onChange={value => { setQuery(value); setLimit(pageSize); }}/>
        <span className={s.termPicker}>
          <select aria-label="Curriculum term" value={term}
            onChange={event => { setTerm(event.target.value); setLimit(pageSize); }}>
            <option value="">All terms</option>
            {terms.map(value => <option key={value} value={value}>Term {value}</option>)}
          </select>
        </span>
      </div>
      <p className={s.note}>Sample practice questions (.txt) · Flip a card to browse demo archives.</p>
      <div className={s.gallery}>
        {matches.slice(0, limit).map(course => <CourseCard key={course.code} course={course}/>)}
      </div>
      {!matches.length && <p className={s.note}>No matching CpE courses. Try another term or course code.</p>}
      {matches.length > limit && (
        <button type="button" className={s.more} onClick={() => setLimit(limit + pageSize)}>
          Show more courses · {limit} of {matches.length}
        </button>
      )}
    </>
  );
}
