"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import Link from "next/link";
import { useViewport } from "./useViewport";
import { COLORS, COOLDOWN, WIDTH, HEIGHT } from "@/lib/place";
import pixel from "@/components/site/PixelControls.module.css";
import s from "./place.module.css";

const glyphs = {
  back: "M6 2h2v2H6v2h8v4H6v2h2v2H6v-2H4v-2H2V6h2V4h2z",
  plus: "M7 2h2v5h5v2H9v5H7V9H2V7h5z",
  minus: "M2 7h12v2H2z",
  fit: "M1 1h5v2H3v3H1zm9 0h5v5h-2V3h-3zM1 10h2v3h3v2H1zm12 0h2v5h-5v-2h3zM6 6h4v4H6z",
  lens: "M4 1h6v2H4zM2 3h2v6H2zm8 0h2v6h-2zM4 9h6v2H4zm6 1h2v2h2v2h-2v-2h-2zM6 5h2v2H6z",
  close: "M2 2h3v3H2zm9 0h3v3h-3zM5 5h2v2H5zm4 0h2v2H9zM7 7h2v2H7zM5 9h2v2H5zm4 0h2v2H9zM2 11h3v3H2zm9 0h3v3h-3z",
  hide: "M1 5h2v2h2v2h6V7h2V5h2v4h-2v2h2v2h-2v-2H9v3H7v-3H3v2H1v-2h2V9H1z",
  show: "M0 6h2V4h3V2h6v2h3v2h2v4h-2v2h-3v2H5v-2H2v-2H0zm2 0v4h3v2h6v-2h3V6h-3V4H5v2zm4 0h4v4H6z",
  check: "M1 7h3v2h2v2h1V9h2V7h2V5h2V3h2v4h-2v2h-2v2H9v2H5v-2H3V9H1z",
};

function Icon({ name }: { name: keyof typeof glyphs }) {
  return (
    <svg aria-hidden width="24" height="24" viewBox="0 0 16 16" shapeRendering="crispEdges">
      <path fill="currentColor" fillRule="evenodd" d={glyphs[name]} />
    </svg>
  );
}

const names = [
  "White",
  "Silver",
  "Slate",
  "Ink",
  "Coral",
  "Berry",
  "Orange",
  "Gold",
  "Lime",
  "Grass",
  "Forest",
  "Mint",
  "Sky",
  "Blue",
  "Violet",
  "Pink",
];
const steps: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};
const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));
type Pixel = { x: number; y: number; color: number };

