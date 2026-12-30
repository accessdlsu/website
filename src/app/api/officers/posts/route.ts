import { requireOfficerApi } from "@/lib/requireOfficer";
import { parsePost } from "@/app/blog/posts";

export async function POST(request: Request) {
  const auth = await requireOfficerApi();
  if (!auth.ok) return auth.response;
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
    return new Response(null, { status: 415 });
  const post = parsePost(await request.json().catch(() => null));
  if (!post) return Response.json({ error: "Check the title, text and project URL. Use an HTTP or HTTPS link without credentials." }, { status: 400 });
  const row = await auth.ctx.db.prepare(post.sql).bind(...post.values).first<{ id: number }>();
  if (!row) return Response.json({ error: "This post changed. Copy your edits and reload before saving." }, { status: 409 });
  return Response.json(row);
}
