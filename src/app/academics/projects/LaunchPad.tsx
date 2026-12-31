import { useEffect, useState } from "react";
import { Ace } from "@/components/site/Ace";
import s from "./museum.module.css";

export function LaunchPad() {
  const [launching, setLaunching] = useState(false);
  useEffect(() => {
    if (!launching) return;
    const timer = window.setTimeout(() => setLaunching(false), 3200);
    return () => window.clearTimeout(timer);
  }, [launching]);

  return (
    <button type="button" className={s.center} data-launch={launching}
      aria-label="Launch Ace’s rocket" aria-disabled={launching}
      onClick={() => setLaunching(true)}>
      <span aria-hidden className={s.ship}>
        <span className={s.pilot}><Ace index={0} headOnly/></span>
        <span className={s.exhaust}/>
      </span>
      <span className={s.launchLabel} aria-live="polite"><i aria-hidden/>{launching ? "Liftoff!" : "Launch"}<i aria-hidden/></span>
    </button>
  );
}
