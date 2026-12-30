import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

export async function certificate(id: string) {
  const email = (await auth())?.user?.email;
  if (!email || id.length !== 36) return null;
  const db = await getDB();
  return db.prepare(`SELECT s.participant, date(s.reviewed_at) AS awarded, c.title, c.badge
    FROM challenge_submissions s JOIN challenges c ON c.id = s.challenge_id
    WHERE s.email = ? AND s.id = ? AND s.status = 'approved'`)
    .bind(email, id).first<{ participant: string; awarded: string; title: string; badge: string }>();
}
