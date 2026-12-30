import { QuestIcon } from "@/components/site/QuestIcon";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import cms from "@/app/officers/OfficerCms.module.css";
import { Action, SignIn } from "./Actions";
import pixel from "@/components/site/PixelControls.module.css";
import s from "./Challenges.module.css";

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
  const points = results.reduce((total, c) => total + (c.status === "approved" ? c.points : 0), 0);

  return (
    <main className={cms.page}>
      <div className={cms.inner}>
        <PageHeader title="Competitions & challenges"
          description="Complete a challenge and submit your work. Officer approval earns you a skill badge, points and a certificate.">
          <span className={cms.badge}>{email ? `Your points · ${points}` : "ACCESS challenges"}</span>
        </PageHeader>
        <div className={s.board}>
          {!email && <SignIn />}
          {!results.length && <p>No open challenges yet.</p>}
          {results.map(c => (
            <article className={pixel.panel} key={c.id}>
              <span className={cms.badge}>{c.steps ? "Guided project" : "Competition"}{c.closed ? " · Closed" : ""}</span>
              <h2>{c.title}</h2>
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
    </main>
  );
}
