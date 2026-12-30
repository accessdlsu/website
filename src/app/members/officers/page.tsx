import { officerEdition } from "@/lib/cardEditions";
import { getCurrentAcademicYear } from "@/lib/academicYear";
import { member } from "../actions";
import { ProfileCard } from "../ProfileCard";
import cards from "../ProfileCard.module.css";
import Link from "next/link";
import { officerGroups } from "@/app/about-us/21st-archives/OfficerCredits";
import { PageHeader } from "@/components/ui/page-header";
import pixel from "@/components/site/PixelControls.module.css";
import s from "@/components/site/ArchiveStory.module.css";

export default async function OfficersPage() {
  const { db } = await member();
  const { results } = await db.prepare(
    "SELECT id, name, position FROM officers WHERE archived=0 AND publish_card=1 AND academic_year=? ORDER BY name COLLATE NOCASE",
  ).bind(getCurrentAcademicYear()).all<{ id: number; name: string; position: string }>();
  return (
    <main className={s.archivePage}>
      <div className="mx-auto max-w-7xl px-5 pt-28 pb-32">
        <div className={s.story}>
          <PageHeader title="Officer directory" description="Meet current officers and the 21st ACCESS team.">
            <Link href="/about-us/21st-archives" className={pixel.primary}>Explore the 21st archives</Link>
          </PageHeader>
          {!!results.length && <section className="mt-12">
            <h2 className="text-2xl font-bold">Current officers</h2>
            <div className={cards.deck}>
              {results.map(({ id, name, position }) =>
                <ProfileCard edition={officerEdition(position)} key={id} name={name} detail={position} />)}
            </div>
          </section>}
          <h2 className="mt-12 text-2xl font-bold">21st Year Credits</h2>
          {officerGroups.map(({ title, officers }) => (
            <section key={title} className="mt-12">
              <h2 className="text-2xl font-bold">{title}</h2>
              <div className={cards.deck}>
                {officers.map(({ name, role }) => (
                  <ProfileCard edition={title === "Committee Officers" ? "Committee Officer" : officerEdition(role)} key={role + name} name={name} detail={role} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
