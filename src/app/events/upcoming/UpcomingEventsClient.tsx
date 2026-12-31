"use client";

import { useState, type FormEvent } from "react";
import { Select } from "@accessdlsu/ui";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, PlaneLanding, PlaneTakeoff, Search, RotateCcw, SlidersHorizontal } from "lucide-react";
import { defaults, eventMonths, filterEvents, flightNumber, flightStatus, formatEventDate } from "../filters";
import { useSession, signIn } from "next-auth/react";
import ui from "./Upcoming.module.css";
import s from "@/app/officers/OfficerCms.module.css";

export interface PublicEvent {
  past: number;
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

function FlightHeader({ event, title, close, busy }: {
  event: PublicEvent;
  title: string;
  close: () => void;
  busy?: boolean;
}) {
  return (
    <>
      <header className={ui.counter}>
        <h2>
          <svg aria-hidden="true" width="28" height="28" viewBox="0 0 16 16" shapeRendering="crispEdges">
            <path fill="currentColor" d="M7 1h2v1h1v4l5 3v2l-5-1v3l2 1v1H4v-1l2-1v-3l-5 1V9l5-3V2h1z"/>
          </svg>
          <span>{title}</span>
        </h2>
        <button type="button" className={ui.secondary} disabled={busy} onClick={close}>Close</button>
      </header>
      <div className={ui.itinerary}>
        <b translate="no">{flightNumber(event.id)}</b>
        <strong translate="no">{event.title}</strong>
        <time dateTime={event.date_start}>{formatEventDate(event.date_start)}</time>
        <span>{event.location || "Venue TBA"}</span>
      </div>
    </>
  );
}

function showDialog(dialog: HTMLDialogElement | null) {
  if (!dialog) return;
  dialog.showModal();
  return () => dialog.close();
}


export default function UpcomingEventsClient({
  initialCategory,
  initialEvents,
  initialRegisteredIds,
}: {
  initialCategory: string;
  initialEvents: PublicEvent[];
  initialRegisteredIds: number[];
}) {
  const { data: session, status } = useSession();
  const [filters, setFilters] = useState({ ...defaults, category: initialCategory });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const activeFilters = [filters.category, filters.month, filters.registration, filters.sort].filter(Boolean).length;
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
    event: PublicEvent;
    ticketCode: string;
    saveUrl?: string;
    reason?: string;
  } | null>(null);
  const [downloadError, setDownloadError] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [ticketLoadingId, setTicketLoadingId] = useState<number | null>(null);

  const [cancelId, setCancelId] = useState<number | null>(null);
  const pending = ticketLoadingId !== null || cancelId !== null;

