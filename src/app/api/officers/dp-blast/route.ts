import { requireOfficerApi } from "@/lib/requireOfficer";
import { frameType } from "@/lib/dpBlast";

export async function POST(request: Request) {
  const auth = await requireOfficerApi();
  if (!auth.ok) return auth.response;
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return new Response(null, { status: 403 });
  const fail = (error: string, status = 400) => Response.json({ error }, { status });
  if (Number(request.headers.get("content-length")) > 2_000_000) return fail("Frame too large.", 413);
  const data = await request.formData().catch(() => null);
  if (!data) return fail("Invalid form.");
  const id = Number(data.get("id"));
  const revision = Number(data.get("revision"));
  const { db } = auth.ctx;
  const title = String(data.get("title") ?? "").trim();
  const caption = String(data.get("caption") ?? "");
  const status = String(data.get("status"));
  const image = data.get("image");
  if (!Number.isSafeInteger(id) || id < 0 || (id && (!Number.isSafeInteger(revision) || revision < 1)) ||
      !title || title.length > 140 || caption.length > 8000 || !["draft", "live", "archive"].includes(status))
    return fail("Check the title, caption and publication settings.");
  if (image && (!(image instanceof File) || image.size > 1_800_000)) return fail("Invalid frame file.");
  const bytes = image instanceof File ? await image.arrayBuffer() : null;
  const mime = bytes && frameType(bytes);
  if ((!id || bytes) && !mime) return fail("Choose a transparent frame.");
  try {
    if (!id) {
      await db.prepare("INSERT INTO dp_frames(title,caption,status,image,mime,uploaded_on) VALUES (?,?,?,?,?,date('now','+8 hours'))")
        .bind(title, caption, status, bytes, mime).run();
    } else {
      if (status === "live") {
        const record = await db.prepare("SELECT past FROM dp_frame_library WHERE id=?").bind(id).first<{ past: number }>();
        if (record?.past) return fail("Create a new frame for the current academic year.");
      }
      const result = await db.prepare(`UPDATE dp_frames SET title=?, caption=?, status=?, revision=revision+1
        ${bytes ? ",asset=NULL,image=?,mime=?" : ""} WHERE id=? AND revision=?`)
        .bind(title, caption, status, ...(bytes ? [bytes, mime] : []), id, revision).run();
      if (!result.meta.changes) return fail("Frame changed. Refresh before editing.", 409);
    }
    return Response.json({ ok: true });
  } catch {
    return fail("Could not save the frame.", 503);
  }
}