export default function PixelPlaza() {
  const { status } = useSession();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hidden, setHidden] = useState(false);
  const view = useViewport(hidden);
  const { width, height, size, left, top, ref } = view;
  const [point, setPoint] = useState({ x: WIDTH / 2, y: HEIGHT / 2 });
  const precision = useRef<HTMLButtonElement>(null);
  const [tools, setTools] = useState(false);
  const [snapshot, setSnapshot] = useState<{ pixels: Uint8Array } | null>(null);
  const board = snapshot?.pixels;
  const bitmap = useRef<HTMLCanvasElement | null>(null);
  const cursor = useRef(0);
  const buffer = useRef<Uint8Array | null>(null);
  const painted = useRef<Set<number> | null>(new Set());
  const [color, setColor] = useState(10);
  const [saving, setSaving] = useState(false);
  const [offline, setOffline] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [notice, setNotice] = useState("");
  const index = point.y * WIDTH + point.x;
  const visible =
    point.x * size + left >= 0 &&
    point.x * size + left < width &&
    point.y * size + top >= 0 &&
    point.y * size + top < height;

  function paint(changes: Pixel[]) {
    if (!bitmap.current) {
      bitmap.current = document.createElement("canvas");
      bitmap.current.width = WIDTH;
      bitmap.current.height = HEIGHT;
      buffer.current = new Uint8Array(WIDTH * HEIGHT);
    }
    const ctx = bitmap.current.getContext("2d")!;
    const pixels = buffer.current!;
    for (const { x, y, color } of changes) {
      const key = y * WIDTH + x;
      pixels[key] = color;
      ctx.fillStyle = COLORS[color];
      ctx.fillRect(x, y, 1, 1);
      if (color === 0) painted.current?.delete(key);
      else painted.current?.add(key);
      if (painted.current && painted.current.size > 50000) painted.current = null;
    }
    setSnapshot({ pixels });
  }

  useEffect(() => {
    if (saving || status === "loading") return;
    const controller = new AbortController();
    let pending = false;
    async function refresh() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        while (!controller.signal.aborted) {
          const res = await fetch(`/api/place?since=${cursor.current}`, {
            cache: "no-store",
            signal: controller.signal,
          });
          if (!res.ok) throw new Error();
          const data = (await res.json()) as {
            pixels: Pixel[];
            cursor: number;
            more: boolean;
            remaining: number;
          };
          if (controller.signal.aborted) return;
          if (data.pixels.length || !bitmap.current) paint(data.pixels);
          cursor.current = data.cursor;
          setRemaining(data.remaining);
          if (!data.more) break;
        }
        setOffline(false);
      } catch {
        if (!controller.signal.aborted) setOffline(true);
      } finally {
        pending = false;
      }
    }
    void refresh();
    const timer = window.setInterval(refresh, 3000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [saving, status]);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = window.setTimeout(() => setRemaining(remaining - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = COLORS[0];
    ctx.fillRect(left, top, WIDTH * size, HEIGHT * size);
    if (!bitmap.current || !snapshot) return;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bitmap.current, left, top, WIDTH * size, HEIGHT * size);
    // Keep isolated contributions visible at overview scale on sparse boards.
    if (size < 1 && painted.current) {
      for (const key of painted.current) {
        ctx.fillStyle = COLORS[snapshot.pixels[key]];
        ctx.fillRect(
          left + Math.floor((key % WIDTH) * size),
          top + Math.floor(Math.floor(key / WIDTH) * size),
          1,
          1,
        );
      }
    }
    if (size >= 8) {
      ctx.fillStyle = "#163b3017";
      const right = Math.min(width, left + WIDTH * size);
      const bottom = Math.min(height, top + HEIGHT * size);
      for (let x = Math.max(left, left % size); x < right; x += size)
        ctx.fillRect(Math.round(x), Math.max(0, top), 1, bottom - Math.max(0, top));
      for (let y = Math.max(top, top % size); y < bottom; y += size)
        ctx.fillRect(Math.max(0, left), Math.round(y), right - Math.max(0, left), 1);
    }
  }, [snapshot, width, height, left, top, size]);

  function select(x: number, y: number, recenter = false) {
    x = clamp(x, WIDTH - 1);
    y = clamp(y, HEIGHT - 1);
    if (
      recenter ||
      size < 4 ||
      x * size + left < 0 ||
      (x + 1) * size + left > width ||
      y * size + top < 0 ||
      (y + 1) * size + top > height
    )
      view.focus(x, y);
    setPoint({ x, y });
    setNotice("");
  }

  async function place() {
    if (!visible || size < 4 || !board || saving || remaining || board[index] === color) return;
    setTools(false);
    setSaving(true);
    setNotice("");
    try {
      const res = await fetch("/api/place", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...point, color }),
      });
      const data = (await res.json()) as { remaining?: number; error?: string };
      if (data.remaining !== undefined) setRemaining(data.remaining);
      if (!res.ok) {
        setNotice(data.error || "Could not place pixel.");
        return;
      }
      paint([{ ...point, color }]);
      setNotice(`Placed ${names[color]} at (${point.x}, ${point.y}).`);
    } catch {
      setNotice("Connection lost. Check the board before trying again.");
    } finally {
      setSaving(false);
    }
  }

  function closeTools() {
    setTools(false);
    precision.current?.focus();
  }

  return (
    <main
      ref={ref}
      className={s.page}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          if (tools) closeTools();
          setHidden(false);
        }
      }}
    >
      <div className="sr-only" role="status" aria-atomic="true">
        Pixel {point.x}, {point.y}.{" "}
        {board ? `Current color: ${names[board[index]]}. Selected paint: ${names[color]}.` : "Loading board."}
      </div>
      <div className={s.board}>
        <canvas
          ref={canvas}
          width={width}
          height={height}
          tabIndex={0}
          aria-label="Tap to zoom or select. Drag to pan. Use arrow keys to aim."
          onPointerDown={(event) => {
            setTools(false);
            view.down(event);
          }}
          onPointerMove={view.drag}
          onLostPointerCapture={(event) => view.cancel(event.pointerId)}
          onPointerUp={(event) => {
            const target = view.up(event);
            if (target) select(target.x, target.y);
          }}
          onWheel={(event) => {
            if (!event.ctrlKey && !event.metaKey)
              view.zoom(size * Math.exp(-event.deltaY * 0.002), event.clientX, event.clientY);
          }}
          onKeyDown={(event) => {
            const delta = steps[event.key];
            if (!delta) return;
            event.preventDefault();
            select(point.x + delta[0], point.y + delta[1]);
          }}
        />
        {size >= 4 && visible && (
          <span
            aria-hidden
            className={s.cursor}
            style={{
              left: left + point.x * size,
              top: top + point.y * size,
              width: size,
              borderColor: COLORS[color],
            }}
          />
        )}
      </div>
      <div className={s.top}>
        {!hidden && (
          <header className={s.brand}>
            <Link href="/" aria-label="Back to ACCESS">
              <Icon name="back" />
            </Link>
            <div>
              <h1>Pixel Plaza</h1>
              <span role="status" data-offline={offline}>
                {WIDTH} × {HEIGHT} · {offline ? "Retrying…" : board ? "Sync 3s" : "Syncing…"}
              </span>
            </div>
          </header>
        )}
        <button
          className={s.toggle}
          title={hidden ? "Show controls" : "Hide controls"}
          aria-label={hidden ? "Show controls" : "Hide controls"}
          onClick={() => {
            setHidden(!hidden);
            setTools(false);
          }}
        >
          <Icon name={hidden ? "show" : "hide"} />
        </button>
      </div>
      {!hidden && (
        <>
          {size === view.fit && board && !tools && !notice && (
            <p className={s.hint}>Tap or use arrow keys to zoom in</p>
          )}
          <div className={s.navigation} role="group" aria-label="Zoom">
            <button aria-label="Zoom in" disabled={size >= 48} onClick={() => view.zoom(size * 2)}>
              <Icon name="plus" />
            </button>
            <button
              aria-label="Fit entire board"
              title="Fit entire board"
              onClick={() => view.zoom(view.fit)}
            >
              <Icon name="fit" />
            </button>
            <button aria-label="Zoom out" disabled={size <= view.fit} onClick={() => view.zoom(size / 2)}>
              <Icon name="minus" />
            </button>
          </div>
          <section className={s.dock} aria-label="Pixel controls">
            {tools && (
              <div id="precision" className={s.tools} role="region" aria-label="Precision controls">
                <div className={s.bar}>
                  Precision controls
                  <button aria-label="Close precision controls" autoFocus onClick={closeTools}>
                    <Icon name="close" />
                  </button>
                </div>
                <form
                  className={s.jump}
                  onSubmit={(event) => {
                    event.preventDefault();
                    const data = new FormData(event.currentTarget);
                    select(Number(data.get("x")), Number(data.get("y")), true);
                    event.currentTarget.reset();
                  }}
                >
                  <label>
                    X{" "}
                    <input
                      className={pixel.input}
                      name="x"
                      type="number"
                      min={0}
                      max={WIDTH - 1}
                      required
                      placeholder={String(point.x)}
                    />
                  </label>
                  <label>
                    Y{" "}
                    <input
                      className={pixel.input}
                      name="y"
                      type="number"
                      min={0}
                      max={HEIGHT - 1}
                      required
                      placeholder={String(point.y)}
                    />
                  </label>
                  <button>Jump</button>
                </form>
                <div className={s.aim}>
                  <div className={s.zoom} aria-label="Magnifier" role="group">
                    {Array.from({ length: 25 }, (_, i) => {
                      const x = point.x + (i % 5) - 2;
                      const y = point.y + Math.floor(i / 5) - 2;
                      if (!board || x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) return <span key={i} />;
                      const value = board[y * WIDTH + x];
                      return (
                        <button
                          key={i}
                          aria-label={`Select ${x}, ${y}, ${names[value]}`}
                          aria-pressed={i === 12}
                          style={{ background: COLORS[value] }}
                          onClick={() => select(x, y)}
                        />
                      );
                    })}
                  </div>
                  <output>
                    ({point.x}, {point.y})<strong>{board ? names[board[index]] : "…"}</strong>
                    <span>to {names[color]}</span>
                  </output>
                </div>
                <p>
                  Tap to zoom in. Drag to move, pinch or scroll to zoom, and use arrow keys to aim. White
                  clears a pixel. One placement every {COOLDOWN}s.
                </p>
              </div>
            )}
            {notice && !tools && (
              <p className={s.notice} role="status">
                {notice}
              </p>
            )}
            <div className={s.palette} role="group" aria-label="Paint color">
              {COLORS.map((hex, i) => (
                <button
                  key={hex}
                  title={names[i]}
                  aria-label={names[i]}
                  aria-pressed={color === i}
                  style={{ background: hex }}
                  onClick={() => {
                    setColor(i);
                    setNotice("");
                  }}
                >
                  {color === i && <Icon name="check" />}
                </button>
              ))}
            </div>
            <div className={s.controls}>
              <button
                ref={precision}
                title="Precision controls"
                aria-controls={tools ? "precision" : undefined}
                className={s.position}
                aria-expanded={tools}
                onClick={() => {
                  setTools(!tools);
                }}
                aria-label={`Precision controls at ${point.x}, ${point.y}`}
              >
                <Icon name="lens" /> {point.x}, {point.y}
              </button>
              <span className={s.color}>
                <i aria-hidden style={{ background: COLORS[color] }} />
                {names[color]}
              </span>
              {size < 4 || !visible ? (
                <button className={s.action} onClick={() => view.focus(point.x, point.y)}>
                  Zoom to pixel
                </button>
              ) : status === "unauthenticated" ? (
                <button className={s.action} onClick={() => signIn("google")}>
                  Sign in to paint
                </button>
              ) : (
                <button
                  className={s.action}
                  onClick={place}
                  aria-busy={saving}
                  disabled={
                    !board ||
                    offline ||
                    saving ||
                    remaining > 0 ||
                    board[index] === color ||
                    status !== "authenticated"
                  }
                >
                  {offline ? (
                    "Retrying…"
                  ) : !board || status === "loading" ? (
                    "Loading…"
                  ) : saving
                    ? "Placing…"
                    : remaining
                      ? `Ready in ${remaining}s`
                      : board?.[index] === color
                        ? "Same color"
                        : "Place pixel"}
                </button>
              )}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