  async function openWalletTicket(ev: PublicEvent) {
    setError(null);
    setDownloadError(false);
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
        event: ev,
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
          ev.id === activeEvent.id ? { ...ev, registration_count: ev.registration_count + 1 } : ev,
        ),
      );
      setNotice(`You are registered for ${activeEvent.title}.`);
      setActiveEvent(null);
      void openWalletTicket(activeEvent);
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
            : item,
        ),
      );
      setNotice(`Cancelled registration for ${ev.title}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel registration");
    } finally {
      setCancelId(null);
    }
  }

  const { upcoming, past: archive } = filterEvents(events, filters, registeredIds);
  const categories = [...new Set(["workshop", ...events.map((event) => event.category)])].sort();
  const months = eventMonths(events);
  const count = upcoming.length + archive.length;
  const sections = [{ id: "upcoming", label: "Upcoming", items: upcoming }];
  sections.push({ id: "past", label: "Past", items: archive });
  function changeCategory(category: string) {
    const url = new URL(window.location.href);
    if (category) url.searchParams.set("category", category);
    else url.searchParams.delete("category");
    window.history.replaceState(null, "", url);
    setFilters((prev) => ({ ...prev, category }));
  }

  function reset() {
    changeCategory("");
    setFilters(defaults);
  }

  const update = (key: keyof typeof defaults) => (value: string) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  return (
    <div className={ui.schedule}>
      <nav className={ui.gates} aria-label="Events">
        <a href="#upcoming"><PlaneTakeoff aria-hidden size={20}/><span>Departures</span> {upcoming.length}</a>
        <a href="#past"><PlaneLanding aria-hidden size={20}/><span>Arrivals</span> {archive.length}</a>
        {session?.user && <button aria-pressed={filters.registration === "mine"}
          onClick={() => update("registration")(filters.registration === "mine" ? "" : "mine")}>My flights</button>}
      </nav>
      <div role="search" aria-label="Find events" className={ui.controls}>
        <label className={ui.search}>
          <Search aria-hidden size={20} />
          <input
            type="search"
            aria-label="Search events"
            placeholder="Search events, topics or venues"
            value={filters.query}
            onChange={(e) => update("query")(e.target.value)}
          />
        </label>
        <button
          className={`${ui.secondary} ${ui.filterToggle}`}
          aria-expanded={filtersOpen}
          aria-controls="event-filters"
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          <SlidersHorizontal size={16} aria-hidden />
          Filters{activeFilters > 0 && ` (${activeFilters})`}
        </button>
        <button className={ui.secondary} onClick={reset}>
          <RotateCcw size={16} aria-hidden />
          Reset
        </button>
        <div id="event-filters" className={ui.filters} data-open={filtersOpen}>
          <Select
            label="Category"
            value={filters.category}
            onChange={changeCategory}
            options={[
              { value: "", label: "All categories" },
              ...categories.map((value) => ({
                value,
                label: value.charAt(0).toUpperCase() + value.slice(1),
              })),
            ]}
          />
          <Select
            label="Month"
            value={filters.month}
            onChange={update("month")}
            options={[
              { value: "", label: "All months" },
              ...months.map((value) => ({
                value,
                label: new Date(value + "-01T00:00:00").toLocaleDateString("en-PH", {
                  month: "long",
                  year: "numeric",
                }),
              })),
            ]}
          />
          <Select
            label="Registration"
            value={filters.registration}
            onChange={update("registration")}
            options={[
              { value: "", label: "All events" },
              { value: "available", label: "RSVP available" },
              ...(session?.user ? [{ value: "mine", label: "My flights" }] : []),
            ]}
          />
          <Select
            label="Sort by"
            value={filters.sort}
            onChange={update("sort")}
            options={[
              { value: "", label: "Nearest date" },
              { value: "reverse", label: "Farthest date" },
              { value: "title", label: "Title A–Z" },
            ]}
          />
        </div>
      </div>
      <div role="status" className={ui.notice}>
        {notice}
      </div>
      {error && !activeEvent && (
        <div role="alert" className={s.errorBanner}>
          {error}
        </div>
      )}
      {!count && events.length > 0 && (
        <div className={ui.empty}>
          <h2>No matching events</h2>
          <button className={ui.primary} onClick={reset}>
            Clear filters
          </button>
        </div>
      )}
      {sections.map(({ id, label, items }) => (
          <section id={id} key={id} className={ui.section} data-gate={id}>
            <div className={ui.heading}>
              <h2>
                {id === "upcoming" ? <PlaneTakeoff aria-hidden /> : <PlaneLanding aria-hidden />}
                <span>{id === "upcoming" ? "Departures" : "Arrivals"}</span>
                <small>{label}</small>
              </h2>
              {id === "past" && items.length > 1 && <div className={ui.arrows}>
                {[-1, 1].map(direction => (
                  <button key={direction} aria-label={direction < 0 ? "Previous event" : "Next event"}
                    onClick={() => {
                      const belt = document.getElementById("baggage");
                      const card = belt?.firstElementChild;
                      if (card) belt?.scrollBy({ left: direction * (card.clientWidth + 20) });
                    }}>
                    {direction < 0 ? <ChevronLeft /> : <ChevronRight />}
                  </button>
                ))}
              </div>}
            </div>
            {!items.length ? (
              <div className={ui.idleGate}>
                <svg aria-hidden viewBox="0 0 64 24" shapeRendering="crispEdges">
                  <path fill="#638196" d="M1 21h62v2H1zM6 19h4v2H6zm48 0h4v2h-4z"/>
                  <path fill="currentColor" d="M6 17h4v2H6zm48 0h4v2h-4z"/>
                  <g transform={id === "past" ? "translate(64 0) scale(-1 1)" : undefined}>
                    <path fill="#081522" d="M14 3h6l6 7h18l7 4v4H14z"/>
                    <path fill="#ecf6ff" d="M15 4h4l6 7h19v2h3v2h3v2H19v-2h-4z"/>
                    <path fill="currentColor" d="M15 4h4l5 6h-9zM28 13l-6-9h5l11 9zM19 16h31v2H19z"/>
                    <path fill="#112638" d="M40 12h5v2h-5zm-13 6h3v3h-3zm14 0h3v3h-3z"/>
                  </g>
                </svg>
                <p>{events.some(ev => Boolean(ev.past) === (id === "past"))
                  ? "No matches in this section."
                  : id === "past" ? "No past events listed yet." : "No upcoming events listed yet."}</p>
              </div>
            ) : id === "upcoming" && (
              <div className={ui.board} key={JSON.stringify(filters)}>
                <div className={ui.columns}>
                  <span>Flight</span><span>Event</span><span>Departure</span><span>Gate</span><span>Status</span>
                </div>
                {items.map(ev => (
                  <a key={ev.id} href={`#flight-${ev.id}`}>
                    <b translate="no" aria-label={flightNumber(ev.id)}>
                      {Array.from(flightNumber(ev.id), (letter, index) =>
                        <span key={index} aria-hidden="true" style={{ animationDelay: index * 55 + "ms" }}>{letter}</span>
                      )}
                    </b>
                    <strong translate="no">{ev.title}</strong>
                    <time dateTime={ev.date_start}>{formatEventDate(ev.date_start)}</time>
                    <span>{ev.location || "Venue TBA"}</span>
                    <em>{flightStatus(ev, registeredIds.includes(ev.id))}</em>
                  </a>
                ))}
              </div>
            )}
            <div id={id === "past" ? "baggage" : undefined} className={id === "past" ? ui.belt : ui.tickets}>
              {items.map((ev) => {
                const past = Boolean(ev.past);
                const isRegistered = registeredIds.includes(ev.id);
                const isFull = ev.capacity !== null && ev.registration_count >= ev.capacity;
                const allowsBuiltin = ev.registration_mode === "builtin" || ev.registration_mode === "both";
                const allowsExternal =
                  (ev.registration_mode === "external" || ev.registration_mode === "both") &&
                  Boolean(ev.external_registration_url);

                return (
                  <article key={ev.id} id={`flight-${ev.id}`} tabIndex={-1} data-category={ev.category} data-past={past}>
                    <header className={ui.strip}>
                      <b translate="no">{flightNumber(ev.id)}</b>
                      <time dateTime={ev.date_start}>
                        {formatEventDate(ev.date_start, true)}
                      </time>
                      <span>{ev.category}</span>
                    </header>
                    {ev.poster_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={ev.poster_url} alt={`${ev.title} poster`} className={ui.eventPoster} />
                    )}
                    <div className={ui.eventBody}>
                      {isRegistered && <span className={ui.registered}>✓ Registered</span>}
                      <h3 translate="no">{ev.title}</h3>
                      <div className={ui.eventMeta}>
                        <div>
                          <CalendarDays size={17} aria-hidden />
                          {formatEventDate(ev.date_start)}
                          {ev.date_end && " – " + formatEventDate(ev.date_end)}
                        </div>
                        <div>
                          <MapPin size={17} aria-hidden />
                          {ev.location || "Venue TBA"}
                        </div>
                        {!past && allowsBuiltin && ev.capacity !== null && (
                          <div>
                            {isFull ? "Fully booked" : ev.capacity - ev.registration_count + " seats left"} ·{" "}
                            {ev.capacity} total
                            <progress
                              className={ui.seats}
                              aria-label="Reserved seats"
                              value={ev.registration_count}
                              max={ev.capacity || 1}
                            />
                          </div>
                        )}
                      </div>
                      {ev.description && <p translate="no" className={ui.eventDesc}>{ev.description}</p>}

                      {!past && (allowsBuiltin || allowsExternal) && (
                        <div className={ui.eventFooter}>
                          {allowsBuiltin &&
                            (isRegistered ? (
                              <>
                                <button
                                  type="button"
                                  className={ui.primary}
                                  disabled={pending}
                                  onClick={() => void openWalletTicket(ev)}
                                >
                                  {ticketLoadingId === ev.id ? "Loading..." : "Boarding pass"}
                                </button>
                                <button
                                  type="button"
                                  className={ui.danger}
                                  disabled={pending}
                                  onClick={() => void handleCancel(ev)}
                                >
                                  {cancelId === ev.id ? "Cancelling…" : "Cancel RSVP"}
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                className={ui.primary}
                                disabled={isFull || pending || status === "loading"}
                                onClick={() => openRegister(ev)}
                              >
                                {isFull
                                  ? "Full"
                                  : status === "loading"
                                    ? "Checking account…"
                                    : session?.user
                                      ? "Book flight"
                                      : "Sign in to register"}
                              </button>
                            ))}
                          {allowsExternal && ev.external_registration_url && (
                            <a
                              href={ev.external_registration_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={ui.secondary}
                            >
                              External form ↗
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}

      {ticketInfo && (
        <dialog
          ref={showDialog}
          className={ui.dialog}
          onCancel={() => setTicketInfo(null)}
          aria-label={`Event ticket for ${ticketInfo.event.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setTicketInfo(null);
          }}
        >
          <div className={ui.pass}>
            <FlightHeader event={ticketInfo.event} title="Boarding pass" close={() => setTicketInfo(null)} />
            <p>
              Present this ticket code at the event check-in booth:
            </p>
            <div className={ui.code}>
              <span translate="no">{ticketInfo.ticketCode}</span>
            </div>
            <div className={ui.actions}>
              <button className={ui.primary} disabled={downloading} onClick={async () => {
                setDownloading(true);
                setDownloadError(false);
                try {
                  const { downloadPass } = await import("./boardingPass");
                  const name = session?.user?.name ?? "";
                  await downloadPass(ticketInfo.event, ticketInfo.ticketCode, name.includes("@") ? "" : name);
                } catch { setDownloadError(true); }
                finally { setDownloading(false); }
              }}>Download boarding pass</button>
            </div>
            {downloadError && <p role="alert">Download failed. Please try again.</p>}
            {ticketInfo.saveUrl ? (
              <div className={ui.actions}>
                <a
                  href={ticketInfo.saveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ui.primary}
                >
                  Add to Google Wallet ↗
                </a>
              </div>
            ) : (
              <p className={ui.walletNote}>
                {ticketInfo.reason ||
                  "Google Wallet saving is not configured yet — officers can scan or enter this code manually."}
              </p>
            )}
          </div>
        </dialog>
      )}

      {activeEvent && (
        <dialog
          ref={showDialog}
          className={ui.dialog}
          onCancel={(event) => (submitting ? event.preventDefault() : setActiveEvent(null))}
          aria-label={`Register for ${activeEvent.title}`}
          onClick={(e) => {
            if (!submitting && e.target === e.currentTarget) setActiveEvent(null);
          }}
        >
          <form className={ui.booking} onSubmit={(e) => void handleRegister(e)}>
            <FlightHeader event={activeEvent} title="Register" busy={submitting} close={() => setActiveEvent(null)} />

            {error && (
              <div role="alert" className={s.errorBanner}>
                {error}
              </div>
            )}

            <fieldset disabled={submitting} className={s.formGrid}>
              <div className={s.field}>
                <label htmlFor="reg-id">ID Number (optional)</label>
                <input
                  id="reg-id"
                  maxLength={30}
                  className={ui.input}
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  placeholder="12345678"
                />
              </div>

              <div className={s.field}>
                <label htmlFor="reg-course">Course / Batch (optional)</label>
                <input
                  id="reg-course"
                  maxLength={100}
                  className={ui.input}
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="BS CpE"
                />
              </div>

              <div className={`${s.field} ${s.fullSpan}`}>
                <label htmlFor="reg-notes">Notes (optional)</label>
                <textarea
                  id="reg-notes"
                  maxLength={2000}
                  rows={3}
                  className={ui.input}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Dietary restrictions, questions, etc."
                />
              </div>
            </fieldset>

            <div className={ui.actions}>
              <button
                type="button"
                className={ui.secondary}
                disabled={submitting}
                onClick={() => setActiveEvent(null)}
              >
                Cancel
              </button>
              <button type="submit" className={ui.primary} disabled={submitting}>
                {submitting ? "Submitting…" : "Confirm registration"}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </div>
  );
}
