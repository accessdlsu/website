import { NextRequest, NextResponse } from "next/server";
import { getDB } from "@/lib/db";

const VALID_CATEGORIES = new Set(["general", "workshop", "competition", "assembly"]);

export async function GET(request: NextRequest) {
  const scope = request.nextUrl.searchParams.get("scope");
  const category = request.nextUrl.searchParams.get("category");

  const conditions = ["e.status = 'published'"];
  const params: string[] = [];

  if (scope === "upcoming") {
    conditions.push("date(COALESCE(NULLIF(e.date_end, ''), e.date_start)) >= date('now', '+8 hours')");
  } else if (scope === "past") {
    conditions.push("date(COALESCE(NULLIF(e.date_end, ''), e.date_start)) < date('now', '+8 hours')");
  }

  if (category && VALID_CATEGORIES.has(category)) {
    conditions.push("e.category = ?");
    params.push(category);
  }

  const order = scope === "past" ? "DESC" : "ASC";

  try {
    const db = await getDB();
    const { results } = await db
      .prepare(
        `SELECT e.id, e.slug, e.title, e.category, e.description, e.date_start, e.date_end,
                e.location, e.poster_url, e.registration_mode, e.external_registration_url,
                e.capacity, e.status,
                COUNT(r.id) AS registration_count
           FROM events e
           LEFT JOIN event_registrations r ON r.event_id = e.id
          WHERE ${conditions.join(" AND ")}
          GROUP BY e.id
          ORDER BY e.date_start ${order}`
      )
      .bind(...params)
      .all();

    return NextResponse.json({ events: results ?? [] });
  } catch (error) {
    console.error("Error fetching public events:", error);
    return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 });
  }
}
