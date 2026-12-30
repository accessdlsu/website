export const memberEditions = ["Old Member", "New Member", "Honorary Member"] as const;
export type MemberEdition = typeof memberEditions[number];

export function validEdition(value: unknown) {
  return value === "" || value == null || memberEditions.some(edition => edition === value);
}

export function officerEdition(position: string) {
  const title = position.trim();
  if (/^(executive vice president|evp)\b/i.test(title)) return "Executive Vice President";
  if (/^(assistant vice president|avp)\b/i.test(title)) return "Assistant Vice President";
  if (/^(vice president|vp)\b/i.test(title)) return "Vice President";
  if (/^president\b/i.test(title)) return "President";
  if (/^(junior officer|jo)\b/i.test(title)) return "Junior Officer";
  if (/^(committee officer|co)\b/i.test(title)) return "Committee Officer";
  return "Officer";
}

// Card labels never grant membership or officer permissions.
export const currentMember = "m.academic_year=?1 AND m.archived=0 AND m.status='active'";

export const directoryCards = `SELECT (m.email=?2 COLLATE NOCASE) AS mine,
  m.name AS display_name, COALESCE(p.program,'') AS program, COALESCE(p.bio,'') AS bio,
  COALESCE(m.card_edition, CASE WHEN m.email COLLATE NOCASE IN (
    SELECT prior.email FROM members prior WHERE prior.academic_year < ?1 AND prior.academic_year <> '' AND prior.status='active'
  ) THEN 'Old Member' ELSE 'New Member' END) AS edition
  FROM members m LEFT JOIN member_profiles p ON p.email=m.email COLLATE NOCASE AND p.listed=1
  WHERE ${currentMember} ORDER BY m.name COLLATE NOCASE`;

export const accountRoles = `SELECT
  EXISTS(SELECT 1 FROM members m WHERE ${currentMember} AND m.email=?2 COLLATE NOCASE) AS member,
  EXISTS(SELECT 1 FROM officers WHERE email=?2 COLLATE NOCASE
    AND (archived=0 OR email='access@dlsu.edu.ph' COLLATE NOCASE)) AS officer`;
