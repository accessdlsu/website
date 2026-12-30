"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import s from "../OfficerCms.module.css";

export interface CmsEvent {
  id: number;
  slug: string;
  title: string;
  category: "general" | "workshop" | "competition" | "assembly";
  description: string;
  date_start: string;
  date_end: string | null;
  location: string;
  poster_url: string | null;
  registration_mode: "builtin" | "external" | "both" | "none";
  external_registration_url: string | null;
  capacity: number | null;
  status: "draft" | "published" | "archived";
  registration_count: number;
}

interface Registration {
  id: number;
  name: string;
  email: string;
  id_number: string | null;
  course: string | null;
  notes: string | null;
  registered_at: string;
}

type FormState = {
  title: string;
  slug: string;
  category: CmsEvent["category"];
  description: string;
  date_start: string;
  date_end: string;
  location: string;
  poster_url: string;
  registration_mode: CmsEvent["registration_mode"];
  external_registration_url: string;
  capacity: string;
  status: CmsEvent["status"];
};

const EMPTY_FORM: FormState = {
  title: "",
  slug: "",
  category: "general",
  description: "",
  date_start: "",
  date_end: "",
  location: "",
  poster_url: "",
  registration_mode: "builtin",
  external_registration_url: "",
  capacity: "",
  status: "draft",
};

function toInputDateTime(value: string | null): string {
  if (!value) return "";
  return value.replace(" ", "T").slice(0, 16);
}

