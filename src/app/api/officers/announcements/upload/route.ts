import { getGoogleDriveWriteToken } from "@/lib/googleDrive";
import { withOfficer } from "../handler";

const limit = 10 * 1024 * 1024;

async function fileType(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const header = String.fromCharCode(...bytes);
  if (header.startsWith("%PDF-")) return "application/pdf";
  if (header.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (header.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (header.startsWith("RIFF") && header.slice(8) === "WEBP") return "image/webp";
}

export function POST(request: Request) {
  return withOfficer(async () => {
    const tooLarge = () => Response.json({ error: "Attachment exceeds 10 MB." }, { status: 413 });
    if (Number(request.headers.get("content-length")) > limit + 65536) return tooLarge();
    const data = await request.formData().catch(() => null);
    const file = data?.get("file");
    if (!(file instanceof File) || !file.size) return Response.json({ error: "Select a file." }, { status: 400 });
    if (file.size > limit) return tooLarge();
    const mimeType = await fileType(file);
    if (!mimeType) return Response.json({ error: "Choose a PDF, PNG, JPEG or WebP file." }, { status: 400 });

    const folder = process.env.GOOGLE_DRIVE_FOLDER_ID;
    if (!folder) return Response.json({ error: "Attachment storage is not configured." }, { status: 503 });
    const metadata = {
      name: "Announcement_" + file.name.slice(-160), mimeType, parents: [folder],
      appProperties: { purpose: "access-announcement" },
    };
    const boundary = crypto.randomUUID();
    const token = await getGoogleDriveWriteToken();
    const response = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id&supportsAllDrives=true", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "multipart/related; boundary=" + boundary },
      body: new Blob([
        "--" + boundary + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n",
        JSON.stringify(metadata), "\r\n--" + boundary + "\r\nContent-Type: " + mimeType + "\r\n\r\n",
        file, "\r\n--" + boundary + "--\r\n",
      ]),
    });
    const result = response.ok ? await response.json() as { id?: string } : null;
    if (!result?.id) return Response.json({ error: "Attachment upload failed. Try again." }, { status: 502 });
    return Response.json({ url: "/api/announcements/attachments/" + result.id }, { status: 201 });
  });
}
