"use client";

import { useState, type FormEvent } from "react";
import { useSession, signIn } from "next-auth/react";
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

function formatDate(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function UpcomingEventsClient({
  initialEvents,
  initialRegisteredIds,
}: {
  initialEvents: PublicEvent[];
  initialRegisteredIds: number[];
}) {
  const { data: session } = useSession();
  const [events, setEvents] = useState<PublicEvent[]>(initialEvents);
  const [registeredIds, setRegisteredIds] = useState<number[]>(initialRegisteredIds);
  const [activeEvent, setActiveEvent] = useState<PublicEvent | null>(null);
  const [idNumber, setIdNumber] = useState("");
  const [course, setCourse] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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
    }
  }

  return (
    <div>
      {notice && (
        <div
          style={{
            marginTop: "1rem",
            padding: "10px 14px",
            background: "rgba(78, 141, 31, 0.2)",
            border: "2px solid #5fa526",
            color: "#d9ffb8",
            fontSize: 14,
          }}
          role="status"
        >
          {notice}
        </div>
      )}
      {error && !activeEvent && <div className={s.errorBanner}>{error}</div>}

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
                  <div>{formatDate(ev.date_start)}</div>
                  <div>{ev.location || "Venue TBA"}</div>
                  {ev.capacity !== null && (
                    <div>
                      Slots: {ev.registration_count} / {ev.capacity}
                    </div>
                  )}
                </div>
                {ev.description && <p className={s.eventDesc}>{ev.description}</p>}

                <div className={s.eventFooter}>
                  {allowsBuiltin &&
                    (isRegistered ? (
                      <button
                        type="button"
                        className={s.secondaryBtn}
                        onClick={() => void handleCancel(ev)}
                      >
                        Cancel RSVP
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={s.primaryBtn}
                        disabled={isFull}
                        onClick={() => openRegister(ev)}
                      >
                        {isFull ? "Full" : session?.user ? "Register" : "Sign in to register"}
                      </button>
                    ))}
                  {allowsExternal && ev.external_registration_url && (
                    <a
                      href={ev.external_registration_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={s.secondaryBtn}
                    >
                      External form ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {activeEvent && (
        <div
          className={s.backdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`Register for ${activeEvent.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveEvent(null);
          }}
        >
          <form className={s.modal} onSubmit={(e) => void handleRegister(e)}>
            <div className={s.modalHeader}>
              <h2>Register · {activeEvent.title}</h2>
              <button
                type="button"
                className={s.secondaryBtn}
                onClick={() => setActiveEvent(null)}
              >
                Close
              </button>
            </div>

            {error && <div className={s.errorBanner}>{error}</div>}

            <div className={s.formGrid}>
              <div className={s.field}>
                <label htmlFor="reg-id">ID Number (optional)</label>
                <input
                  id="reg-id"
                  className={s.socket}
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="12345678"
                />
              </div>

              <div className={s.field}>
                <label htmlFor="reg-course">Course / Batch (optional)</label>
                <input
                  id="reg-course"
                  className={s.socket}
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="BS CpE"
                />
              </div>

              <div className={`${s.field} ${s.fullSpan}`}>
                <label htmlFor="reg-notes">Notes (optional)</label>
                <textarea
                  id="reg-notes"
                  rows={3}
                  className={s.socket}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Dietary restrictions, questions, etc."
                />
              </div>
            </div>

            <div className={s.modalActions}>
              <button
                type="button"
                className={s.secondaryBtn}
                onClick={() => setActiveEvent(null)}
              >
                Cancel
              </button>
              <button type="submit" className={s.primaryBtn} disabled={submitting}>
                {submitting ? "Submitting…" : "Confirm registration"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
