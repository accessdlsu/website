"use client";

import { useState } from "react";
import { ConfirmDialog, Dialog, DialogContent, Sheet } from "@accessdlsu/ui";
import s from "./MissionLab.module.css";

function Sprite({ kind }: { kind: "rocket" | "disk" | "chest" }) {
  return (
    <svg className={s[kind]} viewBox="0 0 24 24" width="64" height="64" shapeRendering="crispEdges" aria-hidden>
      {kind === "rocket" ? <>
        <path fill="#ff923e" d="M9 17h6v4h-2v3h-2v-3H9z"/>
        <path fill="#ffdc6f" d="M11 17h2v4h-2z"/>
        <path fill="#ff7967" d="M8 11H6v2H4v6h2v-2h12v2h2v-6h-2v-2h-2zM10 3h1V1h2v2h1v2h-4z"/>
        <path fill="#fff4ce" d="M10 5h4v2h2v10H8V7h2z"/>
        <path fill="#31667b" d="M10 8h4v4h-4zM8 16h8v2H8z"/>
        <path fill="#8ae8ff" d="M10 8h3v2h-3z"/>
      </> : kind === "disk" ? <>
        <path fill="#67bdda" d="M2 2h17v2h2v2h1v16H2z"/>
        <path fill="#285171" d="M5 2h12v8H5zm0 10h14v10H5z"/>
        <path fill="#d0f2ef" d="M8 2h8v7H8zm-2 11h12v8H6z"/>
        <path fill="#285171" d="M12 3h2v5h-2zM8 15h8v1H8zm0 3h5v1H8z"/>
      </> : <>
        <path fill="#b55739" d="M2 11h20v10H2z"/>
        <path fill="#ffbc57" d="M3 12h2v8H3zm16 0h2v8h-2zM2 19h20v2H2z"/>
        <g>
          <path fill="#ff9752" d="M2 6h2V4h16v2h2v5H2z"/>
          <path fill="#ffdc79" d="M4 4h16v2H4zM2 9h20v2H2zm7 1h6v5H9z"/>
          <path fill="#552c28" d="M11 11h2v3h-2z"/>
        </g>
      </>}
    </svg>
  );
}

export function DialogSpecimen() {
  const [open, setOpen] = useState(false);
  const [published, setPublished] = useState(false);
  return (
    <div className={s.launch}>
      <Sprite kind="rocket" />
      <div>
        <small>CPE 313 · Module 04</small>
        <h4>Process synchronization</h4>
        <p role="status">{published ? "Published to the demo class." : "Draft ready for review."}</p>
      </div>
      <button type="button" onClick={() => setOpen(true)}>{published ? "Review release" : "Launch module"}</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className={s.modal} title={published ? "Module published" : "Ready for launch?"}
          description="Signed-in CPE 313 students can read this PDF once published."
          footer={<>
            <button type="button" onClick={() => setOpen(false)}>{published ? "Done" : "Cancel"}</button>
            <button type="button" onClick={() => { setPublished(!published); setOpen(false); }}>
              {published ? "Return to draft" : "Publish module"}
            </button>
          </>}>
          <div className={s.orbit}>
            <Sprite kind="rocket" />
            <div><small>Module 04 · PDF · 1.2 MB</small><h4>Process synchronization</h4></div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function SheetSpecimen() {
  const [open, setOpen] = useState(false);
  return (
    <div className={s.drive}>
      <Sprite kind="disk" />
      <div><small>CPE 312 · PDF</small><h4>Operating Systems reviewer</h4></div>
      <button type="button" onClick={() => setOpen(true)}>Inspect file</button>
      <Sheet className={s.sheet} open={open} onOpenChange={setOpen} side="right"
        title="File inspector" description="CPE 312 · Term 3, 2026"
        footer={<button type="button" onClick={() => setOpen(false)}>Eject disk</button>}>
        <div className={s.slot}><Sprite kind="disk" /><h4>Operating Systems reviewer</h4></div>
        <dl className={s.details}>
          {[["Filed by", "Ciel Lim"], ["Format", "PDF"], ["File size", "2.4 MB"], ["Downloads", "148"]].map(([key,value]) =>
            <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
          )}
        </dl>
      </Sheet>
    </div>
  );
}

export function ConfirmSpecimen() {
  const [open, setOpen] = useState(false);
  const [archived, setArchived] = useState(false);
  return (
    <div className={s.vault}>
      <Sprite kind="chest" />
      <div><small>CPE 311 · Syllabus</small><h4>Software Design</h4>
        <p role="status">{archived ? "Archived in this demo." : "Visible to students."}</p>
      </div>
      <button type="button" onClick={() => setOpen(true)}>{archived ? "Restore file" : "Archive file"}</button>
      <ConfirmDialog open={open} destructive={!archived}
        title={<span className={s.impact}><Sprite kind="chest" />{archived ? "Restore syllabus?" : "Archive syllabus?"}</span>}
        description={archived ? "Students will see the CPE 311 syllabus again." : "Students will lose access to the CPE 311 syllabus."}
        consequence={archived ? "The file returns to the course list." : "Officers can restore the file from the archive."}
        confirmLabel={archived ? "Restore file" : "Archive file"}
        onConfirm={() => { setArchived(!archived); setOpen(false); }} onCancel={() => setOpen(false)} />
    </div>
  );
}
