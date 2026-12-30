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
export const directoryCards = `SELECT p.display_name,p.program,p.bio,
  COALESCE(
    (SELECT m.card_edition FROM members m WHERE m.email=p.email COLLATE NOCASE
      AND m.academic_year=?1 AND m.archived=0 AND m.card_edition IS NOT NULL
      AND (m.status='active' OR m.card_edition='Honorary Member') LIMIT 1),
    CASE WHEN EXISTS (SELECT 1 FROM members m WHERE m.email=p.email COLLATE NOCASE
      AND m.academic_year < ?1 AND m.academic_year <> '' AND m.status='active') THEN 'Old Member'
    WHEN EXISTS (SELECT 1 FROM members m WHERE m.email=p.email COLLATE NOCASE
      AND m.academic_year=?1 AND m.archived=0 AND m.status='active') THEN 'New Member'
    ELSE 'Member' END
  ) AS edition FROM member_profiles p WHERE p.listed=1 ORDER BY p.display_name COLLATE NOCASE`;
