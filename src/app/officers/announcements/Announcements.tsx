"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { isAnnouncementUrl, type Announcement } from "@/lib/announcements";
import { DatePicker } from "@accessdlsu/ui";
import Link from "next/link";
import { RadioAce } from "./RadioAce";
import { Attachment, Destination } from "./Destinations";
import { Safety } from "./Safety";
import s from "./Announcements.module.css";
import { localTime, status, timestamp } from "./fields";

const endpoint = "/api/officers/announcements";
const eventLink = "/events";
type Body = Omit<Announcement, "id" | "revision">;
type Action = { label: string; title: string; id?: number; body?: Body; file?: File };

function ScheduleField({ name, label, initial, placeholder }: {
  name: string; label: string; initial?: number | null; placeholder: string;
}) {
  const [day, setDay] = useState(() => initial == null ? null : new Date(initial * 1000));
  const [time, setTime] = useState(() => initial == null ? "" : localTime(initial).slice(11));
  return (
    <div className={s.schedule}>
      <DatePicker className={s.calendar} label={label} placeholder={placeholder} value={day}
        onChange={date => {
          setDay(date);
          if (!date) setTime("");
          else if (!time) setTime(localTime(Math.floor(Date.now() / 1000)).slice(11, 16));
        }} />
      <label>Local time
        <input type="time" step="1" aria-label={label + " local time"} disabled={!day} required={!!day}
          value={time} onChange={event => setTime(event.target.value)} />
      </label>
      <input type="hidden" name={name} value={day ? localTime(day.getTime() / 1000).slice(0, 10) + "T" + time : ""} />
    </div>
  );
}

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
  const uploaded = useRef<{ file: File; url: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [missing, setMissing] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [version, setVersion] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [preview, setPreview] = useState({ title:"", message:"", kind:"general" });
  const visible = items?.filter(item => (filter === "All" || status(item, now) === filter)
    && (item.title + " " + item.message).toLowerCase().includes(query.trim().toLowerCase())) ?? [];

  function select(item?: Announcement) {
    setMissing("");
    setEditing(item);
    setPreview({ title:item?.title ?? "", message:item?.message ?? "", kind:item?.kind ?? "general" });
    setNotice("");
    setError("");
  }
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
    if (!action) trigger.current?.focus();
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
      for (const name of ["title", "message"]) {
        if (!field(name)) {
          setError("");
          setMissing(name);
          event.currentTarget.querySelector<HTMLElement>(`[name="${name}"]`)?.focus();
          return;
        }
      }
      const incomplete = event.currentTarget.querySelector<HTMLInputElement>('input[type="time"]:invalid');
      if (incomplete) {
        const section = incomplete.closest("details");
        if (section) section.open = true;
        incomplete.focus();
        throw new Error("Enter a complete local time or clear the date.");
      }
      const selected = data.get("file");
      const file = selected instanceof File && selected.name ? selected : undefined;
      if (file && (!file.size || file.size > 10 * 1024 * 1024)) {
        throw new Error("Select a non-empty attachment up to 10 MB.");
      }
      const body: Body = {
        title: field("title"),
        message: field("message"),
        kind: field("kind") as Body["kind"],
        url: field("url"),
        popup: Number(data.has("popup")),
        published: Number((event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "publish"),
        starts_at: field("start") ? timestamp(field("start")) : Math.floor(Date.now() / 1000),
        ends_at: field("end") ? timestamp(field("end")) : null,
        priority: Number(data.has("priority")),
        featured: Number(data.has("featured")),
        attachment: file ? "" : field("attachment"),
        event_at: field("event") ? timestamp(field("event")) : null,
      };
      if (!isAnnouncementUrl(body.url)) throw new Error("Use a /path or HTTPS link, or leave the URL blank.");
      if (!isAnnouncementUrl(body.attachment)) throw new Error("Remove the invalid attachment or select a replacement.");
      if (body.ends_at !== null && body.ends_at <= body.starts_at) {
        throw new Error("End time must be after the start.");
      }
      confirm({ label: body.published ? (body.starts_at > now ? "Schedule" : "Broadcast") : editing?.published ? "Move to draft" : "Save draft", title: body.title, id: editing?.id, body, file });
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function save() {
    if (!action || busy) return;
    setBusy(true);
    try {
      const { id, body, file } = action;
      let attachment = body?.attachment;
      if (body && file) {
        if (uploaded.current?.file !== file) {
          const payload = new FormData();
          payload.set("file", file);
          const response = await request(endpoint + "/upload", { method: "POST", body: payload });
          const { url } = await response.json() as { url?: unknown };
          if (typeof url !== "string" || !url || !isAnnouncementUrl(url)) throw new Error("Upload returned no valid attachment.");
          uploaded.current = { file, url };
        }
        attachment = uploaded.current.url;
      }
      await request(id == null ? endpoint : endpoint + "/" + id, body ? {
        method: id == null ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, attachment }),
      } : { method: "DELETE" });
      if (body) uploaded.current = null;
      const result = body ? body.published ? "Transmission saved." : "Draft saved." : "Announcement deleted.";
      if (body || editing?.id === id) {
        select();
        setNotice(result);
        setItems(undefined);
      } else {
        setNotice(result);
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
      <div className={s.board} data-urgent={preview.kind === "urgent"} inert={!!action}>
        <header className={s.head}>
          <RadioAce success={notice === "Transmission saved."} />
          <div><Link href="/cms">‹ Mission Control</Link><h1>Announcements</h1></div>
          <strong>{preview.kind === "urgent" ? "Emergency channel" : "Comms • 01"}</strong>
        </header>
        <p role="status">{busy ? "Saving changes…" : notice}</p>
        {!items && error && <p role="alert" className={s.error}>{error}</p>}
        {!items ? error ? (
          <button  onClick={() => { setError(""); setVersion(v => v + 1); }}>Retry loading</button>
        ) : <p role="status">Loading announcements…</p> : (
          <div className={s.columns}>
            <form noValidate id="transmitter" key={editing?.id ?? "new"} ref={form} className={s.panel} onSubmit={submit} onChange={e => {
              const data = new FormData(e.currentTarget);
              setMissing("");
              setError("");
              setPreview({ title:String(data.get("title")), message:String(data.get("message")), kind:String(data.get("kind")) });
              setNotice("");
            }}>
              <h2>{editing ? "Edit announcement" : "New announcement"}</h2>
              <div className={s.fields}>
                <label className={s.full}>Title
                  <input name="title" required maxLength={100} defaultValue={editing?.title}
                    aria-invalid={missing === "title"} aria-describedby={missing === "title" ? "missing-field" : undefined} />
                  {missing === "title" && <span id="missing-field" role="alert" className={s.warning}>Enter a title before continuing.</span>}
                </label>
                <label className={s.full}>Message
                  <textarea name="message" rows={3} required maxLength={2000} defaultValue={editing?.message}
                    aria-invalid={missing === "message"} aria-describedby={missing === "message" ? "missing-field" : undefined} />
                  {missing === "message" && <span id="missing-field" role="alert" className={s.warning}>Enter a message before continuing.</span>}
                </label>
                <fieldset className={s.full}><legend>Channel</legend>
                  <div className={s.keys}>
                  {["general","event","academic","recruitment","achievement","urgent"].map(kind => (
                    <label key={kind}><input type="radio" name="kind" value={kind} defaultChecked={(editing?.kind ?? "general") === kind} onChange={e => {
                    const link = e.currentTarget.form!.elements.namedItem("url") as HTMLInputElement;
                    if (e.target.value === "event" && !link.value) link.value = eventLink;
                    else if (e.target.value === "general" && link.value === eventLink) link.value = "";
                    }} />{kind}</label>
                  ))}
                  </div>
                </fieldset>
                <div className={s.flags}>
                  <label><input type="checkbox" name="popup" defaultChecked={!!editing?.popup} /> Popup</label>
                  <label><input type="checkbox" name="priority" defaultChecked={!!editing?.priority} /> High priority</label>
                  <label><input type="checkbox" name="featured" defaultChecked={!!editing?.featured} /> Featured</label>
                </div>
                <details className={s.drawer}>
                  <summary>Link &amp; attachment</summary>
                  <Destination initial={editing?.url} />
                  <Attachment initial={editing?.attachment && isAnnouncementUrl(editing.attachment) ? editing.attachment : ""} />
                </details>
                <details className={s.drawer}>
                  <summary>Schedule &amp; event time</summary>
                  <p>Local time · {Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
                  <ScheduleField name="start" label="Start" initial={editing?.starts_at} placeholder="Immediately" />
                  <ScheduleField name="end" label="End" initial={editing?.ends_at} placeholder="No expiry" />
                  <ScheduleField name="event" label="Event date" initial={editing?.event_at} placeholder="Optional" />
                </details>
              </div>
              <div className={s.actions}>
                {editing && <button type="button" onClick={() => select()}>Cancel edit</button>}
                <button type="submit" value="draft">{editing?.published ? "Move to draft" : "Save draft"}</button>
              </div>
              {error && <p role="alert" className={s.error}>{error}</p>}
            </form>
            <aside className={s.rack}>
              <div className={s.monitor}>
                <strong>Preview / {preview.kind}</strong>
                <h3 translate="no">{preview.title || "Awaiting signal…"}</h3>
                <p translate="no" className={s.message}>{preview.message || "Your message will appear here."}</p>
              </div>
              <div className={s.launch}>
                <div><h2>Site broadcast</h2><p>Review the schedule and audience before sending.</p></div>
                <button className={s.red} form="transmitter" type="submit" value="publish" aria-label="Arm site broadcast">
                  <span>Arm</span>
                  <i className={s.cover} aria-hidden="true">
                    <i className={s.glass} />
                    <i className={s.leftWall} />
                    <i className={s.rightWall} />
                    <i className={s.frontWall} />
                    <i className={s.backWall} />
                  </i>
                </button>
              </div>
            </aside>
          </div>
        )}
        {items && <section className={s.list}>
              <h2>Transmission log ({visible.length})</h2>
              <input type="search" aria-label="Search announcements" placeholder="Search transmissions…" value={query} onChange={e => setQuery(e.target.value)} />
              <div className={s.actions}>{["All","Live","Scheduled","Draft","Expired"].map(key =>
                <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{key}</button>)}</div>
              {!visible.length && <p>{items.length ? "No matching transmissions." : "No announcements yet."}</p>}
              {visible.map(item => (
                <article className={s.panel} key={item.id}>
                  <strong data-status={status(item, now)}>{status(item, now)} · {item.kind}{!!item.popup && " · Popup"}{!!item.priority && " · High priority"}{!!item.featured && " · Featured"}</strong>
                  <h3 translate="no">{item.title}</h3>
                  <p translate="no" className={s.message}>{item.message}</p>
                  {item.url && <p>{item.url}</p>}
                  {item.attachment && isAnnouncementUrl(item.attachment) && <p><a href={item.attachment} target="_blank" rel="noopener noreferrer">Open attachment ↗</a></p>}
                  <p>{new Date(item.starts_at * 1000).toLocaleString()} — {item.ends_at === null ? "No expiry" : new Date(item.ends_at * 1000).toLocaleString()}</p>
                  {item.event_at !== null && <p>Event: {new Date(item.event_at * 1000).toLocaleString()}</p>}
                  <div className={s.actions}>
                    <button aria-label={"Edit " + item.title} onClick={() => {
                      select(item);
                      requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
                    }}>Edit</button>
                    <button className={s.danger} aria-label={"Delete " + item.title} onClick={() => confirm({ label: "Delete", title: item.title, id: item.id })}>Delete</button>
                  </div>
                </article>
              ))}
        </section>}
      </div>
      {action && <Safety label={action.label} title={action.title} body={action.body} filename={action.file?.name}
        busy={busy} onCancel={() => setAction(undefined)} onConfirm={save} />}
    </>
  );
}
