"use client";

// Particle field for the ACCESS mark.
//
// The logo is sampled from its alpha channel (public/logo/access-logo-particles.png)
// and shown as COUNT points in 3D. Each tab is a new set of targets; a spring
// with a little curl noise carries every point there, so the field flows even
// at rest. One canvas, one rAF loop, additive blending, no dependencies.
// Text targets are rasterised offscreen, so any label can become a shape.

import { useEffect, useRef, useState } from "react";

const COUNT = 8000;
const LOGO_SRC = "/logo/access-logo-particles.png";

const SHAPES = [
  { id: "logo", label: "Logo" },
  { id: "404", label: "404" },
  { id: "access", label: "ACCESS" },
  { id: "orbit", label: "Orbit" },
] as const;

type ShapeId = (typeof SHAPES)[number]["id"];

type Particle = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  tx: number;
  ty: number;
  tz: number;
  seed: number;
  size: number;
  rate: number;
};

type Point = [number, number];

export function ParticleLogo() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const setShapeRef = useRef<(id: ShapeId) => void>(() => {});
  const [shape, setShape] = useState<ShapeId>("logo");

  useEffect(() => {
    setShapeRef.current(shape);
  }, [shape]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let raf = 0;
    let cancelled = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // One soft round sprite, blitted per particle: overlapping sprites read as
    // a continuous glowing field, unlike hard squares at the same count.
    const sprite = document.createElement("canvas");
    sprite.width = 16;
    sprite.height = 16;
    const sg = sprite.getContext("2d");
    if (sg) {
      const grad = sg.createRadialGradient(8, 8, 0, 8, 8, 8);
      grad.addColorStop(0, "rgba(165, 230, 105, 0.95)");
      grad.addColorStop(0.28, "rgba(110, 190, 55, 0.7)");
      grad.addColorStop(1, "rgba(95, 165, 38, 0)");
      sg.fillStyle = grad;
      sg.fillRect(0, 0, 16, 16);
    }
    const font =
      getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";

    const parts: Particle[] = [];
    for (let i = 0; i < COUNT; i += 1) {
      parts.push({
        x: (Math.random() - 0.5) * 3,
        y: (Math.random() - 0.5) * 3,
        z: (Math.random() - 0.5) * 1.4,
        vx: 0,
        vy: 0,
        vz: 0,
        tx: 0,
        ty: 0,
        tz: 0,
        seed: Math.random() * 1000,
        size: 1.4 + Math.random() * 1.9,
        rate: 4.4 + Math.random() * 2.2,
      });
    }

    const perm = Array.from({ length: COUNT }, (_, i) => i);
    const shuffle = () => {
      for (let i = COUNT - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = perm[i];
        perm[i] = perm[j];
        perm[j] = tmp;
      }
    };

    // Rasterise a label offscreen and keep the filled pixels as points. The
    // canvas is measured from the text itself, so nothing is ever clipped.
    const textPoints = (text: string, weight: number, size: number): Point[] => {
      const probe = document.createElement("canvas").getContext("2d");
      if (!probe) return [];
      probe.font = `${weight} ${size}px ${font}`;
      const metrics = probe.measureText(text);
      const pad = 24;
      const w = Math.ceil(metrics.width) + pad * 2;
      const h = Math.ceil(size * 1.3) + pad * 2;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d", { willReadFrequently: true });
      if (!g) return [];
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `${weight} ${size}px ${font}`;
      g.fillText(text, w / 2, h / 2);
      const d = g.getImageData(0, 0, w, h).data;
      // Keep only the outline of the glyphs: an edge particle cloud reads as a
      // letter at any size, while a filled one collapses into a blob.
      const filled = (x: number, y: number) =>
        x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 120;
      const pts: Point[] = [];
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
          if (!filled(x, y)) continue;
          const edge =
            !filled(x - 1, y) || !filled(x + 1, y) || !filled(x, y - 1) || !filled(x, y + 1);
          if (!edge) continue;
          pts.push([x, y]);
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const s = 2 / Math.max(maxX - minX, maxY - minY);
      return pts.map(([x, y]) => [(x - cx) * s, (y - cy) * s]);
    };

    let logoPoints: Point[] = [];

    const sampleLogo = (img: HTMLImageElement): Point[] => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext("2d", { willReadFrequently: true });
      if (!g) return [];
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const pts: Point[] = [];
      for (let y = 0; y < c.height; y += 1) {
        for (let x = 0; x < c.width; x += 1) {
          if (d[(y * c.width + x) * 4 + 3] > 120) pts.push([x, y]);
        }
      }
      const s = 2 / Math.max(c.width, c.height);
      const cx = c.width / 2;
      const cy = c.height / 2;
      return pts.map(([x, y]) => [(x - cx) * s, (y - cy) * s]);
    };

    const targetsFor = (id: ShapeId): Point[] => {
      if (id === "logo") return logoPoints;
      if (id === "404") return textPoints("404", 700, 168);
      if (id === "access") return textPoints("ACCESS", 600, 116);
      return Array.from({ length: COUNT }, (_, i) => {
        const th = (i / COUNT) * Math.PI * 2;
        const r = 0.72 + 0.28 * Math.sin(i * 1.7);
        return [Math.cos(th) * r, Math.sin(th) * r * 0.62] as Point;
      });
    };

    // Bounding size of the current shape in points units, so every shape is
    // fitted to the canvas instead of being capped by its shortest side.
    let fitW = 2;
    let fitH = 2;

    const assign = (id: ShapeId) => {
      const pts = targetsFor(id);
      if (!pts.length) return;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (let i = 0; i < pts.length; i += 1) {
        const [x, y] = pts[i];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      fitW = Math.max(0.001, maxX - minX);
      fitH = Math.max(0.001, maxY - minY);
      shuffle();
      for (let i = 0; i < COUNT; i += 1) {
        const p = pts[perm[i] % pts.length];
        const q = parts[i];
        q.tx = p[0];
        q.ty = p[1];
        q.tz = (Math.random() - 0.5) * 0.24;
      }
    };

    let W = 0;
    let H = 0;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    let userY = -0.08;
    let angleY = userY;
    let tiltX = 0;
    let angleX = 0.1;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    // Paused while offscreen, so 8,000 particles never burn cycles unseen.
    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(canvas);
    const t0 = performance.now();

    // Smooth arrival: each particle is a spring at (just past) critical
    // damping — pull ω² toward the target, drag 2ζω·v with ζ = 1.05 — so
    // the field eases in and stops without overshooting. Per-particle ω
    // varies the arrival times, which keeps the morph flowing. No trig in
    // the step: the old wander paid 3 sin/cos per particle per frame and
    // made settled shapes simmer instead of sitting still.
    const step = (dt: number) => {
      for (let i = 0; i < COUNT; i += 1) {
        const q = parts[i];
        const dx = q.tx - q.x;
        const dy = q.ty - q.y;
        const dz = q.tz - q.z;
        if (
          Math.abs(dx) < 0.0004 &&
          Math.abs(dy) < 0.0004 &&
          Math.abs(dz) < 0.0004 &&
          Math.abs(q.vx) < 0.002 &&
          Math.abs(q.vy) < 0.002 &&
          Math.abs(q.vz) < 0.002
        ) {
          q.x = q.tx;
          q.y = q.ty;
          q.z = q.tz;
          q.vx = 0;
          q.vy = 0;
          q.vz = 0;
          continue;
        }
        const w2 = q.rate * q.rate;
        const drag = 2.1 * q.rate;
        q.vx += (dx * w2 - drag * q.vx) * dt;
        q.vy += (dy * w2 - drag * q.vy) * dt;
        q.vz += (dz * w2 - drag * q.vz) * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z += q.vz * dt;
      }
    };

    const FOV = 3.2;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      const S = Math.min((W * 0.92) / fitW, (H * 0.92) / fitH);
      const sizeScale = Math.max(0.9, Math.min(1.7, S / 210));
      const ca = Math.cos(angleY);
      const sa = Math.sin(angleY);
      const cb = Math.cos(angleX);
      const sb = Math.sin(angleX);
      for (let i = 0; i < COUNT; i += 1) {
        const q = parts[i];
        const x1 = q.x * ca - q.z * sa;
        const z1 = q.x * sa + q.z * ca;
        const y1 = q.y * cb - z1 * sb;
        const z2 = q.y * sb + z1 * cb;
        const persp = FOV / (FOV + z2);
        const sx = W / 2 + x1 * persp * S;
        const sy = H / 2 + y1 * persp * S;
        const a = Math.min(1, Math.max(0.35, (persp - 0.4) * 1.5));
        const d = q.size * persp * sizeScale * 1.9;
        ctx.globalAlpha = a * 0.6;
        ctx.drawImage(sprite, sx - d / 2, sy - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    };

    const settle = (n: number) => {
      for (let i = 0; i < n; i += 1) step(1 / 60);
    };

    let lastNow = t0;
    const loop = (now: number) => {
      const t = (now - t0) / 1000;
      const dt = Math.min(0.033, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      // Gentle sway instead of a full spin: a flat shape turns edge-on and
      // collapses to a line for a quarter of every revolution, so the field
      // only ever rocks a few degrees around the face-on angle. Dragging
      // still rotates freely.
      if (!dragging) angleY = userY + Math.sin(t * 0.45) * 0.22;
      angleX = 0.1 + Math.sin(t * 0.35) * 0.08 + tiltX;
      if (visible) {
        step(dt);
        draw();
      }
      raf = requestAnimationFrame(loop);
    };

    const setShape = (id: ShapeId) => {
      // Every morph lands face-on, so the new shape is readable the moment
      // it settles instead of arriving at whatever angle the spin reached.
      userY = -0.08;
      tiltX = 0;
      angleY = userY;
      assign(id);
      if (reduce) {
        settle(140);
        draw();
      }
    };
    setShapeRef.current = setShape;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      userY += (e.clientX - lastX) * 0.008;
      angleY = userY;
      tiltX = Math.max(-0.6, Math.min(0.6, tiltX + (e.clientY - lastY) * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
      if (reduce) draw();
    };
    const onUp = () => {
      dragging = false;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) {
        settle(120);
        draw();
      }
    });
    ro.observe(canvas);

    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (cancelled) return;
      logoPoints = sampleLogo(img);
      resize();
      setShape(shape);
      settle(160);
      draw();
      if (!reduce) raf = requestAnimationFrame(loop);
    };
    img.src = LOGO_SRC;

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      img.onload = null;
    };
    // The field is set up once; tab changes go through setShapeRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Morph target"
          className="flex flex-wrap gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1"
        >
          {SHAPES.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={shape === s.id}
              onClick={() => setShape(s.id)}
              className={`rounded-full px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] transition touch-manipulation [-webkit-tap-highlight-color:transparent] motion-safe:active:scale-[0.95] [@media(hover:none)]:motion-safe:active:scale-[0.92] ${
                shape === s.id
                  ? "bg-[#4e8d1f] text-white"
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <span className="text-[10px] uppercase tracking-[0.18em] text-zinc-600">
          {COUNT.toLocaleString()} particles · drag to rotate
        </span>
      </div>
      <div className="relative overflow-hidden rounded-md border border-white/10 bg-[#0b0d0a]">
        <canvas
          ref={canvasRef}
          aria-label="ACCESS logo as a morphing 3D particle field"
          className="block h-[360px] w-full cursor-grab touch-none active:cursor-grabbing"
        />
      </div>
    </div>
  );
}
