"use client";

import { useEffect, useState } from "react";
import pixel from "@/components/site/PixelControls.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import s from "./board.module.css";

type Post = { id: number; author: string; body: string; created: number; mine: number };
type Topic = Post & {
  title: string; kind: "thread" | "room" | "session";
  starts: number; attendees: number; joined: number; discord: string | null;
};

function time(seconds: number) {
  return new Date(seconds * 1000).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

async function request<T>(url: string, data?: object) {
  const response = await fetch(url, data ? {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  } : { cache: "no-store" });
  const result = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(result.error || "Please sign in again.");
  return result;
}

function useFeed<T>(url: string, revision: number, interval: number) {
  const [rows, setRows] = useState<T[]>();
  const [error, setError] = useState("");
  useEffect(() => {
    let stopped = false;
    let timer: number;
    async function refresh() {
      try {
        const result = await request<T[]>(url);
        if (!stopped) {
          setRows(result);
          setError("");
        }
      } catch {
        if (!stopped) {
          setRows(undefined);
          setError("Unable to refresh. Check your connection and DLSU sign-in.");
        }
      }
      if (!stopped) timer = window.setTimeout(refresh, interval);
    }
    refresh();
    return () => { stopped = true; window.clearTimeout(timer); };
  }, [url, revision, interval]);
  return { rows, error };
}

type Send = (data: Record<string, unknown>, form?: HTMLFormElement) => Promise<void>;

function Conversation({ topic, url, revision, send, busy, officer }: {
  topic: Topic; url: string; revision: number; send: Send; busy: boolean; officer: boolean;
}) {
  const chat = topic.kind === "room";
  const { rows, error } = useFeed<Post>(url + "?topic=" + topic.id, revision, chat ? 4000 : 15000);
  return (
    <section className={s.conversation}>
      <form onSubmit={event => {
        event.preventDefault();
        const form = event.currentTarget;
        send({ action: "post", id: topic.id, body: new FormData(form).get("body") }, form);
      }}>
        <label>{chat ? "Message" : "Reply"}<textarea className={pixel.input} rows={3} name="body" required maxLength={2000} disabled={busy} /></label>
        <button className={pixel.primary} disabled={busy}>{chat ? "Send" : "Reply"}</button>
      </form>
      <small>{chat && rows ? "Live · " : ""}Newest first · Up to 100 posts</small>
      <div className={s.posts} aria-live="polite">
        {error || (!rows ? "Loading…" : !rows.length && "No posts yet.")}
        {rows?.map(post => (
          <article key={post.id} data-mine={!!post.mine}>
            <strong>{post.author}</strong> <small>{time(post.created)}</small>
            <p translate="no">{post.body}</p>
            {(!!post.mine || officer) && <button className={s.remove} disabled={busy}
              onClick={() => confirm("Delete this post?") && send({ action: "deletePost", id: post.id })}>
              Delete post
            </button>}
          </article>
        ))}
      </div>
    </section>
  );
}

export default function Board({ tutoring, officer }: { tutoring: boolean; officer: boolean }) {
  const url = tutoring ? "/api/academics/mentorship" : "/api/members/community";
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState<number>();
  const [kind, setKind] = useState(tutoring ? "session" : "room");
  const { rows, error } = useFeed<Topic>(url, revision, 20000);
  const topics = rows?.filter(topic => topic.kind === kind);
  const send: Send = async (data, form) => {
    setBusy(true);
    setMessage("");
    try {
      const result = await request<{ id: number }>(url, data);
      form?.reset();
      if (data.action === "create") {
        form?.closest("details")?.removeAttribute("open");
        setOpen(result.id);
      }
      setRevision(value => value + 1);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unable to save. Try again.");
    } finally {
      setBusy(false);
    }
  };
  const label = tutoring ? "Host a session" : kind === "room" ? "Create a room" : "Start a discussion";
  return (
    <div className={s.board} data-kind={kind} aria-busy={busy}>
      {!tutoring && <div className={s.tabs}>
        {["room", "thread"].map(value => <button key={value} disabled={busy}
          aria-pressed={value === kind} onClick={() => { if (value === kind) return; setKind(value); setOpen(undefined); setMessage(""); }}>
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 16 16" shapeRendering="crispEdges">
            <path fill="currentColor" d={value === "room"
              ? "M1 2h14v10H7v2H5v1H3v-3H1z"
              : "M1 1h11v7H5v2H3V8H1zM6 10h8V5h1v8h-2v2h-2v-2H6z"} />
            <path fill="#123d30" d={value === "room"
              ? "M3 6h2v2H3zm4 0h2v2H7zm4 0h2v2h-2z"
              : "M3 3h7v1H3zm0 2h5v1H3z"} />
          </svg>
          {value === "room" ? "Chat rooms" : "Discussions"}
        </button>)}
      </div>}
      <details key={kind} className={pixel.panel}>
        <summary>{tutoring && <QuestIcon href="/academics/mentorship" />}{label}</summary>
        <form onSubmit={event => {
          event.preventDefault();
          const form = event.currentTarget;
          const data = Object.fromEntries(new FormData(form));
          send({ ...data, action: "create", kind, ...(tutoring && {
            starts: new Date(String(data.starts)).getTime() / 1000,
          }) }, form);
        }}>
          <fieldset disabled={busy}>
            <label>{tutoring ? "Subject" : "Title"}<input className={pixel.input} name="title" required maxLength={100} /></label>
            <label>{kind === "thread" ? "Opening post" : "Description"}<textarea className={pixel.input} rows={3} name="body" required maxLength={2000} /></label>
            {tutoring && <>
              <label>Start time<input className={pixel.input} name="starts" type="datetime-local" required /></label>
              <label>Discord invite or voice channel URL<input className={pixel.input} type="url" name="discord" maxLength={160} required /></label>
              <small>Any DLSU member can join and see this link. Share a channel they can access.</small>
            </>}
            <button className={pixel.primary}>{label}</button>
          </fieldset>
        </form>
      </details>
      <div role="alert">{message || error}</div>
      {!rows && !error && <p role="status">Loading…</p>}
      {topics?.length === 0 && <p className={s.empty} role="status">{tutoring ? "No sessions scheduled." : "Nothing here yet. Start the conversation."}</p>}
      {topics?.map(topic => (
        <section className={`${pixel.panel} ${s.card}`} key={topic.id}>
          {tutoring && <strong className={s.schedule}>
            <QuestIcon href="/academics/mentorship" />{time(topic.starts)}
          </strong>}
          <h2 translate="no">{topic.title}</h2>
          <small>{topic.author}{!tutoring && " · " + time(topic.created)}
            {tutoring && " · " + topic.attendees + " joined"}</small>
          <p translate="no">{topic.body}</p>
          <div className={s.row}>
            {tutoring ? <>
              {topic.discord && <a className={pixel.primary} href={topic.discord} target="_blank" rel="noopener noreferrer">Join Discord call ↗</a>}
              {!topic.mine && <button className={topic.joined ? pixel.secondary : pixel.primary} disabled={busy}
                onClick={() => send({ action: topic.joined ? "leave" : "join", id: topic.id })}>
                {topic.joined ? "Leave session" : "Join session"}
              </button>}
            </> : <button className={open === topic.id ? pixel.secondary : pixel.primary} aria-expanded={open === topic.id} disabled={busy}
              onClick={() => setOpen(open === topic.id ? undefined : topic.id)}>
              {open === topic.id ? "Close" : kind === "room" ? "Enter room" : "View replies"}
            </button>}
            {(!!topic.mine || officer) && <button disabled={busy} className={s.remove}
              onClick={() => confirm("Delete this " + kind + " and all associated entries?") && send({ action: "delete", id: topic.id })}>
              Delete {kind}
            </button>}
          </div>
          {!tutoring && open === topic.id && <Conversation {...{ topic, url, revision, send, busy, officer }} />}
        </section>
      ))}
    </div>
  );
}
