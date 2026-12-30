import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { ComingSoonStage } from "@/components/site/ComingSoonStage";
import UpcomingEventsClient, { type PublicEvent } from "./UpcomingEventsClient";
import s from "@/app/officers/OfficerCms.module.css";

export default async function UpcomingEventsPage() {
  let events: PublicEvent[] = [];
  let registeredIds: number[] = [];

  try {
    const db = await getDB();
    const { results } = await db
      .prepare(
        `SELECT e.id, e.slug, e.title, e.category, e.description, e.date_start, e.date_end,
                e.location, e.poster_url, e.registration_mode, e.external_registration_url,
                e.capacity,
                COUNT(r.id) AS registration_count
           FROM events e
           LEFT JOIN event_registrations r ON r.event_id = e.id
          WHERE e.status = 'published'
            AND e.date_start >= datetime('now', '-1 day')
          GROUP BY e.id
          ORDER BY e.date_start ASC`
      )
      .all<PublicEvent>();

    events = results ?? [];

    const session = await auth();
    if (session?.user?.email && events.length > 0) {
      const { results: regs } = await db
        .prepare("SELECT event_id FROM event_registrations WHERE email = ?")
        .bind(session.user.email)
        .all<{ event_id: number }>();
      registeredIds = (regs ?? []).map((r) => r.event_id);
    }
  } catch {
    // Migration 005 may not be applied yet — fall back cleanly to ComingSoonStage.
    events = [];
  }

  if (events.length === 0) {
    return (
      <ComingSoonStage
        variant="upcoming-events"
        title="Upcoming Events"
        description="Check out our upcoming workshops, seminars, and networking events."
        emptyTitle="No upcoming events listed"
        emptyDescription="There are no upcoming event listings on this page yet. Check the 21st archives for recent highlights."
        primaryHref="/about-us/21st-archives"
        primaryLabel="21st archives"
        secondaryHref="/"
        secondaryLabel="Return home"
      />
    );
  }

  return (
    <main className={s.page}>
      <div className={s.inner}>
        <PageHeader
          title="Upcoming Events"
          description="Register with your @dlsu.edu.ph account for upcoming ACCESS workshops, seminars, and assemblies."
        >
          <span className={s.badge}>Live Schedule</span>
        </PageHeader>

        <UpcomingEventsClient initialEvents={events} initialRegisteredIds={registeredIds} />
      </div>
    </main>
  );
}
