import cms from "../OfficerCms.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import s from "./AnalyticsCms.module.css";

type Db = Awaited<ReturnType<typeof requireOfficerOrRedirect>>["db"];

async function safeScalar(db: Db, sql: string): Promise<number> {
  try {
    const row = await db.prepare(sql).first<{ value: number }>();
    return Number(row?.value ?? 0);
  } catch {
    return 0;
  }
}

async function safeAll<T>(db: Db, sql: string): Promise<T[]> {
  try {
    const { results } = await db.prepare(sql).all<T>();
    return results ?? [];
  } catch {
    return [];
  }
}

function pct(value: number, max: number): number {
  if (max <= 0 || value <= 0) return 0;
  return Math.max(4, Math.min(100, Math.round((value / max) * 100)));
}

export default async function AnalyticsDashboardPage() {
  const { db } = await requireOfficerOrRedirect();

  const [
    eventsTotal,
    eventsPublished,
    registrationsTotal,
    activeLinks,
    totalClicks,
    membersTotal,
    officersTotal,
    alumniTotal,
    resourcesTotal,
    topLinks,
    recentEvents,
    resourcesByCategory,
    membersByStatus,
  ] = await Promise.all([
    safeScalar(db, "SELECT COUNT(*) AS value FROM events"),
    safeScalar(db, "SELECT COUNT(*) AS value FROM events WHERE status = 'published'"),
    safeScalar(db, "SELECT COUNT(*) AS value FROM event_registrations"),
    safeScalar(db, "SELECT COUNT(*) AS value FROM links WHERE archived = 0"),
    safeScalar(db, "SELECT COALESCE(SUM(clicks), 0) AS value FROM links"),
    safeScalar(db, "SELECT COUNT(*) AS value FROM members"),
    safeScalar(db, "SELECT COUNT(*) AS value FROM officers"),
    safeScalar(db, "SELECT COUNT(*) AS value FROM alumni"),
    safeScalar(db, "SELECT COUNT(*) AS value FROM resources WHERE archived = 0"),
    safeAll<{ slug: string; target_url: string; clicks: number; archived: number }>(
      db,
      "SELECT slug, target_url, clicks, archived FROM links ORDER BY clicks DESC LIMIT 10"
    ),
    safeAll<{
      id: number;
      title: string;
      status: string;
      date_start: string;
      registration_count: number;
    }>(
      db,
      `SELECT e.id, e.title, e.status, e.date_start, COUNT(r.id) AS registration_count
         FROM events e
         LEFT JOIN event_registrations r ON r.event_id = e.id
        GROUP BY e.id
        ORDER BY e.date_start DESC
        LIMIT 8`
    ),
    safeAll<{ category: string; count: number; archived_count: number }>(
      db,
      `SELECT category,
              COUNT(*) AS count,
              SUM(CASE WHEN archived = 1 THEN 1 ELSE 0 END) AS archived_count
         FROM resources
        GROUP BY category
        ORDER BY count DESC`
    ),
    safeAll<{ status: string; count: number }>(
      db,
      "SELECT status, COUNT(*) AS count FROM members GROUP BY status ORDER BY count DESC"
    ),
  ]);

  const maxClicks = topLinks.reduce((m, r) => Math.max(m, r.clicks), 0);
  const maxRegs = recentEvents.reduce((m, r) => Math.max(m, r.registration_count), 0);
  const maxRes = resourcesByCategory.reduce((m, r) => Math.max(m, r.count), 0);
  const maxMembers = membersByStatus.reduce((m, r) => Math.max(m, r.count), 0);

  return (
    <main className={`${s.stage} ${cms.console}`}>
      <div className={s.inner}>
        <header className={s.hero}>
          <div className={s.heroLeft}>
            <span className={s.kicker}>
              <span className={s.pulseDot} aria-hidden="true" />
              Mission Control CRT · Live Telemetry
            </span>
            <h1 className={s.title}><QuestIcon href="/officers/analytics" />Analytics Dashboard</h1>
            <p className={s.subtitle}>
              Real-time organization signals read directly from Cloudflare D1.
            </p>
          </div>
          <span className={s.livePill}>D1 Link Online</span>
        </header>

        <section className={s.kpiGrid} aria-label="Key telemetry metrics">
          <div className={s.kpiCard}>
            <div className={s.kpiLabel}>Events (Pub / All)</div>
            <div className={s.kpiValue}>
              {eventsPublished} / {eventsTotal}
            </div>
            <div className={s.kpiSub}>Scheduled &amp; archived</div>
          </div>

          <div className={s.kpiCard} data-tone="amber">
            <div className={s.kpiLabel}>Registrations</div>
            <div className={s.kpiValue}>{registrationsTotal}</div>
            <div className={s.kpiSub}>Total attendee passes</div>
          </div>

          <div className={s.kpiCard}>
            <div className={s.kpiLabel}>Active Short Links</div>
            <div className={s.kpiValue}>{activeLinks}</div>
            <div className={s.kpiSub}>Unarchived warp relays</div>
          </div>

          <div className={s.kpiCard} data-tone="amber">
            <div className={s.kpiLabel}>Total Link Clicks</div>
            <div className={s.kpiValue}>{totalClicks}</div>
            <div className={s.kpiSub}>Cumulative traffic hits</div>
          </div>

          <div className={s.kpiCard}>
            <div className={s.kpiLabel}>Active Resources</div>
            <div className={s.kpiValue}>{resourcesTotal}</div>
            <div className={s.kpiSub}>Library volumes live</div>
          </div>

          <div className={s.kpiCard}>
            <div className={s.kpiLabel}>Members</div>
            <div className={s.kpiValue}>{membersTotal}</div>
            <div className={s.kpiSub}>Guild roster entries</div>
          </div>

          <div className={s.kpiCard} data-tone="amber">
            <div className={s.kpiLabel}>Officers</div>
            <div className={s.kpiValue}>{officersTotal}</div>
            <div className={s.kpiSub}>Executive board</div>
          </div>

          <div className={s.kpiCard}>
            <div className={s.kpiLabel}>Alumni</div>
            <div className={s.kpiValue}>{alumniTotal}</div>
            <div className={s.kpiSub}>Network records</div>
          </div>
        </section>

        <div className={s.panelGrid}>
          <section className={`${s.panel} ${s.panelFull}`} aria-labelledby="top-links-heading">
            <div className={s.panelHead}>
              <h2 id="top-links-heading" className={s.panelTitle}>
                Top Short Links Signal
              </h2>
              <span className={s.panelMeta}>Top {topLinks.length} by clicks</span>
            </div>

            {topLinks.length === 0 ? (
              <div className={s.empty}>No short links recorded yet.</div>
            ) : (
              <div className={s.meterList}>
                {topLinks.map((link) => (
                  <div key={link.slug} className={s.meterRow}>
                    <div className={s.meterTop}>
                      <div className={s.meterLabelWrap}>
                        <span className={s.meterName}>/{link.slug}</span>
                        <span
                          className={s.statusTag}
                          data-status={link.archived ? "archived" : "active"}
                        >
                          {link.archived ? "Archived" : "Active"}
                        </span>
                        <span className={s.meterSub}>{link.target_url}</span>
                      </div>
                      <span className={s.meterVal}>{link.clicks} hits</span>
                    </div>
                    <div className={s.meterTrack}>
                      <div
                        className={s.meterFill}
                        data-tone={link.archived ? "muted" : "green"}
                        style={{ width: `${pct(link.clicks, maxClicks)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className={s.panel} aria-labelledby="events-heading">
            <div className={s.panelHead}>
              <h2 id="events-heading" className={s.panelTitle}>
                Recent Events Turnout
              </h2>
              <span className={s.panelMeta}>Latest {recentEvents.length}</span>
            </div>

            {recentEvents.length === 0 ? (
              <div className={s.empty}>No events recorded yet.</div>
            ) : (
              <div className={s.meterList}>
                {recentEvents.map((ev) => (
                  <div key={ev.id} className={s.meterRow}>
                    <div className={s.meterTop}>
                      <div className={s.meterLabelWrap}>
                        <span translate="no" className={s.meterName}>{ev.title}</span>
                        <span className={s.statusTag} data-status={ev.status}>
                          {ev.status}
                        </span>
                      </div>
                      <span className={s.meterVal}>{ev.registration_count} reg</span>
                    </div>
                    <div className={s.meterTrack}>
                      <div
                        className={s.meterFill}
                        data-tone="amber"
                        style={{ width: `${pct(ev.registration_count, maxRegs)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className={s.panel} aria-labelledby="resources-heading">
            <div className={s.panelHead}>
              <h2 id="resources-heading" className={s.panelTitle}>
                Resources by Category
              </h2>
              <span className={s.panelMeta}>{resourcesByCategory.length} categories</span>
            </div>

            {resourcesByCategory.length === 0 ? (
              <div className={s.empty}>No resources recorded yet.</div>
            ) : (
              <div className={s.meterList}>
                {resourcesByCategory.map((row) => (
                  <div key={row.category} className={s.meterRow}>
                    <div className={s.meterTop}>
                      <div className={s.meterLabelWrap}>
                        <span className={s.meterName} style={{ textTransform: "capitalize" }}>
                          {row.category}
                        </span>
                        {row.archived_count > 0 && (
                          <span className={s.meterSub}>({row.archived_count} archived)</span>
                        )}
                      </div>
                      <span className={s.meterVal}>{row.count}</span>
                    </div>
                    <div className={s.meterTrack}>
                      <div
                        className={s.meterFill}
                        style={{ width: `${pct(row.count, maxRes)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className={`${s.panel} ${s.panelFull}`} aria-labelledby="members-heading">
            <div className={s.panelHead}>
              <h2 id="members-heading" className={s.panelTitle}>
                Members by Status
              </h2>
              <span className={s.panelMeta}>{membersTotal} total</span>
            </div>

            {membersByStatus.length === 0 ? (
              <div className={s.empty}>No members recorded yet.</div>
            ) : (
              <div className={s.meterList}>
                {membersByStatus.map((row) => (
                  <div key={row.status} className={s.meterRow}>
                    <div className={s.meterTop}>
                      <div className={s.meterLabelWrap}>
                        <span className={s.statusTag} data-status={row.status}>
                          {row.status}
                        </span>
                      </div>
                      <span className={s.meterVal}>{row.count}</span>
                    </div>
                    <div className={s.meterTrack}>
                      <div
                        className={s.meterFill}
                        data-tone={
                          row.status === "active"
                            ? "green"
                            : row.status === "pending"
                              ? "amber"
                              : "muted"
                        }
                        style={{ width: `${pct(row.count, maxMembers)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
