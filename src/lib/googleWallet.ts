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

export function generateTicketCode(eventId: number): string {
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (const byte of bytes) {
    suffix += alphabet[byte % alphabet.length];
  }
  return `ACC-${eventId}-${suffix}`;
}

export interface GoogleWalletPassInput {
  eventId: number;
  eventSlug: string;
  eventTitle: string;
  location: string;
  dateStart: string;
  ticketCode: string;
  holderName: string;
  holderEmail: string;
  origin?: string;
}

export async function buildGoogleWalletSaveUrl(
  input: GoogleWalletPassInput
): Promise<{ configured: true; saveUrl: string } | { configured: false; reason: string }> {
  const issuerId = process.env.GOOGLE_WALLET_ISSUER_ID?.trim();
  const serviceEmail = (
    process.env.GOOGLE_WALLET_SERVICE_ACCOUNT_EMAIL ||
    process.env.GOOGLE_DRIVE_CLIENT_EMAIL ||
    ""
  ).trim();
  const privateKey = (
    process.env.GOOGLE_WALLET_PRIVATE_KEY ||
    process.env.GOOGLE_DRIVE_PRIVATE_KEY ||
    ""
  ).trim();

  if (!issuerId || !serviceEmail || !privateKey) {
    return {
      configured: false,
      reason:
        "Google Wallet is not configured yet (set GOOGLE_WALLET_ISSUER_ID and service account credentials).",
    };
  }

  const safeSlug = input.eventSlug.replace(/[^a-zA-Z0-9_-]/g, "_");
  const safeCode = input.ticketCode.replace(/[^a-zA-Z0-9_-]/g, "_");
  const classId = `${issuerId}.access_${safeSlug}_${input.eventId}`;
  const objectId = `${issuerId}.${safeCode}`;

  const parsedDate = new Date(input.dateStart);
  const dateTimeIso = Number.isNaN(parsedDate.getTime())
    ? undefined
    : parsedDate.toISOString();

  const claims = {
    iss: serviceEmail,
    aud: "google",
    typ: "savetowallet",
    iat: Math.floor(Date.now() / 1000),
    origins: input.origin ? [input.origin] : ["https://accessdlsu.com"],
    payload: {
      eventTicketClasses: [
        {
          id: classId,
          issuerName: "ACCESS DLSU",
          reviewStatus: "UNDER_REVIEW",
          eventName: {
            defaultValue: { language: "en-US", value: input.eventTitle },
          },
          venue: {
            name: {
              defaultValue: {
                language: "en-US",
                value: input.location || "De La Salle University",
              },
            },
            address: {
              defaultValue: {
                language: "en-US",
                value: "2401 Taft Ave, Malate, Manila",
              },
            },
          },
          ...(dateTimeIso ? { dateTime: { start: dateTimeIso } } : {}),
        },
      ],
      eventTicketObjects: [
        {
          id: objectId,
          classId,
          state: "ACTIVE",
          ticketHolderName: input.holderName,
          ticketNumber: input.ticketCode,
          barcode: {
            type: "QR_CODE",
            value: input.ticketCode,
            alternateText: input.ticketCode,
          },
          textModulesData: [
            {
              header: "Attendee Email",
              body: input.holderEmail,
              id: "email",
            },
          ],
        },
      ],
    },
  };

  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64url(JSON.stringify(claims));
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

  return {
    configured: true,
    saveUrl: `https://pay.google.com/gp/v/save/${jwt}`,
  };
}
