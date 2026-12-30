import { NextResponse } from "next/server";
import { requireOfficerApi } from "@/lib/requireOfficer";
import {
  buildStandardResourceFilename,
  getFileExtension,
  getGoogleDriveWriteToken,
} from "@/lib/googleDrive";

const VALID_CATEGORIES = new Set(["reviewer", "textbook", "tutorial", "code"]);
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(request: Request) {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  const missingVars = [
    "GOOGLE_DRIVE_CLIENT_EMAIL",
    "GOOGLE_DRIVE_PRIVATE_KEY",
    "GOOGLE_DRIVE_FOLDER_ID",
  ].filter((name) => !process.env[name]);

  if (missingVars.length > 0) {
    return NextResponse.json(
      {
        error: `Google Drive upload is not configured yet (missing: ${missingVars.join(", ")}).`,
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

  const file = formData.get("file");
  const courseCode = String(formData.get("course_code") ?? "").trim().toUpperCase();
  const title = String(formData.get("title") ?? "").trim();
  const term = String(formData.get("term") ?? "").trim();
  const rawCategory = String(formData.get("category") ?? "reviewer").trim();
  const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : "reviewer";
  const academicYear = String(formData.get("academic_year") ?? "").trim();
  const requiresDlsuAuth = formData.get("requires_dlsu_auth") === "0" ? 0 : 1;
  const archived = formData.get("archived") === "1" ? 1 : 0;

  if (!courseCode) {
    return NextResponse.json({ error: "Course code is required" }, { status: 400 });
  }
  if (!title) {
    return NextResponse.json({ error: "Resource title is required" }, { status: 400 });
  }
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Please attach a file to upload" }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "File exceeds the 25 MB upload limit" }, { status: 413 });
  }

  const driveFileName = buildStandardResourceFilename({
    courseCode,
    academicYear,
    term,
    title,
    extension: getFileExtension(file.name),
  });

  try {
    const accessToken = await getGoogleDriveWriteToken();
    const metadata = {
      name: driveFileName,
      parents: [process.env.GOOGLE_DRIVE_FOLDER_ID!],
    };

    const uploadBody = new FormData();
    uploadBody.append(
      "metadata",
      new Blob([JSON.stringify(metadata)], { type: "application/json" })
    );
    uploadBody.append("file", file, driveFileName);

    const driveRes = await fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink&supportsAllDrives=true",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: uploadBody,
      }
    );

    const driveData = (await driveRes.json()) as {
      id?: string;
      webViewLink?: string;
      error?: { message?: string };
    };

    if (!driveRes.ok || !driveData.id) {
      return NextResponse.json(
        { error: driveData.error?.message || "Google Drive upload failed" },
        { status: 502 }
      );
    }

    const driveUrl =
      driveData.webViewLink || `https://drive.google.com/file/d/${driveData.id}/view`;

    const inserted = await authResult.ctx.db
      .prepare(
        `INSERT INTO resources (
          course_code, title, category, academic_year, drive_url,
          requires_dlsu_auth, archived, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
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

    return NextResponse.json({ resource: inserted, fileName: driveFileName }, { status: 201 });
  } catch (error) {
    console.error("Error uploading resource to Google Drive:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to upload resource" },
      { status: 500 }
    );
  }
}
