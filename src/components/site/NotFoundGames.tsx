"use client";

import { useEffect, useRef, useState } from "react";
import { Ace } from "@/components/site/Ace";
import s from "./LostLevelNotFound.module.css";

const PARTICLE_COUNT = 8000;
const LOGO_SRC = "/logo/access-logo-particles.png";

export const PARTICLE_SHAPES = [
  { id: "404", label: "404" },
  { id: "logo", label: "Logo" },
  { id: "access", label: "ACCESS" },
  { id: "orbit", label: "Orbit" },
] as const;

export type ParticleShapeId = (typeof PARTICLE_SHAPES)[number]["id"];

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
  size: number;
  rate: number;
};

type Point = [number, number];

export function Particle404Scene({
  shape,
  onShapeChange,
}: {
  shape: ParticleShapeId;
  onShapeChange: (id: ParticleShapeId) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const setShapeRef = useRef<(id: ParticleShapeId) => void>(() => {});
  const initialShapeRef = useRef<ParticleShapeId>(shape);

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

    const font = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";

    const parts: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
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
        size: 1.4 + Math.random() * 1.9,
        rate: 4.4 + Math.random() * 2.2,
      });
    }

    const perm = Array.from({ length: PARTICLE_COUNT }, (_, i) => i);
    const shuffle = () => {
      for (let i = PARTICLE_COUNT - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = perm[i];
        perm[i] = perm[j];
        perm[j] = tmp;
      }
    };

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
      const scale = 2 / Math.max(maxX - minX, maxY - minY, 1);
      return pts.map(([x, y]) => [(x - cx) * scale, (y - cy) * scale]);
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
      const scale = 2 / Math.max(c.width, c.height, 1);
      const cx = c.width / 2;
      const cy = c.height / 2;
      return pts.map(([x, y]) => [(x - cx) * scale, (y - cy) * scale]);
    };

    const targetsFor = (id: ParticleShapeId): Point[] => {
      if (id === "logo") return logoPoints;
      if (id === "404") return textPoints("404", 700, 168);
      if (id === "access") return textPoints("ACCESS", 600, 116);
      return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
        const th = (i / PARTICLE_COUNT) * Math.PI * 2;
        const r = 0.72 + 0.28 * Math.sin(i * 1.7);
        return [Math.cos(th) * r, Math.sin(th) * r * 0.62] as Point;
      });
    };

    let fitW = 2;
    let fitH = 2;

    const assign = (id: ParticleShapeId) => {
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
      for (let i = 0; i < PARTICLE_COUNT; i += 1) {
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
    let visible = true;

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(canvas);
    const t0 = performance.now();

    const step = (dt: number) => {
      for (let i = 0; i < PARTICLE_COUNT; i += 1) {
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
      const scale = Math.min((W * 0.86) / fitW, (H * 0.78) / fitH);
      const sizeScale = Math.max(0.9, Math.min(1.75, scale / 210));
      const ca = Math.cos(angleY);
      const sa = Math.sin(angleY);
      const cb = Math.cos(angleX);
      const sb = Math.sin(angleX);
      for (let i = 0; i < PARTICLE_COUNT; i += 1) {
        const q = parts[i];
        const x1 = q.x * ca - q.z * sa;
        const z1 = q.x * sa + q.z * ca;
        const y1 = q.y * cb - z1 * sb;
        const z2 = q.y * sb + z1 * cb;
        const persp = FOV / (FOV + z2);
        const sx = W / 2 + x1 * persp * scale;
        const sy = H / 2 + y1 * persp * scale;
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
      if (!dragging) angleY = userY + Math.sin(t * 0.45) * 0.22;
      angleX = 0.1 + Math.sin(t * 0.35) * 0.08 + tiltX;
      if (visible) {
        step(dt);
        draw();
      }
      raf = requestAnimationFrame(loop);
    };

    const applyShape = (id: ParticleShapeId) => {
      userY = -0.08;
      tiltX = 0;
      angleY = userY;
      assign(id);
      if (reduce) {
        settle(140);
        draw();
      }
    };
    setShapeRef.current = applyShape;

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
      applyShape(initialShapeRef.current);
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
  }, []);

  return (
    <div className={s.particleScene}>
      <canvas
        ref={canvasRef}
        className={s.particleCanvas}
        aria-label="ACCESS particle field morphing between 404, logo, ACCESS text, and orbit"
      />
      <div className={s.particleControls} role="tablist" aria-label="Particle shape">
        {PARTICLE_SHAPES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={shape === item.id}
            className={s.particleChip}
            data-active={shape === item.id}
            onClick={() => onShapeChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const LANE_COUNT = 5;
const PACKET_GOAL = 5;

type FallingItem = {
  id: number;
  lane: number;
  row: number;
  kind: "packet" | "glitch";
};

export function PacketDropScene({
  onStatusChange,
}: {
  onStatusChange: (score: number, won: boolean, hitFlash: boolean) => void;
}) {
  const [lane, setLane] = useState(2);
  const [items, setItems] = useState<FallingItem[]>([]);
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);
  const [hitFlash, setHitFlash] = useState(false);

  const laneRef = useRef(2);
  const scoreRef = useRef(0);
  const wonRef = useRef(false);
  const seqRef = useRef(0);
  const itemsRef = useRef<FallingItem[]>([]);
  const tickRef = useRef(0);
  const onStatusRef = useRef(onStatusChange);

  useEffect(() => {
    onStatusRef.current = onStatusChange;
  }, [onStatusChange]);

  const moveLane = (delta: number) => {
    const next = Math.max(0, Math.min(LANE_COUNT - 1, laneRef.current + delta));
    laneRef.current = next;
    setLane(next);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
        event.preventDefault();
        moveLane(-1);
      } else if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        event.preventDefault();
        moveLane(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (wonRef.current) return;
      tickRef.current += 1;

      const moved: FallingItem[] = [];
      let nextScore = scoreRef.current;
      let flashed = false;

      for (const item of itemsRef.current) {
        const nextRow = item.row + 1;
        if (nextRow === 6 && item.lane === laneRef.current) {
          if (item.kind === "packet") {
            nextScore += 1;
          } else {
            nextScore = Math.max(0, nextScore - 1);
            flashed = true;
          }
          continue;
        }
        if (nextRow <= 7) {
          moved.push({ ...item, row: nextRow });
        }
      }

      if (tickRef.current % 3 === 0) {
        const spawnLane = Math.floor(Math.random() * LANE_COUNT);
        const kind = Math.random() < 0.36 ? "glitch" : "packet";
        moved.push({
          id: ++seqRef.current,
          lane: spawnLane,
          row: 0,
          kind,
        });
      }

      itemsRef.current = moved;
      setItems(moved);

      const didWin = nextScore >= PACKET_GOAL;
      if (nextScore !== scoreRef.current || didWin !== wonRef.current || flashed) {
        scoreRef.current = nextScore;
        wonRef.current = didWin;
        setScore(nextScore);
        setWon(didWin);
        setHitFlash(flashed);
        onStatusRef.current(nextScore, didWin, flashed);
      } else if (hitFlash) {
        setHitFlash(false);
      }
    }, 220);

    return () => window.clearInterval(timer);
  }, [hitFlash]);

  return (
    <div className={s.arcadeScene} data-hit={hitFlash}>
      <div className={s.arcadeGrid} aria-hidden="true">
        {Array.from({ length: LANE_COUNT }, (_, laneIdx) => (
          <div key={laneIdx} className={s.lane}>
            {items
              .filter((item) => item.lane === laneIdx)
              .map((item) => (
                <span
                  key={item.id}
                  className={item.kind === "packet" ? s.packet : s.glitch}
                  style={{ top: `${item.row * 13 + 4}%` }}
                >
                  {item.kind === "glitch" ? "404" : ""}
                </span>
              ))}
          </div>
        ))}
        <div
          className={s.arcadePlayer}
          style={{ left: `${lane * 20 + 10}%` }}
        >
          <Ace index={won ? 6 : 0} />
        </div>
      </div>

      <div className={s.arcadeControls}>
        <button type="button" onClick={() => moveLane(-1)} aria-label="Move Ace left">
          ◀ Left
        </button>
        <span className={s.arcadeHint}>
          {won ? "Packets restored!" : `${score} / ${PACKET_GOAL} · Use ◀ ▶ or A/D`}
        </span>
        <button type="button" onClick={() => moveLane(1)} aria-label="Move Ace right">
          Right ▶
        </button>
      </div>
    </div>
  );
}

const MATCH_SYMBOLS = ["404", "ACE", "CPU", "SIG"] as const;

type Tile = {
  id: number;
  symbol: (typeof MATCH_SYMBOLS)[number];
  matched: boolean;
};

function createDeck(): Tile[] {
  const deck = [...MATCH_SYMBOLS, ...MATCH_SYMBOLS].map((symbol, idx) => ({
    id: idx,
    symbol,
    matched: false,
  }));
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}

export function SignalMatchScene({
  onStatusChange,
}: {
  onStatusChange: (matches: number, won: boolean) => void;
}) {
  const [tiles, setTiles] = useState<Tile[]>(createDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const lockRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleFlip = (index: number) => {
    if (lockRef.current) return;
    if (flipped.includes(index) || tiles[index]?.matched) return;

    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length < 2) return;

    const [a, b] = nextFlipped;
    if (tiles[a].symbol === tiles[b].symbol) {
      const updated = tiles.map((tile, idx) =>
        idx === a || idx === b ? { ...tile, matched: true } : tile
      );
      setTiles(updated);
      setFlipped([]);
      const matchCount = updated.filter((t) => t.matched).length / 2;
      onStatusChange(matchCount, matchCount === MATCH_SYMBOLS.length);
    } else {
      lockRef.current = true;
      timerRef.current = window.setTimeout(() => {
        setFlipped([]);
        lockRef.current = false;
        timerRef.current = null;
      }, 650);
    }
  };

  return (
    <div className={s.memoryScene}>
      <div className={s.memoryGrid} role="group" aria-label="Signal match tiles">
        {tiles.map((tile, idx) => {
          const isFlipped = tile.matched || flipped.includes(idx);
          return (
            <button
              key={tile.id}
              type="button"
              className={s.card}
              data-flipped={isFlipped}
              data-matched={tile.matched}
              onClick={() => handleFlip(idx)}
              aria-label={isFlipped ? `Tile ${tile.symbol}` : `Hidden tile ${idx + 1}`}
            >
              {isFlipped ? (
                <span className={s.cardFace}>{tile.symbol}</span>
              ) : (
                <span className={s.cardBack}>?</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
