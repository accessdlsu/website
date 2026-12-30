function base64url(input: string): string {
  return btoa(input).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function ab2b64url(buf: ArrayBuffer): string {
  let bin = "";
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.byteLength; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return base64url(bin);
}

function str2ab(str: string): ArrayBuffer {
  let normalizedKey = str.trim();
  if (
    (normalizedKey.startsWith('"') && normalizedKey.endsWith('"')) ||
    (normalizedKey.startsWith("'") && normalizedKey.endsWith("'"))
  ) {
    normalizedKey = normalizedKey.slice(1, -1);
  }
  normalizedKey = normalizedKey.replace(/\\n/g, "\n");
  const base64Content = normalizedKey
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s+/g, "");
  const bstr = atob(base64Content);
  const buf = new ArrayBuffer(bstr.length);
  const view = new Uint8Array(buf);
  for (let i = 0; i < bstr.length; i += 1) {
    view[i] = bstr.charCodeAt(i);
  }
  return buf;
}

export async function getGoogleDriveWriteToken(): Promise<string> {
  const email = process.env.GOOGLE_DRIVE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_DRIVE_PRIVATE_KEY;
  if (!email || !privateKey) {
    throw new Error("Missing Google Drive credentials");
  }

  const iat = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64url(
    JSON.stringify({
      iss: email,
      scope: "https://www.googleapis.com/auth/drive",
      aud: "https://oauth2.googleapis.com/token",
      exp: iat + 3600,
      iat,
    })
  );
  const unsigned = `${header}.${payload}`;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    str2ab(privateKey),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned)
  );
  const jwt = `${unsigned}.${ab2b64url(sig)}`;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });
  const data = (await res.json()) as { access_token?: string; error_description?: string };
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || "Failed to obtain Google Drive access token");
  }
  return data.access_token;
}

export function getFileExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot).toLowerCase() : "";
}

export function extractDriveFileId(url: string): string | null {
  const match = url.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
  return match ? match[1] : null;
}

function toShortAy(academicYear: string): string {
  const longMatch = academicYear.match(/\b20(\d{2})\s*[-–]\s*20(\d{2})\b/);
  if (longMatch) return `${longMatch[1]}-${longMatch[2]}`;
  const shortMatch = academicYear.match(/\b(\d{2})\s*[-–]\s*(\d{2})\b/);
  if (shortMatch) return `${shortMatch[1]}-${shortMatch[2]}`;
  return "";
}

function toShortTerm(term: string): string {
  const match = term.match(/([1-3])/);
  return match ? `T${match[1]}` : "";
}

/**
 * Produces standardized Drive filename: COURSE_YY-YY-T#_TITLE.ext
 * Example: CONETSC_26-27-T1_QUIZ-1.pdf
 */
export function buildStandardResourceFilename({
  courseCode,
  academicYear,
  term,
  title,
  extension,
}: {
  courseCode: string;
  academicYear?: string;
  term?: string;
  title: string;
  extension?: string;
}): string {
  const cleanCourse = courseCode.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "") || "RESOURCE";
  const shortAy = academicYear ? toShortAy(academicYear) : "";
  const shortTerm = term ? toShortTerm(term) : "";
  const periodPart = [shortAy, shortTerm].filter(Boolean).join("-");
  const cleanTitle =
    title
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "FILE";
  const parts = [cleanCourse, periodPart, cleanTitle].filter(Boolean);
  const ext = extension ? (extension.startsWith(".") ? extension : `.${extension}`) : "";
  return `${parts.join("_")}${ext}`;
}
