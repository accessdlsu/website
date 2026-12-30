import { NextResponse } from "next/server";
import { requireOfficerApi } from "@/lib/requireOfficer";
import { getFileExtension, getGoogleDriveWriteToken } from "@/lib/googleDrive";

const MAX_PUB_BYTES = 10 * 1024 * 1024; // 10 MB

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
  const kind = formData.get("kind") === "sub" ? "SUB" : "MAIN";
  const rawTitle = String(formData.get("event_title") ?? "EVENT").trim();
  const safeTitle =
    rawTitle
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "EVENT";

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Please select an image file" }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "Only image files are allowed for pubs" }, { status: 400 });
  }
  if (file.size > MAX_PUB_BYTES) {
    return NextResponse.json({ error: "Image exceeds the 10 MB limit" }, { status: 413 });
  }

  const ext = getFileExtension(file.name) || ".png";
  const driveName = `PUB_${safeTitle}_${kind}_${Date.now()}${ext}`;

  try {
    const accessToken = await getGoogleDriveWriteToken();
    const metadata = {
      name: driveName,
      parents: [process.env.GOOGLE_DRIVE_FOLDER_ID!],
    };

    const uploadBody = new FormData();
    uploadBody.append(
      "metadata",
      new Blob([JSON.stringify(metadata)], { type: "application/json" })
    );
    uploadBody.append("file", file, driveName);

    const driveRes = await fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name&supportsAllDrives=true",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body: uploadBody,
      }
    );

    const driveData = (await driveRes.json()) as {
      id?: string;
      error?: { message?: string };
    };
    if (!driveRes.ok || !driveData.id) {
      return NextResponse.json(
        { error: driveData.error?.message || "Google Drive upload failed" },
        { status: 502 }
      );
    }

    // Grant public read permission so <img> tags can render the pub
    await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(driveData.id)}/permissions?supportsAllDrives=true`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: "reader", type: "anyone" }),
      }
    );

    return NextResponse.json(
      {
        fileId: driveData.id,
        url: `https://lh3.googleusercontent.com/d/${driveData.id}`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error uploading event pub:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to upload pub" },
      { status: 500 }
    );
  }
}
