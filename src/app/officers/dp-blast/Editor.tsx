"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@accessdlsu/ui";
import { frameUrl, type Frame } from "@/lib/dpBlast";
import pixel from "@/components/site/PixelControls.module.css";
import s from "@/app/dp-blast/studio.module.css";

async function prepare(file: File) {
  if (!["image/png", "image/webp"].includes(file.type) || file.size > 12 * 1024 * 1024)
    throw new Error("Choose a transparent PNG or WebP under 12 MB.");
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1080;
  const ctx = canvas.getContext("2d")!;
  try {
    if (Math.abs(bitmap.width - bitmap.height) > 1) throw new Error("The frame must be square.");
    ctx.drawImage(bitmap, 0, 0, 1080, 1080);
  } finally { bitmap.close(); }
  const pixels = ctx.getImageData(0, 0, 1080, 1080).data;
  let transparent = false, visible = false;
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] < 32) transparent = true;
    if (pixels[i] > 128) visible = true;
    if (transparent && visible) break;
  }
  if (!transparent || !visible) throw new Error("Include artwork and a transparent photo opening.");
  const encode = (type: string) => new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, .94));
  const png = await encode("image/png");
  const blob = png && png.size <= 1_800_000 ? png : await encode("image/webp");
  if (!blob || blob.size > 1_800_000) throw new Error("Frame too large.");
  return blob;
}

export default function Editor({ frames }: { frames: Frame[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [id, select] = useState(0);
  const visible = frames.filter(item => filter === "all" || item.status === filter);
  const selected = frames.find(item => item.id === id);
  const [state, setState] = useState("draft");
  const [preview, setPreview] = useState("");
  const [busy, saving] = useState(false);
  const [message, report] = useState("");
  function open(frame?: Frame) {
    select(frame?.id ?? 0);
    setState(frame?.status ?? "draft");
    setPreview("");
    report("");
  }
  return (
    <main className={s.page}>
      <div className={s.wrap}>
        <header><strong translate="no">ACCESS / CMS</strong><h1>DP Blast Maker</h1>
          <Link href="/dp-blast" className={pixel.secondary}>Open maker</Link>
        </header>
        <div className={s.studio}>
          <form key={id} className={s.box} onSubmit={async event => {
            event.preventDefault();
            const form = event.currentTarget;
            const data = new FormData(form);
            data.set("id", String(id));
            data.set("revision", String(selected?.revision ?? 0));
            data.set("status", state);
            saving(true); report("");
            try {
              const file = data.get("image");
              data.delete("image");
              if (file instanceof File && file.size) data.set("image", await prepare(file), "frame");
              const response = await fetch("/api/officers/dp-blast", { method: "POST", body: data });
              if (!response.ok) throw new Error((await response.json() as { error: string }).error);
              form.reset(); open(); report("Frame saved."); router.refresh();
            } catch (error) { report(error instanceof Error ? error.message : "Could not save the frame."); }
            finally { saving(false); }
          }}>
            <h2>{selected ? "Edit frame" : "New frame"}</h2>
            {selected && <p>{selected.uploaded_on ? "Uploaded " + selected.uploaded_on + " · AY " + selected.academic_year : "Original archive · Upload date unavailable"}</p>}
            <fieldset disabled={busy}>
              <label>Frame title<input className={pixel.input} required name="title" maxLength={140} defaultValue={selected?.title} /></label>
              <label>Square artwork with a transparent opening
                <input type="file" name="image" accept="image/png,image/webp" required={!selected} onChange={e => {
                  const file = e.target.files?.[0];
                  if (!file || file.size > 12 * 1024 * 1024) { setPreview(""); return; }
                  const reader = new FileReader();
                  reader.onload = () => setPreview(String(reader.result));
                  reader.readAsDataURL(file);
                }} />
              </label>
              {(preview || selected) && <Image className={s.thumb} unoptimized src={preview || frameUrl(selected!)} width={180} height={180} alt="Frame preview" />}
              <label>Caption<textarea className={pixel.input} name="caption" maxLength={8000} rows={6} defaultValue={selected?.caption} /></label>
              <p>Use <code translate="no">[Name], (insert Name), &lt;Insert Name&gt;, {"{Course}"}</code> to create caption fields. Repeated names share one answer. Each <code translate="no">{"{}"}</code> or <code translate="no">[]</code> gets its own field.</p>
              <Select label="Visibility" value={state} onChange={setState} options={[
                { value: "draft", label: "Draft" }, ...(selected?.past ? [] : [{ value: "live", label: "Current" }]), { value: "archive", label: "Archive" },
              ]} />
              <p>Drafts stay private. Current frames and captions move to Archive on September 1 (Manila time). Editing keeps the original upload date.</p>
              {!!selected?.past && <p>Use New frame to publish a new edition for this academic year.</p>}
              <button className={pixel.primary}>{busy ? "Saving…" : "Save frame"}</button>
            </fieldset>
            <p role="status">{message}</p>
          </form>
          <section className={s.box}>
            <div className={s.row}><h2>Frame library</h2><button className={pixel.secondary} disabled={busy} onClick={() => open()}>New frame</button></div>
            <Select label="Filter by visibility" value={filter} onChange={setFilter} options={[
              { value: "all", label: "All" }, { value: "live", label: "Current" },
              { value: "archive", label: "Archive" }, { value: "draft", label: "Draft" },
            ]} />
            <div className={s.frames}>
              {!visible.length && <p>No frames in this category.</p>}
              {visible.map(item => <button key={item.id} disabled={busy} aria-pressed={item.id === id} onClick={() => open(item)}>
                <Image unoptimized src={frameUrl(item)} width={112} height={112} alt="" />
                <span translate="no">{item.title}</span><small>{item.status === "live" ? "Current" : item.status} · {item.academic_year ?? "Legacy"}</small>
              </button>)}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
