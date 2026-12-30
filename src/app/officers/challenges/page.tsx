import { QuestIcon } from "@/components/site/QuestIcon";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import { Action, CreateChallenge } from "@/app/events/competitions/Actions";
import pixel from "@/components/site/PixelControls.module.css";
import s from "@/app/events/competitions/Challenges.module.css";
import cms from "../OfficerCms.module.css";

export default async function ChallengesPage() {
  const { db, officer } = await requireOfficerOrRedirect();
  const { results: open } = await db.prepare("SELECT id, title FROM challenges WHERE closed = 0 ORDER BY id DESC")
    .all<{ id: number; title: string }>();
  const { results: pending } = await db.prepare(`SELECT s.id, s.email, s.evidence, c.title,
    c.instructions, c.steps, c.points, c.badge FROM challenge_submissions s
    JOIN challenges c ON c.id = s.challenge_id WHERE s.status = 'pending' ORDER BY s.submitted_at`)
    .all<{ id: string; email: string; evidence: string; title: string; instructions: string;
      steps: string | null; points: number; badge: string }>();

  return (
    <main className={cms.page}>
      <div className={cms.inner}>
        <div className={s.board}>
          <span className={cms.badge}>Officer console</span>
          <h1 className={s.heading}><QuestIcon href="/events/competitions" />Challenges</h1>
          <details className={pixel.panel}><summary>Publish a competition or guided project</summary><CreateChallenge /></details>
          <details className={pixel.panel}>
            <summary>Open challenges ({open.length})</summary>
            {!open.length && <p>No open challenges yet.</p>}
            {open.map(c => <article className={pixel.panel} key={c.id}>
              <h2>#{c.id} · {c.title}</h2>
              <Action action="close" id={c.id} label="Close submissions" />
            </article>)}
          </details>
          <h2>Pending reviews ({pending.length})</h2>
          {!pending.length && <p>No submissions awaiting review.</p>}
          {pending.map(row => (
            <article className={pixel.panel} key={row.id}>
              <h2>{row.title}</h2>
              <details><summary>Requirements</summary><p>{row.instructions}</p><p>{row.steps}</p></details>
              <strong>{row.email}</strong>
              <blockquote>{row.evidence}</blockquote>
              {row.email === officer.email.toLowerCase() ? <p>Another officer must review your submission.</p> :
                <div className={s.buttons}>
                  <Action action="approve" id={row.id} label={`Award ${row.badge} + ${row.points} pts`} />
                  <Action action="return" id={row.id} label="Return evidence" />
                </div>}
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
