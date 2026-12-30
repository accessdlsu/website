"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { isAnnouncementUrl, type Announcement } from "@/lib/announcements";
import pixel from "@/components/site/PixelControls.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import cms from "../OfficerCms.module.css";
import s from "./Announcements.module.css";
import { localTime, status, timestamp } from "./fields";

const endpoint = "/api/officers/announcements";
const eventLink = "/events";
type Body = Omit<Announcement, "id" | "revision">;
type Action = { label: string; title: string; id?: number; body?: Body };

async function request(path: string, options?: RequestInit) {
  const response = await fetch(path, { cache: "no-store", ...options });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data && typeof data === "object" && "error" in data && typeof data.error === "string" ? data.error : "Request failed. Please try again.");
  }
  return response;
}

export default function Announcements() {
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const [items, setItems] = useState<Announcement[]>();
  const [editing, setEditing] = useState<Announcement>();
  const [action, setAction] = useState<Action>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [version, setVersion] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    request(endpoint, { signal: controller.signal })
      .then(response => response.json() as Promise<{ announcements: Announcement[] }>)
      .then(data => {
        if (!Array.isArray(data.announcements)) throw new Error("Invalid announcement list.");
        if (!controller.signal.aborted) setItems(data.announcements);
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, [version]);

  useEffect(() => {
    if (action) dialog.current?.querySelector("button")?.focus();
    else trigger.current?.focus();
  }, [action]);

  function confirm(next: Action) {
    trigger.current = document.activeElement as HTMLElement;
    setError("");
    setNotice("");
    setAction(next);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    setNotice("");
    try {
      const body: Body = {
        title: field("title"),
        message: field("message"),
        kind: field("kind") as Body["kind"],
        url: field("url"),
        popup: Number(data.has("popup")),
        published: Number(data.has("published")),
        starts_at: field("start") ? timestamp(field("start")) : Math.floor(Date.now() / 1000),
        ends_at: field("end") ? timestamp(field("end")) : null,
        priority: Number(data.has("priority")),
        featured: Number(data.has("featured")),
        attachment: field("attachment"),
        event_at: field("event") ? timestamp(field("event")) : null,
      };
      if (!body.title || !body.message) throw new Error("Enter a title and message.");
      if (!isAnnouncementUrl(body.url)) throw new Error("Use a /path or HTTPS link, or leave the URL blank.");
      if (!isAnnouncementUrl(body.attachment)) throw new Error("Use a /path or HTTPS attachment link, or leave it blank.");
      if (body.ends_at !== null && body.ends_at <= body.starts_at) {
        throw new Error("End time must be after the start.");
      }
      confirm({ label: editing ? "Save changes" : "Create", title: body.title, id: editing?.id, body });
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function save() {
    if (!action || busy) return;
    setBusy(true);
    try {
      const { id, body } = action;
      await request(id == null ? endpoint : endpoint + "/" + id, body ? {
        method: id == null ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      } : { method: "DELETE" });
      setNotice(body ? "Announcement saved." : "Announcement deleted.");
      if (body || editing?.id === id) {
        setEditing(undefined);
        setItems(undefined);
      } else {
        setItems(items => items?.filter(item => item.id !== id));
        return;
      }
      setVersion(v => v + 1);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
      setAction(undefined);
    }
  }

  return (
    <>
      <div className={s.board} inert={!!action}>
        <h1><QuestIcon href="/announcements" />Announcements</h1>
        <p role="status">{busy ? "Saving changes…" : notice}</p>
        {error && <p role="alert" className={cms.errorBanner}>{error}</p>}
        {!items ? error ? (
          <button className={pixel.secondary} onClick={() => { setError(""); setVersion(v => v + 1); }}>Retry loading</button>
        ) : <p role="status">Loading announcements…</p> : (
          <div className={s.columns}>
            <form key={editing?.id ?? "new"} ref={form} className={[pixel.panel, s.panel].join(" ")} onSubmit={submit}>
              <h2>{editing ? "Edit announcement" : "New announcement"}</h2>
              <div className={[cms.formGrid, s.fields].join(" ")}>
                <label className={cms.fullSpan}>Title
                  <input className={pixel.input} name="title" required maxLength={100} defaultValue={editing?.title} />
                </label>
                <label className={cms.fullSpan}>Message
                  <textarea className={pixel.input} name="message" rows={6} required maxLength={2000} defaultValue={editing?.message} />
                </label>
                <label>Kind
                  <select className={pixel.input} name="kind" defaultValue={editing?.kind} onChange={e => {
                    const link = e.currentTarget.form!.elements.namedItem("url") as HTMLInputElement;
                    if (e.target.value === "event" && !link.value) link.value = eventLink;
                    else if (e.target.value === "general" && link.value === eventLink) link.value = "";
                  }}>
                    <option value="general">General</option>
                    <option value="event">Event</option>
                    <option value="urgent">Urgent</option>
                    <option value="academic">Academic</option>
                    <option value="recruitment">Recruitment</option>
                    <option value="achievement">Achievement</option>
                  </select>
                </label>
                <label>URL (optional)
                  <input className={pixel.input} name="url" maxLength={2048} defaultValue={editing?.url} placeholder="/path or https://…" />
                </label>
                <label>Attachment (optional)
                  <input className={pixel.input} name="attachment" maxLength={2048} defaultValue={editing?.attachment} placeholder="/path or https://…" />
                </label>
                <p className={cms.fullSpan}>Local time ({Intl.DateTimeFormat().resolvedOptions().timeZone}). Leave start blank for now and end blank for no expiry.</p>
                <label>Start
                  <input className={pixel.input} name="start" type="datetime-local" step="1" defaultValue={editing && localTime(editing.starts_at)} />
                </label>
                <label>End
                  <input className={pixel.input} name="end" type="datetime-local" step="1" defaultValue={editing?.ends_at != null ? localTime(editing.ends_at) : ""} />
                </label>
                <label>Event time (optional)
                  <input className={pixel.input} name="event" type="datetime-local" step="1" defaultValue={editing?.event_at != null ? localTime(editing.event_at) : ""} />
                </label>
                <label><input type="checkbox" name="popup" defaultChecked={!!editing?.popup} /> Show as popup</label>
                <label><input type="checkbox" name="published" defaultChecked={!!editing?.published} /> Publish on schedule</label>
                <label><input type="checkbox" name="priority" defaultChecked={!!editing?.priority} /> High priority</label>
                <label><input type="checkbox" name="featured" defaultChecked={!!editing?.featured} /> Featured</label>
              </div>
              <div className={cms.modalActions}>
                {editing && <button type="button" className={pixel.secondary} onClick={() => { setEditing(undefined); setError(""); }}>Cancel</button>}
                <button className={pixel.primary}>{editing ? "Save changes" : "Create"}</button>
              </div>
              <p>Leave publish unchecked to save a draft.</p>
            </form>
            <section className={s.list}>
              <h2>All announcements ({items.length})</h2>
              {!items.length && <p>No announcements yet.</p>}
              {items.map(item => (
                <article className={s.panel} key={item.id}>
                  <strong data-status={status(item, now)}>{status(item, now)} · {item.kind}{!!item.popup && " · Popup"}{!!item.priority && " · High priority"}{!!item.featured && " · Featured"}</strong>
                  <h3 translate="no">{item.title}</h3>
                  <p translate="no" className={s.message}>{item.message}</p>
                  {item.url && <p>{item.url}</p>}
                  {item.attachment && <p>Attachment: {item.attachment}</p>}
                  <p>{new Date(item.starts_at * 1000).toLocaleString()} — {item.ends_at === null ? "No expiry" : new Date(item.ends_at * 1000).toLocaleString()}</p>
                  {item.event_at !== null && <p>Event: {new Date(item.event_at * 1000).toLocaleString()}</p>}
                  <div className={cms.modalActions}>
                    <button className={pixel.secondary} aria-label={"Edit " + item.title} onClick={() => {
                      setEditing(item);
                      setNotice("");
                      setError("");
                      requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
                    }}>Edit</button>
                    <button className={pixel.danger} aria-label={"Delete " + item.title} onClick={() => confirm({ label: "Delete", title: item.title, id: item.id })}>Delete</button>
                  </div>
                </article>
              ))}
            </section>
          </div>
        )}
      </div>
      <div ref={dialog}>
        <ConfirmDialog open={!!action} busy={busy} title={action?.label + "?"}
          message={action?.body ? (action.body.published ? "Publish “" : "Save draft “") + action.title + "” on the selected schedule?" : "Permanently delete “" + action?.title + "”?"}
          confirmLabel={action?.label} onCancel={() => setAction(undefined)} onConfirm={save} />
      </div>
    </>
  );
}
