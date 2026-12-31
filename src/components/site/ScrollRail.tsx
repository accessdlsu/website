"use client";

import { useEffect, useRef } from "react";
import navbar from "./navbar.module.css";
import styles from "./rail.module.css";

export function ScrollRail() {
  const rail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const root = document.documentElement;
      const range = root.scrollHeight - root.clientHeight;
      const progress = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
      rail.current?.style.setProperty("--xp", String(progress));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    const footer = document.querySelector(`.${navbar.footer}`);
    // A footer touching the viewport edge can intersect without any visible pixels.
    const visibility = new IntersectionObserver(([entry]) => {
      rail.current?.toggleAttribute("data-footer-visible", entry.isIntersecting);
    }, { rootMargin: "0px 0px -1px" });
    if (footer) visibility.observe(footer);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer.disconnect();
      visibility.disconnect();
    };
  }, []);

  return (
    <div ref={rail} className={styles.rail} aria-hidden="true">
      <svg width="24" height="16" viewBox="0 0 12 8" shapeRendering="crispEdges">
        <path fill="#142310" d="M0 2h2V1h2V0h2v1h1V0h2v1h1v1h2v2h-1v2h-1v2H7V7H5v1H2V6H1V4H0z" />
        <path fill="#9acf56" d="M3 2V1h2v1h3V1h1v2H3z" />
        <path fill="#83928a" d="M1 3h10v1h-1v2H2V4H1zM3 6h1v1H3zM8 6h1v1H8z" />
        <path fill="#e1edda" d="M1 3h10v1H1zM3 4h1v1H3z" />
        <path fill="#42534b" d="M6 4h4v2H6z" />
      </svg>
    </div>
  );
}
