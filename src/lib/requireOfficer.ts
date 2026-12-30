import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { Session } from "next-auth";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

export interface OfficerRecord {
  id: number;
  name: string;
  email: string;
  position: string;
}

export interface OfficerContext {
  session: Session;
  officer: OfficerRecord;
  db: Awaited<ReturnType<typeof getDB>>;
}

export async function requireOfficer(): Promise<OfficerContext | null> {
  const session = await auth();
  const email = session?.user?.email;
  if (!session || !email) return null;

  const db = await getDB();
  const officer = await db
    .prepare(
      `SELECT id, name, email, position
         FROM officers
        WHERE LOWER(email) = LOWER(?)
          AND (archived = 0 OR LOWER(email) = 'access@dlsu.edu.ph')
        ORDER BY id DESC
        LIMIT 1`
    )
    .bind(email)
    .first<OfficerRecord>();

  if (!officer) return null;
  return { session, officer, db };
}

export async function requireOfficerOrRedirect(): Promise<OfficerContext> {
  const ctx = await requireOfficer();
  if (!ctx) redirect("/");
  return ctx;
}

export async function requireOfficerApi(): Promise<
  { ok: true; ctx: OfficerContext } | { ok: false; response: NextResponse }
> {
  const session = await auth();
  const email = session?.user?.email;
  if (!session || !email) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }

  const db = await getDB();
  const officer = await db
    .prepare(
      `SELECT id, name, email, position
         FROM officers
        WHERE LOWER(email) = LOWER(?)
          AND (archived = 0 OR LOWER(email) = 'access@dlsu.edu.ph')
        ORDER BY id DESC
        LIMIT 1`
    )
    .bind(email)
    .first<OfficerRecord>();

  if (!officer) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Officer access required" }, { status: 403 }),
    };
  }

  return { ok: true, ctx: { session, officer, db } };
}
