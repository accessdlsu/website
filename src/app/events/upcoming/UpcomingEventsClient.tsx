"use client";

import { useState, type FormEvent } from "react";
import { useSession, signIn } from "next-auth/react";
import pixel from "@/components/site/PixelControls.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import ui from "./Upcoming.module.css";
import s from "@/app/officers/OfficerCms.module.css";

export interface PublicEvent {
  id: number;
  slug: string;
  title: string;
  category: string;
  description: string;
  date_start: string;
  date_end: string | null;
  location: string;
  poster_url: string | null;
  registration_mode: "builtin" | "external" | "both" | "none";
  external_registration_url: string | null;
  capacity: number | null;
  registration_count: number;
}

function showDialog(dialog: HTMLDialogElement | null) {
  if (!dialog) return;
  dialog.showModal();
  return () => dialog.close();
}

function formatDate(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function UpcomingEventsClient({
  past,
  initialEvents,
  initialRegisteredIds,
}: {
  past: boolean;
  initialEvents: PublicEvent[];
  initialRegisteredIds: number[];
}) {
  const { data: session, status } = useSession();
  const [events, setEvents] = useState<PublicEvent[]>(initialEvents);
  const [registeredIds, setRegisteredIds] = useState<number[]>(initialRegisteredIds);
  const [activeEvent, setActiveEvent] = useState<PublicEvent | null>(null);
  const [idNumber, setIdNumber] = useState("");
  const [course, setCourse] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [ticketInfo, setTicketInfo] = useState<{
    eventTitle: string;
    ticketCode: string;
    saveUrl?: string;
    reason?: string;
  } | null>(null);
  const [ticketLoadingId, setTicketLoadingId] = useState<number | null>(null);

  const [cancelId, setCancelId] = useState<number | null>(null);
  const pending = ticketLoadingId !== null || cancelId !== null;

  async function openWalletTicket(ev: PublicEvent) {
    setError(null);
    setTicketLoadingId(ev.id);
    try {
      const res = await fetch(`/api/events/${ev.id}/wallet`);
      const data = (await res.json()) as {
        ticketCode?: string;
        configured?: boolean;
        saveUrl?: string;
        reason?: string;
        error?: string;
      };
      if (!res.ok || !data.ticketCode) {
        throw new Error(data.error || "Could not load ticket");
      }
      setTicketInfo({
        eventTitle: ev.title,
        ticketCode: data.ticketCode,
        saveUrl: data.configured ? data.saveUrl : undefined,
        reason: data.configured ? undefined : data.reason,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load ticket");
    } finally {
      setTicketLoadingId(null);
    }
  }

  function openRegister(ev: PublicEvent) {
    if (!session?.user) {
      void signIn("google");
      return;
    }
    setError(null);
    setNotice(null);
    setActiveEvent(ev);
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    if (!activeEvent) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/events/${activeEvent.id}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: session?.user?.name || session?.user?.email,
          id_number: idNumber,
          course,
          notes,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Registration failed");

      setRegisteredIds((prev) => [...prev, activeEvent.id]);
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === activeEvent.id
            ? { ...ev, registration_count: ev.registration_count + 1 }
            : ev
        )
      );
      setNotice(`You are registered for ${activeEvent.title}.`);
      setActiveEvent(null);
      setIdNumber("");
      setCourse("");
      setNotes("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(ev: PublicEvent) {
    setError(null);
    setNotice(null);
    setCancelId(ev.id);
    try {
      const res = await fetch(`/api/events/${ev.id}/register`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Failed to cancel registration");
      }
      setRegisteredIds((prev) => prev.filter((id) => id !== ev.id));
      setEvents((prev) =>
        prev.map((item) =>
          item.id === ev.id
            ? { ...item, registration_count: Math.max(0, item.registration_count - 1) }
            : item
        )
      );
      setNotice(`Cancelled registration for ${ev.title}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel registration");
    } finally {
      setCancelId(null);
    }
  }

  return (
    <div className={ui.schedule}>
      <div role="status" className={ui.notice}>{notice}</div>
      {error && !activeEvent && <div role="alert" className={s.errorBanner}>{error}</div>}

      <div className={s.eventGrid}>
        {events.map((ev) => {
          const isRegistered = registeredIds.includes(ev.id);
          const isFull = ev.capacity !== null && ev.registration_count >= ev.capacity;
          const allowsBuiltin =
            ev.registration_mode === "builtin" || ev.registration_mode === "both";
          const allowsExternal =
            (ev.registration_mode === "external" || ev.registration_mode === "both") &&
            Boolean(ev.external_registration_url);

          return (
            <article key={ev.id} className={s.eventCard}>
              {ev.poster_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={ev.poster_url} alt={`${ev.title} poster`} className={s.eventPoster} />
              )}
              <div className={s.eventBody}>
                <span className={s.badge}>{ev.category}</span>
                <h2>{ev.title}</h2>
                <div className={s.eventMeta}>
                  <div><QuestIcon href="/events/upcoming" />{formatDate(ev.date_start)}</div>
                  <div>{ev.location || "Venue TBA"}</div>
                  {!past && ev.capacity !== null && (
                    <div>
                      Slots: {ev.registration_count} / {ev.capacity}
                    </div>
                  )}
                </div>
                {ev.description && <p className={s.eventDesc}>{ev.description}</p>}

                {!past && <div className={s.eventFooter}>
                  {allowsBuiltin &&
                    (isRegistered ? (
                      <>
                        <button
                          type="button"
                          className={pixel.primary}
                          disabled={pending}
                          onClick={() => void openWalletTicket(ev)}
                        >
                          {ticketLoadingId === ev.id ? "Loading..." : "Ticket / Wallet"}
                        </button>
                        <button
                          type="button"
                          className={pixel.danger}
                          disabled={pending}
                          onClick={() => void handleCancel(ev)}
                        >
                          {cancelId === ev.id ? "Cancelling…" : "Cancel RSVP"}
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className={pixel.primary}
                        disabled={isFull || pending || status === "loading"}
                        onClick={() => openRegister(ev)}
                      >
                        {isFull ? "Full" : status === "loading" ? "Checking account…" : session?.user ? "Register" : "Sign in to register"}
                      </button>
                    ))}
                  {allowsExternal && ev.external_registration_url && (
                    <a
                      href={ev.external_registration_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={pixel.secondary}
                    >
                      External form ↗
                    </a>
                  )}
                </div>}
              </div>
            </article>
          );
        })}
      </div>

      {ticketInfo && (
        <dialog
          ref={showDialog}
          className={ui.dialog}
          onCancel={() => setTicketInfo(null)}
          aria-label={`Event ticket for ${ticketInfo.eventTitle}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setTicketInfo(null);
          }}
        >
          <div className={s.modal}>
            <div className={s.modalHeader}>
              <h2>
                <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" shapeRendering="crispEdges">
                  <path fill="#ffce65" d="M1 5h22v5h-2v4h2v5H1v-5h2v-4H1z" />
                  <path fill="#69461e" d="M15 5h2v3h-2zm0 5h2v4h-2zm0 6h2v3h-2zM6 9h6v2H6zm0 4h4v2H6z" />
                </svg>
                Ticket · {ticketInfo.eventTitle}</h2>
              <button
                type="button"
                className={pixel.secondary}
                onClick={() => setTicketInfo(null)}
              >
                Close
              </button>
            </div>
            <p style={{ marginTop: 14, color: "#cbd5cb", fontSize: 15 }}>
              Present this ticket code at the event check-in booth:
            </p>
            <div
              style={{
                marginTop: 10,
                padding: "16px 18px",
                background: "#09100c",
                border: "2px dashed #ffcb47",
                color: "#ffe8a3",
                font: "700 20px / 1.2 ui-monospace, monospace",
                letterSpacing: "0.08em",
                textAlign: "center",
              }}
            >
              {ticketInfo.ticketCode}
            </div>
            {ticketInfo.saveUrl ? (
              <div className={s.modalActions}>
                <a
                  href={ticketInfo.saveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={pixel.primary}
                >
                  Add to Google Wallet ↗
                </a>
              </div>
            ) : (
              <p style={{ marginTop: 12, color: "#a9bca5", fontSize: 15 }}>
                {ticketInfo.reason || "Google Wallet saving is not configured yet — officers can scan or enter this code manually."}
              </p>
            )}
          </div>
        </dialog>
      )}

      {activeEvent && (
        <dialog
          ref={showDialog}
          className={ui.dialog}
          onCancel={(event) => submitting ? event.preventDefault() : setActiveEvent(null)}
          aria-label={`Register for ${activeEvent.title}`}
          onClick={(e) => {
            if (!submitting && e.target === e.currentTarget) setActiveEvent(null);
          }}
        >
          <form className={s.modal} onSubmit={(e) => void handleRegister(e)}>
            <div className={s.modalHeader}>
              <h2><QuestIcon href="/events/upcoming" />Register · {activeEvent.title}</h2>
              <button
                type="button"
                className={pixel.secondary}
                disabled={submitting}
                onClick={() => setActiveEvent(null)}
              >
                Close
              </button>
            </div>

            {error && <div role="alert" className={s.errorBanner}>{error}</div>}

            <fieldset disabled={submitting} className={s.formGrid}>
              <div className={s.field}>
                <label htmlFor="reg-id">ID Number (optional)</label>
                <input
                  id="reg-id" maxLength={30}
                  className={pixel.input}
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="12345678"
                />
              </div>

              <div className={s.field}>
                <label htmlFor="reg-course">Course / Batch (optional)</label>
                <input
                  id="reg-course" maxLength={100}
                  className={pixel.input}
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="BS CpE"
                />
              </div>

              <div className={`${s.field} ${s.fullSpan}`}>
                <label htmlFor="reg-notes">Notes (optional)</label>
                <textarea
                  id="reg-notes" maxLength={2000}
                  rows={3}
                  className={pixel.input}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Dietary restrictions, questions, etc."
                />
              </div>
            </fieldset>

            <div className={s.modalActions}>
              <button
                type="button"
                className={pixel.secondary}
                disabled={submitting}
                onClick={() => setActiveEvent(null)}
              >
                Cancel
              </button>
              <button type="submit" className={pixel.primary} disabled={submitting}>
                {submitting ? "Submitting…" : "Confirm registration"}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </div>
  );
}
