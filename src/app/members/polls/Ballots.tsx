"use client";

import { useEffect, useRef, useState } from "react";
import { Select } from "@accessdlsu/ui";
import { PixelSearch } from "@/components/site/PixelSearch";
import pixel from "@/components/site/PixelControls.module.css";
import type { Ballot } from "@/lib/polls";
import { VotingHall } from "./VotingHall";
import { STAMP_INKS, VoterPass, type StampInk } from "./VoterPass";
import PollForm from "./PollForm";
import s from "./polls.module.css";

function Feedback() {
  const [length, setLength] = useState(0);
  const tier = length === 0 ? "Ready to write"
    : length < 80 ? "Quick note"
    : length < 260 ? "Detailed feedback"
    : "Deep dive";
  return (
    <label className={s.slipField}>
      <span className={s.slipLabel}>
        <span>Suggestion slip (up to 2,000 characters)</span>
        <span className={s.signalTier} data-level={length === 0 ? 0 : length < 80 ? 1 : length < 260 ? 2 : 3}>
          {tier}
        </span>
      </span>
      <textarea className={pixel.input} name="answer" rows={4} maxLength={2000} required
        onChange={event => setLength(event.target.value.length)} />
      <span className={s.progress}>
        <progress aria-label="Characters used" max={2000} value={length} />
        <span>{length} / 2,000</span>
      </span>
    </label>
  );
}

function Card({
  item,
  closed,
  now,
  ink,
  onVoted,
}: {
  item: Ballot;
  closed: boolean;
  now: number;
  ink: StampInk;
  onVoted: () => void;
}) {
  const { id, options, answered, deadline, votes } = item;
  const minutes = deadline ? Math.ceil((deadline - now) / 60) : 0;
  const totalVotes = votes?.reduce((sum, n) => sum + n, 0) || 1;
  const maxVotes = votes ? Math.max(...votes) : 0;
  const serial = "#" + String(id).padStart(3, "0");

  return (
    <article className={s.ticket} data-state={closed ? "closed" : answered ? "done" : options ? "vote" : "write"}>
      <header>
        <svg aria-hidden width="32" height="32" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges">
          <path fillRule="evenodd" d={options
            ? "M3 1h10v6h2v2h1v6H0V9h1V7h2zM5 3v5h6V3zM2 10v3h12v-3zM6 5h1v1h1V5h1V4h1v2H9v1H7V6H6z"
            : "M2 2h4V0h4v2h4v14H2zM4 4v10h8V4zM5 6h6v2H5zm0 4h5v2H5z"} />
        </svg>
        <span>{options ? "Poll" : "Survey"}</span>
        <code>{serial}</code>
        {closed && <span>Closed</span>}
      </header>
      <h2 translate="no" id={"question-" + id}>{item.question}</h2>
      <div className={s.info}>
        <span>{item.total} <span>responses</span></span>
        {!closed && deadline && <time dateTime={new Date(deadline * 1000).toISOString()}>
          <span>Time left</span> · {Math.floor(minutes / 1440)}d {Math.floor(minutes / 60) % 24}h {minutes % 60}m
        </time>}
      </div>
      {answered && (
        <div className={s.stub} data-ink={ink} role="status">
          <span className={s.stubSeal} aria-hidden>★</span>
          <span className={s.stubCopy}>
            <strong>{options ? "I VOTED · RECORDED" : "SEALED & DELIVERED"}</strong>
            <small>Voter receipt {serial}</small>
          </span>
        </div>
      )}
      {votes && options?.map((option, i) => {
        const percent = Math.round(100 * votes[i] / totalVotes);
        const leading = votes[i] > 0 && votes[i] === maxVotes;
        return (
          <div key={option}>
            <div className={s.info}>
              <span translate="no">{option}</span>
              <span className={s.tally}>
                {leading && <span className={s.leader}>★ Leading</span>}
                <b>{votes[i]} · {percent}%</b>
              </span>
            </div>
            <div className={s.bar} aria-hidden><div style={{ width: percent + "%" }} /></div>
          </div>
        );
      })}
      {!answered && !closed && (
        <PollForm action="respond" id={id} label={options ? "Cast vote" : "Send feedback"} onSuccess={onVoted}>
          {options ? (
            <div role="radiogroup" aria-labelledby={"question-" + id} className={s.stack}>
              {options.map(choice => (
                <label translate="no" className={s.choice} key={choice}>
                  <input type="radio" name="answer" required value={choice} />
                  <span className={s.punchBox} aria-hidden />
                  <span>{choice}</span>
                </label>
              ))}
            </div>
          ) : <Feedback />}
        </PollForm>
      )}
    </article>
  );
}

