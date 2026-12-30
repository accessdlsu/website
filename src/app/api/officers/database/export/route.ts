import { NextResponse } from "next/server";
import { requireOfficerApi } from "@/lib/requireOfficer";

const EXPORT_TABLES = [
  "officers",
  "announcements",
  "posts",
  "challenges",
  "challenge_submissions",
  "polls",
  "community_topics",
  "community_posts",
  "community_attendees",
  "events",
  "event_registrations",
  "links",
  "resources",
  "members",
  "alumni",
] as const;

export async function GET() {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  if (authResult.ctx.officer.email.toLowerCase() !== "access@dlsu.edu.ph") {
    return NextResponse.json(
      { error: "Only access@dlsu.edu.ph can export the database." },
      { status: 403 }
    );
  }

  const tables: Record<string, unknown[]> = {};

  for (const table of EXPORT_TABLES) {
    try {
      const { results } = await authResult.ctx.db
        .prepare(`SELECT * FROM ${table}`)
        .all();
      tables[table] = results ?? [];
    } catch {
      tables[table] = [];
    }
  }

  const payload = {
    exported_at: new Date().toISOString(),
    exported_by: authResult.ctx.officer.email,
    tables,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="access-cms-backup.json"',
      "Cache-Control": "no-store",
    },
  });
}
