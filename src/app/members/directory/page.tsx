import { directoryCards, officerEdition, type MemberEdition } from "@/lib/cardEditions";
import { getCurrentAcademicYear } from "@/lib/academicYear";
import { memberProfile, type AlumniRecord } from "@/lib/alumni";
import { member } from "../actions";
import Binder, { type Card } from "./Binder";

export const metadata = { title: "Member directory | ACCESS DLSU", robots: { index: false } };

export default async function Directory() {
  const { db, email } = await member();
  const year = getCurrentAcademicYear();
  const [members, officers, alumni] = await Promise.all([
    db.prepare(directoryCards).bind(year, email)
      .all<{ edition: MemberEdition; display_name: string; program: string; bio: string; mine: number }>(),
    db.prepare("SELECT name, position FROM officers WHERE archived=0 AND publish_card=1 AND academic_year=? ORDER BY name COLLATE NOCASE")
      .bind(year).all<{ name: string; position: string }>(),
    db.prepare("SELECT id, name, batch, role, company, bio, linkedin_url, profile FROM alumni WHERE featured=1 ORDER BY name COLLATE NOCASE")
      .all<AlumniRecord>(),
  ]);
  const cards: Card[] = [
    ...members.results.map<Card>(({ display_name, program, bio, edition, mine }) => ({
      group: "Members", name: display_name, detail: program, edition, bio, mine: !!mine,
    })),
    ...officers.results.map<Card>(({ name, position }) => ({
      group: "Officers", name, detail: position, edition: officerEdition(position), bio: "Academic year " + year,
    })),
    ...alumni.results.map(memberProfile).map<Card>(person => ({
      group: "Alumni", name: person.name, detail: [person.role, person.company].filter(Boolean).join(" · "),
      edition: person.honorary ? "Honorary Alumni" : "Alumni",
      bio: [person.bio, person.positions].filter(Boolean).join("\n"), batch: person.batch, linkedin: person.linkedin,
    })),
  ];
  return <Binder cards={cards} year={year} />;
}
