"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Ace } from "@/components/site/Ace";
import s from "./AcePass.module.css";

type Role = "member" | "officer";
const profiles: Record<Role, { label: string; post: string; scope: string; ace: number }> = {
  member: { label: "Member", post: "CPE / 3A", scope: "Reviewers · events · member rooms", ace: 2 },
  officer: { label: "Officer", post: "VP Academics", scope: "Publishing desk · officer rooms", ace: 4 },
};
const memberId = "ACCESS-2401";

function StarMap() {
  return (
    <svg className={s.starMap} viewBox="0 0 200 132" shapeRendering="crispEdges" aria-hidden>
      <path fill="#fff2bf" d="M19 18h3v5h4v3h-4v5h-3v-5h-4v-3h4zm47 55h3v4h4v3h-4v4h-3v-4h-4v-3h4zm92-50h2v4h3v2h-3v4h-2v-4h-3v-2h3z" />
      <path fill="#b89be8" d="M129 17h4v7h6v4h-6v7h-4v-7h-6v-4h6zm45 68h3v5h4v3h-4v5h-3v-5h-4v-3h4z" />
      <path fill="#d69cff" d="M43 101h2v3h3v2h-3v3h-2v-3h-3v-2h3zM169 40h2v3h3v2h-3v3h-2v-3h-3v-2h3z" />
      <path fill="#6b4f9f" d="M26 52h2v2h2v2h-2v2h-2v-2h-2v-2h2zm117 59h2v2h2v2h-2v2h-2v-2h-2v-2h2z" />
      <path fill="#e1ad49" d="M87 22h2v2h2v2h-2v2h-2v-2h-2v-2h2zM112 92h2v2h2v2h-2v2h-2v-2h-2v-2h2z" />
    </svg>
  );
}

function RoleControls({ role, signedIn, onRole, onSession }: {
  role: Role; signedIn: boolean; onRole: (role: Role) => void; onSession: () => void;
}) {
  return (
    <div className={s.controls} role="group" aria-label="Simulated pass identity">
      {(Object.keys(profiles) as Role[]).map(option => (
        <button key={option} type="button" aria-pressed={role === option} onClick={() => onRole(option)}>
          {profiles[option].label}
        </button>
      ))}
      <button type="button" className={s.session} onClick={onSession}>{signedIn ? "Sign out" : "Sign in"}</button>
    </div>
  );
}

function PassFront({ role, signedIn, onOpen }: { role: Role; signedIn: boolean; onOpen: () => void }) {
  const profile = profiles[role];
  return (
    <button type="button" className={s.pass} data-role={role} data-signed-in={signedIn}
      disabled={!signedIn} aria-haspopup="dialog" aria-label={signedIn ? `Open ${profile.label} Ace Pass` : "Sign in to open Ace Pass"} onClick={onOpen}>
      <span className={s.passEdge} aria-hidden />
      <span className={s.passHeader}><b>ACCESS</b><small>ACE HOLO 01</small></span>
      <StarMap />
      <span className={s.passPortrait}><Ace index={profile.ace} /></span>
      <span className={s.passHalo} aria-hidden />
      <span className={s.passName}><small>{profile.label} · {profile.post}</small><strong>Ada Reyes</strong><em>@dlsu.edu.ph</em></span>
      <span className={s.passFooter}><span>{memberId}</span><span>{signedIn ? "VALID" : "OFFLINE"}</span></span>
      {!signedIn && <span className={s.lockedStamp}>SESSION CLOSED</span>}
    </button>
  );
}

