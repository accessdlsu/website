import { contributionEmail } from "@/lib/contributions";
import { getDB } from "@/lib/db";

const pattern = /^https:\/\/github\.com\/([a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?)\/([a-z0-9_.-]{1,100})\/pull\/([1-9]\d{0,9})\/?$/i;

function error(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const email = await contributionEmail();
  if (!email) return error("Sign in with your DLSU account.", 401);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
    return error("Expected JSON.", 415);

  const body = await request.json().catch(() => null) as { url?: unknown } | null;
  const match = typeof body?.url === "string" && pattern.exec(body.url);
  if (!match || match[2] === "." || match[2] === "..")
    return error("Use https://github.com/owner/repo/pull/123 without extra paths or parameters.", 400);

  const [, owner, repo, number] = match;
  const url = `https://github.com/${owner}/${repo}/pull/${number}`.toLowerCase();
  try {
    const db = await getDB();
    if (request.method === "DELETE") {
      await db.prepare("DELETE FROM contributions WHERE email = ? AND url = ?").bind(email, url).run();
      return new Response(null, { status: 204 });
    }

    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${number}`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "ACCESS-DLSU" },
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (response.status === 403 || response.status === 429)
      return error("GitHub is limiting requests. Try again later.", 429);
    if (response.status === 404 || (response.status >= 300 && response.status < 400))
      return error("Public pull request unavailable. Check the current URL.", 404);
    if (!response.ok) return error("GitHub is unavailable. Try again later.", 502);

    const pr = await response.json() as Record<string, unknown> | null;
    if (typeof pr?.html_url !== "string" || pr.html_url.toLowerCase() !== url ||
        pr.number !== Number(number) || typeof pr.title !== "string" || !pr.title.trim() ||
        pr.title.length > 1024 || typeof pr.merged !== "boolean" ||
        (pr.state !== "open" && pr.state !== "closed") || (pr.merged && pr.state !== "closed"))
      return error("GitHub could not verify this pull request.", 502);

    await db.prepare(`
      INSERT INTO contributions (email, url, title, state) VALUES (?, ?, ?, ?)
      ON CONFLICT(email, url) DO UPDATE SET
        title = excluded.title, state = excluded.state, checked_at = excluded.checked_at
    `).bind(email, url, pr.title, pr.merged ? "merged" : pr.state).run();
    return new Response(null, { status: 204 });
  } catch {
    return error("Could not update your tracker. Try again later.", 503);
  }
}

export { POST as DELETE };
