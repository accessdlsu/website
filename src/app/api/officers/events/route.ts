import { NextRequest, NextResponse } from "next/server";
import { requireOfficerApi } from "@/lib/requireOfficer";

const VALID_CATEGORIES = new Set(["general", "workshop", "competition", "assembly", "spiritual"]);
const VALID_REG_MODES = new Set(["builtin", "external", "both", "none"]);
const VALID_STATUSES = new Set(["draft", "published", "archived"]);

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function isSafeUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function GET() {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  try {
    const { results } = await authResult.ctx.db
      .prepare(
        `SELECT e.*,
                COUNT(r.id) AS registration_count,
                SUM(CASE WHEN r.checked_in_at IS NOT NULL THEN 1 ELSE 0 END) AS checked_in_count
           FROM events e
           LEFT JOIN event_registrations r ON r.event_id = e.id
          GROUP BY e.id
          ORDER BY e.date_start DESC`
      )
      .all();

    return NextResponse.json({ events: results ?? [] });
  } catch (error) {
    console.error("Error listing events:", error);
    return NextResponse.json({ error: "Failed to load events" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const dateStart = typeof body.date_start === "string" ? body.date_start.trim() : "";
  const rawSlug = typeof body.slug === "string" && body.slug.trim() ? body.slug : title;
  const slug = slugify(rawSlug);
  const category =
    typeof body.category === "string" && VALID_CATEGORIES.has(body.category)
      ? body.category
      : "general";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const dateEnd =
    typeof body.date_end === "string" && body.date_end.trim() ? body.date_end.trim() : null;
  const extraDatesArr = Array.isArray(body.extra_dates)
    ? body.extra_dates
        .filter((d): d is string => typeof d === "string" && d.trim().length > 0)
        .map((d) => d.trim())
    : [];
  const extraDates = extraDatesArr.length > 0 ? JSON.stringify(extraDatesArr) : null;
  const location = typeof body.location === "string" ? body.location.trim() : "";
  const posterUrl =
    typeof body.poster_url === "string" && body.poster_url.trim()
      ? body.poster_url.trim()
      : null;
  const subPubsArr = Array.isArray(body.sub_pubs)
    ? body.sub_pubs
        .filter((u): u is string => typeof u === "string" && u.trim().length > 0 && isSafeUrl(u.trim()))
        .map((u) => u.trim())
    : [];
  const subPubs = subPubsArr.length > 0 ? JSON.stringify(subPubsArr) : null;
  const registrationMode =
    typeof body.registration_mode === "string" && VALID_REG_MODES.has(body.registration_mode)
      ? body.registration_mode
      : "builtin";
  const externalUrl =
    typeof body.external_registration_url === "string" && body.external_registration_url.trim()
      ? body.external_registration_url.trim()
      : null;
  const rawCapacity = body.capacity;
  const capacity =
    rawCapacity === null || rawCapacity === undefined || rawCapacity === ""
      ? null
      : Number.isFinite(Number(rawCapacity)) && Number(rawCapacity) > 0
        ? Math.floor(Number(rawCapacity))
        : null;
  const status =
    typeof body.status === "string" && VALID_STATUSES.has(body.status) ? body.status : "draft";

  if (!title) {
    return NextResponse.json({ error: "Event title is required" }, { status: 400 });
  }
  if (!dateStart) {
    return NextResponse.json({ error: "Start date is required" }, { status: 400 });
  }
  if (!slug) {
    return NextResponse.json({ error: "Valid slug or title is required" }, { status: 400 });
  }
  if (posterUrl && !isSafeUrl(posterUrl)) {
    return NextResponse.json({ error: "Poster URL must start with http:// or https://" }, { status: 400 });
  }
  if (externalUrl && !isSafeUrl(externalUrl)) {
    return NextResponse.json(
      { error: "External registration URL must start with http:// or https://" },
      { status: 400 }
    );
  }

  try {
    const inserted = await authResult.ctx.db
      .prepare(
        `INSERT INTO events (
          slug, title, category, description, date_start, date_end, extra_dates, location,
          poster_url, sub_pubs, registration_mode, external_registration_url, capacity,
          status, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING *`
      )
      .bind(
        slug,
        title,
        category,
        description,
        dateStart,
        dateEnd,
        extraDates,
        location,
        posterUrl,
        subPubs,
        registrationMode,
        externalUrl,
        capacity,
        status,
        authResult.ctx.officer.email
      )
      .first();

    return NextResponse.json({ event: inserted }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes("UNIQUE constraint failed")) {
      return NextResponse.json({ error: "An event with that slug already exists" }, { status: 409 });
    }
    console.error("Error creating event:", error);
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 });
  }
}
