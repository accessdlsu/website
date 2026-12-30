export const profileFields = {
  industry: "Industry",
  skills: "Skills (comma-separated)",
  career: "Career timeline (one entry per line)",
  positions: "ACCESS positions (one per line)",
  photo: "Profile photo URL (HTTPS)",
};
export const profileFlags = {
  honorary: "Honorary Alumni · recognized for contributions to ACCESS",
  spotlight: "Highlight in Discover",
  professional: "Share industry, skills, career and ACCESS positions",
  showPhoto: "Share profile photo",
  showLinkedIn: "Share LinkedIn profile",
  mentor: "Show availability for mentorship",
};
export type Profile = Record<keyof typeof profileFields, string> & Record<keyof typeof profileFlags, boolean>;
export const blankProfile: Profile = {
  industry: "", skills: "", career: "", positions: "", photo: "",
  honorary: false, spotlight: false, professional: false, showPhoto: false, showLinkedIn: false, mentor: false,
};

export function linkedIn(raw: string | null) {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || !/^(?:[a-z]+\.)?linkedin\.com$/i.test(url.hostname) ||
        url.username || url.password || url.port || !/^\/in\/[\w%-]+\/?$/.test(url.pathname)) return null;
    return url.origin + url.pathname;
  } catch { return null; }
}

export function parseProfile(value: unknown): Profile | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const result = { ...blankProfile };
  for (const key of Object.keys(profileFields) as (keyof typeof profileFields)[]) {
    const text = input[key] ?? "";
    if (typeof text !== "string" || text.length > (key === "industry" ? 100 : 2000)) return null;
    result[key] = text.trim();
  }
  for (const key of Object.keys(profileFlags) as (keyof typeof profileFlags)[]) {
    if (key in input && typeof input[key] !== "boolean") return null;
    result[key] = input[key] === true;
  }
  if (result.photo) {
    try {
      const url = new URL(result.photo);
      if (url.protocol !== "https:" || url.username || url.password) return null;
    } catch { return null; }
  }
  return result;
}

export type AlumniRecord = {
  id: number; name: string; batch: string | null; role: string | null; company: string | null;
  bio: string | null; linkedin_url: string | null; profile: string;
};

export function memberProfile(row: AlumniRecord) {
  const p = parseProfile(JSON.parse(row.profile)) ?? blankProfile;
  const { id, name, batch, role, company, bio } = row;
  return {
    id, name, batch, role, company, bio, honorary: p.honorary, mentor: p.mentor, spotlight: p.spotlight,
    photo: p.showPhoto ? p.photo : "", linkedin: p.showLinkedIn ? linkedIn(row.linkedin_url) : null,
    industry: p.professional ? p.industry : "",
    skills: p.professional ? [...new Set(p.skills.split(",").map(s => s.trim()).filter(Boolean))] : [],
    career: p.professional ? p.career : "", positions: p.professional ? p.positions : "",
  };
}
export type Graduate = ReturnType<typeof memberProfile>;
