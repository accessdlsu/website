import { auth } from '@/lib/auth';
import { isResourceUrl } from '@/lib/resourceUrl';
import { getDB } from '@/lib/db';
import { NextResponse } from 'next/server';

// Helper to get Google Access Token
async function getGoogleAccessToken() {
  // Validate required environment variables
  if (!process.env.GOOGLE_DRIVE_CLIENT_EMAIL || !process.env.GOOGLE_DRIVE_PRIVATE_KEY) {
    throw new Error('Missing required Google Drive credentials');
  }

  const header = {
    alg: 'RS256',
    typ: 'JWT',
  };
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + 3600;
  const payload = {
    iss: process.env.GOOGLE_DRIVE_CLIENT_EMAIL,
    scope: 'https://www.googleapis.com/auth/drive.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    exp,
    iat,
  };

  function base64url(input: string) {
    return btoa(input)
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  const enc = (obj: unknown) => base64url(JSON.stringify(obj));
  const unsignedToken = `${enc(header)}.${enc(payload)}`;

  // Import private key
  function str2ab(str: string) {
    // Normalize the private key: 
    // 1. Remove surrounding quotes if present
    // 2. Replace literal \n with actual newlines
    let normalizedKey = str.trim();
    if ((normalizedKey.startsWith('"') && normalizedKey.endsWith('"')) || 
        (normalizedKey.startsWith("'") && normalizedKey.endsWith("'"))) {
      normalizedKey = normalizedKey.slice(1, -1);
    }
    normalizedKey = normalizedKey.replace(/\\n/g, '\n');
    
    // Extract the base64 content (remove headers, footers, and whitespace)
    const base64Content = normalizedKey
      .replace(/-----BEGIN PRIVATE KEY-----/g, '')
      .replace(/-----END PRIVATE KEY-----/g, '')
      .replace(/\s+/g, '');
    
    try {
      const bstr = atob(base64Content);
      const buf = new ArrayBuffer(bstr.length);
      const view = new Uint8Array(buf);
      for (let i = 0; i < bstr.length; i++) view[i] = bstr.charCodeAt(i);
      return buf;
    } catch (error) {
      throw new Error(`Invalid private key format: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  const key = await crypto.subtle.importKey(
    'pkcs8',
    str2ab(process.env.GOOGLE_DRIVE_PRIVATE_KEY!),
    {
      name: 'RSASSA-PKCS1-v1_5',
      hash: 'SHA-256',
    },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(unsignedToken)
  );

  function ab2b64url(buf: ArrayBuffer) {
    let bin = '';
    const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.byteLength; i++) bin += String.fromCharCode(bytes[i]);
    return base64url(bin);
  }

  const jwt = `${unsignedToken}.${ab2b64url(signature)}`;

  // Exchange JWT for access token
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });

  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) throw new Error('Failed to get Google access token');
  return data.access_token;
}

async function getDriveFiles() {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
  if (!folderId || !process.env.GOOGLE_DRIVE_CLIENT_EMAIL || !process.env.GOOGLE_DRIVE_PRIVATE_KEY) {
    return [];
  }
  const accessToken = await getGoogleAccessToken();
  const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
  const fields = encodeURIComponent('files(id,name,mimeType,size,modifiedTime)');
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=name&supportsAllDrives=true&includeItemsFromAllDrives=true`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = (await res.json()) as { files?: Array<{ id: string; [key: string]: unknown }> };

  if (!res.ok || !Array.isArray(data.files)) throw new Error('Drive listing failed');
  return data.files;
}

async function getExternalLinks() {
  const session = await auth();
  const db = await getDB();
  const { results } = await db.prepare(
    `SELECT id, course_code, title, category, academic_year, drive_url, requires_dlsu_auth
       FROM resources
      WHERE source = 'external' AND archived = 0
        AND (requires_dlsu_auth = 0 OR ? = 1)
      ORDER BY title`
  ).bind(session?.user?.email?.endsWith('@dlsu.edu.ph') ? 1 : 0).all<{
    id: number;
    course_code: string;
    title: string;
    category: string;
    academic_year: string | null;
    drive_url: string;
    requires_dlsu_auth: number;
  }>();
  return results;
}

export async function GET() {
  const [drive, links] = await Promise.allSettled([getDriveFiles(), getExternalLinks()]);
  if (drive.status === 'rejected') console.error('Drive listing failed', drive.reason);
  if (links.status === 'rejected') console.error('External listing failed', links.reason);

  const rawFiles = drive.status === 'fulfilled' ? drive.value : [];
  const driveIds = new Set(rawFiles.map(file => file.id));
  const files = rawFiles.map(file => ({ ...file, id: btoa(file.id) }));
  const external = [];
  for (const row of links.status === 'fulfilled' ? links.value : []) {
    if (!isResourceUrl(row.drive_url)) continue;
    const url = new URL(row.drive_url);
    if (url.hostname === 'drive.google.com' || url.hostname === 'docs.google.com') {
      const id = url.pathname.match(/\/d\/([^/]+)/)?.[1] ?? url.searchParams.get('id');
      if (id && driveIds.has(id)) continue;
    }
    external.push({ ...row, drive_url: url.href });
  }

  const failed = !files.length && !external.length &&
    (drive.status === 'rejected' || links.status === 'rejected');
  return NextResponse.json(
    { files, external, error: failed ? 'Failed to fetch resources' : undefined },
    { status: failed ? 500 : 200, headers: { 'Cache-Control': 'private, no-store' } }
  );
}
