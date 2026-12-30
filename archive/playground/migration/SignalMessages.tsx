"use client";

import { Toast, ToastViewport, useToasts } from "@accessdlsu/ui";
import styles from "./SignalMessages.module.css";

const events = [
  { tone: "success", label: "Save lab", title: "Checkpoint saved", description: "Network lab complete. You earned 80 XP." },
  { tone: "error", label: "Run build", title: "Build failed", description: "Add a return statement on line 42 of main.c and rebuild." },
  { tone: "warning", label: "Check power", title: "Battery at 5%", description: "Connect the board to USB power before flashing it." },
  { tone: "info", label: "Sync notes", title: "Notes synced", description: "Three new circuit diagrams are ready in your reviewer folder." },
] as const;

export function ToastSpecimen() {
  const queue = useToasts(8000);
  const count = queue.toasts.length;

  return (
    <section className={styles.signal} aria-label="Toast notifications">
      <header>
        <h3>Lab console</h3>
        <span role="status">{count} active · 8s each</span>
        <button type="button" disabled={!count} onClick={queue.clearAll}>Clear all</button>
      </header>
      <div className={styles.controls}>
        {events.map(({ label, ...event }) => (
          <button type="button" key={event.tone} className={styles[event.tone]} onClick={() => queue.push(event)}>
            {label}
          </button>
        ))}
      </div>
      {count ? (
        <ToastViewport stacked className={styles.stack}>
          {queue.toasts.map((item) => (
            <Toast
              key={item.id}
              className={`${styles.toast} ${styles[item.tone ?? "success"]}`}
              tone={item.tone}
              title={item.title}
              description={item.description}
              duration={item.duration}
              leaving={item.leaving}
              onClose={() => queue.dismiss(item.id)}
            />
          ))}
        </ToastViewport>
      ) : (
        <div className={styles.empty}>
          <svg viewBox="0 0 48 24" width="72" height="36" aria-hidden shapeRendering="crispEdges">
            <path stroke="currentColor" strokeWidth="2" fill="none" d="M0 13h10V9h4v4h5V3h4v18h4v-8h6V9h4v4h11"/>
          </svg>
          <div><strong>Waiting for input</strong><p>Press two keys above to stack notifications.</p></div>
        </div>
      )}
    </section>
  );
}
