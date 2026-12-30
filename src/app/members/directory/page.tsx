import { directoryCards, type MemberEdition } from "@/lib/cardEditions";
import { getCurrentAcademicYear } from "@/lib/academicYear";
import { ProfileCard } from "../ProfileCard";
import cards from "../ProfileCard.module.css";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { member } from "../actions";
import pixel from "@/components/site/PixelControls.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import s from "../workspace.module.css";

export default async function Directory() {
  const { db } = await member();
  const { results } = await db
    .prepare(directoryCards).bind(getCurrentAcademicYear())
    .all<{ edition: MemberEdition | "Member"; display_name: string; program: string; bio: string }>();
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
      <div className={cards.deck}>
        {results.map((profile, i) => (
          <ProfileCard edition={profile.edition} key={i} name={profile.display_name} detail={profile.program}>
            {profile.bio && <p translate="no">{profile.bio}</p>}
          </ProfileCard>
        ))}
      </div>
    </main>
  );
}
