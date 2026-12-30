import type { Announcement } from "@/lib/announcements";
import { announcementResponse, readAnnouncement, withOfficer } from "../handler";

type Context = { params: Promise<{ id: string }> };

async function announcementId(context: Context) {
  const { id } = await context.params;
  return /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) ? Number(id) : null;
}

export function PATCH(request: Request, context: Context) {
  return withOfficer(async (db) => {
    const id = await announcementId(context);
    if (!id) return Response.json({ error: "Invalid announcement ID" }, { status: 400 });
    const values = await readAnnouncement(request);
    if (!values) return Response.json({ error: "Invalid announcement" }, { status: 400 });
    const row = await db.prepare(
      `UPDATE announcements SET title = ?, message = ?, kind = ?, url = ?, popup = ?,
       published = ?, starts_at = ?, ends_at = ?, priority = ?, featured = ?, attachment = ?, event_at = ?,
       revision = revision + 1
       WHERE id = ? RETURNING *`
    ).bind(...values, id).first<Announcement>();
    return announcementResponse(row);
  });
}

export function DELETE(_request: Request, context: Context) {
  return withOfficer(async (db) => {
    const id = await announcementId(context);
    if (!id) return Response.json({ error: "Invalid announcement ID" }, { status: 400 });
    const row = await db.prepare("DELETE FROM announcements WHERE id = ? RETURNING *")
      .bind(id).first<Announcement>();
    return announcementResponse(row);
  });
}
