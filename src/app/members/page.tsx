import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { member, updateWorkspace } from "./actions";
import pixel from "@/components/site/PixelControls.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import s from "./workspace.module.css";

export const metadata = { title: "My dashboard | ACCESS", robots: { index: false } };

const links = [
  ["Community", "/members/community", "/members/alumni"],
  ["Polls & surveys", "/members/polls", "/members/polls"],
  ["Open source", "/members/contributions", "/academics/projects"],
  ["Challenges & rewards", "/events/competitions"],
  ["Peer tutoring", "/academics/mentorship"],
  ["Ace & mock exams", "/academics/ace", "/academics/tutorials"],
  ["Study resources", "/academics/resources"],
  ["Announcements", "/announcements"],
];

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { email, name, db } = await member();
  const { saved, error } = await searchParams;
  const [profile, tasks, awards, events] = await Promise.all([
    db
      .prepare("SELECT display_name,program,bio,listed FROM member_profiles WHERE email=?")
      .bind(email)
      .first<{ display_name: string; program: string; bio: string; listed: number }>(),
    db
      .prepare("SELECT id,course,title,due,done FROM study_tasks WHERE email=? ORDER BY done,due,id")
      .bind(email)
      .all<{ id: number; course: string; title: string; due: string; done: number }>(),
    db
      .prepare(
        `SELECT c.badge, c.points, s.id FROM challenges c JOIN challenge_submissions s
      ON s.challenge_id=c.id WHERE s.email=? AND s.status='approved' ORDER BY s.reviewed_at DESC`,
      )
      .bind(email)
      .all<{ badge: string; points: number; id: string }>(),
    db
      .prepare(
        `SELECT e.title,e.date_start FROM events e JOIN event_registrations r ON e.id=r.event_id
      WHERE lower(r.email)=? AND e.status='published' AND date(COALESCE(NULLIF(e.date_end,''),e.date_start)) >= date('now','+8 hours')
      ORDER BY e.date_start`,
      )
      .bind(email)
      .all<{ title: string; date_start: string }>(),
  ]);
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Manila" }).format();
  const pending = tasks.results.filter((task) => !task.done);
  const overdue = pending.filter((task) => task.due < today);
  const points = awards.results.reduce((total, award) => total + award.points, 0);
  return (
    <main className={s.page}>
      <PageHeader centered={false}
        title={`Welcome, ${profile?.display_name ?? name}`}
      />
      <nav aria-label="Dashboard" className={s.stats}>
        <a href="#planner"><strong>{pending.length}</strong>open tasks</a>
        <a href="#planner" data-late={overdue.length > 0}><strong>{overdue.length}</strong>overdue</a>
        <a href="#events"><strong>{events.results.length}</strong>upcoming registrations</a>
        <a href="#rewards"><strong>{points}</strong>points earned</a>
        <a href="#profile"><QuestIcon href="/members/officers" />My profile</a>
        <Link href="/members/directory"><QuestIcon href="/members/directory" />Member directory</Link>
      </nav>
      {error && (
        <p role="alert">
          {error === "invalid" ? "Check the fields and try again." : "Unable to save changes. Try again."}
        </p>
      )}
      <nav aria-label="Member tools" className={s.links}>
        {links.map(([label, path, icon]) => (
          <Link key={path} href={path}>
            <QuestIcon href={icon ?? path} />{label}
          </Link>
        ))}
      </nav>
      <div className={s.grid}>
        <section className={pixel.panel} id="planner">
          <h2><QuestIcon href="/academics/resources" />Academic planner</h2>
          <p>Private to you. Due dates follow Manila time.</p>
          {saved && saved !== "profile" && <p role="status">Planner updated.</p>}
          <form action={updateWorkspace} className={s.add}>
            <label>
              Course
              <input className={pixel.input} required name="course" maxLength={30} />
            </label>
            <label>
              Task or exam
              <input className={pixel.input} required name="title" maxLength={150} />
            </label>
            <label>
              Due date
              <input className={pixel.input} required type="date" name="due" defaultValue={today} />
            </label>
            <button className={pixel.primary} name="action" value="add">
              Add task
            </button>
          </form>
          {!tasks.results.length && <p className={s.empty}>No tasks yet.</p>}
          {tasks.results.map((t) => (
            <article key={t.id} data-late={!t.done && t.due < today}>
              <div className={s.meta}>
                {t.course} · {t.done ? "Completed" : t.due < today ? "Overdue" : "Due"} · <time>{t.due}</time>
              </div>
              <h3 translate="no">{t.title}</h3>
              <form action={updateWorkspace} className={s.row}>
                <input type="hidden" name="id" value={t.id} />
                <button className={pixel.secondary} name="action" value={t.done ? "reopen" : "complete"}>
                  {t.done ? "Reopen" : "Complete"}
                </button>
                {Boolean(t.done) && (
                  <button className={pixel.danger} name="action" value="delete">
                    Delete completed task
                  </button>
                )}
              </form>
            </article>
          ))}
        </section>
        <div className={s.stack}>
          <section className={pixel.panel} id="events">
            <h2><QuestIcon href="/events" />My events</h2>
            {events.results.length ? (
              events.results.map((event, i) => (
                <p key={i} className={s.event}>
                  <time>{event.date_start.slice(0, 10)}</time> <span translate="no">{event.title}</span>
                </p>
              ))
            ) : (
              <p className={s.empty}>No upcoming registrations.</p>
            )}
            <Link href="/events">View events and tickets</Link>
          </section>
          <section className={pixel.panel} id="rewards">
            <h2><QuestIcon href="/events/competitions" />Skills & rewards</h2>
            <p className={s.score}><strong>{points}</strong> points earned</p>
            {awards.results.map((award) => (
              <p key={award.id} className={s.award}>
                <Link prefetch={false} href={`/events/competitions/certificate/${award.id}`}>
                  {award.badge} · {award.points} points
                </Link>
              </p>
            ))}
            <Link href="/events/competitions">Browse challenges</Link>
          </section>
          <section className={pixel.panel} id="profile">
            <h2><QuestIcon href="/members/officers" />My profile</h2>
            <p>{email}</p>
            {saved === "profile" && <p role="status">Profile saved.</p>}
            <form action={updateWorkspace}>
              <label>
                Display name
                <input className={pixel.input}
                  required
                  name="name"
                  maxLength={60}
                  defaultValue={profile?.display_name ?? name.slice(0, 60)}
                />
              </label>
              <label>
                Program and year
                <input className={pixel.input} name="program" maxLength={80} defaultValue={profile?.program} />
              </label>
              <label>
                About me
                <textarea className={pixel.input} name="bio" maxLength={500} rows={4} defaultValue={profile?.bio} />
              </label>
              <label>
                <input type="checkbox" name="listed" defaultChecked={!!profile?.listed} /> Share my program and bio with signed-in DLSU users on my <Link href="/members/directory">directory card</Link>.
                ACCESS manages membership and the name on the card.
              </label>
              <button className={pixel.primary} name="action" value="profile">
                Save profile
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
