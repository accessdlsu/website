import { QuestIcon } from "@/components/site/QuestIcon";
import { CrewAce } from "./CrewAce";
import Link from "next/link";
import { Orbit } from "./Orbit";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import s from "./Bridge.module.css";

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

  const readings = [
    ["Events", eventCount, "events"],
    ["Registrations", registrationCount, "events"],
    ["Active links", linkCount, "link-shortener"],
    ["Resources", resourceCount, "resources"],
    ["Members", memberCount, "members"],
    ["Officers", officerCount, "members"],
    ["Alumni", alumniCount, "members"],
  ] as const;

  const stations = [
    {
      title: "Publishing",
      tools: [
        ["announcements", "Announcements", "Schedule notices and site-wide pop-ups."],
        ["posts", "Blog & projects", "Publish articles and member projects."],
        ["dp-blast", "DP Blast Maker", "Edit campaign frames and captions."],
        ["link-shortener", "Link shortener", "Manage short URLs, expiry and clicks."],
      ],
    },
    {
      title: "Activities",
      tools: [
        ["events", "Events & registration", "Manage events and export attendee lists."],
        ["challenges", "Challenges & rewards", "Review submissions and award badges."],
        ["polls", "Surveys & voting", "Open ballots and review responses."],
      ],
    },
    {
      title: "Records & data",
      tools: [
        ["members", "Directory", "Update members, officers and alumni."],
        ["resources", "Reviewers & resources", "Organize study materials by course."],
        ["analytics", "Analytics", "Track registrations, link clicks and membership."],
        ...(canAccessDatabase ? [["database", "Database center", "Inspect tables and download JSON backups."]] : []),
      ],
    },
  ];

  return (
    <main className={s.page}>
      <div className={s.bridge}>
        <header className={s.deck}>
          <div className={s.command}>
            <div className={s.callsign}><span translate="no">ACCESS</span> / Officer CMS</div>
            <h1>Mission <span>Control</span></h1>
            <div className={s.crew}>
              <CrewAce />
              <div><strong translate="no">{officer.name}</strong><span>{officer.position}</span></div>
            </div>
          </div>
          <div className={s.port} aria-hidden>
            <Orbit />
            <div className={s.sights}/>
          </div>
        </header>

        <section className={s.instruments} aria-label="CMS totals">
          {readings.map(([label, count, route]) => (
            <Link href={`/officers/${route}`} key={label}>
              <span>{label}</span>
              <strong translate="no">{typeof count === "number" ? count.toLocaleString("en-US") : count}</strong>
            </Link>
          ))}
        </section>

        <div className={s.banks}>
          {stations.map(({ title, tools }) => (
            <section key={title} className={s.bank}>
              <h2>{title}</h2>
              {tools.map(([route, name, description]) => {
                const href = `/officers/${route}`;
                return (
                  <Link key={route} href={href} className={s.key}>
                    <span className={s.glyph}><QuestIcon href={href}/></span>
                    <div>
                      <h3>{name}</h3>
                      <p>{description}</p>
                    </div>
                    <i aria-hidden/>
                  </Link>
                );
              })}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
