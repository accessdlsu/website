import { getDB } from "@/lib/db";
import { getGoogleDriveWriteToken } from "@/lib/googleDrive";
import { requireOfficer } from "@/lib/requireOfficer";

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const missing = () => new Response(null, { status: 404 });
  if (!/^[a-zA-Z0-9_-]{1,200}$/.test(id)) return missing();
  const db = await getDB();
  const post = await db.prepare(
    "SELECT (published = 1 AND starts_at <= unixepoch()) AS visible FROM announcements WHERE attachment = ? ORDER BY visible DESC LIMIT 1"
  ).bind("/api/announcements/attachments/" + id).first<{ visible: number }>();
  // Published attachments remain available from the public archive after expiry.
  if (!post || (!post.visible && !(await requireOfficer()))) return missing();

  const headers = { Authorization: "Bearer " + await getGoogleDriveWriteToken() };
  const url = "https://www.googleapis.com/drive/v3/files/" + id + "?supportsAllDrives=true";
  const info = await fetch(url + "&fields=appProperties,trashed,mimeType", { headers, cache: "no-store" });
  if (!info.ok) return missing();
  const file = await info.json() as { appProperties?: { purpose?: string }; trashed: boolean; mimeType: string };
  if (file.trashed || file.appProperties?.purpose !== "access-announcement") return missing();
  const extensions = new Map([["application/pdf","pdf"],["image/png","png"],["image/jpeg","jpg"],["image/webp","webp"]]);
  const extension = extensions.get(file.mimeType);
  if (!extension) return missing();
  const media = await fetch(url + "&alt=media", { headers, cache: "no-store" });
  if (!media.ok) return missing();
  return new Response(media.body, { headers: {
    "Content-Type": file.mimeType,
    "Content-Disposition": "attachment; filename=announcement." + extension,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store",
  } });
}
