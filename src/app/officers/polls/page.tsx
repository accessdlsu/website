import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import { hasPollSettings, officerPolls, resultsFor, validId } from "@/lib/polls";
import PollForm from "@/app/members/polls/PollForm";
import styles from "@/app/members/polls/polls.module.css";
import pixel from "@/components/site/PixelControls.module.css";
import { PollHeading } from "@/app/members/polls/PollHeading";
import cms from "../OfficerCms.module.css";

type Query = { poll?: string | string[]; before?: string | string[] };

export default async function OfficerPolls({ searchParams }: { searchParams: Promise<Query> }) {
  const { db } = await requireOfficerOrRedirect();
  const { poll, before } = await searchParams;
  const settings = await hasPollSettings(db);
  const polls = (await officerPolls(db)).results;
  const selected = polls.find(item => String(item.id) === poll);
  const cursor = before === undefined ? Number.MAX_SAFE_INTEGER : Number(before);
  if ((poll !== undefined && !selected) || (before !== undefined &&
    (!selected || selected.choices || !validId(cursor) || String(cursor) !== before))) notFound();
  const rows = selected ? await resultsFor(db, selected, cursor) : [];
  const last = rows[24];

  return (
    <main className={cms.page}>
      <div className={`${cms.inner} ${styles.stack}`}>
        <PollHeading />
        {selected ? (
          <>
            <Link href="/officers/polls">← All polls &amp; surveys</Link>
            <h2 translate="no">{selected.question}</h2>
            <p className={styles.badge}>Officer results · {selected.total} responses</p>
            {!rows.length && <p>No feedback yet.</p>}
            {rows.slice(0, 25).map(row => typeof row === "string"
              ? <p key={row} className={styles.result}>{row}</p>
              : <p key={row.id} className={styles.result}>{row.answer}</p>)}
            {rows.length > 25 && typeof last === "object" &&
              <Link href={`?poll=${selected.id}&before=${last.id}`}>Older feedback →</Link>}
          </>
        ) : (
          <>
            <p className={styles.notice}>Drafts stay private until opened. Closing is final. Written responses are linked to member emails in the database.</p>
            {["poll", "survey"].map(kind => (
              <details key={kind} className={`${pixel.panel} ${styles.card}`}>
                <summary>New {kind}</summary>
                <PollForm action="create" label="Create draft">
                  <label>Question
                    <input className={pixel.input} name="question" required maxLength={300} />
                  </label>
                  {kind === "poll" ? (
                    <label>Choices (2–10, one per line, up to 100 characters each)
                      <textarea className={pixel.input} name="choices" rows={5} required maxLength={1010} />
                    </label>
                  ) : <p>Members can write up to 2,000 characters.</p>}
                  {settings && <>
                    <label>Optional deadline (Manila time)
                      <input className={pixel.input} type="datetime-local" name="deadline" />
                    </label>
                    {kind === "poll" && <label><input type="checkbox" name="share" /> Share vote totals with members after they vote</label>}
                  </>}
                </PollForm>
              </details>
            ))}
            {!polls.length && <p>No polls or surveys yet.</p>}
            {polls.map(item => (
              <section key={item.id} className={`${pixel.panel} ${styles.card} ${styles.stack}`}>
                <div><span className={styles.badge}>{item.choices ? "Poll" : "Survey"} · {item.status}</span></div>
                <h2 translate="no">{item.question}</h2>
                {!!item.closes_at && <p>Deadline · {new Date(item.closes_at * 1000).toLocaleString("en-PH", { timeZone: "Asia/Manila" })} PHT</p>}
                {!!item.share_results && <p>Voters can see totals after voting.</p>}
                {item.choices && <ul className={styles.options}>{(JSON.parse(item.choices) as string[]).map(choice => <li key={choice}>{choice}</li>)}</ul>}
                {item.status !== "draft" &&
                  <Link href={`?poll=${item.id}`}>Private results ({item.total})</Link>}
                {item.status === "draft" && <PollForm action="open" id={item.id} label="Open to members" />}
                {item.status === "open" && <PollForm action="close" id={item.id} label="Close permanently" />}
              </section>
            ))}
          </>
        )}
      </div>
    </main>
  );
}
