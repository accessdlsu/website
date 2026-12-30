import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return NextResponse.json({ registered: false });
  }

  const { id } = await context.params;
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
  }

  try {
    const db = await getDB();
    const row = await db
      .prepare("SELECT id, registered_at FROM event_registrations WHERE event_id = ? AND email = ?")
      .bind(eventId, email)
      .first();

    return NextResponse.json({ registered: Boolean(row), registration: row ?? null });
  } catch (error) {
    console.error("Error checking registration:", error);
    return NextResponse.json({ error: "Failed to check registration" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const email = session?.user?.email;
  if (!session || !email) {
    return NextResponse.json({ error: "Please sign in with your @dlsu.edu.ph account" }, { status: 401 });
  }
  if (!email.endsWith("@dlsu.edu.ph")) {
    return NextResponse.json({ error: "Only @dlsu.edu.ph accounts can register" }, { status: 403 });
  }

  const { id } = await context.params;
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const name =
    typeof body.name === "string" && body.name.trim()
      ? body.name.trim()
      : session.user?.name?.trim() || email;
  const idNumber =
    typeof body.id_number === "string" && body.id_number.trim() ? body.id_number.trim() : null;
  const course =
    typeof body.course === "string" && body.course.trim() ? body.course.trim() : null;
  const notes =
    typeof body.notes === "string" && body.notes.trim() ? body.notes.trim() : null;

  try {
    const db = await getDB();
    const event = await db
      .prepare(
        `SELECT e.id, e.status, e.registration_mode, e.capacity,
                COUNT(r.id) AS registration_count
           FROM events e
           LEFT JOIN event_registrations r ON r.event_id = e.id
          WHERE e.id = ?
          GROUP BY e.id`
      )
      .bind(eventId)
      .first<{
        id: number;
        status: string;
        registration_mode: string;
        capacity: number | null;
        registration_count: number;
      }>();

    if (!event || event.status !== "published") {
      return NextResponse.json({ error: "Event is not open for registration" }, { status: 404 });
    }
    if (event.registration_mode !== "builtin" && event.registration_mode !== "both") {
      return NextResponse.json(
        { error: "This event does not use built-in registration" },
        { status: 400 }
      );
    }

    const existing = await db
      .prepare("SELECT id FROM event_registrations WHERE event_id = ? AND email = ?")
      .bind(eventId, email)
      .first();

    if (existing) {
      return NextResponse.json({ error: "You are already registered for this event" }, { status: 409 });
    }

    if (event.capacity !== null && event.registration_count >= event.capacity) {
      return NextResponse.json({ error: "This event has reached full capacity" }, { status: 409 });
    }

    const inserted = await db
      .prepare(
        `INSERT INTO event_registrations (event_id, email, name, id_number, course, notes)
         VALUES (?, ?, ?, ?, ?, ?)
         RETURNING id, event_id, email, name, id_number, course, notes, registered_at`
      )
      .bind(eventId, email, name, idNumber, course, notes)
      .first();

    return NextResponse.json({ registration: inserted }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes("UNIQUE constraint failed")) {
      return NextResponse.json({ error: "You are already registered for this event" }, { status: 409 });
    }
    console.error("Error registering for event:", error);
    return NextResponse.json({ error: "Failed to register for event" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const email = session?.user?.email;
  if (!session || !email) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  const { id } = await context.params;
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
  }

  try {
    const db = await getDB();
    await db
      .prepare("DELETE FROM event_registrations WHERE event_id = ? AND email = ?")
      .bind(eventId, email)
      .run();

    return NextResponse.json({ cancelled: true });
  } catch (error) {
    console.error("Error cancelling registration:", error);
    return NextResponse.json({ error: "Failed to cancel registration" }, { status: 500 });
  }
}
