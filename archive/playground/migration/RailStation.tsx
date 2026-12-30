"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog, DialogContent, Popover } from "@accessdlsu/ui";
import { Ace } from "@/components/site/Ace";
import s from "./RailStation.module.css";

type Role = "Member" | "Officer";

function MineCart({ role }: { role: Role }) {
  return (
    <span className={s.cart} aria-hidden>
      <Ace index={role === "Officer" ? 7 : 0} />
      <svg viewBox="0 0 36 17" shapeRendering="crispEdges">
        <path fill="#170f20" d="M0 0h36v5h-2v8h-3v4h-7v-4H12v4H5v-4H2V5H0z" />
        <path fill="#9693a5" d="M1 1h34v3H1zM4 5h28v7H4zM7 14h3v2H7zm19 0h3v2h-3z" />
        <path fill="#4b4b68" d="M4 5h28v2H4zm2 3h24v3H6z"/>
        <path fill="#ffc568" d="M15 5h6v6h-6zM6 6h2v2H6zm22 0h2v2h-2z"/>
      </svg>
    </span>
  );
}

export function LoginSheetSpecimen() {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<Role | null>(null);
  const [selected, setSelected] = useState<Role>("Member");
  return (
    <section className={s.station} aria-label="ACCESS mine railway">
      <div className={s.tunnel}>
        <div className={s.sign}>
          <small>ACCESS underground</small>
          <h3>{role ? "Welcome, Ada!" : "Member station"}</h3>
        </div>
        <MineCart key={role} role={role ?? "Member"} />
      </div>
      <div className={s.platform}>
        <p role="status">{role ? role + " pass active" : "Sign in to unlock course reviewers."}</p>
        <button type="button" onClick={() => { setSelected(role ?? "Member"); setOpen(true); }}>
          {role ? "Change pass" : "Sign in"} <span aria-hidden>▶</span>
        </button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className={s.ticket} aria-label="Sign in to ACCESS" showCloseButton={false}>
          <div className={s.counter}>
            <button type="button" aria-label="Close sign in" onClick={() => setOpen(false)}>X</button>
            <MineCart role={selected}/>
            <div><small>ACCESS rail</small><h3>Boarding pass</h3></div>
          </div>
          <div className={s.paper}>
            <strong>Choose a demo pass</strong>
            <div className={s.passes}>
              {(["Member","Officer"] as const).map(pass => (
                <button key={pass} type="button" aria-pressed={pass === selected} onClick={() => setSelected(pass)}>
                  <span aria-hidden>{pass === selected ? "■" : "□"}</span> {pass}
                </button>
              ))}
            </div>
            <p>Use your <b>@dlsu.edu.ph</b> Google account.</p>
            <button type="button" className={s.google} onClick={() => { setRole(selected); setOpen(false); }}>
              <svg aria-hidden width="24" height="24" viewBox="0 0 12 12" shapeRendering="crispEdges" className="shrink-0">
                      <path fill="#ea4335" d="M3 0h6v1h2v1h-1v1H8V2H4v1H3v1H1V2h1V1h1z" />
                      <path fill="#fbbc05" d="M0 4h3v1H2v2h1v1H0z" />
                      <path fill="#34a853" d="M1 8h2v1h1v1h4V9h1v1h1v1H9v1H3v-1H2v-1H1z" />
                      <path fill="#4285f4" d="M6 5h6v3h-1v2H9V9H8V8h1V7H6z" />
                    </svg>
          Sign in with Google
            </button>
            {role && <button type="button" className={s.exit} onClick={() => { setRole(null); setOpen(false); }}>Sign out of demo</button>}
          </div>
          <div className={s.stub}><i aria-hidden />Demo only · No Google connection</div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

function Receiver({ role }: { role: Role | null }) {
  return (
    <span className={s.screen}>
      <Ace index={role === "Officer" ? 6 : 5}/>
      <span><small>{role ? role + " channel" : "Offline"}</small><strong>{role ? "Ada Reyes" : "No signal"}</strong></span>
      <i aria-hidden />
    </span>
  );
}

function RadioIcon({ icon }: { icon: "desk" | "books" | "mail" | "exit" | "close" }) {
  return (
    <svg className={s.radioIcon} width="32" height="32" viewBox="0 0 20 20" shapeRendering="crispEdges" aria-hidden>
      {icon === "desk" && <>
        <path fill="#ffc673" d="M1 13h18v2H1zM2 15h2v4H2zm12 0h4v4h-4z"/>
        <path fill="#be744c" d="M2 15h2v1H2zm12 0h4v1h-4zm0 2h4v1h-4z"/>
        <path fill="#d4e6fa" d="M2 3h11v8H9v1h2v1H4v-1h2v-1H2z"/>
        <path fill="#11253a" d="M3 4h9v6H3z"/>
        <path fill="#81efb7" d="M4 5h1v1H4zm1 1h1v1H5zM4 7h1v1H4z"/>
        <path className={s.cursor} fill="#81efb7" d="M7 8h3v1H7z"/>
        <path fill="#ff9174" d="M14 9h4v1h1v2h-1v1h-4zm4 1v1h1v-1z"/>
        <path fill="#fff0c9" d="M15 6h1v2h-1zm2-2h1v3h-1z"/>
      </>}
      {icon === "books" && <>
        <path fill="#91d9ff" d="M2 4h4v12H2z"/>
        <path fill="#b49bf8" d="M7 2h4v14H7z"/>
        <path fill="#ffc66b" d="M12 5h4v4h1v3h1v4h-4v-4h-1V9h-1z"/>
        <path fill="#fff6db" d="M2 6h4v1H2zm5-2h4v1H7zm-5 9h4v1H2zm5 0h4v1H7zm-6 4h18v1H1z"/>
      </>}
      {icon === "mail" && <>
        <path fill="#8fbdff" d="M1 5h18v11H1z"/>
        <path fill="#e6f4ff" d="M2 5h16v2h-2v1h-2v1h-2v2H8V9H6V8H4V7H2z"/>
        <path fill="#5273ab" d="M1 6h2v2H1zm2 2h2v1H3zm2 1h2v1H5zm2 1h1v2H7zm1 2h4v1H8zm4-2h1v2h-1zm1-1h2v1h-2zm2-1h2v1h-2zm2-2h2v2h-2z"/>
        <path className={s.seal} fill="#ffbf5b" d="M14 2h4v1h1v4h-1v1h-4V7h-1V3h1z"/>
      </>}
      {icon === "exit" && <>
        <path fill="#ffba82" d="M2 2h11v4h-2V4H4v12h7v-2h2v4H2z"/>
        <path fill="#db655c" d="M4 4h5v1h1v12H7v-1H4z"/>
        <path fill="#fff4c5" d="M7 10h2v2H7z"/>
        <path className={s.depart} fill="#fff3db" d="M11 9h4V6h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1v-3h-4z"/>
      </>}
      {icon === "close" && <path fill="currentColor" d="M3 3h3v2h2v2h4V5h2V3h3v4h-2v2h-2v2h2v2h2v4h-3v-2h-2v-2H8v2H6v2H3v-4h2v-2h2V9H5V7H3z"/>}
    </svg>
  );
}

export function UserMenuSpecimen() {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<Role | null>("Officer");
  const [inbox, setInbox] = useState(false);
  const [read, setRead] = useState(false);
  function tune(next: Role | null) {
    setRole(next);
    setInbox(false);
    setOpen(false);
  }
  return (
    <section className={s.airwaves} aria-label="Member radio">
      <Popover label="Member radio" align="center" open={open} onOpenChange={setOpen} className={s.radio}
        trigger={<button className={s.receiver} type="button">
          <Receiver role={role}/>
          <span className={s.speaker}><i aria-hidden /><strong>{open ? "Close" : "Account"} <b aria-hidden /></strong></span>
        </button>}>
        <div className={s.console}>
          <div className={s.tuner}>
            <strong>ACCESS FM</strong>
            <button type="button" aria-label="Close account" onClick={() => setOpen(false)}><RadioIcon icon="close" /></button>
          </div>
          {inbox ? <p className={s.message} role="status">Academics · The CPE 312 reviewer is ready.</p> : <Receiver role={role}/>}
          {role ? <>
            <div className={s.dial} data-officer={role === "Officer"}>
              {(["Member","Officer"] as const).map(channel =>
                <button key={channel} type="button" aria-pressed={role === channel} onClick={() => { setRole(channel); setInbox(false); }}><i aria-hidden />{channel}</button>
              )}
            </div>
            <Link className={s.desk} href={role === "Officer" ? "/officers" : "/academics"}>
              <RadioIcon icon={role === "Officer" ? "desk" : "books"}/>
              {role === "Officer" ? "Officer desk" : "Browse reviewers"}
              <i aria-hidden />
            </Link>
            <button type="button" className={s.mail} data-read={read} aria-expanded={inbox}
              onClick={() => { setInbox(!inbox); setRead(true); }}>
              <RadioIcon icon="mail" />Messages
              <span>{inbox ? "Close" : read ? "Read" : "1 new"}</span>
            </button>
            <button type="button" className={s.power} onClick={() => tune(null)}>
              <RadioIcon icon="exit" />Sign out
            </button>
          </> : <button type="button" onClick={() => tune("Member")}>Reconnect demo session</button>}
        </div>
      </Popover>
      <p>{role ? "Tune in to your account and messages." : "Open the radio to reconnect."}</p>
    </section>
  );
}
