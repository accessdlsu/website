import { QuestIcon } from "@/components/site/QuestIcon";
import pixel from "@/components/site/PixelControls.module.css";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import s from "@/app/officers/OfficerCms.module.css";

async function safeCount(
  db: Awaited<ReturnType<typeof requireOfficerOrRedirect>>["db"],
  sql: string
) {
  try {
    const row = await db.prepare(sql).first<{ count: number }>();
    return Number(row?.count ?? 0);
  } catch {
    return (
      <span title="Count unavailable">
        <span aria-hidden>—</span>
        <span className="sr-only">Count unavailable</span>
      </span>
    );
  }
}

export default async function OfficerCmsHubPage() {
  const { officer, db } = await requireOfficerOrRedirect();
  const canAccessDatabase = officer.email.toLowerCase() === "access@dlsu.edu.ph";

  const [
    eventCount,
    registrationCount,
    linkCount,
    resourceCount,
    memberCount,
    officerCount,
    alumniCount,
  ] = await Promise.all([
    safeCount(db, "SELECT COUNT(*) AS count FROM events"),
    safeCount(db, "SELECT COUNT(*) AS count FROM event_registrations"),
    safeCount(db, "SELECT COUNT(*) AS count FROM links WHERE archived = 0"),
    safeCount(db, "SELECT COUNT(*) AS count FROM resources WHERE archived = 0"),
    safeCount(db, "SELECT COUNT(*) AS count FROM members"),
    safeCount(db, "SELECT COUNT(*) AS count FROM officers"),
    safeCount(db, "SELECT COUNT(*) AS count FROM alumni"),
  ]);

  return (
    <main className={s.page}>
      <div className={s.inner}>
        <PageHeader
          title="Officer CMS Portal"
          description={`Signed in as ${officer.name} (${officer.position}). Manage announcements, events, registrations, links, reviewers, directories, analytics, and database backups.`}
        >
          <span className={s.badge}>Officer Console</span>
        </PageHeader>

        <section className={`${pixel.panel} ${s.statsGrid}`} aria-label="Portal statistics">
          <div className={s.statCard}>
            <div className={s.statLabel}>Events</div>
            <div className={s.statValue}>{eventCount}</div>
          </div>
          <div className={s.statCard}>
            <div className={s.statLabel}>Registrations</div>
            <div className={s.statValue}>{registrationCount}</div>
          </div>
          <div className={s.statCard}>
            <div className={s.statLabel}>Active Links</div>
            <div className={s.statValue}>{linkCount}</div>
          </div>
          <div className={s.statCard}>
            <div className={s.statLabel}>Resources</div>
            <div className={s.statValue}>{resourceCount}</div>
          </div>
          <div className={s.statCard}>
            <div className={s.statLabel}>Members</div>
            <div className={s.statValue}>{memberCount}</div>
          </div>
          <div className={s.statCard}>
            <div className={s.statLabel}>Officers</div>
            <div className={s.statValue}>{officerCount}</div>
          </div>
          <div className={s.statCard}>
            <div className={s.statLabel}>Alumni</div>
            <div className={s.statValue}>{alumniCount}</div>
          </div>
        </section>

        <section className={`${pixel.panel} ${s.moduleGrid}`} aria-label="CMS modules">
          <Link href="/officers/announcements" className={s.moduleCard}>
            <QuestIcon href="/officers/announcements" />
            <h2>Announcements</h2>
            <p>Schedule event reminders and general updates for the public board. Choose which posts appear as site-wide pop-ups.</p>
            <span className={s.moduleMeta}>Live</span>
          </Link>

          <Link href="/officers/events" className={s.moduleCard}>
            <QuestIcon href="/officers/events" />
            <h2>Events & Registration</h2>
            <p>Create, edit, publish, and archive events. Manage @dlsu.edu.ph registrations and export CSV attendee lists.</p>
            <span className={s.moduleMeta}>Phase 1 · Live</span>
          </Link>

          <Link href="/officers/posts" className={s.moduleCard}>
            <QuestIcon href="/academics/projects" />
            <h2>Blog & Projects</h2>
            <p>Publish articles and showcase student projects.</p>
          </Link>
          <Link href="/officers/dp-blast" className={s.moduleCard}>
            <QuestIcon href="/officers/dp-blast" />
            <h2>DP Blast Maker</h2>
            <p>Manage campaign frames and captions.</p>
          </Link>
          <Link href="/officers/challenges" className={s.moduleCard}>
            <QuestIcon href="/events/competitions" />
            <h2>Challenges & Rewards</h2>
            <p>Run competitions and guided projects, review submissions and award badges.</p>
          </Link>
          <Link href="/officers/polls" className={s.moduleCard}>
            <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" shapeRendering="crispEdges">
              <path fill="#46bfd0" d="M3 10h18v11H3z" />
              <path fill="#123b45" d="M6 12h12v2H6zM3 19h18v2H3z" />
              <path fill="#fff1b8" d="M7 2h10v11H7z" />
              <path fill="#097353" d="M9 7h2v2h1V7h2V5h2v3h-2v2h-2v1h-1V9H9z" />
            </svg>
            <h2>Surveys & Voting</h2>
            <p>Collect member feedback, open ballots and review responses.</p>
          </Link>

          <Link href="/officers/link-shortener" className={s.moduleCard}>
            <QuestIcon href="/officers/link-shortener" />
            <h2>Link Shortener</h2>
            <p>Create and manage custom short URLs, expiration dates, click stats, and archived links.</p>
            <span className={s.moduleMeta}>Live</span>
          </Link>

          <Link href="/officers/resources" className={s.moduleCard}>
            <QuestIcon href="/officers/resources" />
            <h2>Reviewers & Resources</h2>
            <p>Organize course reviewers, textbooks, tutorials, code examples, and Google Drive links.</p>
            <span className={s.moduleMeta}>Phase 2 · Live</span>
          </Link>

          <Link href="/officers/members" className={s.moduleCard}>
            <QuestIcon href="/officers/members" />
            <h2>Members, Officers & Alumni</h2>
            <p>Manage member rosters, officer board positions, and the alumni network directory with CSV export.</p>
            <span className={s.moduleMeta}>Phase 2 · Live</span>
          </Link>

          <Link href="/officers/analytics" className={s.moduleCard}>
            <QuestIcon href="/officers/analytics" />
            <h2>Analytics Dashboard</h2>
            <p>View live KPIs, top short links by clicks, recent event registrations, and directory breakdowns.</p>
            <span className={s.moduleMeta}>Phase 3 · Live</span>
          </Link>

          {canAccessDatabase && (
            <Link href="/officers/database" className={s.moduleCard}>
              <QuestIcon href="/officers/database" />
              <h2>Database Center</h2>
              <p>Inspect D1 table schemas, row counts, and download full JSON backups of CMS data.</p>
              <span className={s.moduleMeta}>Phase 3 · Restricted</span>
            </Link>
          )}
        </section>
      </div>
    </main>
  );
}
