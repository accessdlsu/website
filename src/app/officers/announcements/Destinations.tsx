import { useEffect, useRef, useState } from "react";
import s from "./Announcements.module.css";

type ShortLink = { slug: string; target_url: string; expires_at: string | null };

export function Destination({ initial }: { initial?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const [links, setLinks] = useState<ShortLink[]>();
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/link-shortener", { signal: controller.signal, cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json() as { links?: ShortLink[] };
        if (!Array.isArray(data.links)) throw new Error();
        setLinks(data.links.filter((link: ShortLink) =>
          /^[a-zA-Z0-9_~.-]+$/.test(link.slug) && link.slug !== "." && link.slug !== ".." &&
          (!link.expires_at || Date.parse(link.expires_at) > Date.now())));
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);

  const matches = links?.filter(link =>
    (link.slug + " " + link.target_url).toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className={s.full}>
      <label>URL (optional)
        <input ref={input} name="url" maxLength={2048} defaultValue={initial} placeholder="/path or https://…" />
      </label>
      <details className={s.links} ref={menu} onKeyDown={event => {
        if (event.key === "Escape") {
          menu.current!.open = false;
          input.current?.focus();
        }
      }}>
        <summary>Choose from Link Shortener</summary>
        <input type="search" aria-label="Find a short link" placeholder="Search slug or destination"
          value={search} onChange={event => setSearch(event.target.value)}
          onKeyDown={event => { if (event.key === "Enter") event.preventDefault(); }} />
        <div>
          {matches?.map(link => (
            <button key={link.slug} type="button" translate="no" onClick={() => {
              input.current!.value = "/" + link.slug;
              menu.current!.open = false;
              input.current!.focus();
              setSearch("");
            }}>
              <strong>/{link.slug}</strong>{link.target_url}
            </button>
          ))}
          {!matches?.length && <p>{failed ? "Short links unavailable. Enter a URL above." : links ? "No matching active links." : "Loading short links…"}</p>}
        </div>
      </details>
    </div>
  );
}

export function Attachment({ initial }: { initial?: string }) {
  const [existing, setExisting] = useState(initial ?? "");
  const [file, setFile] = useState<File>();
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className={s.full}>
      <input type="hidden" name="attachment" value={existing} />
      <div className={s.cargo} data-loaded={!!(existing || file)} data-dragging={dragging}>
        <div className={s.rail}>Attachment <span>Optional</span></div>
        <label className={s.hatch}>
          <input ref={input} type="file" name="file" accept="application/pdf,image/png,image/jpeg,image/webp"
            aria-label={file || existing ? "Replace attachment" : "Upload attachment"}
            aria-describedby="cargo-info"
            onDragEnter={() => setDragging(true)} onDragLeave={() => setDragging(false)}
            onDrop={() => setDragging(false)}
            onChange={event => setFile(event.target.files?.[0])} />
          <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
            <path fill="#030c1a" d="M2 13h28v17H2z"/>
            <path fill="#607f9c" d="M3 14h26v14H3z"/>
            <path fill="#102439" d="M6 16h20v10H6z"/>
            <g>
              <path fill="#ffce73" d="M7 10h18v14H7z"/>
              <path fill="#b76328" d="M7 20h18v4H7zm2-8h14v6H9z"/>
              <path fill="#fff0b5" d="M7 10h18v2H7z"/>
              <path fill="#493341" d="M10 10h2v14h-2zm10 0h2v14h-2z"/>
              <path fill="#fff8dc" d="M14 14h4v3h-4z"/>
            </g>
            <path fill="#83ffd0" d="M15 1h2v3h3v2h-2v2h-4V6h-2V4h3zM5 26h3v1H5zm19 0h3v1h-3z"/>
          </svg>
          <span id="cargo-info" aria-live="polite">
            <b>{dragging ? "Release to attach" : file?.name || (existing ? "Attachment on board" : "Drop a file here")}</b>
            <small>{file ? (existing ? "Replacement" : "Selected") + " · " + Math.ceil(file.size / 1024) + " KB" : "PDF, PNG, JPEG or WebP · 10 MB max"}</small>
          </span>
          <span className={s.load}>{file || existing ? "Replace" : "Load file"}</span>
        </label>
      </div>
      {(existing || file) && <div className={s.actions}>
        {existing && <a href={existing} target="_blank" rel="noopener noreferrer">Open current attachment ↗</a>}
        <button type="button" onClick={() => {
          if (file) {
            input.current!.value = "";
            setFile(undefined);
          } else setExisting("");
        }}>{file ? "Clear selection" : "Remove attachment"}</button>
      </div>}
    </div>
  );
}
