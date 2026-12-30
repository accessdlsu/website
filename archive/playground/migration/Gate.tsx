"use client";

import { useId, useState } from "react";
import { Ace } from "@/components/site/Ace";
import s from "./Gate.module.css";

const roles = ["Member", "Officer"] as const;
const gates = [
  { role: "Member", title: "Reviewer vault", description: "Read course notes and past exams.", reason: "DLSU account", code: "401", ace: 2 },
  { role: "Officer", title: "Publishing desk", description: "Publish resources and manage links.", reason: "Officer account", code: "403", ace: 4 },
] as const;
type Role = (typeof roles)[number];

export function AuthLockNoticeSpecimen() {
  const titleId = useId();
  const [card, setCard] = useState<Role>("Member");
  const [scanned, setScanned] = useState<Role | "">("");

  return (
    <section className={s.specimen} aria-labelledby={titleId}>
      <header className={s.header}>
        <div>
          <p className={s.eyebrow}>SECURE NODE / 8-BIT AUTH</p>
          <h2 id={titleId}>Access vault</h2>
        </div>
        <p className={s.readout} aria-live="polite"><i />{card} card</p>
      </header>

      <div className={s.rack} role="group" aria-label="Simulated keycard">
        <span className={s.rackLabel}>Insert keycard</span>
        {roles.map(role => (
          <button type="button" key={role} className={s.keycard} data-active={card === role}
            aria-pressed={card === role} onClick={() => { setCard(role); setScanned(""); }}>
            <svg viewBox="0 0 16 12" shapeRendering="crispEdges" aria-hidden>
              <path fill="currentColor" d="M1 1h14v10H1z" /><path fill="#0c1710" d="M3 3h4v3H3zm7 0h3v1h-3zm0 3h3v1h-3z" />
            </svg>
            <span><b>{role}</b><small>KEYCARD / {role === "Member" ? "01" : "02"}</small></span>
          </button>
        ))}
      </div>

      <div className={s.gates}>
        {gates.map(gate => {
          const scannedHere = scanned === gate.role;
          const unlocked = scannedHere && (gate.role === "Member" || card === "Officer");
          const denied = scannedHere && !unlocked;
          return (
            <article key={gate.role} className={s.gate} data-role={gate.role.toLowerCase()}
              data-unlocked={unlocked} data-denied={denied}>
              <div className={s.door} aria-hidden="true">
                <div className={s.doorCore}><span>{unlocked ? "OPEN" : gate.code}</span><i /></div>
                <div className={s.doorHalfLeft}><i /><i /><i /></div>
                <div className={s.doorHalfRight}><i /><i /><i /></div>
                <div className={s.scanBeam} />
              </div>
              <div className={s.gateCopy}>
                <div>
                  <p className={s.gateLabel}>{gate.reason} / {gate.code}</p>
                  <h3>{gate.title}</h3>
                  <p>{gate.description}</p>
                </div>
                <button type="button" className={s.action} onClick={() => setScanned(unlocked ? "" : gate.role)}>
                  {unlocked ? "Lock again" : `Scan ${card} card`}
                </button>
              </div>
              <p className={s.status} role="status">
                {unlocked ? "Access granted in demo" : denied ? "Denied — officer card required" : "Locked"}
              </p>
              <div className={s.ace}><Ace index={gate.ace} /></div>
            </article>
          );
        })}
      </div>
      <p className={s.note}>Simulation only · no account check</p>
    </section>
  );
}
