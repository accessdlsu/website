import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { QuestIcon } from "@/components/site/QuestIcon";
import pixel from "@/components/site/PixelControls.module.css";
import { member } from "../actions";
import s from "../workspace.module.css";

export default async function AlumniPage() {
  const { db } = await member();
  const { results } = await db
    .prepare(
      "SELECT name, batch, role, company, bio FROM alumni WHERE featured = 1 ORDER BY batch DESC, name COLLATE NOCASE",
    )
    .all<{
      name: string;
      batch: string | null;
      role: string | null;
      company: string | null;
      bio: string | null;
    }>();

  return (
    <main className={s.page}>
      <PageHeader
        centered={false}
        title="Alumni network"
        description="Graduate spotlights selected by ACCESS officers."
      />
      <nav className={s.row} aria-label="Community links">
        <Link href="/members/directory" className={pixel.secondary}>
          <QuestIcon href="/members/directory" />
          Member directory
        </Link>
        <Link href="/members/community" className={pixel.primary}>
          <QuestIcon href="/members/community" />
          Community discussions
        </Link>
      </nav>
      {!results.length && (
        <p>
          No alumni spotlights are published yet. Visit the{" "}
          <Link className="underline" href="/about-us/21st-archives#credits">
            officer archives
          </Link>{" "}
          for previous teams.
        </p>
      )}
      <div className={s.directory}>
        {results.map((person, i) => (
          <section key={i} className={pixel.panel}>
            <h2>
              <QuestIcon href="/members/alumni" />
              {person.name}
            </h2>
            <strong>{[person.batch, person.role, person.company].filter(Boolean).join(" · ")}</strong>
            {person.bio && <p>{person.bio}</p>}
          </section>
        ))}
      </div>
    </main>
  );
}
