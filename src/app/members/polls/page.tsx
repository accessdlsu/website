import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { activeMember, openPolls } from "@/lib/polls";
import pixel from "@/components/site/PixelControls.module.css";
import { PollHeading } from "@/app/members/polls/PollHeading";
import cms from "@/app/officers/OfficerCms.module.css";
import styles from "./polls.module.css";
import PollForm from "./PollForm";

export default async function MemberPolls() {
  const email = (await auth())?.user?.email;
  if (!email) redirect("/");
  const db = await getDB();
  const polls = await activeMember(db, email) ? (await openPolls(db, email)).results : null;

  return (
    <main className={cms.page}>
      <div className={`${cms.inner} ${styles.stack}`}>
        <PollHeading />
        {!polls ? <p>Only active members for this academic year can participate.</p>
          : !polls.length ? <p>No polls or surveys are open right now.</p>
          : <p className={styles.notice}>One final response per question. Your email is stored with your answer.
            Officers see vote totals and written feedback without email addresses. Responses are not anonymous.</p>}
        {polls?.map(poll => (
          <section key={poll.id} className={`${pixel.panel} ${styles.card} ${styles.stack}`}>
            <div><span className={styles.badge}>{poll.choices ? "Poll" : "Survey"}</span></div>
            <h2 id={`question-${poll.id}`}>{poll.question}</h2>
            {poll.answered ? <p role="status" className={styles.recorded}>Response recorded.</p> : (
              <PollForm action="respond" id={poll.id} label={poll.choices ? "Cast vote" : "Send feedback"}>
                {poll.choices ? (
                  <div role="radiogroup" aria-labelledby={`question-${poll.id}`} className={styles.stack}>
                    {(JSON.parse(poll.choices) as string[]).map(choice => (
                      <label className={styles.choice} key={choice}><input type="radio" name="answer" required value={choice} /> {choice}</label>
                    ))}
                  </div>
                ) : (
                  <label>Feedback (up to 2,000 characters)
                    <textarea className={pixel.input} name="answer" rows={5} maxLength={2000} required />
                  </label>
                )}
              </PollForm>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
