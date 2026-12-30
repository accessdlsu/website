import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { requireOfficerApi } from "@/lib/requireOfficer";

function json(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store" } });
}

function field(value: unknown, limit: number) {
  return typeof value === "string" && value.length <= limit && !value.includes("\0") ? value.trim() : "";
}

const discord = /^https:\/\/(?:discord\.gg\/[\w-]{2,64}|discord\.com\/(?:invite\/[\w-]{2,64}|channels\/\d{17,20}\/\d{17,20}))\/?$/;
const invalid = () => json({ error: "Check the fields and try again." }, 400);
const missing = () => json({ error: "This item is no longer available." }, 404);

export function boardApi(tutoring: boolean) {
  const scope = tutoring ? "kind = 'session'" : "kind IN ('room','thread')";
  async function handle(request: Request) {
    try {
      const user = (await auth())?.user;
      const email = user?.email?.toLowerCase();
      if (!email || !/^[^@\s]+@dlsu\.edu\.ph$/.test(email))
        return json({ error: "DLSU sign-in required." }, email ? 403 : 401);
      const db = await getDB();
      const params = new URL(request.url).searchParams;
      if (request.method === "GET") {
        if (params.size) {
          const topic = Number(params.get("topic"));
          if (tutoring || params.size !== 1 || !Number.isSafeInteger(topic) || topic < 1) return invalid();
          const { results } = await db.prepare(`
            SELECT p.id, p.author, p.body, p.created, p.owner = ? AS mine
            FROM community_posts p JOIN community_topics t ON t.id = p.topic
            WHERE p.topic = ? AND ${scope} ORDER BY p.id DESC LIMIT 100
          `).bind(email, topic).all();
          return json(results);
        }
        const query = tutoring ? `
          WITH sessions AS (
            SELECT id, title, body, author, starts, created, kind, owner = ? AS mine, discord,
              EXISTS(SELECT 1 FROM community_attendees WHERE topic = t.id AND member = ?) AS joined,
              (SELECT count(*) FROM community_attendees WHERE topic = t.id) AS attendees
            FROM community_topics t WHERE ${scope} AND starts > unixepoch() - 7200
            ORDER BY starts, id LIMIT 100
          )
          SELECT id, title, body, author, starts, created, kind, mine, joined, attendees,
            CASE WHEN mine OR joined THEN discord END AS discord FROM sessions
        ` : `
          SELECT id, title, body, author, created, kind, owner = ? AS mine
          FROM community_topics WHERE ${scope} ORDER BY id DESC LIMIT 100
        `;
        return json((await db.prepare(query).bind(...(tutoring ? [email, email] : [email])).all()).results);
      }

      if (params.size || request.headers.get("content-type")?.split(";")[0].trim() !== "application/json")
        return invalid();
      const raw = await request.text();
      if (raw.length > 12000) return invalid();
      let input;
      try { input = JSON.parse(raw); } catch { return invalid(); }
      if (!input || typeof input !== "object" || Array.isArray(input)) return invalid();
      const { action, id, kind, starts } = input;
      const only = (...keys: string[]) => Object.keys(input).every(k => k === "action" || keys.includes(k));
      const author = user?.name?.trim().slice(0, 80) || "DLSU member";
      const body = field(input.body, 2000);
      if (action === "create") {
        const title = field(input.title, 100);
        if (!title || !body || !only("title", "body", "kind", ...(tutoring ? ["starts", "discord"] : [])))
          return invalid();
        const link = field(input.discord, 160);
        if (tutoring) {
          const now = Date.now() / 1000;
          if (kind !== "session" || !Number.isSafeInteger(starts) || starts < now - 60 || starts > now + 365 * 86400)
            return json({ error: "Choose a start time within the next year." }, 400);
          if (!discord.test(link)) return json({ error: "Use an HTTPS Discord invite or server channel URL." }, 400);
        } else if (kind !== "room" && kind !== "thread") return invalid();
        const row = await db.prepare(`
          INSERT INTO community_topics(kind,title,body,owner,author,starts,discord)
          VALUES (?,?,?,?,?,?,?) RETURNING id
        `).bind(kind, title, body, email, author, starts ?? null, link || null).first();
        return json(row, 201);
      }
      if (!Number.isSafeInteger(id) || id < 1) return invalid();
      if (!tutoring && action === "post" && only("id", "body") && body) {
        const row = await db.prepare(`
          INSERT INTO community_posts(owner,author,body,topic)
          SELECT ?,?,?,id FROM community_topics WHERE id = ? AND ${scope} RETURNING id
        `).bind(email, author, body, id).first();
        return row ? json(row, 201) : missing();
      }
      if (!only("id")) return invalid();
      if (tutoring && action === "join") {
        const row = await db.prepare(`
          INSERT INTO community_attendees(topic,member)
          SELECT id, ? FROM community_topics WHERE id = ? AND ${scope}
            AND owner <> ? AND starts > unixepoch() - 7200
          ON CONFLICT DO NOTHING RETURNING topic
        `).bind(email, id, email).first();
        return row ? json({ ok: true }) : json({ error: "Cannot join this session." }, 409);
      }
      if (tutoring && action === "leave") {
        await db.prepare("DELETE FROM community_attendees WHERE topic = ? AND member = ?").bind(id, email).run();
        return json({ ok: true });
      }
      if (action === "delete" || (!tutoring && action === "deletePost")) {
        const query = action === "delete" ? `DELETE FROM community_topics WHERE id = ? AND ${scope}`
          : `DELETE FROM community_posts WHERE id = ? AND EXISTS (SELECT 1 FROM community_topics WHERE id = community_posts.topic AND ${scope})`;
        const own = await db.prepare(query + " AND owner = ? RETURNING id").bind(id, email).first();
        if (!own) {
          const officer = await requireOfficerApi();
          if (!officer.ok) return officer.response;
          if (!await db.prepare(query + " RETURNING id").bind(id).first()) return missing();
        }
        return json({ ok: true });
      }
      return invalid();
    } catch {
      return json({ error: "Service unavailable. Please try again." }, 503);
    }
  }
  return { GET: handle, POST: handle };
}
