"use client";

import { useEffect, useState } from "react";
import { Select } from "@accessdlsu/ui";
import { PixelSearch } from "@/components/site/PixelSearch";
import pixel from "@/components/site/PixelControls.module.css";
import type { Ballot } from "@/lib/polls";
import { PollHeading } from "./PollHeading";
import PollForm from "./PollForm";
import s from "./polls.module.css";

function Feedback() {
  const [length, setLength] = useState(0);
  return (
    <label>Feedback (up to 2,000 characters)
      <textarea className={pixel.input} name="answer" rows={4} maxLength={2000} required
        onChange={event => setLength(event.target.value.length)} />
      <span className={s.progress}>
        <progress aria-label="Characters used" max={2000} value={length} />
        <span>{length} / 2,000</span>
      </span>
    </label>
  );
}

function Card({ item, closed, now }: { item: Ballot; closed: boolean; now: number }) {
  const { id, options, answered, deadline, votes } = item;
  const minutes = deadline ? Math.ceil((deadline - now) / 60) : 0;
  const totalVotes = votes?.reduce((sum, n) => sum + n, 0) || 1;
  return (
    <article className={s.ticket} data-state={closed ? "closed" : answered ? "done" : options ? "vote" : "write"}>
      <header>
        <svg aria-hidden width="32" height="32" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges">
          <path fillRule="evenodd" d={options
            ? "M3 1h10v6h2v2h1v6H0V9h1V7h2zM5 3v5h6V3zM2 10v3h12v-3zM6 5h1v1h1V5h1V4h1v2H9v1H7V6H6z"
            : "M2 2h4V0h4v2h4v14H2zM4 4v10h8V4zM5 6h6v2H5zm0 4h5v2H5z"} />
        </svg>
        <span>{options ? "Poll" : "Survey"}</span>
        <code>#{String(id).padStart(3, "0")}</code>
        {closed && <span>Closed</span>}
      </header>
      <h2 translate="no" id={"question-" + id}>{item.question}</h2>
      <div className={s.info}>
        <span>{item.total} <span>responses</span></span>
        {!closed && deadline && <time dateTime={new Date(deadline * 1000).toISOString()}>
          <span>Time left</span> · {Math.floor(minutes / 1440)}d {Math.floor(minutes / 60) % 24}h {minutes % 60}m
        </time>}
      </div>
      {answered && <strong className={s.stamp} role="status">Response recorded.</strong>}
      {votes && options?.map((option, i) => {
        const percent = Math.round(100 * votes[i] / totalVotes);
        return <div key={option}>
          <div className={s.info}><span translate="no">{option}</span><b>{votes[i]} · {percent}%</b></div>
          <div className={s.bar} aria-hidden><div style={{ width: percent + "%" }} /></div>
        </div>;
      })}
      {!answered && !closed &&
        <PollForm action="respond" id={id} label={options ? "Cast vote" : "Send feedback"}>
          {options ? <div role="radiogroup" aria-labelledby={"question-" + id} className={s.stack}>
            {options.map(choice => <label translate="no" className={s.choice} key={choice}>
              <input type="radio" name="answer" required value={choice} />{choice}
            </label>)}
          </div> : <Feedback />}
        </PollForm>}
    </article>
  );
}

export default function Ballots({ polls, initialTime }: { polls: Ballot[] | null; initialTime: number }) {
  const [now, setNow] = useState(initialTime);
  const [query, search] = useState("");
  const [filter, select] = useState("All");
  const [sort, setSort] = useState("new");
  useEffect(() => {
    if (!polls?.some(item => item.deadline && !item.closed)) return;
    const timer = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 10000);
    return () => clearInterval(timer);
  }, [polls]);
  const closed = (item: Ballot) => item.closed || (item.deadline !== null && item.deadline <= now);
  const all = polls ?? [];
  const available = all.filter(item => !closed(item) && !item.answered);
  const scores = [
    ["Available polls", available.filter(item => item.options).length],
    ["Available surveys", available.filter(item => !item.options).length],
    ["Answered", all.filter(item => item.answered).length],
  ] as const;
  const visible = new Set(all.filter(item => {
    if (filter === "Closed") return closed(item);
    if (filter === "Answered") return item.answered;
    if (filter === "All") return true;
    return !closed(item) && (filter === "Polls" ? !!item.options : !item.options);
  }).filter(item => item.question.toLowerCase().includes(query.trim().toLowerCase())));
  const sorted = [...all].sort((a, b) => Number(closed(a)) - Number(closed(b)) ||
    (sort === "old" ? a.id - b.id : sort === "deadline" ?
      (a.deadline ?? Infinity) - (b.deadline ?? Infinity) : b.id - a.id));
  return (
    <div className={s.board}>
      <header className={s.hero}>
        <PollHeading />
        {polls && <dl>{scores.map(([label, count]) => <div key={label}>
          <dt>{label}</dt><dd>{String(count).padStart(2, "0")}</dd>
        </div>)}</dl>}
      </header>
      {!polls ? <p className={s.blank}>Only active members for this academic year can participate.</p> : <>
        <div className={s.filters} role="group" aria-label="Filter questions">
          {["All", "Polls", "Surveys", "Answered", "Closed"].map(label =>
            <button key={label} aria-pressed={filter === label} onClick={() => select(label)}>{label}</button>)}
        </div>
        <div className={s.tools}>
          <PixelSearch value={query} onChange={search} count={visible.size} placeholder="Search questions" />
          <Select label="Sort by" options={[{ value: "new", label: "Newest first" },
            { value: "old", label: "Oldest first" }, { value: "deadline", label: "Closing soon" }]}
            value={sort} onChange={setSort} />
        </div>
        {!!available.length && <p className={s.disclosure}>One final response per question. Your email is stored with your answer. Officers see vote totals and written feedback without email addresses. Responses are not anonymous.</p>}
        {!visible.size && <div className={s.blank} role="status">
          <PollMark />
          <h2>{all.length ? "No questions match this filter." : "No polls or surveys are open right now."}</h2>
          {all.length ? <button className={pixel.secondary} onClick={() => { select("All"); search(""); }}>Clear filters</button>
            : <p>New questions will appear here when officers open them.</p>}
        </div>}
        {sorted.map(item => <div key={item.id} hidden={!visible.has(item)}>
          <Card item={item} closed={closed(item)} now={now} />
        </div>)}
      </>}
    </div>
  );
}

function PollMark() {
  return (
    <svg aria-hidden viewBox="0 0 32 24" width="96" height="72" shapeRendering="crispEdges">
      <path fill="#060e14" d="M3 8h26v3h3v12H0V11h3z" />
      <path fill="#43895d" d="M2 13h28v8H2z" />
      <path fill="#aff5b4" d="M5 9h22v2h3v2H2v-2h3z" />
      <path fill="#09241d" d="M8 10h16v2H8zM11 15h10v4H11z" />
      <path fill="#ffdb83" d="M13 16h6v2h-6zM23 3h2V1h2v2h2v2h-2v2h-2V5h-2zM4 5h2v2H4z" />
    </svg>
  );
}
