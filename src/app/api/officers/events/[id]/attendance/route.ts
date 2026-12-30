import { NextRequest, NextResponse } from "next/server";
import { requireOfficerApi } from "@/lib/requireOfficer";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireOfficerApi();
  if (!authResult.ok) return authResult.response;

  const { id } = await context.params;
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
  }

  let body: { ticket_code?: string; registration_id?: number; action?: "checkin" | "undo" };
  try {
    body = (await request.json()) as {
      ticket_code?: string;
      registration_id?: number;
      action?: "checkin" | "undo";
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const action = body.action === "undo" ? "undo" : "checkin";
  const ticketCode = typeof body.ticket_code === "string" ? body.ticket_code.trim().toUpperCase() : "";
  const registrationId =
    body.registration_id !== undefined ? Number(body.registration_id) : null;

  if (!ticketCode && (!registrationId || !Number.isInteger(registrationId) || registrationId <= 0)) {
    return NextResponse.json(
      { error: "Provide a ticket_code or valid registration_id" },
      { status: 400 }
    );
  }

  try {
    const db = authResult.ctx.db;
    const row = ticketCode
      ? await db
          .prepare(
            "SELECT * FROM event_registrations WHERE event_id = ? AND UPPER(ticket_code) = ?"
          )
          .bind(eventId, ticketCode)
          .first<{ id: number; name: string; email: string; checked_in_at: string | null }>()
      : await db
          .prepare("SELECT * FROM event_registrations WHERE event_id = ? AND id = ?")
          .bind(eventId, registrationId!)
          .first<{ id: number; name: string; email: string; checked_in_at: string | null }>();

    if (!row) {
      return NextResponse.json(
        { error: "No matching registration found for this event" },
        { status: 404 }
      );
    }

    if (action === "undo") {
      const updated = await db
        .prepare(
          `UPDATE event_registrations
              SET checked_in_at = NULL, checked_in_by = NULL
            WHERE id = ?
            RETURNING *`
        )
        .bind(row.id)
        .first();
      return NextResponse.json({ status: "undone", registration: updated });
    }

    if (row.checked_in_at) {
      return NextResponse.json({
        status: "already_checked_in",
        registration: row,
      });
    }

    const updated = await db
      .prepare(
        `UPDATE event_registrations
            SET checked_in_at = datetime('now'), checked_in_by = ?
          WHERE id = ?
          RETURNING *`
      )
      .bind(authResult.ctx.officer.email, row.id)
      .first();

    return NextResponse.json({ status: "checked_in", registration: updated });
  } catch (error) {
    console.error("Error marking attendance:", error);
    return NextResponse.json({ error: "Failed to mark attendance" }, { status: 500 });
  }
}
