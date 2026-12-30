import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import ui from "./upcoming/Upcoming.module.css";
import { Terminal } from "./Terminal";
import UpcomingEventsClient, { type PublicEvent } from "./upcoming/UpcomingEventsClient";
import s from "@/app/officers/OfficerCms.module.css";

export default async function EventList({ initialCategory }: { initialCategory: string }) {
  const base = initialCategory ? "/events?category=" + encodeURIComponent(initialCategory) : "/events";
  const cutoff = "date(COALESCE(NULLIF(e.date_end, ''), e.date_start)) < date('now', '+8 hours')";
  let failed = false;
  let events: PublicEvent[] = [];
  let registeredIds: number[] = [];

  try {
    const db = await getDB();
    const { results } = await db
      .prepare(
        `SELECT e.id, e.slug, e.title, e.category, e.description, e.date_start, e.date_end,
                e.location, e.poster_url, e.registration_mode, e.external_registration_url,
                e.capacity, ${cutoff} AS past,
                COUNT(r.id) AS registration_count
           FROM events e
           LEFT JOIN event_registrations r ON r.event_id = e.id
          WHERE e.status = 'published'
          GROUP BY e.id
          ORDER BY e.date_start ASC, e.id ASC`,
      )
      .all<(typeof events)[number]>();

    events = results ?? [];

    const session = events.length ? await auth() : null;
    if (session?.user?.email) {
      const { results: regs } = await db
        .prepare("SELECT event_id FROM event_registrations WHERE email = ?")
        .bind(session.user.email)
        .all<{ event_id: number }>();
      registeredIds = (regs ?? []).map((r) => r.event_id);
    }
  } catch {
    failed = true;
  }

  return (
    <main className={ui.airport}>
      <Terminal />
      <div className={ui.concourse}>
        {failed ? (
          <p role="alert" className={s.errorBanner}>
            Couldn’t load events. <a href={base}>Try again</a>
          </p>
        ) : (
          <UpcomingEventsClient
            key={initialCategory}
            initialCategory={
              initialCategory === "workshop" || events.some((event) => event.category === initialCategory)
                ? initialCategory
                : ""
            }
            initialEvents={events}
            initialRegisteredIds={registeredIds}
          />
        )}
      </div>
    </main>
  );
}
