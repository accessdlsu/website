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

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const updates: string[] = [];
  const values: (string | number | null)[] = [];

  if (typeof body.title === "string") {
    const title = body.title.trim();
    if (!title) return NextResponse.json({ error: "Title cannot be empty" }, { status: 400 });
    updates.push("title = ?");
    values.push(title);
  }
  if (typeof body.slug === "string") {
    const slug = slugify(body.slug);
    if (!slug) return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
    updates.push("slug = ?");
    values.push(slug);
  }
  if (typeof body.category === "string" && VALID_CATEGORIES.has(body.category)) {
    updates.push("category = ?");
    values.push(body.category);
  }
  if (typeof body.description === "string") {
    updates.push("description = ?");
    values.push(body.description.trim());
  }
  if (typeof body.date_start === "string") {
    const dateStart = body.date_start.trim();
    if (!dateStart) return NextResponse.json({ error: "Start date cannot be empty" }, { status: 400 });
    updates.push("date_start = ?");
    values.push(dateStart);
  }
  if ("date_end" in body) {
    updates.push("date_end = ?");
    values.push(typeof body.date_end === "string" && body.date_end.trim() ? body.date_end.trim() : null);
  }
  if ("extra_dates" in body) {
    const arr = Array.isArray(body.extra_dates)
      ? body.extra_dates
          .filter((d): d is string => typeof d === "string" && d.trim().length > 0)
          .map((d) => d.trim())
      : [];
    updates.push("extra_dates = ?");
    values.push(arr.length > 0 ? JSON.stringify(arr) : null);
  }
  if (typeof body.location === "string") {
    updates.push("location = ?");
    values.push(body.location.trim());
  }
  if ("poster_url" in body) {
    const posterUrl =
      typeof body.poster_url === "string" && body.poster_url.trim()
        ? body.poster_url.trim()
        : null;
    if (posterUrl && !isSafeUrl(posterUrl)) {
      return NextResponse.json({ error: "Poster URL must start with http:// or https://" }, { status: 400 });
    }
    updates.push("poster_url = ?");
    values.push(posterUrl);
  }
  if ("sub_pubs" in body) {
    const arr = Array.isArray(body.sub_pubs)
      ? body.sub_pubs
          .filter((u): u is string => typeof u === "string" && u.trim().length > 0 && isSafeUrl(u.trim()))
          .map((u) => u.trim())
      : [];
    updates.push("sub_pubs = ?");
    values.push(arr.length > 0 ? JSON.stringify(arr) : null);
  }
  if (typeof body.registration_mode === "string" && VALID_REG_MODES.has(body.registration_mode)) {
    updates.push("registration_mode = ?");
    values.push(body.registration_mode);
  }
  if ("external_registration_url" in body) {
    const externalUrl =
      typeof body.external_registration_url === "string" && body.external_registration_url.trim()
        ? body.external_registration_url.trim()
        : null;
    if (externalUrl && !isSafeUrl(externalUrl)) {
      return NextResponse.json(
        { error: "External registration URL must start with http:// or https://" },
        { status: 400 }
      );
    }
    updates.push("external_registration_url = ?");
    values.push(externalUrl);
  }
  if ("capacity" in body) {
    const raw = body.capacity;
    const cap =
      raw === null || raw === undefined || raw === ""
        ? null
        : Number.isFinite(Number(raw)) && Number(raw) > 0
          ? Math.floor(Number(raw))
          : null;
    updates.push("capacity = ?");
    values.push(cap);
  }
  if (typeof body.status === "string" && VALID_STATUSES.has(body.status)) {
    updates.push("status = ?");
    values.push(body.status);
  }

  if (updates.length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  updates.push("updated_at = datetime('now')");
  values.push(eventId);

  try {
    const updated = await authResult.ctx.db
      .prepare(`UPDATE events SET ${updates.join(", ")} WHERE id = ? RETURNING *`)
      .bind(...values)
      .first();

    if (!updated) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }
    return NextResponse.json({ event: updated });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes("UNIQUE constraint failed")) {
      return NextResponse.json({ error: "Another event already uses that slug" }, { status: 409 });
    }
    console.error("Error updating event:", error);
    return NextResponse.json({ error: "Failed to update event" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
  }

  try {
    const deleted = await authResult.ctx.db
      .prepare("DELETE FROM events WHERE id = ? RETURNING id")
      .bind(eventId)
      .first();

    if (!deleted) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id: eventId });
  } catch (error) {
    console.error("Error deleting event:", error);
    return NextResponse.json({ error: "Failed to delete event" }, { status: 500 });
  }
}
