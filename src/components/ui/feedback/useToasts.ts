"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FeedbackTone, ToastItem } from "./types";

const LEAVE_MS = 200;

interface PushInput {
  tone?: FeedbackTone;
  title: string;
  description?: string;
  duration?: number;
}

/**
 * Toast queue for the feedback primitives. Each toast carries its own duration
 * so the rail animation and the dismiss timer cannot drift apart: both read the
 * same number. Leaving toasts stay in the list for one exit animation.
 */
export function useToasts(defaultDuration = 5000) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const clear = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      clear(id);
      setToasts((list) =>
        list.map((t) => (t.id === id ? { ...t, leaving: true } : t)),
      );
      const timer = setTimeout(() => {
        setToasts((list) => list.filter((t) => t.id !== id));
        timers.current.delete(`out-${id}`);
      }, LEAVE_MS);
      timers.current.set(`out-${id}`, timer);
    },
    [clear],
  );

  const push = useCallback(
    ({ tone = "info", title, description, duration }: PushInput) => {
      const id = `toast-${++seq.current}`;
      const life = duration ?? defaultDuration;
      setToasts((list) => [
        ...list,
        { id, tone, title, description, duration: life, leaving: false },
      ]);
      timers.current.set(id, setTimeout(() => dismiss(id), life));
      return id;
    },
    [defaultDuration, dismiss],
  );

  const clearAll = useCallback(() => {
    timers.current.forEach((timer) => clearTimeout(timer));
    timers.current.clear();
    setToasts([]);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer) => clearTimeout(timer));
      pending.clear();
    };
  }, []);

  return { toasts, push, dismiss, clearAll };
}
