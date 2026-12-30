import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { error, field, input, positive } from "./input";

export async function POST(request: Request) {
  try {
    const user = (await auth())?.user;
    if (!user?.email) return error("Sign in first.", 401);
    const body = await input(request);
    const id = positive(body.id);
    const evidence = field(body.evidence, 2000);
    if (!id || !evidence) return error("Include evidence of your work (up to 2,000 characters).");

    const db = await getDB();
    // Replace the review ID on retry so an old officer tab cannot approve new evidence.
    const result = await db.prepare(`
      INSERT INTO challenge_submissions (id, challenge_id, email, participant, evidence)
      SELECT ?, id, ?, ?, ? FROM challenges WHERE id = ? AND closed = 0
      ON CONFLICT(challenge_id, email) DO UPDATE SET
        id = excluded.id, evidence = excluded.evidence, participant = excluded.participant,
        submitted_at = CURRENT_TIMESTAMP, status = 'pending', reviewed_at = NULL, reviewed_by = NULL
      WHERE status = 'returned'
    `).bind(crypto.randomUUID(), user.email.toLowerCase(), user.name?.trim() || user.email, evidence, id).run();
    return result.meta.changes ? Response.json({ ok: true })
      : error("Challenge unavailable or already submitted. Refresh to see your status.", 409);
  } catch {
    return error("Could not submit evidence. Please try again.", 500);
  }
}
