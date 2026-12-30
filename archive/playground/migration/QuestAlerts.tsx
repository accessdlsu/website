"use client";

import { useId, useState } from "react";
import { Button, InlineAlert } from "@accessdlsu/ui";
import styles from "./QuestAlerts.module.css";

type Tone = "info" | "success" | "warning" | "error";

const dispatches: ReadonlyArray<{
  tone: Tone;
  title: string;
  copy: string;
}> = [
  { tone: "info", title: "Lab partner online", copy: "Your partner joined the CPE 313 workspace. Open the simulator to work together." },
  { tone: "success", title: "All tests passed", copy: "All eight GPIO pins responded. Your board is ready for the demo." },
  { tone: "warning", title: "Review due at 5 PM", copy: "Check the wiring changes before your team merges the pull request." },
  { tone: "error", title: "Build blocked", copy: "Line 42 of main.tsx passes text to a numeric input. Convert the value to a number and rebuild." },
];

function PartySprite({ tone }: { tone: Tone }) {
  return (
    <svg className={`${styles.sprite} ${styles[tone]}`} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      {tone === "info" && <>
        <path fill="#d6b24c" d="M7 1h2v2h2v2H5V3h2zM4 6h8v2H4zm2 2h4v5H6z" />
        <path fill="#3f7d35" d="M3 13h10v2H3zM5 11h6v2H5z" />
        <path fill="#fff1aa" d="M7 6h2v2H7z" />
      </>}
      {tone === "success" && <>
        <path fill="#3f7d35" d="M2 3h2v10H2zm2 1h8v2H4zm0 4h6v2H4zm0 4h8v2H4z" />
        <path fill="#d6b24c" d="M12 1h2v12h-2zM7 6h2v2H7z" />
        <path fill="#fff1aa" d="M9 8h2v2H9z" />
      </>}
      {tone === "warning" && <>
        <path fill="#d6b24c" d="M7 1h2v2h2v2h2v2H2V5h2V3h3zM4 8h8v5H4z" />
        <path fill="#406f29" d="M3 13h10v2H3zM6 10h1v2H6zm3 0h1v2H9z" />
        <path fill="#fff1aa" d="M7 5h2v2H7z" />
      </>}
      {tone === "error" && <>
        <path fill="#a44732" d="M4 2h8v2h2v8h-2v2H4v-2H2V4h2z" />
        <path fill="#3f7d35" d="M5 1h2v3H5zm4 0h2v3H9zM4 12h2v3H4zm6 0h2v3h-2z" />
        <path fill="#fff1aa" d="M5 6h2v2H5zm4 2h2v2H9zM9 6h2v2H9zM5 8h2v2H5z" />
      </>}
    </svg>
  );
}

export function AlertSpecimen() {
  const headingId = useId();
  const signalsId = `${headingId}-signals`;
  const [visible, setVisible] = useState(true);
  const [round, setRound] = useState(0);
  const [dismissed, setDismissed] = useState<Record<Tone, boolean>>({
    info: false,
    success: false,
    warning: false,
    error: false,
  });

  const replay = () => {
    setDismissed({ info: false, success: false, warning: false, error: false });
    setVisible(true);
    setRound((value) => value + 1);
  };
  const live = dispatches.length - Object.values(dismissed).filter(Boolean).length;

  return (
    <section className={styles.panel} aria-labelledby={headingId}>
      <div className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Guild channel / campus quest</p>
          <h3 id={headingId}>Party dispatches</h3>
        </div>
        <div className={styles.controls} role="group" aria-label="Dispatch controls">
          <Button size="sm" onClick={() => setVisible((value) => !value)} aria-expanded={visible} aria-controls={signalsId}>
            {visible ? "Hide dispatches" : "Show dispatches"}
          </Button>
          <Button size="sm" variant="ghost" onClick={replay}>Replay</Button>
        </div>
      </div>
      <p className={styles.readout} role="status">
        <span>round {round + 1}</span> · {visible ? `${live} ${live === 1 ? "signal" : "signals"} live` : "dispatches tucked away"}
      </p>
      <div id={signalsId} className={styles.dispatches} hidden={!visible} key={round}>
          {dispatches.filter(item => !dismissed[item.tone]).map((item) => (
            <div className={styles.dispatch} key={item.tone}>
              <div className={`${styles.portrait} ${styles[item.tone]}`} aria-hidden="true">
                <span className={styles.portraitLabel}>{item.tone}</span>
                <PartySprite tone={item.tone} />
              </div>
              <InlineAlert
                className={`${styles.alert} ${styles[item.tone]}`}
                tone={item.tone}
                title={item.title}
                onClose={() => setDismissed((current) => ({ ...current, [item.tone]: true }))}
              >
                {item.copy}
              </InlineAlert>
            </div>
          ))}
      </div>
    </section>
  );
}
