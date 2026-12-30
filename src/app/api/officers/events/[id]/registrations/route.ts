import { NextRequest, NextResponse } from "next/server";
import { requireOfficerApi } from "@/lib/requireOfficer";

interface RegistrationRow {
  id: number;
  event_id: number;
  email: string;
  name: string;
  id_number: string | null;
  course: string | null;
  notes: string | null;
  ticket_code: string | null;
  checked_in_at: string | null;
  checked_in_by: string | null;
  registered_at: string;
}

function csvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(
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

  try {
    const event = await authResult.ctx.db
      .prepare("SELECT id, slug, title FROM events WHERE id = ?")
      .bind(eventId)
      .first<{ id: number; slug: string; title: string }>();

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const { results } = await authResult.ctx.db
      .prepare(
        `SELECT id, event_id, email, name, id_number, course, notes,
                ticket_code, checked_in_at, checked_in_by, registered_at
           FROM event_registrations
          WHERE event_id = ?
          ORDER BY registered_at ASC`
      )
      .bind(eventId)
      .all<RegistrationRow>();

    const rows = results ?? [];
    const format = request.nextUrl.searchParams.get("format");
    const scope = request.nextUrl.searchParams.get("scope");

    if (format === "csv") {
      if (scope === "attendance") {
        const header = [
          "Status",
          "Ticket Code",
          "Checked In At",
          "Checked In By",
          "Name",
          "Email",
          "ID Number",
          "Course",
          "Notes",
          "Registered At",
        ].join(",");
        const body = rows
          .map((r) =>
            [
              csvCell(r.checked_in_at ? "Present" : "Absent"),
              csvCell(r.ticket_code),
              csvCell(r.checked_in_at),
              csvCell(r.checked_in_by),
              csvCell(r.name),
              csvCell(r.email),
              csvCell(r.id_number),
              csvCell(r.course),
              csvCell(r.notes),
              csvCell(r.registered_at),
            ].join(",")
          )
          .join("\n");

        return new NextResponse(`${header}\n${body}\n`, {
          status: 200,
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="${event.slug}-attendance.csv"`,
          },
        });
      }

      const header = ["Name", "Email", "ID Number", "Course", "Ticket Code", "Checked In At", "Notes", "Registered At"].join(",");
      const body = rows
        .map((r) =>
          [
            csvCell(r.name),
            csvCell(r.email),
            csvCell(r.id_number),
            csvCell(r.course),
            csvCell(r.ticket_code),
            csvCell(r.checked_in_at),
            csvCell(r.notes),
            csvCell(r.registered_at),
          ].join(",")
        )
        .join("\n");

      return new NextResponse(`${header}\n${body}\n`, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="${event.slug}-registrations.csv"`,
        },
      });
    }

    return NextResponse.json({ event, registrations: rows });
  } catch (error) {
    console.error("Error loading registrations:", error);
    return NextResponse.json({ error: "Failed to load registrations" }, { status: 500 });
  }
}
