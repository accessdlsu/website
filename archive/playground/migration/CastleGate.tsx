"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Ace } from "@/components/site/Ace";
import styles from "./CastleGate.module.css";

type Role = "member" | "officer";

const roles: Record<Role, { label: string; post: string; ace: number }> = {
  member: { label: "Member", post: "CPE / 3A", ace: 2 },
  officer: { label: "Officer", post: "VP Academics", ace: 4 },
};

function RoleControls({
  role,
  signedIn,
  onRoleChange,
  onSessionChange,
}: {
  role: Role;
  signedIn: boolean;
  onRoleChange: (role: Role) => void;
  onSessionChange: () => void;
}) {
  return (
    <div className={styles.controls} role="group" aria-label="Simulated ACCESS session">
      <span className={styles.controlLabel}>KEYRING</span>
      {(Object.keys(roles) as Role[]).map((option) => (
        <button key={option} type="button" aria-pressed={role === option} onClick={() => onRoleChange(option)}>
          {roles[option].label}
        </button>
      ))}
      <button type="button" className={styles.sessionButton} onClick={onSessionChange}>
        {signedIn ? "End session" : "Start session"}
      </button>
    </div>
  );
}

function CastleDialog({ open, title, eyebrow, onClose, children }: {
  open: boolean;
  title: string;
  eyebrow: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let frame = 0;

    if (open && !dialog.open) {
      const active = document.activeElement;
      openerRef.current = active instanceof HTMLElement ? active : null;
      dialog.showModal();
      frame = window.requestAnimationFrame(() => {
        dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
      });
    } else if (!open && dialog.open) {
      dialog.close();
      openerRef.current?.focus();
    }

    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialogRef.current) onClose(); }}
    >
      <div className={styles.dialogCard} onClick={(event) => event.stopPropagation()}>
        <div className={styles.dialogHeader}>
          <div><p className={styles.eyebrow}>{eyebrow}</p><h2 id={titleId}>{title}</h2></div>
          <button type="button" className={styles.closeButton} data-autofocus aria-label={`Close ${title}`} onClick={onClose}>×</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function OfficerEditor({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();
  const [course, setCourse] = useState("CPE 313 · Computer Networks");
  const [title, setTitle] = useState("Routing lab reviewer");
  const [body, setBody] = useState("A compact route map for the next lab party.");
  const [saved, setSaved] = useState("Draft unsaved");

  const saveDraft = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(`Draft saved · ${title || "Untitled reviewer"}`);
  };

  const clearDraft = () => {
    setCourse("");
    setTitle("");
    setBody("");
    setSaved("Blank draft");
  };

  return (
    <CastleDialog open={open} title="Illuminated editor" eyebrow="OFFICER DESK / MANUSCRIPT" onClose={onClose}>
      <form className={styles.parchment} aria-labelledby={titleId} onChange={() => setSaved("Unsaved changes")} onSubmit={saveDraft}>
        <div className={styles.parchmentTop}>
          <div className={styles.illumination}><Ace index={4} /></div>
          <div>
            <p className={styles.parchmentKicker}>ACCESS DLSU · OFFICER COPY</p>
            <h3 id={titleId}>New reviewer charter</h3>
            <p>Set the title, seal the notes, and leave a draft for the publishing desk.</p>
          </div>
          <span className={styles.waxSeal} aria-hidden>AC</span>
        </div>
        <div className={styles.manuscriptRule} aria-hidden />
        <div className={styles.editorGrid}>
          <label>Course / chapter<input value={course} onChange={(event) => setCourse(event.target.value)} placeholder="CPE 313 · Computer Networks" /></label>
          <label>Reviewer title<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Routing lab reviewer" /></label>
          <label className={styles.wideField}>Notes<textarea value={body} onChange={(event) => setBody(event.target.value)} rows={5} placeholder="Write a short handoff for the next party..." /></label>
        </div>
        <div className={styles.editorFooter}>
          <p className={styles.draftStatus} role="status">{saved}</p>
          <div className={styles.editorActions}>
            <button type="button" className={styles.parchmentGhost} onClick={clearDraft}>Clear draft</button>
            <button type="submit" className={styles.parchmentPrimary}>Save draft</button>
          </div>
        </div>
      </form>
    </CastleDialog>
  );
}

