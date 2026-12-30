import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import Link from "next/link";
import pixel from "@/components/site/PixelControls.module.css";
import UpcomingEventsClient, { type PublicEvent } from "./upcoming/UpcomingEventsClient";
import s from "@/app/officers/OfficerCms.module.css";

export default async function EventList({ view }: { view: "upcoming" | "past" | "workshops" }) {
  const past = view === "past";
  const workshops = view === "workshops";
  const title = past ? "Past Events" : workshops ? "Workshops" : "Upcoming Events";
  let failed = false;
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
            AND date(COALESCE(NULLIF(e.date_end, ''), e.date_start)) ${past ? "<" : ">="} date('now', '+8 hours')
            ${workshops ? "AND e.category = 'workshop'" : ""}
          GROUP BY e.id
          ORDER BY e.date_start ${past ? "DESC" : "ASC"}`,
      )
      .all<PublicEvent>();

    events = results ?? [];

    const session = past ? null : await auth();
    if (session?.user?.email && events.length > 0) {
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
    <main className={s.page}>
      <div className={s.inner}>
        <PageHeader
          title={title}
          description={
            past
              ? "Explore previous ACCESS activities and gatherings."
              : workshops
                ? "Upcoming hands-on sessions for the ACCESS community."
                : "Browse the schedule and register for ACCESS events."
          }
        />
        <nav
          aria-label="Event listings"
          style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBlock: 24 }}
        >
          {(["upcoming", "workshops", "past"] as const).map((key) => (
            <Link
              key={key}
              href={`/events/${key}`}
              aria-current={view === key ? "page" : undefined}
              className={view === key ? pixel.primary : pixel.secondary}
            >
              {key === "past" ? "Past events" : key === "workshops" ? "Workshops" : "Upcoming"}
            </Link>
          ))}
        </nav>
        {failed ? (
          <p role="alert" className={s.errorBanner}>
            Couldn’t load events. <a href={`/events/${view}`}>Try again</a>
          </p>
        ) : events.length ? (
          <UpcomingEventsClient past={past} initialEvents={events} initialRegisteredIds={registeredIds} />
        ) : (
          <p>
            {workshops
              ? "No upcoming workshops are listed."
              : past
                ? "No past events are listed yet."
                : "No upcoming events are listed."}
          </p>
        )}
        <footer style={{ marginTop: 32 }}>
          <Link
            className={pixel.secondary}
            href={workshops ? "/about-us/21st-archives#seminars" : "/about-us/21st-archives#year-in-review"}
          >
            {workshops ? "Explore past seminars" : "Explore the 21st archives"}
          </Link>
        </footer>
      </div>
    </main>
  );
}
