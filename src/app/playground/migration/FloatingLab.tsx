"use client";

import { useState } from "react";
import {
  Trash2,
  Download,
  Radio,
  Wrench,
} from "lucide-react";
import {
  Button,
  CellRule,
  DropdownMenu,
  Led,
  Pixel,
  PlateTicks,
  Popover,
  Tooltip,
} from "@accessdlsu/ui";
import styles from "./FloatingLab.module.css";

function ToolbeltGlyph() {
  return (
    <svg viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="currentColor" d="M3 8h18v12H3zM6 5h5v3H6zm7 0h5v3h-5z" />
      <path fill="#081815" d="M5 11h14v2H5zm5 3h4v4h-4z" />
      <path fill="#ffcd69" d="M7 6h3v1H7zm7 0h3v1h-3zM6 15h3v2H6zM15 15h3v2h-3z" />
    </svg>
  );
}

function ProbeGlyph() {
  return (
    <svg viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="currentColor" d="M4 4h4v4H6v8h4v4H4v-4h2V8H4zm12 0h4v4h-2v8h2v4h-4v-4h2V8h-2z" />
      <path fill="#ffcd69" d="M10 9h4v2h-4zm-2 3h8v2H8zm2 3h4v2h-4z" />
      <path fill="#82c879" d="M11 5h2v3h-2zm0 11h2v3h-2z" />
    </svg>
  );
}

function BankGlyph() {
  return (
    <svg viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="currentColor" d="M3 5h18v4H3zM3 11h18v4H3zM3 17h18v4H3z" />
      <path fill="#081815" d="M5 6h5v2H5zm8 0h5v2h-5zM5 12h5v2H5zm8 0h5v2h-5zM5 18h5v2H5zm8 0h5v2h-5z" />
      <path fill="#ffcd69" d="M6 6h3v2H6zm8 0h3v2h-3zM6 12h3v2H6zm8 0h3v2h-3zM6 18h3v2H6zm8 0h3v2h-3z" />
    </svg>
  );
}

function SpecimenHead({ kicker, title, detail }: { kicker: string; title: string; detail: string }) {
  return (
    <div className={styles.specimenHead}>
      <div>
        <Pixel className={styles.kicker}>{kicker}</Pixel>
        <h3>{title}</h3>
      </div>
      <span className={styles.detail}>{detail}</span>
    </div>
  );
}

export function DropdownSpecimen() {
  const [action, setAction] = useState("Awaiting input");

  return (
    <section className={`${styles.specimen} ${styles.toolbelt}`}>
      <SpecimenHead kicker="ACCESS / TOOL 01" title="Pixel toolbelt" detail="3 actions" />
      <div className={styles.bench}>
        <PlateTicks tone="border-[#ffcd69]/60" />
        <div className={styles.benchTop}>
          <div className={styles.glyphWell}><ToolbeltGlyph /></div>
          <div>
            <Pixel className={styles.readout}>CPE 312</Pixel>
            <p>Operating Systems reviewer.pdf</p>
          </div>
          <Led blink className={styles.goldLed} />
        </div>
        <CellRule className={styles.rule} />
        <div className={styles.triggerDock}>
          <span className={styles.slotMark}>A</span>
          <DropdownMenu
            label="Reviewer tools"
            className={styles.menu}
            trigger={<><span>Open toolbelt</span><span className={styles.caret} aria-hidden>▼</span></>}
            items={[
              { label: "Edit details", icon: Wrench, onSelect: () => setAction("Edit selected") },
              { label: "Download", icon: Download, onSelect: () => setAction("Download selected") },
              { label: "Archive", icon: Trash2, danger: true, onSelect: () => setAction("Archive selected") },
            ]}
          />
        </div>
      </div>
      <p className={styles.status} role="status"><span>STATUS</span> {action}</p>
    </section>
  );
}

