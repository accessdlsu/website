import { getActivity, type ActivityData } from "./contributions.ts";

export const interval = 30_000;

export async function readActivity(db: D1Database): Promise<ActivityData> {
  const payload = await db.prepare("SELECT payload FROM github_activity WHERE id = 1").first<string>("payload")
    .catch(error => {
      if (String(error).includes("no such table: github_activity")) return null;
      throw error;
    });
  return payload ? JSON.parse(payload) : { projects: null, issues: null, pulls: null };
}

export async function refreshActivity(db: D1Database) {
  if (!process.env.GITHUB_APP_ID && !process.env.ACCESS_PUBLIC_GITHUB_TOKEN) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS github_activity (
    id INTEGER PRIMARY KEY, slot INTEGER NOT NULL, payload TEXT
  )`).run();
  // Claim a single time slot even when multiple workers start together.
  const slot = Math.floor(Date.now() / interval);
  const claim = await db.prepare(`INSERT INTO github_activity (id, slot) VALUES (1, ?)
    ON CONFLICT(id) DO UPDATE SET slot = excluded.slot WHERE slot < excluded.slot
    RETURNING payload`).bind(slot).first<{ payload: string | null }>();
  if (!claim) return;
  const old: ActivityData | null = claim.payload && JSON.parse(claim.payload);
  const next = await getActivity();
  if (!next.projects || next.projects.incompleteCommits) next.projects = old?.projects ?? next.projects;
  next.issues ??= old?.issues ?? null;
  next.pulls ??= old?.pulls ?? null;
  const payload = JSON.stringify(next);
  if (payload !== claim.payload) {
    await db.prepare("UPDATE github_activity SET payload = ? WHERE id = 1 AND slot = ?").bind(payload, slot).run();
  }
}
