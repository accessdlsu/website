import { getCurrentAcademicYear } from "@/lib/academicYear";
import { directoryCards } from "@/lib/cardEditions";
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

const places = { room: ["cafe", "arcade", "campfire"], thread: ["workshop", "library", "board"] };
const topicFields = "id, title, body, author, created, kind, place, owner = ? AS mine";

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
        const place = params.get("place");
        if (params.size && (tutoring || params.size !== 1)) return invalid();
        if (place !== null && !places.room.includes(place) && !places.thread.includes(place)) return invalid();
        if (params.get("inbox") === "1") {
          const name = user?.name?.trim();
          const { results } = await db.prepare(`
            SELECT p.id, p.author, p.body, t.title, p.topic, t.place, p.created
            FROM community_posts p JOIN community_topics t ON t.id = p.topic
            LEFT JOIN community_posts parent ON parent.id = p.reply_to
            WHERE ${scope} AND p.owner <> ? AND (parent.owner = ? OR t.owner = ?
              OR instr(lower(p.body), lower(?)) > 0)
            ORDER BY p.id DESC LIMIT 50
          `).bind(email, email, email, name ? "@" + name : null).all();
          return json(results);
        }
        if (params.size && place === null) {
          const id = Number(params.get("entry") ?? params.get("card") ?? params.get("topic"));
          if (!Number.isSafeInteger(id) || id < 1) return invalid();
          if (params.has("entry")) {
            const row = await db.prepare(`SELECT ${topicFields} FROM community_topics WHERE id = ? AND ${scope}`)
              .bind(email, id).first();
            return row ? json(row) : missing();
          }
          if (params.has("card")) {
            const post = await db.prepare(`
              SELECT p.owner FROM community_posts p JOIN community_topics t ON t.id = p.topic
              WHERE p.id = ? AND ${scope}
            `).bind(id).first<{ owner: string }>();
            if (!post) return missing();
            const card = await db.prepare(`
              SELECT display_name AS name, edition, program AS detail, bio FROM (${directoryCards}) WHERE mine
            `).bind(getCurrentAcademicYear(), post.owner).first();
            return card ? json(card) : missing();
          }
          const { results } = await db.prepare(`
            SELECT p.id, p.author, p.body, p.created, p.owner = ? AS mine, parent.author AS replyToAuthor,
              count(CASE WHEN r.reaction = 'heart' THEN 1 END) AS heart,
              count(CASE WHEN r.reaction = 'cheer' THEN 1 END) AS cheer,
              count(CASE WHEN r.reaction = 'star' THEN 1 END) AS star,
              max(CASE WHEN r.member = ? THEN r.reaction END) AS myReaction
            FROM community_posts p JOIN community_topics t ON t.id = p.topic
            LEFT JOIN community_posts parent ON parent.id = p.reply_to
            LEFT JOIN community_reactions r ON r.post = p.id
            WHERE p.topic = ? AND ${scope} GROUP BY p.id ORDER BY p.id DESC LIMIT 100
          `).bind(email, email, id).all();
          return json(results.map(({ heart, cheer, star, ...post }) => ({ ...post, reactions: { heart, cheer, star } })));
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
          SELECT ${topicFields} FROM community_topics WHERE ${scope} ${place ? "AND place = ?" : ""} ORDER BY id DESC LIMIT 100
        `;
        return json((await db.prepare(query).bind(...(tutoring ? [email, email] : place ? [email, place] : [email])).all()).results);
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
        if (!title || !body || !only("title", "body", "kind", ...(tutoring ? ["starts", "discord"] : ["place"])))
          return invalid();
        const link = field(input.discord, 160);
        if (tutoring) {
          const now = Date.now() / 1000;
          if (kind !== "session" || !Number.isSafeInteger(starts) || starts < now - 60 || starts > now + 365 * 86400)
            return json({ error: "Choose a start time within the next year." }, 400);
          if (!discord.test(link)) return json({ error: "Use an HTTPS Discord invite or server channel URL." }, 400);
        } else {
          if (kind !== "room" && kind !== "thread") return invalid();
          const place = input.place === undefined ? (kind === "room" ? "campfire" : "board") : input.place;
          if (!(kind === "room" ? places.room : places.thread).includes(place)) return invalid();
          const row = await db.prepare(`
            INSERT INTO community_topics(kind,title,body,owner,author,place)
            VALUES (?,?,?,?,?,?) RETURNING id, id AS topic
          `).bind(kind, title, body, email, author, place).first();
          return json({ ...row, list: true }, 201);
        }
        const row = await db.prepare(`
          INSERT INTO community_topics(kind,title,body,owner,author,starts,discord)
          VALUES (?,?,?,?,?,?,?) RETURNING id
        `).bind(kind, title, body, email, author, starts ?? null, link || null).first();
        return json(row, 201);
      }
      if (!Number.isSafeInteger(id) || id < 1) return invalid();
      if (!tutoring && action === "post" && only("id", "body", "replyTo") && body) {
        const { replyTo } = input;
        if (replyTo !== undefined && (!Number.isSafeInteger(replyTo) || replyTo < 1)) return invalid();
        const row = await db.prepare(`
          INSERT INTO community_posts(owner,author,body,topic,reply_to)
          SELECT ?,?,?,t.id,? FROM community_topics t WHERE t.id = ? AND ${scope}
            AND (? IS NULL OR EXISTS (SELECT 1 FROM community_posts WHERE id = ? AND topic = t.id))
          RETURNING id, topic
        `).bind(email, author, body, replyTo ?? null, id, replyTo ?? null, replyTo ?? null).first();
        return row ? json(row, 201) : missing();
      }
      if (!tutoring && action === "react" && only("id", "reaction")) {
        const { reaction } = input;
        if (!["heart", "cheer", "star", ""].includes(reaction)) return invalid();
        const post = await db.prepare(`
          SELECT p.topic FROM community_posts p JOIN community_topics t ON t.id = p.topic
          WHERE p.id = ? AND ${scope}
        `).bind(id).first<{ topic: number }>();
        if (!post) return missing();
        if (reaction) {
          await db.prepare(`
            INSERT INTO community_reactions(post,member,reaction) VALUES (?,?,?)
            ON CONFLICT(post,member) DO UPDATE SET reaction = excluded.reaction
          `).bind(id, email, reaction).run();
        } else {
          await db.prepare("DELETE FROM community_reactions WHERE post = ? AND member = ?").bind(id, email).run();
        }
        return json({ ok: true, topic: post.topic });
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
        const returning = action === "delete" ? " RETURNING id AS topic" : " RETURNING topic";
        let own = await db.prepare(query + " AND owner = ?" + returning).bind(id, email).first();
        if (!own) {
          const officer = await requireOfficerApi();
          if (!officer.ok) return officer.response;
          own = await db.prepare(query + returning).bind(id).first();
          if (!own) return missing();
        }
        return json(tutoring ? { ok: true } : { ok: true, ...own, list: action === "delete" });
      }
      return invalid();
    } catch {
      return json({ error: "Service unavailable. Please try again." }, 503);
    }
  }
  return { GET: handle, POST: handle };
}