function formatDate(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function EventsCmsClient() {
  const [events, setEvents] = useState<CmsEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [regModalEvent, setRegModalEvent] = useState<CmsEvent | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [regLoading, setRegLoading] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/officers/events");
      const data = (await res.json()) as { events?: CmsEvent[]; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to load events");
      setEvents(data.events ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/officers/events");
        const data = (await res.json()) as { events?: CmsEvent[]; error?: string };
        if (!res.ok) throw new Error(data.error || "Failed to load events");
        if (!cancelled) setEvents(data.events ?? []);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load events");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  }

  function openEdit(event: CmsEvent) {
    setEditingId(event.id);
    setForm({
      title: event.title,
      slug: event.slug,
      category: event.category,
      description: event.description,
      date_start: toInputDateTime(event.date_start),
      date_end: toInputDateTime(event.date_end),
      location: event.location,
      poster_url: event.poster_url ?? "",
      registration_mode: event.registration_mode,
      external_registration_url: event.external_registration_url ?? "",
      capacity: event.capacity ? String(event.capacity) : "",
      status: event.status,
    });
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    const payload = {
      ...form,
      date_start: form.date_start ? form.date_start.replace("T", " ") : "",
      date_end: form.date_end ? form.date_end.replace("T", " ") : null,
      poster_url: form.poster_url || null,
      external_registration_url: form.external_registration_url || null,
      capacity: form.capacity ? Number(form.capacity) : null,
    };

    try {
      const url = editingId ? `/api/officers/events/${editingId}` : "/api/officers/events";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to save event");
      setModalOpen(false);
      await loadEvents();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save event");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(event: CmsEvent, nextStatus: CmsEvent["status"]) {
    try {
      const res = await fetch(`/api/officers/events/${event.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Failed to update status");
      }
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    }
  }

  async function handleDelete(event: CmsEvent) {
    if (!window.confirm(`Delete "${event.title}" and all its registrations?`)) return;
    try {
      const res = await fetch(`/api/officers/events/${event.id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error || "Failed to delete event");
      }
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event");
    }
  }

  async function openRegistrations(event: CmsEvent) {
    setRegModalEvent(event);
    setRegLoading(true);
    setRegistrations([]);
    try {
      const res = await fetch(`/api/officers/events/${event.id}/registrations`);
      const data = (await res.json()) as { registrations?: Registration[]; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to load registrations");
      setRegistrations(data.registrations ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load registrations");
    } finally {
      setRegLoading(false);
    }
  }

  return (
    <div>
      <div className={s.toolbar}>
        <button type="button" className={s.primaryBtn} onClick={openCreate}>
          + Create event
        </button>
        <button type="button" className={s.secondaryBtn} onClick={() => void loadEvents()}>
          Refresh
        </button>
      </div>

      {error && <div className={s.errorBanner}>{error}</div>}

      {loading ? (
        <div className={s.empty}>Loading events…</div>
      ) : events.length === 0 ? (
        <div className={s.empty}>
          <h3>No events yet</h3>
          <p>Click “Create event” to publish your first ACCESS event with built-in or external registration.</p>
        </div>
      ) : (
        <div className={s.tableWrap}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Event</th>
                <th>Category</th>
                <th>Date</th>
                <th>Status</th>
                <th>Reg.</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td>
                    <strong>{ev.title}</strong>
                    <div style={{ fontSize: 12, color: "#90aa8c" }}>{ev.location || "TBA"}</div>
                  </td>
                  <td style={{ textTransform: "capitalize" }}>{ev.category}</td>
                  <td>{formatDate(ev.date_start)}</td>
                  <td>
                    <span className={s.status} data-status={ev.status}>
                      {ev.status}
                    </span>
                  </td>
                  <td>
                    {ev.registration_count ?? 0}
                    {ev.capacity ? ` / ${ev.capacity}` : ""}
                  </td>
                  <td>
                    <div className={s.rowActions}>
                      <button type="button" className={s.secondaryBtn} onClick={() => openEdit(ev)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className={s.secondaryBtn}
                        onClick={() => void openRegistrations(ev)}
                      >
                        Attendees
                      </button>
                      {ev.status !== "published" ? (
                        <button
                          type="button"
                          className={s.primaryBtn}
                          onClick={() => void handleStatusChange(ev, "published")}
                        >
                          Publish
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={s.secondaryBtn}
                          onClick={() => void handleStatusChange(ev, "archived")}
                        >
                          Archive
                        </button>
                      )}
                      <button
                        type="button"
                        className={s.dangerBtn}
                        onClick={() => void handleDelete(ev)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div
          className={s.backdrop}
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? "Edit event" : "Create event"}
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <form className={s.modal} onSubmit={(e) => void handleSubmit(e)}>
            <div className={s.modalHeader}>
              <h2>{editingId ? "Edit Event" : "New Event"}</h2>
              <button type="button" className={s.secondaryBtn} onClick={() => setModalOpen(false)}>
                Close
              </button>
            </div>

            {formError && <div className={s.errorBanner}>{formError}</div>}

            <div className={s.formGrid}>
              <div className={`${s.field} ${s.fullSpan}`}>
                <label htmlFor="ev-title">Title</label>
                <input
                  id="ev-title"
                  className={s.socket}
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="ACCESS BYTE 2026"
                />
              </div>

              <div className={s.field}>
                <label htmlFor="ev-slug">Slug (optional)</label>
                <input
                  id="ev-slug"
                  className={s.socket}
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="auto-generated"
                />
              </div>

              <div className={s.field}>
                <label htmlFor="ev-category">Category</label>
                <select
                  id="ev-category"
                  className={s.socket}
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value as CmsEvent["category"] })
                  }
                >
                  <option value="general">General</option>
                  <option value="workshop">Workshop</option>
                  <option value="competition">Competition</option>
                  <option value="assembly">General Assembly</option>
                </select>
              </div>

              <div className={s.field}>
                <label htmlFor="ev-start">Start Date & Time</label>
                <input
                  id="ev-start"
                  type="datetime-local"
                  className={s.socket}
                  required
                  value={form.date_start}
                  onChange={(e) => setForm({ ...form, date_start: e.target.value })}
                />
              </div>

              <div className={s.field}>
                <label htmlFor="ev-end">End Date & Time</label>
                <input
                  id="ev-end"
                  type="datetime-local"
                  className={s.socket}
                  value={form.date_end}
                  onChange={(e) => setForm({ ...form, date_end: e.target.value })}
                />
              </div>

              <div className={s.field}>
                <label htmlFor="ev-location">Location</label>
                <input
                  id="ev-location"
                  className={s.socket}
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="Gokongwei Hall 203"
                />
              </div>

              <div className={s.field}>
                <label htmlFor="ev-status">Status</label>
                <select
                  id="ev-status"
                  className={s.socket}
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as CmsEvent["status"] })
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className={s.field}>
                <label htmlFor="ev-reg-mode">Registration Mode</label>
                <select
                  id="ev-reg-mode"
                  className={s.socket}
                  value={form.registration_mode}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      registration_mode: e.target.value as CmsEvent["registration_mode"],
                    })
                  }
                >
                  <option value="builtin">Built-in (@dlsu.edu.ph)</option>
                  <option value="external">External form URL</option>
                  <option value="both">Both</option>
                  <option value="none">No registration</option>
                </select>
              </div>

              <div className={s.field}>
                <label htmlFor="ev-capacity">Capacity (optional)</label>
                <input
                  id="ev-capacity"
                  type="number"
                  min={1}
                  className={s.socket}
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  placeholder="Unlimited"
                />
              </div>

              <div className={`${s.field} ${s.fullSpan}`}>
                <label htmlFor="ev-poster">Poster Image URL (optional)</label>
                <input
                  id="ev-poster"
                  type="url"
                  className={s.socket}
                  value={form.poster_url}
                  onChange={(e) => setForm({ ...form, poster_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div className={`${s.field} ${s.fullSpan}`}>
                <label htmlFor="ev-ext-url">External Registration URL (optional)</label>
                <input
                  id="ev-ext-url"
                  type="url"
                  className={s.socket}
                  value={form.external_registration_url}
                  onChange={(e) =>
                    setForm({ ...form, external_registration_url: e.target.value })
                  }
                  placeholder="https://forms.gle/..."
                />
              </div>

              <div className={`${s.field} ${s.fullSpan}`}>
                <label htmlFor="ev-desc">Description</label>
                <textarea
                  id="ev-desc"
                  rows={4}
                  className={s.socket}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Event summary, speakers, prerequisites…"
                />
              </div>
            </div>

            <div className={s.modalActions}>
              <button type="button" className={s.secondaryBtn} onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className={s.primaryBtn} disabled={saving}>
                {saving ? "Saving…" : editingId ? "Save changes" : "Create event"}
              </button>
            </div>
          </form>
        </div>
      )}

      {regModalEvent && (
        <div
          className={s.backdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`Registrations for ${regModalEvent.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setRegModalEvent(null);
          }}
        >
          <div className={s.modal}>
            <div className={s.modalHeader}>
              <h2>Attendees · {regModalEvent.title}</h2>
              <button
                type="button"
                className={s.secondaryBtn}
                onClick={() => setRegModalEvent(null)}
              >
                Close
              </button>
            </div>

            <div className={s.toolbar}>
              <span>{registrations.length} registered</span>
              <a
                className={s.primaryBtn}
                href={`/api/officers/events/${regModalEvent.id}/registrations?format=csv`}
              >
                Export CSV
              </a>
            </div>

            {regLoading ? (
              <div className={s.empty}>Loading attendees…</div>
            ) : registrations.length === 0 ? (
              <div className={s.empty}>No built-in registrations yet.</div>
            ) : (
              <div className={s.tableWrap}>
                <table className={s.table}>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>ID #</th>
                      <th>Course</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map((r) => (
                      <tr key={r.id}>
                        <td>{r.name}</td>
                        <td>{r.email}</td>
                        <td>{r.id_number || "—"}</td>
                        <td>{r.course || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
