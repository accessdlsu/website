import { getDB } from "@/lib/db";
import { requireOfficer } from "@/lib/requireOfficer";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const missing = () => new Response(null, { status: 404 });
  if (!Number.isSafeInteger(id) || id < 1) return missing();
  const db = await getDB();
  const row = await db.prepare("SELECT image,mime,status FROM dp_frames WHERE id=? AND image IS NOT NULL")
    .bind(id).first<{ image: ArrayBuffer | number[]; mime: string; status: string }>();
  if (!row || (row.status === "draft" && !(await requireOfficer()))) return missing();
  return new Response(new Uint8Array(row.image), { headers: {
    "Content-Type": row.mime, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store",
  } });
}
