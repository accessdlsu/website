import { QuestIcon } from "@/components/site/QuestIcon";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { aceNames } from "@/components/site/Ace";
import { Arena } from "./Arena";
import { awardsSql, rankings, type Award } from "./rankings";
import { Camp, Crest } from "./Relics";
import a from "./Arena.module.css";

import { Action, SignIn } from "./Actions";
import pixel from "@/components/site/PixelControls.module.css";
import s from "./Challenges.module.css";

export const metadata = { title: "King of the Hill | ACCESS Competitions & Challenges" };

export default async function CompetitionsPage() {
  const email = (await auth())?.user?.email;
  const db = await getDB();
  const { results } = await db.prepare(`SELECT c.id, c.title, c.instructions, c.steps, c.points,
    c.badge, c.closed, s.id AS submission, s.status FROM challenges c
    LEFT JOIN challenge_submissions s ON s.challenge_id = c.id AND s.email = ?
    WHERE c.closed = 0 OR s.id IS NOT NULL ORDER BY c.closed, c.id DESC`)
    .bind(email || null).all<{
      id: number; title: string; instructions: string; steps: string | null; points: number;
      badge: string; closed: number; submission: string | null; status: string | null;
    }>();
  const awards = await db.prepare(awardsSql).all<Award>();
  return (
    <main className={a.page}>
      <Arena data={rankings(awards.results, email, aceNames.length)} signedIn={!!email} />
      <section id="quests" className={a.forest}>
        <div className={a.wrap}>
          <Crest kind="scroll" />
          <h2>Quest board</h2>
          <p>Complete a challenge and submit your work. Officer approval earns you a skill badge, points and a certificate.</p>
          <Camp />
          <div className={`${s.board} ${a.outpost}`}>
            {!email && <SignIn />}
            {!results.length && <div className={a.notice}>
              <span aria-hidden="true" className={a.pin} />
              <p>No open challenges yet.</p>
              <svg aria-hidden="true" viewBox="0 0 32 32" shapeRendering="crispEdges">
                <path fill="#8d392c" d="M5 4h6V1h11v3h5v5h4v13h-3v5h-6v4H10v-3H5v-5H1V10h4z"/>
                <circle cx="16" cy="15" r="12" fill="#d35937"/>
                <circle cx="16" cy="15" r="9" stroke="#ffad61" strokeWidth="1.5" fill="#a9432b"/>
                <path fill="#ffd27e" d="M8 19l6-10 4 6 3-3 4 7z"/>
              </svg>
            </div>}
            {results.map(c => (
              <article className={a.quest} data-boss={c.points >= 500} key={c.id}>
                <span className={a.label}>{c.points >= 500 ? "Boss" : c.points >= 200 ? "Expert" : c.points >= 100 ? "Intermediate" : "Beginner"} · {c.steps ? "Guided project" : "Competition"}{c.closed ? " · Closed" : ""}</span>
                <h3>{c.title}</h3>
                <p>{c.instructions}</p>
                {c.steps && <ol>{c.steps.split("\n").map((step, i) => <li key={i}>{step}</li>)}</ol>}
                <strong className={s.reward}><QuestIcon href="/events/competitions" />{c.status === "approved" ? "★ Earned" : "Reward"} · {c.badge} · {c.points} pts</strong>
                {c.status === "approved" && <Link className={pixel.primary} prefetch={false} href={`/events/competitions/certificate/${c.submission}`}>
                  View completion certificate
                </Link>}
                {c.status === "pending" && <p>Awaiting officer review</p>}
                {c.status === "returned" && <p>Evidence returned.{!c.closed && " Check the requirements and try again."}</p>}
                {email && !c.closed && (!c.status || c.status === "returned") &&
                  <Action action="submit" id={c.id} label="Submit evidence">
                    <label>Evidence (text or a link accessible to ACCESS officers)
                      <textarea className={pixel.input} name="evidence" required maxLength={2000} />
                    </label>
                  </Action>}
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
