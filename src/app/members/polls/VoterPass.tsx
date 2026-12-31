"use client";

import s from "./VoterPass.module.css";

export type StampInk = "green" | "gold" | "blue" | "plum";

type VoterPassProps = {
  answeredCount: number;
  answeredPolls: number;
  answeredSurveys: number;
  answeredWithDeadline: number;
  availableCount: number;
  totalCount: number;
  foundAce: boolean;
  ink: StampInk;
  onInkChange: (ink: StampInk) => void;
};

const RANKS = [
  { min: 0, title: "First-Time Voter", next: 1 },
  { min: 1, title: "Ballot Caster", next: 3 },
  { min: 3, title: "Hall Regular", next: 6 },
  { min: 6, title: "Voice of CpE", next: 10 },
  { min: 10, title: "Civic Legend", next: null },
] as const;

export const STAMP_INKS: ReadonlyArray<{ id: StampInk; label: string; min: number; color: string }> = [
  { id: "green", label: "ACCESS Green", min: 0, color: "#8ff1bf" },
  { id: "gold", label: "Lasallian Gold", min: 1, color: "#ffda7b" },
  { id: "blue", label: "Blueprint Blue", min: 3, color: "#86d9ff" },
  { id: "plum", label: "Arcade Plum", min: 6, color: "#d9b5ff" },
];

export function getRank(count: number) {
  let current: (typeof RANKS)[number] = RANKS[0];
  for (const rank of RANKS) {
    if (count >= rank.min) current = rank;
  }
  return current;
}

export function VoterPass({
  answeredCount,
  answeredPolls,
  answeredSurveys,
  answeredWithDeadline,
  availableCount,
  totalCount,
  foundAce,
  ink,
  onInkChange,
}: VoterPassProps) {
  const rank = getRank(answeredCount);
  const progressMax = rank.next ? rank.next - rank.min : 1;
  const progressValue = rank.next ? Math.min(answeredCount - rank.min, progressMax) : 1;
  const pct = Math.round((progressValue / progressMax) * 100);

  const stamps = [
    { name: "First Ballot", earned: answeredPolls >= 1, hint: "1 poll" },
    { name: "Thoughtful Voice", earned: answeredSurveys >= 1, hint: "1 survey" },
    { name: "Clean Sweep", earned: totalCount > 0 && availableCount === 0, hint: "0 open left" },
    { name: "Beat the Clock", earned: answeredWithDeadline >= 1, hint: "Timed vote" },
    { name: "Hidden Ace", earned: foundAce, hint: "Booth secret" },
  ];
  const earnedCount = stamps.filter(st => st.earned).length;

  return (
    <details className={s.pass}>
      <summary>
        <svg aria-hidden width="26" height="26" viewBox="0 0 13 13" shapeRendering="crispEdges">
          <rect x="0" y="0" width="13" height="13" fill="#ffda7b" />
          <rect x="1" y="1" width="11" height="11" fill="#112235" />
          <rect x="3" y="3" width="7" height="7" fill="#8ff1bf" />
          <path fill="#112235" d="M4 6h1v1h1V6h1V5h1v2H7v1H5V7H4z" />
        </svg>
        <strong>Voter Pass</strong>
        <span className={s.summaryMeta}>
          <span>{rank.title}</span>
          <span className={s.stampCount}>{earnedCount}/5 stamps</span>
        </span>
      </summary>
      <div className={s.pages}>
        <section>
          <h3>Civic Rank</h3>
          <div className={s.rankCard}>
            <strong className={s.rankTitle}>{rank.title}</strong>
            <span className={s.rankSub}>
              {rank.next
                ? `${answeredCount} / ${rank.next} ballots to next rank`
                : `${answeredCount} ballots cast · Max rank`}
            </span>
            <div className={s.meter} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div style={{ width: pct + "%" }} />
            </div>
          </div>
        </section>

        <section>
          <h3>Milestone Stamps</h3>
          <ul className={s.stamps}>
            {stamps.map(({ name, earned, hint }) => (
              <li key={name} data-earned={earned}>
                <span className={s.seal} aria-hidden>{earned ? "★" : "☆"}</span>
                <strong>{name}</strong>
                <small>{earned ? "Earned" : hint}</small>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3>Stub Stamp Ink</h3>
          <div className={s.inks}>
            {STAMP_INKS.map(({ id, label, min, color }) => {
              const unlocked = answeredCount >= min;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={!unlocked}
                  aria-pressed={ink === id}
                  onClick={() => onInkChange(id)}
                >
                  <span className={s.swatch} style={{ background: color }} aria-hidden />
                  <span>
                    {label}
                    <small>{unlocked ? (ink === id ? "Active" : "Unlocked") : `${min} ballots`}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </details>
  );
}
