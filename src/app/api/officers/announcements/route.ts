import type { Announcement } from "@/lib/announcements";
import { announcementResponse, readAnnouncement, withOfficer } from "./handler";

export function GET() {
  return withOfficer(async (db) => {
    const { results } = await db.prepare(
      "SELECT * FROM announcements ORDER BY priority DESC, starts_at DESC, id DESC"
    ).all<Announcement>();
    return Response.json({ announcements: results });
  });
}

export function POST(request: Request) {
  return withOfficer(async (db) => {
    const values = await readAnnouncement(request);
    if (!values) return Response.json({ error: "Invalid announcement" }, { status: 400 });
    const row = await db.prepare(
      `INSERT INTO announcements
       (title, message, kind, url, popup, published, starts_at, ends_at, priority, featured, attachment, event_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`
    ).bind(...values).first<Announcement>();
    return announcementResponse(row, 201);
  });
}
