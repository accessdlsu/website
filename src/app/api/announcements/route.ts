import type { Announcement } from "@/lib/announcements";
import { getDB } from "@/lib/db";

const headers = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const db = await getDB();
    const { results } = await db.prepare(
      `SELECT * FROM announcements
       WHERE published = 1 AND starts_at <= unixepoch()
         AND (ends_at IS NULL OR ends_at > unixepoch())
       ORDER BY starts_at DESC, id DESC`
    ).all<Announcement>();
    return Response.json({ announcements: results }, { headers });
  } catch {
    return Response.json({ error: "Could not load announcements" }, { status: 500, headers });
  }
}
