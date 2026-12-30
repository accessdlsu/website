import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { getCurrentAcademicYear } from "@/lib/academicYear";
import { accountRoles } from "@/lib/cardEditions";

export async function GET() {
  const email = (await auth())?.user?.email?.trim().toLowerCase();
  if (!email?.endsWith("@dlsu.edu.ph")) {
    return NextResponse.json({ isOfficer: false, isMember: false }, { status: 401 });
  }

  const db = await getDB();
  const roles = await db.prepare(accountRoles).bind(getCurrentAcademicYear(), email)
    .first<{ member: number; officer: number }>();
  // Only the signed-in browser may reuse these display hints. Protected routes check D1 directly.
  return NextResponse.json(
    { isOfficer: !!roles?.officer, isMember: !!roles?.member },
    { headers: { "Cache-Control": "private, max-age=60", Vary: "Cookie" } },
  );
}
