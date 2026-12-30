import { validEdition } from "@/lib/cardEditions";
import { linkedIn, parseProfile } from "@/lib/alumni";
import { NextRequest, NextResponse } from "next/server";
import { requireOfficerApi } from "@/lib/requireOfficer";
import { getCurrentAcademicYear, isPastAcademicYear, isValidAcademicYear } from "@/lib/academicYear";

type DirectoryTab = "members" | "officers" | "alumni";

const VALID_TABS = new Set<DirectoryTab>(["members", "officers", "alumni"]);
const VALID_MEMBER_STATUSES = new Set(["active", "inactive", "pending"]);

function getTab(value: string | null): DirectoryTab | null {
  if (!value || !VALID_TABS.has(value as DirectoryTab)) return null;
  return value as DirectoryTab;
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
  const rowId = Number(id);
  if (!Number.isInteger(rowId) || rowId <= 0) {
    return NextResponse.json({ error: "Invalid record ID" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const tab = getTab(
    typeof body.tab === "string" ? body.tab : request.nextUrl.searchParams.get("tab")
  );
  if (!tab) {
    return NextResponse.json({ error: "Invalid directory tab" }, { status: 400 });
  }

  const updates: string[] = [];
  const values: (string | number | null)[] = [];

  if (typeof body.name === "string") {
    const name = body.name.trim();
    if (!name) return NextResponse.json({ error: "Name cannot be empty" }, { status: 400 });
    updates.push("name = ?");
    values.push(name);
  }

  const currentAy = getCurrentAcademicYear();

  if (tab === "officers") {
    if (typeof body.publish_card === "boolean") {
      updates.push("publish_card = ?");
      values.push(Number(body.publish_card));
    }
    const existingOfficer = await authResult.ctx.db
      .prepare("SELECT email FROM officers WHERE id = ?")
      .bind(rowId)
      .first<{ email: string }>();

    if (typeof body.email === "string") {
      const email = body.email.trim().toLowerCase();
      if (
        existingOfficer?.email.toLowerCase() === "access@dlsu.edu.ph" &&
        email !== "access@dlsu.edu.ph"
      ) {
        return NextResponse.json(
          { error: "The root access@dlsu.edu.ph email cannot be changed" },
          { status: 403 }
        );
      }
      if (!email || !email.endsWith("@dlsu.edu.ph")) {
        return NextResponse.json(
          { error: "Officer email must be a valid @dlsu.edu.ph address" },
          { status: 400 }
        );
      }
      updates.push("email = ?");
      values.push(email);
    }
    if (typeof body.position === "string") {
      const position = body.position.trim();
      if (!position) return NextResponse.json({ error: "Position cannot be empty" }, { status: 400 });
      updates.push("position = ?");
      values.push(position);
    }
    if (typeof body.academic_year === "string") {
      const ay = body.academic_year.trim();
      if (isValidAcademicYear(ay)) {
        const effectiveEmail =
          typeof body.email === "string"
            ? body.email.trim().toLowerCase()
            : existingOfficer?.email.toLowerCase() ?? "";
        updates.push("academic_year = ?");
        values.push(ay);
        updates.push("archived = ?");
        values.push(isPastAcademicYear(ay, currentAy) && effectiveEmail !== "access@dlsu.edu.ph" ? 1 : 0);
      }
    }
  } else if (tab === "alumni") {
    if ("profile" in body) {
      const profile = parseProfile(body.profile);
      if (!profile || (profile.showLinkedIn && !linkedIn(typeof body.linkedin_url === "string" ? body.linkedin_url : null)))
        return NextResponse.json({ error: "Check profile fields and use a valid HTTPS LinkedIn profile URL." }, { status: 400 });
      updates.push("profile = ?");
      values.push(JSON.stringify(profile));
    }
    if (typeof body.email === "string") {
      updates.push("email = ?");
      values.push(body.email.trim().toLowerCase() || null);
    }
    if (typeof body.batch === "string") {
      updates.push("batch = ?");
      values.push(body.batch.trim() || null);
    }
    if (typeof body.company === "string") {
      updates.push("company = ?");
      values.push(body.company.trim() || null);
    }
    if (typeof body.role === "string") {
      updates.push("role = ?");
      values.push(body.role.trim() || null);
    }
    if (typeof body.linkedin_url === "string") {
      const url = body.linkedin_url.trim() || null;
      if (url && !isSafeUrl(url)) {
        return NextResponse.json(
          { error: "LinkedIn URL must start with http:// or https://" },
          { status: 400 }
        );
      }
      updates.push("linkedin_url = ?");
      values.push(url);
    }
    if (typeof body.bio === "string") {
      updates.push("bio = ?");
      values.push(body.bio.trim() || null);
    }
    if (typeof body.featured === "boolean" || typeof body.featured === "number") {
      updates.push("featured = ?");
      values.push(body.featured ? 1 : 0);
    }
    updates.push("updated_at = datetime('now')");
  } else {
    // members
    if ("card_edition" in body) {
      if (!validEdition(body.card_edition)) return NextResponse.json({ error: "Invalid card edition" }, { status: 400 });
      updates.push("card_edition = ?");
      values.push(typeof body.card_edition === "string" && body.card_edition || null);
    }
    if (typeof body.email === "string") {
      const email = body.email.trim().toLowerCase();
      if (!email) return NextResponse.json({ error: "Email cannot be empty" }, { status: 400 });
      updates.push("email = ?");
      values.push(email);
    }
    if (typeof body.id_number === "string") {
      updates.push("id_number = ?");
      values.push(body.id_number.trim() || null);
    }
    if (typeof body.batch === "string") {
      updates.push("batch = ?");
      values.push(body.batch.trim() || null);
    }
    if (typeof body.committee === "string") {
      updates.push("committee = ?");
      values.push(body.committee.trim() || null);
    }
    if (typeof body.status === "string") {
      if (!VALID_MEMBER_STATUSES.has(body.status)) {
        return NextResponse.json({ error: "Invalid member status" }, { status: 400 });
      }
      updates.push("status = ?");
      values.push(body.status);
    }
    if (typeof body.notes === "string") {
      updates.push("notes = ?");
      values.push(body.notes.trim() || null);
    }
    if (typeof body.academic_year === "string") {
      const ay = body.academic_year.trim();
      if (isValidAcademicYear(ay)) {
        updates.push("academic_year = ?");
        values.push(ay);
        updates.push("archived = ?");
        values.push(isPastAcademicYear(ay, currentAy) ? 1 : 0);
      }
    }
    updates.push("updated_at = datetime('now')");
  }

  if (updates.length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  values.push(rowId);

  try {
    const updated = await authResult.ctx.db
      .prepare(`UPDATE ${tab} SET ${updates.join(", ")} WHERE id = ? RETURNING *`)
      .bind(...values)
      .first();

    if (!updated) {
      return NextResponse.json({ error: "Record not found" }, { status: 404 });
    }

    return NextResponse.json({ row: updated });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes("UNIQUE constraint failed")) {
      return NextResponse.json({ error: "A record with that email already exists" }, { status: 409 });
    }
    console.error(`Error updating ${tab} record:`, error);
    return NextResponse.json({ error: `Failed to update ${tab} record` }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  const rowId = Number(id);
  if (!Number.isInteger(rowId) || rowId <= 0) {
    return NextResponse.json({ error: "Invalid record ID" }, { status: 400 });
  }

  const tab = getTab(request.nextUrl.searchParams.get("tab"));
  if (!tab) {
    return NextResponse.json({ error: "Invalid directory tab" }, { status: 400 });
  }

  if (tab === "officers") {
    const target = await authResult.ctx.db
      .prepare("SELECT email FROM officers WHERE id = ?")
      .bind(rowId)
      .first<{ email: string }>();

    if (target?.email.toLowerCase() === "access@dlsu.edu.ph") {
      return NextResponse.json(
        { error: "The root access@dlsu.edu.ph account cannot be removed" },
        { status: 403 }
      );
    }

    if (rowId === authResult.ctx.officer.id) {
      return NextResponse.json(
        { error: "You cannot remove your own active officer account" },
        { status: 400 }
      );
    }
  }

  try {
    const result = await authResult.ctx.db
      .prepare(`DELETE FROM ${tab} WHERE id = ?`)
      .bind(rowId)
      .run();

    if (!result.meta?.changes) {
      return NextResponse.json({ error: "Record not found" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error(`Error deleting ${tab} record:`, error);
    return NextResponse.json({ error: `Failed to delete ${tab} record` }, { status: 500 });
  }
}
