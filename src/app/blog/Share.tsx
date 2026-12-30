"use client";

import pixel from "@/components/site/PixelControls.module.css";
import { useSyncExternalStore, useState } from "react";

const manual = "Copy this link manually.";
const subscribe = () => () => {};

export default function Share({ title, path }: { title: string; path: string }) {
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const [status, setStatus] = useState("");
  if (!origin) return null;
  const url = origin + path;
  const encoded = encodeURIComponent(url);

  async function share(native: boolean) {
    setStatus("");
    try {
      if (native) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setStatus("Link copied.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setStatus(manual);
    }
  }

  return (
    <footer>
      <nav aria-label="Share this page">
        {typeof navigator.share === "function" && <button className={pixel.secondary} onClick={() => share(true)}>Share</button>}
        <button className={pixel.primary} onClick={() => share(false)}>
          <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" shapeRendering="crispEdges" fill="currentColor">
            <path fillRule="evenodd" d="M1 1h11v3h-2V3H3v8h1v2H1zM6 5h11v12H6zM8 7v8h7V7z" />
          </svg>
          Copy link
        </button>
        <a target="_blank" rel="noreferrer" href={"https://www.facebook.com/sharer/sharer.php?u=" + encoded}>Facebook</a>
        <a target="_blank" rel="noreferrer" href={"https://www.linkedin.com/sharing/share-offsite/?url=" + encoded}>LinkedIn</a>
      </nav>
      <span role="status">{status}</span>
      {status === manual && (
        <input className={pixel.input} aria-label="Page link" readOnly value={url} onFocus={event => event.currentTarget.select()} />
      )}
    </footer>
  );
}
