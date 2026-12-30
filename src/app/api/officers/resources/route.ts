import { NextRequest, NextResponse } from "next/server";
import { isResourceUrl } from "@/lib/resourceUrl";
import { requireOfficerApi } from "@/lib/requireOfficer";

const VALID_CATEGORIES = new Set(["reviewer", "textbook", "tutorial", "code"]);

export async function GET() {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  try {
    const { results } = await authResult.ctx.db
      .prepare(
        `SELECT id, source, course_code, title, category, academic_year, drive_url,
                requires_dlsu_auth, archived, created_by, created_at, updated_at
           FROM resources
          ORDER BY created_at DESC`
      )
      .all();

    return NextResponse.json({ resources: results ?? [] });
  } catch (error) {
    console.error("Error listing resources:", error);
    return NextResponse.json({ error: "Failed to load resources" }, { status: 500 });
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

  const courseCode =
    typeof body.course_code === "string" ? body.course_code.trim().toUpperCase() : "";
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const category =
    typeof body.category === "string" && VALID_CATEGORIES.has(body.category)
      ? body.category
      : "reviewer";
  const academicYear = typeof body.academic_year === "string" ? body.academic_year.trim() : "";
  const driveUrl = typeof body.drive_url === "string" ? body.drive_url.trim() : "";
  const requiresDlsuAuth = body.requires_dlsu_auth === false || body.requires_dlsu_auth === 0 ? 0 : 1;
  const archived = body.archived === true || body.archived === 1 ? 1 : 0;

  if (!courseCode) {
    return NextResponse.json({ error: "Course code is required" }, { status: 400 });
  }
  if (!title) {
    return NextResponse.json({ error: "Resource title is required" }, { status: 400 });
  }
  if (!driveUrl || !isResourceUrl(driveUrl)) {
    return NextResponse.json(
      { error: "Resource URL must start with http:// or https://" },
      { status: 400 }
    );
  }

  try {
    const inserted = await authResult.ctx.db
      .prepare(
        `INSERT INTO resources (
          course_code, title, category, academic_year, drive_url,
          requires_dlsu_auth, archived, created_by, source
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'external')
        RETURNING *`
      )
      .bind(
        courseCode,
        title,
        category,
        academicYear,
        driveUrl,
        requiresDlsuAuth,
        archived,
        authResult.ctx.officer.email
      )
      .first();

    return NextResponse.json({ resource: inserted }, { status: 201 });
  } catch (error) {
    console.error("Error creating resource:", error);
    return NextResponse.json({ error: "Failed to create resource" }, { status: 500 });
  }
}
