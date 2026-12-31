"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { WIDTH, HEIGHT } from "@/lib/place";

type Point = { x: number; y: number };
const middle = { x: WIDTH / 2, y: HEIGHT / 2 };
function bounded(x: number, y: number) {
  return { x: Math.max(0.5, Math.min(WIDTH - 0.5, x)), y: Math.max(0.5, Math.min(HEIGHT - 0.5, y)) };
}

export function useViewport(hidden: boolean) {
  const ref = useRef<HTMLElement>(null);
  const [bounds, setBounds] = useState({ width: 1, height: 1 });
  const [center, setCenter] = useState(middle);
  const [scale, setScale] = useState<number | null>(null);
  const { width, height } = bounds;
  // Leave room above and below the overview for the floating title and palette.
  const inset = hidden ? 0 : Math.min(110, height * 0.19);
  const fit = Math.min(width / WIDTH, (height - 2 * inset) / HEIGHT);
  // Start phones on a full-height crop. An explicit fit still shows all 3000 columns.
  const initial = width <= 660 && height > width ? height / HEIGHT : fit;
  const size = Math.max(fit, scale ?? initial);
  const left = Math.round(width / 2 - center.x * size);
  const top = Math.round(height / 2 - center.y * size - (size === fit ? inset * 0.36 : 0));
  const pointers = useRef(new Map<number, Point>());
  const moved = useRef(false);
  const start = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const main = ref.current;
    if (!main) return;
    const observer = new ResizeObserver(([entry]) => {
      setBounds({ width: Math.round(entry.contentRect.width), height: Math.round(entry.contentRect.height) });
    });
    observer.observe(main);
    return () => observer.disconnect();
  }, []);

  function focus(x: number, y: number) {
    setCenter({ x: x + 0.5, y: y + 0.5 });
    setScale((current) => Math.max(current ?? 0, 12));
  }

  function zoom(next: number, x = width / 2, y = height / 2) {
    next = Math.max(fit, Math.min(48, next));
    if (next === fit) {
      setScale(0);
      setCenter(middle);
      return;
    }
    setCenter(
      bounded((x - left) / size - (x - width / 2) / next, (y - top) / size - (y - height / 2) / next),
    );
    setScale(next);
  }

  function down(e: PointerEvent<HTMLCanvasElement>) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = { x: e.clientX, y: e.clientY };
    if (!pointers.current.size) {
      moved.current = false;
      start.current = point;
    } else moved.current = true;
    pointers.current.set(e.pointerId, point);
  }

  function drag(e: PointerEvent<HTMLCanvasElement>) {
    const previous = pointers.current.get(e.pointerId);
    if (!previous) return;
    const x = e.clientX;
    const y = e.clientY;
    if (!moved.current && Math.hypot(x - start.current.x, y - start.current.y) < 5) return;
    moved.current = true;
    pointers.current.set(e.pointerId, { x, y });
    const other = Array.from(pointers.current.entries()).find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const distance = Math.hypot(previous.x - other.x, previous.y - other.y);
      if (distance)
        zoom((size * Math.hypot(x - other.x, y - other.y)) / distance, (x + other.x) / 2, (y + other.y) / 2);
    } else if (size > fit) {
      if (scale === null) setScale(size);
      setCenter((current) =>
        bounded(current.x + (previous.x - x) / size, current.y + (previous.y - y) / size),
      );
    }
  }

  function up(e: PointerEvent<HTMLCanvasElement>) {
    if (!pointers.current.delete(e.pointerId) || moved.current) return;
    const x = Math.floor((e.clientX - left) / size);
    const y = Math.floor((e.clientY - top) / size);
    if (x < 0 || x >= WIDTH || y < 0 || y >= HEIGHT) return;
    return { x, y };
  }

  return {
    ref,
    width,
    height,
    size,
    fit,
    left,
    top,
    focus,
    zoom,
    down,
    drag,
    up,
    cancel: (id: number) => pointers.current.delete(id),
  };
}
