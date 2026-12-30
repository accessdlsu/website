import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import s from "@/app/officers/OfficerCms.module.css";

async function safeCount(db: Awaited<ReturnType<typeof requireOfficerOrRedirect>>["db"], sql: string) {
  try {
    const row = await db.prepare(sql).first<{ count: number }>();
    return Number(row?.count ?? 0);
  } catch {
    return 0;
  }
}

export default async function OfficerCmsHubPage() {
  const { officer, db } = await requireOfficerOrRedirect();

  const [eventCount, registrationCount, linkCount, officerCount] = await Promise.all([
    safeCount(db, "SELECT COUNT(*) AS count FROM events"),
    safeCount(db, "SELECT COUNT(*) AS count FROM event_registrations"),
    safeCount(db, "SELECT COUNT(*) AS count FROM links WHERE archived = 0"),
    safeCount(db, "SELECT COUNT(*) AS count FROM officers"),
  ]);

  return (
    <main className={s.page}>
      <div className={s.inner}>
        <PageHeader
          title="Officer CMS Portal"
          description={`Signed in as ${officer.name} (${officer.position}). Manage events, registrations, links, reviewers, and directories.`}
        >
          <span className={s.badge}>Officer Console</span>
        </PageHeader>

        <section className={s.statsGrid} aria-label="Portal statistics">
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
            <div className={s.statLabel}>Officers</div>
            <div className={s.statValue}>{officerCount}</div>
          </div>
        </section>

        <section className={s.moduleGrid} aria-label="CMS modules">
          <Link href="/officers/events" className={s.moduleCard}>
            <h2>Events & Registration</h2>
            <p>Create, edit, publish, and archive events. Manage @dlsu.edu.ph registrations and export CSV attendee lists.</p>
            <span className={s.moduleMeta}>Phase 1 · Live</span>
          </Link>

          <Link href="/officers/link-shortener" className={s.moduleCard}>
            <h2>Link Shortener</h2>
            <p>Create and manage custom short URLs, expiration dates, click stats, and archived links.</p>
            <span className={s.moduleMeta}>Live</span>
          </Link>

          <Link href="/officers/resources" className={s.moduleCard}>
            <h2>Reviewers & Resources</h2>
            <p>Organize course reviewers, Google Drive folders, and resource uploads for students.</p>
            <span className={s.moduleMeta}>Phase 2 · Next</span>
          </Link>

          <Link href="/officers/members" className={s.moduleCard}>
            <h2>Members, Officers & Alumni</h2>
            <p>Manage member rosters, officer board positions, and the alumni network directory.</p>
            <span className={s.moduleMeta}>Phase 2 · Next</span>
          </Link>
        </section>
      </div>
    </main>
  );
}
