import cms from "../OfficerCms.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import s from "./DatabaseCms.module.css";

interface TableMeta {
  name: string;
  rowCount: number;
  columns: string[];
}

export default async function DatabasePage() {
  const { officer, db } = await requireOfficerOrRedirect();

  if (officer.email.toLowerCase() !== "access@dlsu.edu.ph") {
    redirect("/cms");
  }

  let tableNames: string[] = [];
  try {
    const { results } = await db
      .prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name"
      )
      .all<{ name: string }>();
    tableNames = (results ?? []).map((r) => r.name);
  } catch {
    tableNames = [];
  }

  const tables: TableMeta[] = await Promise.all(
    tableNames.map(async (name) => {
      const safeName = name.replace(/"/g, '""');
      let rowCount = 0;
      let columns: string[] = [];

      try {
        const countRow = await db
          .prepare(`SELECT COUNT(*) AS count FROM "${safeName}"`)
          .first<{ count: number }>();
        rowCount = Number(countRow?.count ?? 0);
      } catch {
        rowCount = 0;
      }

      try {
        const { results } = await db
          .prepare(`PRAGMA table_info("${safeName}")`)
          .all<{ name: string }>();
        columns = (results ?? []).map((c) => c.name);
      } catch {
        columns = [];
      }

      return { name, rowCount, columns };
    })
  );

  const totalRows = tables.reduce((sum, t) => sum + t.rowCount, 0);

  return (
    <main className={`${s.stage} ${cms.console}`}>
      <div className={s.inner}>
        <header className={s.hero}>
          <div className={s.heroLeft}>
            <span className={s.kicker}>
              <span className={s.vaultDot} aria-hidden="true" />
              Clearance: access@dlsu.edu.ph Only
            </span>
            <h1 className={s.title}><QuestIcon href="/officers/database" />Database Center</h1>
            <p className={s.subtitle}>
              Mainframe Vault Core — live Cloudflare D1 schema inventory, row counts, and restricted JSON backup export.
            </p>
          </div>
          <div className={s.heroActions}>
            <Link
              href="/api/officers/database/export"
              prefetch={false}
              className={`${s.key} ${s.primary}`}
            >
              Download JSON Backup
            </Link>
          </div>
        </header>

        <section className={s.summaryGrid} aria-label="Database vault summary">
          <div className={s.summaryCard}>
            <div className={s.summaryLabel}>Tables</div>
            <div className={s.summaryValue}>{tables.length}</div>
            <div className={s.summarySub}>User schema tables</div>
          </div>

          <div className={s.summaryCard} data-tone="gold">
            <div className={s.summaryLabel}>Total Rows</div>
            <div className={s.summaryValue}>{totalRows}</div>
            <div className={s.summarySub}>Across all tables</div>
          </div>

          <div className={s.summaryCard}>
            <div className={s.summaryLabel}>Engine</div>
            <div className={s.summaryValue}>D1</div>
            <div className={s.summarySub}>Cloudflare SQLite</div>
          </div>

          <div className={s.summaryCard} data-tone="gold">
            <div className={s.summaryLabel}>Operator</div>
            <div className={s.summaryValue} style={{ fontSize: 16 }}>
              {officer.email}
            </div>
            <div className={s.summarySub}>Root clearance verified</div>
          </div>
        </section>

        <div className={s.sectionBar}>
          <h2 className={s.sectionTitle}>Schema Inventory</h2>
        </div>

        {tables.length === 0 ? (
          <div className={s.empty}>
            <h3>No user tables found</h3>
            <p>Apply migrations in database/001–009 to initialize D1.</p>
          </div>
        ) : (
          <div className={s.schemaGrid}>
            {tables.map((table) => (
              <article key={table.name} className={s.schemaCard}>
                <div className={s.schemaHead}>
                  <h3 className={s.tableName}>{table.name}</h3>
                  <span className={s.rowBadge}>
                    {table.rowCount} {table.rowCount === 1 ? "row" : "rows"}
                  </span>
                </div>
                <div className={s.chipWrap}>
                  {table.columns.map((col) => (
                    <span key={col} className={s.colChip}>
                      {col}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
