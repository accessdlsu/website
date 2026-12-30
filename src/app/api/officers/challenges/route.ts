import { requireOfficerApi } from "@/lib/requireOfficer";
import { error, field, input, positive } from "../../events/competitions/input";

export async function POST(request: Request) {
  try {
    const access = await requireOfficerApi();
    if (!access.ok) return access.response;
    const { db, officer } = access.ctx;
    const body = await input(request);
    const { action } = body;
    if (action === "create") {
      const title = field(body.title, 100);
      const instructions = field(body.instructions, 2000);
      const badge = field(body.badge, 60);
      const points = positive(body.points);
      const steps = field(body.steps, 3000).split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      if (!title || !instructions || !badge || !points || points > 1000 ||
          (body.kind !== "competition" && body.kind !== "project"))
        return error("Check the title, instructions, badge and points (1–1,000).");
      if (body.kind === "project" && steps.length < 2)
        return error("Provide at least two project steps, one per line, within 3,000 characters.");
      await db.prepare(`INSERT INTO challenges (title, instructions, steps, points, badge, created_by)
        VALUES (?, ?, ?, ?, ?, ?)`).bind(title, instructions,
          body.kind === "project" ? steps.join("\n") : null, points, badge, officer.email).run();
      return Response.json({ ok: true }, { status: 201 });
    }

    if (action === "close" && positive(body.id)) {
      const result = await db.prepare("UPDATE challenges SET closed = 1 WHERE id = ? AND closed = 0")
        .bind(positive(body.id)).run();
      return result.meta.changes ? Response.json({ ok: true }) : error("No open challenge found.", 409);
    }

    const id = field(body.id, 36);
    if ((action !== "approve" && action !== "return") ||
        !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id))
      return error("Invalid review.");
    const result = await db.prepare(`UPDATE challenge_submissions
      SET status = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
      WHERE id = ? AND status = 'pending' AND email <> ?`)
      .bind(action === "approve" ? "approved" : "returned", officer.email, id, officer.email).run();
    return result.meta.changes ? Response.json({ ok: true })
      : error("Review unavailable. Another officer must review your own work.", 409);
  } catch {
    return error("Could not save changes. Please try again.", 500);
  }
}
