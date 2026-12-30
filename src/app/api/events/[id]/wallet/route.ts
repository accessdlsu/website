import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getDB } from "@/lib/db";
import { buildGoogleWalletSaveUrl, generateTicketCode } from "@/lib/googleWallet";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const email = session?.user?.email;
  if (!session || !email) {
    return NextResponse.json({ error: "Please sign in first" }, { status: 401 });
  }

  const { id } = await context.params;
  const eventId = Number(id);
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
  }

  try {
    const db = await getDB();
    const row = await db
      .prepare(
        `SELECT r.id, r.name, r.email, r.ticket_code, r.checked_in_at,
                e.slug, e.title, e.location, e.date_start
           FROM event_registrations r
           JOIN events e ON e.id = r.event_id
          WHERE r.event_id = ? AND r.email = ?`
      )
      .bind(eventId, email)
      .first<{
        id: number;
        name: string;
        email: string;
        ticket_code: string | null;
        checked_in_at: string | null;
        slug: string;
        title: string;
        location: string;
        date_start: string;
      }>();

    if (!row) {
      return NextResponse.json({ error: "No registration found for this event" }, { status: 404 });
    }

    let ticketCode = row.ticket_code;
    if (!ticketCode) {
      ticketCode = generateTicketCode(eventId);
      await db
        .prepare("UPDATE event_registrations SET ticket_code = ? WHERE id = ?")
        .bind(ticketCode, row.id)
        .run();
    }

    const wallet = await buildGoogleWalletSaveUrl({
      eventId,
      eventSlug: row.slug,
      eventTitle: row.title,
      location: row.location,
      dateStart: row.date_start,
      ticketCode,
      holderName: row.name,
      holderEmail: row.email,
      origin: request.nextUrl.origin,
    });

    if (wallet.configured) {
      return NextResponse.json({
        ticketCode,
        checkedInAt: row.checked_in_at,
        configured: true,
        saveUrl: wallet.saveUrl,
      });
    }

    return NextResponse.json({
      ticketCode,
      checkedInAt: row.checked_in_at,
      configured: false,
      reason: wallet.reason,
    });
  } catch (error) {
    console.error("Error generating Google Wallet ticket:", error);
    return NextResponse.json({ error: "Failed to load ticket pass" }, { status: 500 });
  }
}
