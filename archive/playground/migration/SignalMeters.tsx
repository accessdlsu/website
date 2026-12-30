"use client";

import { useState } from "react";
import { BarSpinner, Button, ProgressBar } from "@accessdlsu/ui";
import styles from "./SignalMeters.module.css";

export function ProgressBarSpecimen() {
  const [value, setValue] = useState(62);
  return (
    <div className={styles.board}>
      <div className={styles.controls}>
        <Button className={styles.control} size="sm" variant="secondary" onClick={() => setValue((current) => Math.max(0, current - 20))}>−20%</Button>
        <Button className={styles.control} size="sm" onClick={() => setValue((current) => Math.min(100, current + 20))}>+20%</Button>
        <Button className={styles.control} size="sm" variant="ghost" onClick={() => setValue(100)}>Complete</Button>
        <Button className={styles.control} size="sm" variant="outline" onClick={() => setValue(0)}>Reset</Button>
      </div>
      <ProgressBar className={styles.xp} label="Quest XP" value={value} cells={16} />
      <ProgressBar className={styles.rom} label="Scanning flash memory" cells={20} />
      <ProgressBar className={styles.cache} label="ROM write · 14 blocks" value={value} cells={14} />
    </div>
  );
}

export function BarSpinnerSpecimen() {
  const [running, setRunning] = useState(true);
  return (
    <div className={styles.board}>
      <div className={styles.controls}>
        <Button className={styles.control} size="sm" onClick={() => setRunning((current) => !current)}>{running ? "Pause capture" : "Start capture"}</Button>
      </div>
      <div className={styles.scope} data-running={running} aria-hidden>
        <svg viewBox="0 0 240 56" preserveAspectRatio="none" fill="none" strokeWidth="2" shapeRendering="crispEdges">
          <path stroke="#a7ee65" d="M0 21h12V7h16v14h12V7h8v14h28V7h24v14h12V7h16v14h18V7h10v14h14V7h32v14h38" />
          <path stroke="#ffce6b" d="M0 49h24V35h20v14h14V35h12v14h30V35h14v14h8V35h24v14h32V35h12v14h20V35h12v14h18" />
        </svg>
      </div>
      <div className={styles.signals}>
        {running ? (
          <>
            <BarSpinner className={styles.signalGreen} label="TX · Sending" />
            <BarSpinner className={styles.signalGold} label="RX · Receiving" />
          </>
        ) : (
          <p className={styles.idle}>Capture paused.</p>
        )}
      </div>
    </div>
  );
}
