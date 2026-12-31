"use client";

import { Tabs } from "@accessdlsu/ui";
import { ImagePlus, ZoomIn } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { fillCaption, frameUrl, type Frame } from "@/lib/dpBlast";
import pixel from "@/components/site/PixelControls.module.css";
import s from "./studio.module.css";

const filters = [
  { key: "all", label: "All", art: "M1 2h6v5H1zM9 2h6v5H9zM1 9h6v5H1zM9 9h6v5H9z" },
  { key: "live", label: "Current", art: "M7 0h2v4h2v2h4v2h-4v2H9v5H7v-5H5V8H1V6h4V4h2zM1 12h2v2H1zM13 1h2v2h-2z" },
  { key: "archive", label: "Archive", art: "M0 2h16v4H0zM2 7h12v8H2zM6 9v2h4V9z" },
];
const center = { x: 0, y: 0, zoom: 1 };
const clamp = (zoom: number) => Math.min(4, Math.max(0.25, zoom));

function EmptyShelf({ message, onReset }: { message: string; onReset?: () => void }) {
  return (
    <div className={s.shelf}>
      <svg viewBox="0 0 64 36" aria-hidden shapeRendering="crispEdges">
        <path fill="#130f14" d="M5 29h54v6H5zM15 8h34v22H15z"/>
        <path fill="#ad6034" d="M6 29h52v4H6zM17 9h30v20H17z"/>
        <path fill="#ffcf79" d="M6 29h52v2H6zM17 9h30v2H19v16h-2zM21 13h22v12H21z"/>
        <path fill="#113331" d="M22 14h20v10H22z"/>
        <path fill="#68ad8e" d="M30 18h4v2h-4zM25 18h3v2h-3zM36 18h3v2h-3z"/>
        <path fill="#de9851" d="M23 9V7h4V5h3V3h4v2h3v2h4v2h-4V7h-4V5h-2v2h-4v2z"/>
        <path fill="#fff1ac" d="M31 2h2v2h-2zM10 13h2v3h2v2h-2v3h-2v-3H8v-2h2zM52 6h2v2h2v2h-2v2h-2v-2h-2V8h2z"/>
      </svg>
      <strong role="status">{message}</strong>
      {onReset && <button type="button" onClick={onReset}>Show all frames</button>}
    </div>
  );
}

