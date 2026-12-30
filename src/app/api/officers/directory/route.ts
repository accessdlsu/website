import { validEdition } from "@/lib/cardEditions";
import { linkedIn, parseProfile } from "@/lib/alumni";
import { NextRequest, NextResponse } from "next/server";
import { requireOfficerApi } from "@/lib/requireOfficer";
import { getCurrentAcademicYear, isPastAcademicYear, isValidAcademicYear } from "@/lib/academicYear";

type DirectoryTab = "members" | "officers" | "alumni";

const VALID_TABS = new Set<DirectoryTab>(["members", "officers", "alumni"]);
const VALID_MEMBER_STATUSES = new Set(["active", "inactive", "pending"]);

function getTab(value: string | null): DirectoryTab | null {
  if (!value || !VALID_TABS.has(value as DirectoryTab)) return null;
  return value as DirectoryTab;
}

function isSafeUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  const tab = getTab(request.nextUrl.searchParams.get("tab") ?? "members");
  if (!tab) {
    return NextResponse.json({ error: "Invalid directory tab" }, { status: 400 });
  }

  try {
    const currentAy = getCurrentAcademicYear();
    const db = authResult.ctx.db;

    if (tab === "members" || tab === "officers") {
      // Backfill legacy rows with empty academic_year into the current AY
      await db
        .prepare(`UPDATE ${tab} SET academic_year = ? WHERE academic_year = '' OR academic_year IS NULL`)
        .bind(currentAy)
        .run();

      // Auto-archive any prior AY rows (never archive the root access@dlsu.edu.ph officer)
      if (tab === "officers") {
        await db
          .prepare(
            `UPDATE officers
                SET archived = 1
              WHERE academic_year != ''
                AND academic_year < ?
                AND archived = 0
                AND LOWER(email) != 'access@dlsu.edu.ph'`
          )
          .bind(currentAy)
          .run();
      } else {
        await db
          .prepare(
            `UPDATE members
                SET archived = 1
              WHERE academic_year != ''
                AND academic_year < ?
                AND archived = 0`
          )
          .bind(currentAy)
          .run();
      }
    }

    const sql =
      tab === "officers"
        ? "SELECT id, name, email, position, academic_year, archived, publish_card FROM officers ORDER BY archived ASC, academic_year DESC, id ASC"
        : tab === "alumni"
          ? "SELECT id, name, email, batch, company, role, linkedin_url, bio, featured, profile, created_at FROM alumni ORDER BY batch DESC, name ASC"
          : "SELECT id, name, email, id_number, batch, committee, status, notes, academic_year, archived, card_edition, created_at FROM members ORDER BY archived ASC, academic_year DESC, created_at DESC";

    const { results } = await db.prepare(sql).all();
    return NextResponse.json({ tab, currentAy, rows: results ?? [] });
  } catch (error) {
    console.error(`Error listing ${tab}:`, error);
    return NextResponse.json({ error: `Failed to load ${tab}` }, { status: 500 });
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

  const tab = getTab(typeof body.tab === "string" ? body.tab : null);
  if (!tab) {
    return NextResponse.json({ error: "Invalid directory tab" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const currentAy = getCurrentAcademicYear();
  const rawAy = typeof body.academic_year === "string" ? body.academic_year.trim() : "";
  const academicYear = rawAy && isValidAcademicYear(rawAy) ? rawAy : currentAy;

  try {
    if (tab === "officers") {
      const position = typeof body.position === "string" ? body.position.trim() : "";
      if (!email || !email.endsWith("@dlsu.edu.ph")) {
        return NextResponse.json(
          { error: "Officer email must be a valid @dlsu.edu.ph address" },
          { status: 400 }
        );
      }
      if (!position) {
        return NextResponse.json({ error: "Position is required" }, { status: 400 });
      }
      const archived =
        isPastAcademicYear(academicYear, currentAy) && email !== "access@dlsu.edu.ph" ? 1 : 0;
      const inserted = await authResult.ctx.db
        .prepare(
          `INSERT INTO officers (name, email, position, academic_year, archived, publish_card)
           VALUES (?, ?, ?, ?, ?, ?)
           RETURNING id, name, email, position, academic_year, archived`
        )
        .bind(name, email, position, academicYear, archived, Number(body.publish_card === true))
        .first();
      return NextResponse.json({ row: inserted }, { status: 201 });
    }

    if (tab === "alumni") {
      const batch = typeof body.batch === "string" ? body.batch.trim() || null : null;
      const company = typeof body.company === "string" ? body.company.trim() || null : null;
      const role = typeof body.role === "string" ? body.role.trim() || null : null;
      const linkedinUrl =
        typeof body.linkedin_url === "string" ? body.linkedin_url.trim() || null : null;
      const bio = typeof body.bio === "string" ? body.bio.trim() || null : null;
      const featured = body.featured === true || body.featured === 1 ? 1 : 0;

      if (linkedinUrl && !isSafeUrl(linkedinUrl)) {
        return NextResponse.json(
          { error: "LinkedIn URL must start with http:// or https://" },
          { status: 400 }
        );
      }

      const profile = parseProfile(body.profile ?? {});
      if (!profile || (profile.showLinkedIn && !linkedIn(linkedinUrl)))
        return NextResponse.json({ error: "Check profile fields and use a valid HTTPS LinkedIn profile URL." }, { status: 400 });

      const inserted = await authResult.ctx.db
        .prepare(
          `INSERT INTO alumni (name, email, batch, company, role, linkedin_url, bio, featured, profile)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
           RETURNING *`
        )
        .bind(name, email || null, batch, company, role, linkedinUrl, bio, featured, JSON.stringify(profile))
        .first();
      return NextResponse.json({ row: inserted }, { status: 201 });
    }

    // members
    if (!validEdition(body.card_edition)) return NextResponse.json({ error: "Invalid card edition" }, { status: 400 });
    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }
    const idNumber = typeof body.id_number === "string" ? body.id_number.trim() || null : null;
    const batch = typeof body.batch === "string" ? body.batch.trim() || null : null;
    const committee = typeof body.committee === "string" ? body.committee.trim() || null : null;
    const status =
      typeof body.status === "string" && VALID_MEMBER_STATUSES.has(body.status)
        ? body.status
        : "active";
    const notes = typeof body.notes === "string" ? body.notes.trim() || null : null;
    const archived = isPastAcademicYear(academicYear, currentAy) ? 1 : 0;

    const inserted = await authResult.ctx.db
      .prepare(
        `INSERT INTO members (name, email, id_number, batch, committee, status, notes, academic_year, archived, card_edition)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         RETURNING *`
      )
      .bind(name, email, idNumber, batch, committee, status, notes, academicYear, archived, body.card_edition || null)
      .first();
    return NextResponse.json({ row: inserted }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes("UNIQUE constraint failed")) {
      return NextResponse.json(
        { error: `A record with that email already exists for AY ${academicYear}` },
        { status: 409 }
      );
    }
    console.error(`Error creating ${tab} record:`, error);
    return NextResponse.json({ error: `Failed to create ${tab} record` }, { status: 500 });
  }
}
