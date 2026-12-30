import { isAnnouncementUrl, type Announcement } from "@/lib/announcements";
import { requireOfficerApi, type OfficerContext } from "@/lib/requireOfficer";

export async function withOfficer(action: (db: OfficerContext["db"]) => Promise<Response>) {
  try {
    const auth = await requireOfficerApi();
    if (!auth.ok) return auth.response;
    return await action(auth.ctx.db);
  } catch {
    return Response.json({ error: "Announcement request failed" }, { status: 500 });
  }
}

const MAX_TIMESTAMP = 253402300799;

export async function readAnnouncement(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Object.keys(body).length !== 8) return null;
  const { title, message, kind, url, popup, published, starts_at, ends_at } = body as Record<string, unknown>;
  if (
    typeof title !== "string" || !title.trim() || title.length > 100 ||
    typeof message !== "string" || !message.trim() || message.length > 2000 ||
    (kind !== "general" && kind !== "event") ||
    typeof url !== "string" || !isAnnouncementUrl(url) ||
    (popup !== 0 && popup !== 1) || (published !== 0 && published !== 1) ||
    typeof starts_at !== "number" || !Number.isInteger(starts_at) || starts_at < 0 || starts_at > MAX_TIMESTAMP ||
    (ends_at !== null && (typeof ends_at !== "number" || !Number.isInteger(ends_at) || ends_at <= starts_at || ends_at > MAX_TIMESTAMP))
  ) return null;

  return [title.trim(), message.trim(), kind, url || (kind === "event" ? "/events/upcoming" : ""),
    popup, published, starts_at, ends_at];
}

export function announcementResponse(announcement: Announcement | null, status = 200) {
  return announcement
    ? Response.json({ announcement }, { status })
    : Response.json({ error: "Announcement not found" }, { status: 404 });
}