export default function Maker({ frames }: { frames: Frame[] }) {
  const [frame, choose] = useState(frames[0]);
  const [filter, setFilter] = useState("all");
  const [tab, setTab] = useState("frames");
  const [view, move] = useState(center);
  const [answers, setAnswers] = useState(new Map<string, string>());
  const { fields, text } = fillCaption(frame?.caption ?? "", answers);
  function resetCaption() {
    setAnswers(new Map());
    report("");
  }
  const [photo, setPhoto] = useState<HTMLImageElement>();
  const [message, report] = useState("");
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLImageElement>(null);
  const points = useRef(new Map<number, { x: number; y: number }>());
  const upload = useRef(0);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 1080, 1080);
    if (!photo) return;
    const scale = 1080 / Math.min(photo.naturalWidth, photo.naturalHeight) * view.zoom;
    const w = photo.naturalWidth * scale;
    const h = photo.naturalHeight * scale;
    ctx.drawImage(photo, 540 - w / 2 + view.x, 540 - h / 2 + view.y, w, h);
  }, [view, photo]);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    function wheel(event: WheelEvent) {
      if (!el?.matches(":focus") || event.ctrlKey) return;
      event.preventDefault();
      move(v => ({ ...v, zoom: clamp(v.zoom - Math.sign(event.deltaY) * .1) }));
    }
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);

  async function load(file?: File) {
    if (!file) return;
    const key = ++upload.current;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 20 * 1024 * 1024)
      return report("Choose a PNG, JPEG or WebP photo under 20 MB.");
    const image = new window.Image();
    image.src = URL.createObjectURL(file);
    try {
      await image.decode();
      if (key !== upload.current) return;
      setPhoto(image);
      move(center);
      report("");
    } catch { report("Could not open this photo."); }
    finally { URL.revokeObjectURL(image.src); }
  }

  function save() {
    const output = document.createElement("canvas");
    output.width = output.height = 1080;
    const ctx = output.getContext("2d");
    if (!ctx || !canvas.current || !overlay.current || !ready || !photo) return;
    ctx.drawImage(canvas.current, 0, 0);
    ctx.drawImage(overlay.current, 0, 0, 1080, 1080);
    const a = document.createElement("a");
    a.download = "ACCESS-DP-" + frame.id + ".png";
    a.href = output.toDataURL("image/png");
    a.click();
  }

  const zoom = Math.round(view.zoom * 100);
  const visible = frames.filter(item => filter === "all" || item.status === filter);
  return (
    <main className={[s.page, s.workshop].join(" ")}>
      <div className={s.wrap}>
        <header className={s.sign}>
          <div>
            <strong><span translate="no">ACCESS</span> / <span>Artisan Workshop</span></strong>
            <h1>DP Blast Maker</h1>
          </div>
          <Image src="/dp-workbench.svg" alt="" width={304} height={128} unoptimized />
        </header>
        {!frame ? <div className={s.empty}><EmptyShelf message="No frames published yet" /></div> : <div className={s.studio}>
          <section className={s.box}>
            <div className={s.plaque}>
              <h2 translate="no">{frame.title}</h2>
              <small translate="no">1080 × 1080</small>
            </div>
            <div className={s.preview} onDragOver={e => e.preventDefault()} onDrop={e => {
              e.preventDefault(); void load(e.dataTransfer.files[0]);
            }}>
              <canvas style={{ touchAction: photo ? "none" : "pan-y" }} ref={canvas} width={1080} height={1080} tabIndex={0} aria-label="Drag or use the arrow keys to position your photo"
                onKeyDown={e => {
                  const step = e.shiftKey ? 30 : 6;
                  const dx = e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0;
                  const dy = e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0;
                  if (dx || dy) { e.preventDefault(); move(v => ({ ...v, x: v.x + dx, y: v.y + dy })); }
                }}
                onPointerDown={e => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  points.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
                }}
                onLostPointerCapture={e => points.current.delete(e.pointerId)}
                onPointerMove={e => {
                  const start = points.current.get(e.pointerId);
                  if (!start) return;
                  const [other] = [...points.current.entries()].filter(([id]) => id !== e.pointerId);
                  const x = e.clientX, y = e.clientY;
                  points.current.set(e.pointerId, { x, y });
                  if (other) {
                    const distance = (a: number, b: number) => Math.hypot(a - other[1].x, b - other[1].y);
                    const ratio = distance(x, y) / Math.max(1, distance(start.x, start.y));
                    move(v => ({ ...v, zoom: clamp(v.zoom * ratio) }));
                  } else {
                    const scale = 1080 / e.currentTarget.clientWidth;
                    move(v => ({ ...v, x: v.x + (x - start.x) * scale, y: v.y + (y - start.y) * scale }));
                  }
                }} />
              <Image key={frame.id} ref={overlay} unoptimized priority src={frameUrl(frame)} alt="" width={1080} height={1080}
                onLoad={() => setReady(true)} onError={() => { setReady(false); report("Could not load this frame."); }} />
              {!photo && <label htmlFor="photo">Choose or drop a photo</label>}
            </div>
            <label className={s.upload}>
              <ImagePlus aria-hidden size={22} />
              <span>{photo ? "Replace photo" : "Choose photo"}</span>
              <small translate="no">PNG / JPG / WebP</small>
              <input id="photo" type="file" accept="image/jpeg,image/png,image/webp"
                onChange={e => { void load(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            <p>Your photo stays on this device. Drag to move, pinch to zoom.</p>
            <div className={s.gauge}>
              <label htmlFor="zoom"><ZoomIn size={20} aria-hidden /><span>Zoom</span></label>
              <output htmlFor="zoom" translate="no">{zoom}%</output>
              <input id="zoom" type="range" min="25" max="400" value={zoom} aria-valuetext={zoom + "%"}
                onChange={e => move({ ...view, zoom: Number(e.target.value) / 100 })} />
            </div>
            <div className={s.row}>
              <button className={pixel.secondary} onClick={() => move(center)}>Recenter</button>
              <button disabled={!photo || !ready} className={pixel.primary} onClick={save}>Download PNG</button>
            </div>
            <p className={s.notice} role="status">{message}</p>
          </section>
          <section className={s.box}>
            <Tabs className={s.tabs} value={tab} onChange={setTab} tabs={[
              { id: "frames", label: "Choose a frame" },
              { id: "caption", label: "Caption" },
            ]} />
            <div className={s.panel} role="tabpanel" aria-label={tab === "frames" ? "Choose a frame" : "Caption"}>
              {tab === "frames" ? <>
                <div className={s.filters} role="group" aria-label="Filter frames">
                  {filters.map(({ key, label, art }) => (
                    <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                      <svg aria-hidden viewBox="0 0 16 16" shapeRendering="crispEdges">
                        <path fill="currentColor" fillRule="evenodd" d={art} />
                      </svg>
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
                <div className={s.frames}>
                  {visible.map(item => <button key={item.id} aria-pressed={frame.id === item.id} onClick={() => {
                    if (frame.id === item.id) return;
                    setReady(false); choose(item); resetCaption();
                  }}>
                    <Image unoptimized src={frameUrl(item)} width={112} height={112} alt="" />
                    <span translate="no">{item.title}</span>
                    <small>{item.academic_year ? "AY " + item.academic_year : "Archive"}</small>
                  </button>)}
                  {!visible.length && <EmptyShelf
                    message={filter === "live" ? "No current frames" : "No archived frames yet"}
                    onReset={() => setFilter("all")}
                  />}
                </div>
              </> : <>
                {fields.size > 0 && <fieldset className={s.slots}>
                  <legend>Personalize your caption</legend>
                  {Array.from(fields, ([key, label]) => (
                    <label key={key}>
                      <span translate="no">{label}</span>
                      <input className={pixel.input} value={answers.get(key) ?? ""} onChange={e => {
                        setAnswers(new Map(answers).set(key, e.target.value));
                        report("");
                      }} />
                    </label>
                  ))}
                </fieldset>}
                <label className={s.paper}>
                  <span>Caption</span>
                  <textarea className={pixel.input} translate="no" value={text} rows={10} readOnly />
                </label>
                <div className={s.row}>
                  <button className={pixel.secondary} onClick={resetCaption}>Reset caption</button>
                  <button className={pixel.primary} disabled={!text} onClick={async () => {
                    try { await navigator.clipboard.writeText(text); report("Caption copied."); }
                    catch { report("Select the caption and copy it manually."); }
                  }}>Copy caption</button>
                </div>
              </>}
            </div>
          </section>
        </div>}
      </div>
    </main>
  );
}
