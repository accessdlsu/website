import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { member } from "../actions";
import pixel from "@/components/site/PixelControls.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import s from "../workspace.module.css";

export default async function Directory() {
  const { db } = await member();
  const { results } = await db
    .prepare(
      "SELECT display_name,program,bio FROM member_profiles WHERE listed=1 ORDER BY display_name COLLATE NOCASE",
    )
    .all<{ display_name: string; program: string; bio: string }>();
  return (
    <main className={s.page}>
      <PageHeader centered={false}
        title="Member directory"
        description="Profiles shared by DLSU users. Names and programs are self-reported."
      />
      <nav className={s.row} aria-label="Member tools">
        <Link className={pixel.secondary} href="/members"><QuestIcon href="/cms" />My dashboard</Link>
        <Link className={pixel.primary} href="/members#profile">Edit my profile and visibility</Link>
      </nav>
      {!results.length && <p>No profiles have been shared yet.</p>}
      <div className={s.directory}>
        {results.map((profile, i) => (
          <section className={pixel.panel} key={i}>
            <h2><QuestIcon href="/members/officers" />{profile.display_name}</h2>
            <strong>{profile.program}</strong>
            {profile.bio && <p>{profile.bio}</p>}
          </section>
        ))}
      </div>
    </main>
  );
}
