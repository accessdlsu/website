"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { Potato } from "./Potato";
import { githubPixelPath } from "./githubPixelPath";
import styles from "./ace.module.css";
import nav from "./navbar.module.css";

export function SecretCredit({ children }: { children: ReactNode }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const count = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function press(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return;
    const brand = event.target.closest("[data-secret-brand]");
    const footer = event.target.closest("footer");
    if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        (!brand && (!footer || event.target.closest("a,button")))) {
      window.clearTimeout(timer.current);
      count.current = 0;
      return;
    }
    if (brand) event.preventDefault();
    window.clearTimeout(timer.current);
    count.current += 1;
    if (count.current === 5) {
      count.current = 0;
      try {
        sessionStorage.setItem("access:potato-unlocked", "1");
      } catch {}
      window.dispatchEvent(new CustomEvent("access:potato-unlocked"));
      dialog.current?.showModal();
      return;
    }
    // Only a single brand press navigates. Give a rapid second tap time to arrive.
    timer.current = window.setTimeout(() => {
      if (count.current === 1 && brand) router.push("/");
      count.current = 0;
    }, count.current === 1 ? 360 : 850);
  }

  function disableSwitches() {
    try {
      sessionStorage.removeItem("access:potato-unlocked");
    } catch {}
    window.dispatchEvent(new CustomEvent("access:potato-unlocked"));
    dialog.current?.close();
  }

  return (
    <div className="contents" onClickCapture={press}>
      {children}
      <dialog ref={dialog} className={styles.secret} aria-labelledby="secret-heading"
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div>
          <button type="button" className={nav.close} aria-label="Close secret"
            onClick={() => dialog.current?.close()} />
          <p className={nav.label}>Secret unlocked!</p>
          <div className={styles.stage}><Potato /></div>
          <h2 id="secret-heading" className={nav.label}>Oh, you found me!</h2>
          <p>Five taps and the potato starts dancing.</p>
          <p>Website made by{" "}
            <a className={styles.credit} href="https://www.linkedin.com/in/win-sy/" target="_blank"
              rel="noopener noreferrer" aria-label="Win Clarence Sy on LinkedIn">Win Clarence Sy</a>
            {" "}(20th EVP for Internals).
          </p>
          <a className={styles.github} href="https://github.com/meltartica" target="_blank" rel="noopener noreferrer">
            <svg width="24" height="24" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
              <path d={githubPixelPath} fill="currentColor" fillRule="evenodd" />
            </svg>
            <span><span className={nav.label}>GitHub</span>@meltartica</span>
            <svg aria-hidden width="36" height="20" viewBox="0 0 18 10" shapeRendering="crispEdges">
              <path fill="#3fb950" d="M1 7h16v1H1zm5 0V3h2V2h7v1H8v1H7v3z" />
              <path fill="#aff5b4" d="M0 6h3v3H0zm9 0h3v3H9zm5-5h3v3h-3z" />
              <path className={styles.commit} fill="#fff" d="M0 6h3v3H0z" />
            </svg>
          </a>
          <button type="button" className={styles.disableBtn} onClick={disableSwitches}>
            Disable switches
          </button>
        </div>
      </dialog>
    </div>
  );
}