export function ProfileCardSpecimen() {
  const [role, setRole] = useState<Role>("member");
  const [signedIn, setSignedIn] = useState(true);
  const [open, setOpen] = useState(false);
  const [copyLabel, setCopyLabel] = useState("Copy member ID");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const profile = profiles[role];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let frame = 0;
    if (open && !dialog.open) {
      const active = document.activeElement;
      openerRef.current = active instanceof HTMLElement ? active : null;
      dialog.showModal();
      frame = window.requestAnimationFrame(() => closeRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
      openerRef.current?.focus();
    }
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  const changeRole = (next: Role) => { setRole(next); setCopyLabel("Copy member ID"); };
  const close = () => setOpen(false);
  const copyId = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(memberId);
      setCopyLabel("ID copied");
    } catch {
      setCopyLabel("Copy unavailable");
    }
  };

  return (
    <section className={s.specimen} aria-labelledby="ace-pass-title">
      <header className={s.heading}><div><p className={s.eyebrow}>COLLECTION / ACCESS 01</p><h2 id="ace-pass-title">Ace Pass</h2></div><span className={s.edition}>HOLO EDITION</span></header>
      <div className={s.stage}>
        <div className={s.passWrap}><PassFront role={role} signedIn={signedIn} onOpen={() => { setCopyLabel("Copy member ID"); setOpen(true); }} /><span className={s.shadow} aria-hidden /></div>
        <div className={s.meta}>
          <p className={s.metaKicker}>ACCESS MEMBER ID</p>
          <h3>{signedIn ? "Ada Reyes" : "Pass offline"}</h3>
          <p>{signedIn ? `${profile.label} · ${profile.scope}` : "Sign in to activate this collectible."}</p>
          <RoleControls role={role} signedIn={signedIn} onRole={changeRole} onSession={() => { setSignedIn(!signedIn); setOpen(false); }} />
          <p className={s.status} role="status">{signedIn ? `${memberId} · session active` : "No active session"}</p>
        </div>
      </div>

      <dialog ref={dialogRef} className={s.dialog} aria-labelledby={titleId} aria-describedby={`${titleId}-description`}
        onCancel={event => { event.preventDefault(); close(); }}
        onClick={event => { if (event.target === dialogRef.current) close(); }}>
        <div className={s.dialogPanel} onClick={event => event.stopPropagation()}>
          <div className={s.dialogBar}>
            <div className={s.dialogHeading}>
              <p className={s.eyebrow}>ACCESS · ACE PASS</p>
              <h3>Pass details</h3>
              <p id={`${titleId}-description`}>Demo pass · Not valid for campus entry.</p>
            </div>
            <button ref={closeRef} type="button" className={s.close} aria-label="Close Ace Pass details" onClick={close}>
              <span aria-hidden>×</span><small>ESC</small>
            </button>
          </div>
          <div className={s.flipCard} data-role={role}>
            <StarMap />
            <div className={s.reverseTop}><span className={s.reverseBrand}>ACCESS <b>DLSU</b></span><span>HOLO 01</span></div>
            <div className={s.reverseIdentity}>
              <span className={s.reversePortrait}><Ace index={profile.ace} /></span>
              <div className={s.identityCopy}><p className={s.eyebrow}>PASSHOLDER</p><h4 id={titleId}>Ada Reyes</h4></div>
              <span className={s.validBadge}>{profile.label}</span>
            </div>
            <div className={s.reverseRule} aria-hidden><i /><span>Access details</span><i /></div>
            <dl className={s.facts}>
              <div><dt>Member ID</dt><dd>{memberId}</dd></div>
              <div><dt>Email</dt><dd>ada.reyes@dlsu.edu.ph</dd></div>
              <div><dt>Assignment</dt><dd>{profile.post}</dd></div>
              <div><dt>Access</dt><dd>{profile.scope}</dd></div>
            </dl>
            <div className={s.barcode} aria-hidden><i /><i /><i /><i /><i /><i /><i /><i /><span>{memberId}</span></div>
          </div>
          <div className={s.dialogActions}>
            <button type="button" className={s.copy} onClick={copyId} aria-live="polite"><span>{copyLabel}</span><svg width="22" height="22" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden>
              <path fillRule="evenodd" d="M1 1h10v3H9V3H3v7h1v2H1zM5 5h10v10H5zm2 2v6h6V7z"/>
            </svg></button>
            <button type="button" className={s.closeLink} onClick={close}><span aria-hidden>←</span> Return to front</button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
