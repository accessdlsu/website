"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { Ace } from "./Ace";
import { WorldArt, type WorldId } from "./AntipodeWorlds";
import s from "./AntipodeTunnel.module.css";

const MAX_HEIGHT = 400;
const FOLLOW_MAX_MS = 600;
const TRIGGER_TAPS = 5;
const EARTH_DIAMETER_KM = 12742;

type Burst = { id: number; x: number; y: number };

const WORLDS: { id: WorldId; name: string; tag: string }[] = [
  { id: "japan", name: "Japan", tag: "JP" },
  { id: "philippines", name: "Philippines", tag: "PH" },
  { id: "china", name: "China", tag: "CN" },
  { id: "us", name: "US", tag: "US" },
  { id: "arctic", name: "Arctic", tag: "ARC" },
  { id: "potato", name: "Potato Land", tag: "POT" },
];

function subscribePotatoUnlock(onChange: () => void) {
  window.addEventListener("access:potato-unlocked", onChange);
  return () => window.removeEventListener("access:potato-unlocked", onChange);
}

function getPotatoUnlocked(): boolean {
  try {
    return sessionStorage.getItem("access:potato-unlocked") === "1";
  } catch {
    return false;
  }
}

function getLayer(depthKm: number): string {
  if (depthKm >= 12000) return "ANTIPODE";
  if (depthKm >= 6371) return "INNER CORE";
  if (depthKm >= 2890) return "OUTER CORE";
  if (depthKm >= 700) return "MANTLE";
  return "CRUST";
}

export function AntipodeTunnel() {
  const router = useRouter();
  const potatoUnlocked = useSyncExternalStore(subscribePotatoUnlock, getPotatoUnlocked, () => false);
  const [height, setHeight] = useState(0);
  const [worldIndex, setWorldIndex] = useState(0);
  const [visited, setVisited] = useState<WorldId[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const heightRef = useRef(0);
  const followRafRef = useRef<number | null>(null);
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | undefined>(undefined);
  const burstSeq = useRef(0);
  const tunnelRef = useRef<HTMLElement>(null);

  const stopFollow = useCallback(() => {
    if (followRafRef.current !== null) {
      cancelAnimationFrame(followRafRef.current);
      followRafRef.current = null;
    }
  }, []);

  const startFollowBottom = useCallback(() => {
    stopFollow();
    const start = performance.now();
    const tick = () => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
      if (performance.now() - start < FOLLOW_MAX_MS) {
        followRafRef.current = requestAnimationFrame(tick);
      } else {
        followRafRef.current = null;
      }
    };
    followRafRef.current = requestAnimationFrame(tick);
  }, [stopFollow]);

  const setTunnelHeight = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(MAX_HEIGHT, next));
    heightRef.current = clamped;
    setHeight(clamped);
  }, []);

  const openTunnel = useCallback(() => {
    setWorldIndex((prev) => {
      const nextIdx = (prev + 1) % WORLDS.length;
      const id = WORLDS[nextIdx].id;
      setVisited((v) => (v.includes(id) ? v : [...v, id]));
      return nextIdx;
    });
    setTunnelHeight(MAX_HEIGHT);
    startFollowBottom();
  }, [setTunnelHeight, startFollowBottom]);

  const closeTunnel = useCallback(() => {
    stopFollow();
    setTunnelHeight(0);
  }, [setTunnelHeight, stopFollow]);

  const selectWorld = (idx: number) => {
    setWorldIndex(idx);
    const id = WORLDS[idx].id;
    setVisited((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  useEffect(() => {
    const onClickCapture = (event: globalThis.MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const trigger = event.target.closest("[data-antipode-trigger]");
      if (
        !trigger ||
        event.button ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      event.preventDefault();
      window.clearTimeout(tapTimerRef.current);
      tapCountRef.current += 1;

      if (tapCountRef.current >= TRIGGER_TAPS) {
        tapCountRef.current = 0;
        openTunnel();
        return;
      }

      tapTimerRef.current = window.setTimeout(() => {
        if (tapCountRef.current === 1) {
          router.push("/");
        }
        tapCountRef.current = 0;
      }, tapCountRef.current === 1 ? 360 : 850);
    };

    document.addEventListener("click", onClickCapture, true);
    return () => {
      document.removeEventListener("click", onClickCapture, true);
      window.clearTimeout(tapTimerRef.current);
      stopFollow();
    };
  }, [openTunnel, router, stopFollow]);

  const spawnBurst = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest("button")) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const id = ++burstSeq.current;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    setBursts((prev) => [...prev, { id, x, y }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 680);
  };

  const currentWorld = WORLDS[worldIndex];
  const depthKm = Math.round((height / MAX_HEIGHT) * EARTH_DIAMETER_KM);
  const allFound = visited.length >= WORLDS.length;

  return (
    <section
      ref={tunnelRef}
      className={s.tunnel}
      style={{ height: `${height}px` }}
      aria-label="Upside-down world tunnel"
      aria-hidden={height === 0}
      inert={height === 0}
      onTransitionEnd={(event) => {
        if (event.propertyName === "height") {
          stopFollow();
          if (heightRef.current === MAX_HEIGHT) {
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
          }
        }
      }}
    >
      <div className={s.stage} data-world={currentWorld.id} onClick={spawnBurst}>
        <div className={s.rim} aria-hidden="true" />
        <WorldArt world={currentWorld.id} />
        <div className={s.aceLeft} aria-hidden="true">
          <Ace index={0} />
        </div>
        <div className={s.aceRight} aria-hidden="true">
          <Ace index={currentWorld.id === "arctic" ? 5 : 6} />
        </div>
        {bursts.map((b) => (
          <span
            key={b.id}
            className={s.burst}
            style={{ left: `${b.x}px`, top: `${b.y}px` }}
            aria-hidden="true"
          />
        ))}
        <div className={s.hud}>
          <div className={s.meta}>
            <div className={s.label}>
              <span>OTHER SIDE</span> {currentWorld.name}
            </div>
            <div className={s.depth}>
              {depthKm.toLocaleString()} KM · {getLayer(depthKm)}
            </div>
            <div className={s.badge} data-complete={allFound}>
              {allFound ? `${WORLDS.length}/${WORLDS.length} EXPLORER` : `${visited.length}/${WORLDS.length} FOUND`}
            </div>
          </div>
          <div className={s.controls}>
            {potatoUnlocked &&
              WORLDS.map((w, idx) => (
                <button
                  key={w.id}
                  type="button"
                  data-active={idx === worldIndex}
                  onClick={() => selectWorld(idx)}
                >
                  {w.tag}
                </button>
              ))}
            <button
              type="button"
              className={s.climb}
              onClick={closeTunnel}
            >
              Climb ↑
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
