import { NextRequest, NextResponse } from "next/server";
import { isResourceUrl } from "@/lib/resourceUrl";
import { requireOfficerApi } from "@/lib/requireOfficer";

const VALID_CATEGORIES = new Set(["reviewer", "textbook", "tutorial", "code"]);

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  const resourceId = Number(id);
  if (!Number.isInteger(resourceId) || resourceId <= 0) {
    return NextResponse.json({ error: "Invalid resource ID" }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const updates: string[] = [];
  const values: (string | number)[] = [];

  if (typeof body.course_code === "string") {
    const code = body.course_code.trim().toUpperCase();
    if (!code) return NextResponse.json({ error: "Course code cannot be empty" }, { status: 400 });
    updates.push("course_code = ?");
    values.push(code);
  }
  if (typeof body.title === "string") {
    const title = body.title.trim();
    if (!title) return NextResponse.json({ error: "Title cannot be empty" }, { status: 400 });
    updates.push("title = ?");
    values.push(title);
  }
  if (typeof body.category === "string") {
    if (!VALID_CATEGORIES.has(body.category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }
    updates.push("category = ?");
    values.push(body.category);
  }
  if (typeof body.academic_year === "string") {
    updates.push("academic_year = ?");
    values.push(body.academic_year.trim());
  }
  if (typeof body.drive_url === "string") {
    const url = body.drive_url.trim();
    if (!url || !isResourceUrl(url)) {
      return NextResponse.json(
        { error: "Resource URL must start with http:// or https://" },
        { status: 400 }
      );
    }
    updates.push("drive_url = ?", "source = 'external'");
    values.push(url);
  }
  if (typeof body.requires_dlsu_auth === "boolean" || typeof body.requires_dlsu_auth === "number") {
    updates.push("requires_dlsu_auth = ?");
    values.push(body.requires_dlsu_auth ? 1 : 0);
  }
  if (typeof body.archived === "boolean" || typeof body.archived === "number") {
    updates.push("archived = ?");
    values.push(body.archived ? 1 : 0);
  }

  if (updates.length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  updates.push("updated_at = datetime('now')");
  values.push(resourceId);

  try {
    const updated = await authResult.ctx.db
      .prepare(`UPDATE resources SET ${updates.join(", ")} WHERE id = ? RETURNING *`)
      .bind(...values)
      .first();

    if (!updated) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }

    return NextResponse.json({ resource: updated });
  } catch (error) {
    console.error("Error updating resource:", error);
    return NextResponse.json({ error: "Failed to update resource" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  const resourceId = Number(id);
  if (!Number.isInteger(resourceId) || resourceId <= 0) {
    return NextResponse.json({ error: "Invalid resource ID" }, { status: 400 });
  }

  try {
    const result = await authResult.ctx.db
      .prepare("DELETE FROM resources WHERE id = ?")
      .bind(resourceId)
      .run();

    if (!result.meta?.changes) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Error deleting resource:", error);
    return NextResponse.json({ error: "Failed to delete resource" }, { status: 500 });
  }
}
