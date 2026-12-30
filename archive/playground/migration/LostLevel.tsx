"use client";

import Link from "next/link";
import { useState } from "react";
import { Ace } from "@/components/site/Ace";
import s from "./LostLevel.module.css";

export function NotFoundSpecimen() {
  const [page, setPage] = useState(false);
  const [step, setStep] = useState(0);
  const won = step === 4;
  return (
    <div className={s.level} data-page={page} data-won={won}>
      <div className={s.hud}>
        <span>World 04</span>
        <span className={s.score}>{Math.min(step, 3)} / 3</span>
        <button type="button" aria-pressed={page} onClick={() => setPage(!page)}>
          {page ? "Card view" : "Page view"}
        </button>
      </div>
      <div className={s.scene} aria-hidden>
        <strong>404</strong>
        <div className={s.platforms}>
          {[0, 1, 2, 3, 4].map(i => (
            <div key={i} className={s.rock}>
              {i > step && i < 4 && <i className={s.coin} />}
              {i === 4 && <i className={s.portal} data-open={step >= 3} />}
            </div>
          ))}
          <div className={s.player} style={{ left: `${10 + step * 20}%` }}>
            <div key={step} className={step ? s.jump : undefined}><Ace index={won ? 6 : 0} /></div>
          </div>
        </div>
        <span className={s.monster} />
      </div>
      <div className={s.caption}>
        <div aria-live="polite">
          <h4>{won ? "Ace escaped the void!" : "Page not found"}</h4>
          <p>{won ? "Orbit Ace unlocked. The missing page is still somewhere out there."
            : step === 3 ? "Three fragments collected. Jump through the portal!"
            : `/events/2024-recap is missing. Help Ace recover the route. ${step} of 3 fragments collected.`}</p>
        </div>
        <button type="button" className={s.play} onClick={() => setStep(won ? 0 : step + 1)}>
          {won ? "Play again" : step === 3 ? "Enter portal" : "Jump!"}
        </button>
      </div>
      <nav aria-label="404 shortcuts">
        <Link href="/">Back to spawn</Link>
        <Link href="/events">Explore events</Link>
        {page && <><Link href="/about-us">About ACCESS</Link><Link href="/members">Members</Link></>}
      </nav>
    </div>
  );
}
