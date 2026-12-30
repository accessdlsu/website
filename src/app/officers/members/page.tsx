import cms from "../OfficerCms.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import DirectoryCmsClient from "./DirectoryCmsClient";
import s from "./DirectoryCms.module.css";

async function safeCount(
  db: Awaited<ReturnType<typeof requireOfficerOrRedirect>>["db"],
  sql: string
) {
  try {
    const row = await db.prepare(sql).first<{ count: number }>();
    return Number(row?.count ?? 0);
  } catch {
    return 0;
  }
}

export default async function MemberManagementPage() {
  const { officer, db } = await requireOfficerOrRedirect();

  const [memberCount, officerCount, alumniCount] = await Promise.all([
    safeCount(db, "SELECT COUNT(*) AS count FROM members"),
    safeCount(db, "SELECT COUNT(*) AS count FROM officers"),
    safeCount(db, "SELECT COUNT(*) AS count FROM alumni"),
  ]);

  return (
    <main className={`${s.stage} ${cms.console}`}>
      <div className={s.inner}>
        <header className={s.hero}>
          <div className={s.heroLeft}>
            <span className={s.kicker}>
              <span className={s.lanternDot} aria-hidden="true" />
              RPG Guild Hall · Directory Registry
            </span>
            <h1 className={s.title}><QuestIcon href="/officers/members" />Members, Officers &amp; Alumni</h1>
            <p className={s.subtitle}>
              Manage guild rosters, officer board clearance, and the alumni network with instant CSV exports.
            </p>
          </div>
          <div className={s.heroChipRow}>
            <span className={s.crestPill}>Guild Master: {officer.name}</span>
          </div>
        </header>

        <DirectoryCmsClient
          currentOfficerEmail={officer.email}
          initialCounts={{
            members: memberCount,
            officers: officerCount,
            alumni: alumniCount,
          }}
        />
      </div>
    </main>
  );
}
