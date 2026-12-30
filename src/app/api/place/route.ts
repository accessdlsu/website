import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { WIDTH, HEIGHT, COLORS, COOLDOWN } from "@/lib/place";

const remainingSql = `
  SELECT MAX(0, expires_at - unixepoch('subsec')) AS seconds
  FROM place_cooldowns WHERE email = ?`;

function unavailable() {
  return Response.json({ error: "Board unavailable" }, { status: 500 });
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const [since, x, y, width, height] = ["since", "x", "y", "width", "height"].map((key) => {
    const values = params.getAll(key);
    return values.length === 1 && /^\d+$/.test(values[0]) ? Number(values[0]) : NaN;
  });
  const incremental = params.has("since");
  if (incremental) {
    if (!Number.isSafeInteger(since)) {
      return Response.json({ error: "Invalid cursor" }, { status: 400 });
    }
  } else if (!validIndex(x, WIDTH) || !validIndex(y, HEIGHT) ||
      !validIndex(width - 1, 192) || !validIndex(height - 1, 128) ||
      x + width > WIDTH || y + height > HEIGHT) {
    return Response.json({ error: "Invalid viewport" }, { status: 400 });
  }

  try {
    const email = (await auth())?.user?.email?.toLowerCase();
    const db = await getDB();
    const limit = 10_000;
    const query = incremental
      ? db.prepare(`
          SELECT seq, x, y, color FROM place_changes
          WHERE seq > ? ORDER BY seq LIMIT ?
        `).bind(since, limit + 1)
      // Keep rows outermost so each row uses one (y, x) primary key range.
      : db.prepare(`
        WITH RECURSIVE rows(ry) AS (
          SELECT ? UNION ALL SELECT ry + 1 FROM rows WHERE ry + 1 < ?
        )
        SELECT x, y, color FROM rows CROSS JOIN place_pixels
        WHERE y = ry AND x >= ? AND x < ?
      `).bind(y, y + height, x, x + width);
    const [{ results }, seconds] = await Promise.all([
      query.all<{ x: number; y: number; color: number; seq?: number }>(),
      email ? db.prepare(remainingSql).bind(email).first<number>("seconds") : 0,
    ]);
    const remaining = Math.ceil(seconds ?? 0);
    const more = incremental && results.length > limit;
    if (more) results.pop();
    return Response.json(
      incremental
        ? {
            pixels: results.map(({ x, y, color }) => ({ x, y, color })),
            cursor: results.at(-1)?.seq ?? since,
            more,
            remaining,
          }
        : { pixels: results, remaining },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return unavailable();
  }
}

function validIndex(value: unknown, limit: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < limit;
}

export async function POST(request: Request) {
  try {
    const email = (await auth())?.user?.email?.toLowerCase();
    if (!email || !email.endsWith("@dlsu.edu.ph")) {
      return Response.json({ error: "DLSU sign-in required" }, { status: email ? 403 : 401 });
    }

    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      return Response.json({ error: "Expected JSON" }, { status: 415 });
    }

    const { x, y, color } = ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;
    if (!validIndex(x, WIDTH) || !validIndex(y, HEIGHT) || !validIndex(color, COLORS.length)) {
      return Response.json({ error: "Invalid pixel" }, { status: 400 });
    }

    const db = await getDB();
    const id = crypto.randomUUID();
    // Only the request that claimed the cooldown can paint in this D1 transaction.
    const claimed = "EXISTS (SELECT 1 FROM place_cooldowns WHERE email = ? AND placement_id = ?)";
    const [claim, , timer] = await db.batch<{ seconds: number }>([
      db.prepare(`
        INSERT INTO place_cooldowns (email, expires_at, placement_id)
        SELECT ?, unixepoch('subsec') + ?, ?
        WHERE COALESCE((SELECT color FROM place_pixels WHERE x = ? AND y = ?), 0) <> ?
        ON CONFLICT(email) DO UPDATE SET
          expires_at = excluded.expires_at, placement_id = excluded.placement_id
        WHERE place_cooldowns.expires_at <= unixepoch('subsec')
      `).bind(email, COOLDOWN, id, x, y, color),
      color === 0
        ? db.prepare(`DELETE FROM place_pixels WHERE x = ? AND y = ? AND ${claimed}`)
            .bind(x, y, email, id)
        : db.prepare(`INSERT OR REPLACE INTO place_pixels (x, y, color)
                      SELECT ?, ?, ? WHERE ${claimed}`).bind(x, y, color, email, id),
      db.prepare(remainingSql).bind(email),
    ]);

    const remaining = Math.ceil(timer.results[0]?.seconds ?? 0);
    if (claim.meta.changes) return Response.json({ remaining });
    if (remaining) {
      return Response.json({ error: "Cooldown active", remaining }, { status: 429 });
    }
    return Response.json({ error: "Pixel unchanged", remaining }, { status: 409 });
  } catch {
    return unavailable();
  }
}