export function RoleGateSpecimen() {
  const titleId = useId();
  const [role, setRole] = useState<Role>("member");
  const [signedIn, setSignedIn] = useState(true);
  const [bridgeOpen, setBridgeOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const allowed = signedIn && role === "officer";

  const changeRole = (nextRole: Role) => {
    setRole(nextRole);
    setBridgeOpen(false);
    if (nextRole !== "officer") setEditorOpen(false);
  };

  const toggleSession = () => {
    const next = !signedIn;
    setSignedIn(next);
    if (!next) {
      setBridgeOpen(false);
      setEditorOpen(false);
    }
  };

  const bridgeAction = () => {
    if (!signedIn) {
      setSignedIn(true);
      return;
    }
    if (role !== "officer") {
      setRole("officer");
      return;
    }
    setBridgeOpen((value) => !value);
  };

  return (
    <section className={styles.specimen} aria-labelledby={titleId}>
      <header className={styles.header}>
        <div><p className={styles.eyebrow}>ACCESS · Castle gate</p><h2 id={titleId}>The officer keep</h2></div>
        <p className={styles.readout} role="status"><i data-live={allowed} />{allowed ? "Gate online" : "Gate locked"}</p>
      </header>

      <RoleControls role={role} signedIn={signedIn} onRoleChange={changeRole} onSessionChange={toggleSession} />

      <div className={styles.scene} data-open={bridgeOpen} data-role={role} data-session={signedIn}>
        <div className={styles.sky} aria-hidden="true">
          <span className={styles.sun} />
          <span className={`${styles.cloud} ${styles.cloudOne}`} />
          <span className={`${styles.cloud} ${styles.cloudTwo}`} />
          <div className={styles.castle}>
            <div className={`${styles.tower} ${styles.towerLeft}`}><span className={styles.flag}>MEMBER</span><i /><i /><i /></div>
            <div className={styles.wall}><span className={styles.keepTitle}>ACCESS KEEP</span><div className={styles.gatehouse}><span>{bridgeOpen ? "OPEN" : allowed ? "READY" : "403"}</span></div></div>
            <div className={`${styles.tower} ${styles.towerRight}`}><span className={`${styles.flag} ${styles.officerFlag}`}>OFFICER</span><i /><i /><i /></div>
            <div className={styles.ace}><Ace index={roles[role].ace} /></div>
          </div>
          <div className={styles.hills} />
          <div className={styles.ground} />
          <div className={styles.moat}><span /><span /><span /><span /></div>
          <div className={styles.drawbridge}><span /><span /><span /><span /></div>
        </div>
        <button type="button" className={styles.bridgeControl} onClick={bridgeAction} aria-pressed={bridgeOpen}>
          {bridgeOpen ? "Raise drawbridge" : allowed ? "Lower drawbridge" : !signedIn ? "Start session" : "Use officer key"}
        </button>
      </div>

      <div className={styles.gateCopy}>
        <div><p className={styles.eyebrow}>{allowed ? "OFFICER CLEARANCE" : signedIn ? "MEMBER PASS" : "NO ACTIVE SESSION"}</p><h3>{bridgeOpen ? "Publishing desk unlocked" : allowed ? "Officer key accepted" : "The drawbridge is guarded"}</h3><p>{bridgeOpen ? "Open the desk to draft a reviewer." : allowed ? "Lower the drawbridge to reach the publishing desk." : signedIn ? "Choose the officer key to unlock the drawbridge." : "Start a demo session to use your key."}</p></div>
        <button type="button" className={styles.deskButton} disabled={!allowed || !bridgeOpen} onClick={() => setEditorOpen(true)}>Open officer desk</button>
      </div>
      <p className={styles.note}>Simulation only · session and drafts stay in this demo.</p>

      <OfficerEditor open={allowed && bridgeOpen && editorOpen} onClose={() => setEditorOpen(false)} />
    </section>
  );
}
