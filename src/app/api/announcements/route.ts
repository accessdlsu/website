import type { Announcement } from "@/lib/announcements";
import { getDB } from "@/lib/db";

const headers = { "Cache-Control": "no-store" };

export async function GET(request?: Request) {
  try {
    const db = await getDB();
    const archive = request && new URL(request.url).searchParams.get("archive") === "1";
    const { results } = await db.prepare(
      archive
        ? `SELECT * FROM announcements
           WHERE published = 1 AND ends_at IS NOT NULL AND ends_at <= unixepoch()
           ORDER BY priority DESC, starts_at DESC, id DESC`
        : `SELECT * FROM announcements
           WHERE published = 1 AND starts_at <= unixepoch()
             AND (ends_at IS NULL OR ends_at > unixepoch())
           ORDER BY priority DESC, starts_at DESC, id DESC`
    ).all<Announcement>();
    return Response.json({ announcements: results }, { headers });
  } catch {
    return Response.json({ error: "Could not load announcements" }, { status: 500, headers });
  }
}