export default function Ballots({
  polls,
  account,
  initialTime,
}: {
  polls: Ballot[] | null;
  account: string;
  initialTime: number;
}) {
  const [now, setNow] = useState(initialTime);
  const [query, search] = useState("");
  const [filter, select] = useState("All");
  const [sort, setSort] = useState("new");
  const [foundAce, setFoundAce] = useState(false);
  const [ink, setInk] = useState<StampInk>("green");
  const [celebrating, setCelebrating] = useState(false);
  const cheerTimer = useRef<number>(0);

  const aceKey = "access:polls:ace:" + account;
  const inkKey = "access:polls:ink:" + account;
  const all = polls ?? [];
  const answeredItems = all.filter(item => item.answered);
  const answeredCount = answeredItems.length;

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        setFoundAce(localStorage.getItem(aceKey) === "found");
        const savedInk = localStorage.getItem(inkKey);
        const valid = STAMP_INKS.find(entry => entry.id === savedInk && answeredCount >= entry.min);
        if (valid) setInk(valid.id);
      } catch { /* Memory only. */ }
    });
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(cheerTimer.current);
    };
  }, [aceKey, inkKey, answeredCount]);

  useEffect(() => {
    if (!polls?.some(item => item.deadline && !item.closed)) return;
    const timer = setInterval(() => setNow(Math.floor(Date.now() / 1000)), 10000);
    return () => clearInterval(timer);
  }, [polls]);

  function celebrate() {
    setCelebrating(true);
    window.clearTimeout(cheerTimer.current);
    cheerTimer.current = window.setTimeout(() => setCelebrating(false), 3500);
  }

  function handleFindAce() {
    setFoundAce(true);
    celebrate();
    try { localStorage.setItem(aceKey, "found"); } catch { /* Memory only. */ }
  }

  function handleInkChange(next: StampInk) {
    setInk(next);
    try { localStorage.setItem(inkKey, next); } catch { /* Memory only. */ }
  }

  const closed = (item: Ballot) => item.closed || (item.deadline !== null && item.deadline <= now);
  const available = all.filter(item => !closed(item) && !item.answered);
  const availablePolls = available.filter(item => item.options).length;
  const availableSurveys = available.filter(item => !item.options).length;
  const answeredPolls = answeredItems.filter(item => item.options).length;
  const answeredSurveys = answeredItems.filter(item => !item.options).length;
  const answeredWithDeadline = answeredItems.filter(item => item.deadline !== null).length;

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
      <VotingHall
        availablePolls={availablePolls}
        availableSurveys={availableSurveys}
        answeredCount={answeredCount}
        totalCount={all.length}
        celebrating={celebrating}
        foundAce={foundAce}
        onFindAce={handleFindAce}
        hasAccess={polls !== null}
      />
      {!polls ? <p className={s.blank}>Only active members for this academic year can participate.</p> : <>
        <VoterPass
          answeredCount={answeredCount}
          answeredPolls={answeredPolls}
          answeredSurveys={answeredSurveys}
          answeredWithDeadline={answeredWithDeadline}
          availableCount={available.length}
          totalCount={all.length}
          foundAce={foundAce}
          ink={ink}
          onInkChange={handleInkChange}
        />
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
          <Card item={item} closed={closed(item)} now={now} ink={ink} onVoted={celebrate} />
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
