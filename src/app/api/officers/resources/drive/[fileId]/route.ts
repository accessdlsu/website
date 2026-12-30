import { NextResponse } from "next/server";
import { requireOfficerApi } from "@/lib/requireOfficer";
import {
  buildStandardResourceFilename,
  getFileExtension,
  getGoogleDriveWriteToken,
} from "@/lib/googleDrive";

const VALID_CATEGORIES = new Set(["reviewer", "textbook", "tutorial", "code"]);
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

export async function PATCH(
  request: Request,
  context: { params: Promise<{ fileId: string }> }
) {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  const { fileId } = await context.params;
  if (!fileId || !/^[A-Za-z0-9_-]+$/.test(fileId)) {
    return NextResponse.json({ error: "Invalid Drive file ID" }, { status: 400 });
  }

  const missingVars = [
    "GOOGLE_DRIVE_CLIENT_EMAIL",
    "GOOGLE_DRIVE_PRIVATE_KEY",
  ].filter((name) => !process.env[name]);

  if (missingVars.length > 0) {
    return NextResponse.json(
      {
        error: `Google Drive edit is not configured yet (missing: ${missingVars.join(", ")}).`,
      },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data" }, { status: 400 });
  }

  const courseCode = String(formData.get("course_code") ?? "").trim().toUpperCase();
  const title = String(formData.get("title") ?? "").trim();
  const term = String(formData.get("term") ?? "").trim();
  const academicYear = String(formData.get("academic_year") ?? "").trim();
  const rawCategory = String(formData.get("category") ?? "reviewer").trim();
  const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : "reviewer";
  const requiresDlsuAuth = formData.get("requires_dlsu_auth") === "0" ? 0 : 1;
  const archived = formData.get("archived") === "1" ? 1 : 0;
  const rawDbId = formData.get("db_id");
  const dbId = rawDbId !== null && rawDbId !== "" ? Number(rawDbId) : null;
  const fileEntry = formData.get("file");
  const replacementFile = fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null;

  if (!courseCode) {
    return NextResponse.json({ error: "Course code is required" }, { status: 400 });
  }
  if (!title) {
    return NextResponse.json({ error: "Resource title is required" }, { status: 400 });
  }
  if (replacementFile && replacementFile.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "File exceeds the 25 MB upload limit" }, { status: 413 });
  }

  try {
    const accessToken = await getGoogleDriveWriteToken();

    // Determine extension: from replacement file or existing Drive filename
    let ext = replacementFile ? getFileExtension(replacementFile.name) : "";
    if (!ext) {
      const metaRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=name&supportsAllDrives=true`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (metaRes.ok) {
        const meta = (await metaRes.json()) as { name?: string };
        if (meta.name) ext = getFileExtension(meta.name);
      }
    }

    const driveFileName = buildStandardResourceFilename({
      courseCode,
      academicYear,
      term,
      title,
      extension: ext,
    });

    let driveRes: Response;
    if (replacementFile) {
      const uploadBody = new FormData();
      uploadBody.append(
        "metadata",
        new Blob([JSON.stringify({ name: driveFileName })], { type: "application/json" })
      );
      uploadBody.append("file", replacementFile, driveFileName);

      driveRes = await fetch(
        `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=multipart&fields=id,name,webViewLink&supportsAllDrives=true`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${accessToken}` },
          body: uploadBody,
        }
      );
    } else {
      driveRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=id,name,webViewLink&supportsAllDrives=true`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: driveFileName }),
        }
      );
    }

    const driveData = (await driveRes.json()) as {
      id?: string;
      name?: string;
      webViewLink?: string;
      error?: { message?: string };
    };

    if (!driveRes.ok || !driveData.id) {
      return NextResponse.json(
        { error: driveData.error?.message || "Google Drive update failed" },
        { status: 502 }
      );
    }

    if (dbId && Number.isInteger(dbId) && dbId > 0) {
      await authResult.ctx.db
        .prepare(
          `UPDATE resources
              SET course_code = ?, title = ?, category = ?, academic_year = ?,
                  requires_dlsu_auth = ?, archived = ?, updated_at = datetime('now')
            WHERE id = ?`
        )
        .bind(courseCode, title, category, academicYear, requiresDlsuAuth, archived, dbId)
        .run();
    }

    return NextResponse.json({
      updated: true,
      fileId: driveData.id,
      fileName: driveData.name || driveFileName,
      replacedFile: Boolean(replacementFile),
    });
  } catch (error) {
    console.error("Error updating Drive resource:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update Drive resource" },
      { status: 500 }
    );
  }
}
