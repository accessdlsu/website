import { officerGroups } from "@/app/about-us/21st-archives/OfficerCredits";
import { getCurrentAcademicYear } from "@/lib/academicYear";
import { member } from "../actions";
import { Headquarters } from "./Headquarters";
import { order, type Officer } from "./roster";

export const metadata = { title: "Officer directory | ACCESS DLSU", robots: { index: false } };

export default async function OfficersPage() {
  const { db } = await member();
  const year = getCurrentAcademicYear();
  const { results } = await db.prepare(`
    SELECT name, position, academic_year FROM officers
    WHERE publish_card=1 AND academic_year <> ''
      AND ((academic_year=?1 AND archived=0) OR academic_year < ?1)
    ORDER BY academic_year DESC, name COLLATE NOCASE
  `).bind(year).all<Officer & { academic_year: string }>();

  const current: Officer[] = [];
  const history = new Map<string, Officer[]>();
  for (const { academic_year, name, position } of results) {
    if (academic_year === year) current.push({ name, position });
    else {
      if (!history.has(academic_year)) history.set(academic_year, []);
      history.get(academic_year)!.push({ name, position });
    }
  }
  history.set("21st ACCESS", officerGroups.flatMap(group => group.officers.map(({ name, role }) => ({
    name, position: group.title === "Committee Officers" ? "Committee Officer for " + role : role,
  }))));
  return <Headquarters year={year} current={current.sort(order)}
    history={Array.from(history, ([label, team]) => ({ label, team: team.sort(order) }))} />;
}
