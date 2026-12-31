import { useLayoutEffect, useRef, useState } from "react";
import type { Announcement } from "@/lib/announcements";
import s from "./Announcements.module.css";

export function Safety({ label, title, body, filename, busy, onCancel, onConfirm }: {
  label: string;
  title: string;
  body?: Omit<Announcement, "id" | "revision">;
  filename?: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<number | null>(null);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  return (
    <dialog ref={dialog} className={s.safety} aria-labelledby="review-title"
      onCancel={event => { event.preventDefault(); if (!busy) onCancel(); }}>
      <h2 id="review-title">{label}?</h2>
      <h3 translate="no">{title}</h3>
      {body?.url && <p translate="no">URL · {body.url}</p>}
      {filename && <p translate="no">Upload · {filename}</p>}
      {body?.published ? <>
        <strong>{body.kind} · Public board{body.popup ? " + site-wide popup" : ""}</strong>
        <p>{new Date(body.starts_at * 1000).toLocaleString()} — {body.ends_at ? new Date(body.ends_at * 1000).toLocaleString() : "No expiry"}</p>
        <p aria-live="polite">{ready ? "Safety released. Press again to confirm." : "Hold for one second and release, or press twice to confirm."}</p>
      </> : <p>{body ? "This announcement will be hidden from the public." : "This permanently deletes the announcement."}</p>}
      <div className={s.actions}>
        <button disabled={busy} onClick={onCancel}>Cancel</button>
        <button disabled={busy} className={body ? body.published ? s.fire : undefined : s.danger}
          onPointerDown={e => { if (e.button === 0) start.current = performance.now(); }}
          onPointerCancel={() => { start.current = null; }}
          onPointerLeave={() => { start.current = null; }}
          onBlur={() => { start.current = null; setReady(false); }}
          onClick={e => {
            const held = e.detail > 0 && start.current !== null && performance.now() - start.current >= 1000;
            start.current = null;
            if (body?.published && !ready && !held) setReady(true);
            else onConfirm();
          }}>{busy ? "Saving…" : ready ? "Confirm " + label : label}</button>
      </div>
    </dialog>
  );
}