export function TooltipSpecimen() {
  return (
    <section className={`${styles.specimen} ${styles.probe}`}>
      <SpecimenHead kicker="ACCESS / TOOL 02" title="Hardware probe" detail="signal monitor" />
      <div className={styles.probeDeck}>
        <div className={styles.probeScreen} aria-hidden="true">
          <div className={styles.scanline} />
          <Pixel className={styles.screenLabel}>CAMPUS BUS / 08</Pixel>
          <div className={styles.wave}><span /><span /><span /><span /><span /></div>
          <Pixel className={styles.screenValue}>READY</Pixel>
        </div>
        <Tooltip
          side="top"
          label={
            <span className={styles.tooltipCopy}>
              <Pixel>Probe ready</Pixel>
              <strong>Export reviewer data</strong>
              <span>Download the sample CSV for this term.</span>
            </span>
          }
          className={styles.tooltipSurface}
        >
          <Button variant="outline" size="lg" className={styles.probeTrigger} aria-label="Export reviewer data" href="data:text/csv;charset=utf-8,Course%2CResource%0ACPE%20312%2COperating%20Systems%20reviewer%0A" download="term-resources.csv">
            <span className={styles.probeIcon}><ProbeGlyph /></span>
            <span>Export CSV</span>
            <span className={styles.pulseDot} aria-hidden />
          </Button>
        </Tooltip>
      </div>
      <p className={styles.hint}><Radio aria-hidden /> Hover or focus the probe to decode the readout.</p>
    </section>
  );
}

export function Rocker({ label, checked, onCheckedChange, vertical = false, standalone = false }: {
  label: string; checked: boolean; onCheckedChange: (checked: boolean) => void; vertical?: boolean; standalone?: boolean;
}) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label}
      data-vertical={vertical} data-standalone={standalone} className={styles.rocker} onClick={() => onCheckedChange(!checked)}>
      {!standalone && (
        <>
          <span className={styles.indicator} aria-hidden />
          <span>{label}</span>
          <small aria-hidden>{checked ? "ON" : "OFF"}</small>
        </>
      )}
      <span className={styles.socket} aria-hidden><i /></span>
    </button>
  );
}

const archive = [
  { title: "Logic gates", reviewer: true, current: true },
  { title: "Microprocessors", reviewer: true, current: false },
  { title: "PCB lab manual", reviewer: false, current: true },
  { title: "Embedded systems syllabus", reviewer: false, current: false },
];

export function PopoverSpecimen() {
  const [open, setOpen] = useState(false);
  const [reviewers, setReviewers] = useState(true);
  const [current, setCurrent] = useState(false);
  const matches = archive.filter(file => (!reviewers || file.reviewer) && (!current || file.current));

  return (
    <section className={`${styles.specimen} ${styles.switchbank}`}>
      <SpecimenHead kicker="ACCESS / TOOL 03" title="Switch bank" detail={`${matches.length} / 4 files`} />
      <div className={styles.bankDeck}>
        <div className={styles.bankGlyph}><BankGlyph /></div>
        <div className={styles.bankCopy}>
          <Pixel className={styles.readout}>Archive</Pixel>
          <p aria-live="polite">{matches.map(file => file.title).join(" · ")}</p>
        </div>
        <Popover label="Archive filters" open={open} onOpenChange={setOpen} className={styles.popover}
          trigger={<button type="button" className={styles.bankTrigger}>Filters <span className={styles.caret} aria-hidden>▼</span></button>}>
          <div className={styles.bankPanel}>
            <div className={styles.lcd} role="status">
              <strong>{matches.length} of 4 files</strong>
              <span aria-hidden>{archive.map(file => <i key={file.title} data-lit={matches.includes(file)} />)}</span>
            </div>
            <Rocker label="Reviewers only" checked={reviewers} onCheckedChange={setReviewers} />
            <Rocker label="This term only" checked={current} onCheckedChange={setCurrent} vertical />
            <div className={styles.bankActions}>
              <button type="button" onClick={() => { setReviewers(true); setCurrent(false); }}>Reset</button>
              <button type="button" onClick={() => setOpen(false)}>Done</button>
            </div>
          </div>
        </Popover>
      </div>
    </section>
  );
}
