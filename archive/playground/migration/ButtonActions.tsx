"use client";

import { useEffect, useRef, useState } from "react";
import { Button, IconButton } from "@accessdlsu/ui";
import s from "./ButtonActions.module.css";

const paths = {
  play: "M3 1h2v1h2v2h2v1h2v2h2v2h-2v2H9v1H7v2H5v1H3z",
  chip: "M3 3h10v10H3zM5 5v6h6V5zM7 7h2v2H7zM4 0h2v3H4zm6 0h2v3h-2zM4 13h2v3H4zm6 0h2v3h-2zM0 4h3v2H0zm0 6h3v2H0zm13-6h3v2h-3zm0 6h3v2h-3z",
  code: "M4 3h2v2H4v2H2v2h2v2h2v2H4v-2H2V9H0V7h2V5h2zm6 0h2v2h2v2h2v2h-2v2h-2v2h-2v-2h2V9h2V7h-2V5h-2z",
  ghost: "M5 1h6v2h2v2h1v10h-2v-2h-2v2H6v-2H4v2H2V5h1V3h2zM5 6v3h2V6zm5 0v3h2V6z",
  flame: "M7 0h2v2h2v3h1v3h1V6h1v6h-2v2h-2v1H5v-1H3v-2H2V7h2V5h1v3h1V4h1zM7 9v2H6v3h4v-3H9V9z",
  down: "M6 1h4v6h3v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5V9H4V8H3V7h3zM1 11h2v2h10v-2h2v4H1z",
  plus: "M6 1h4v5h5v4h-5v5H6v-5H1V6h5z",
  trash: "M6 1h4v2h5v2H1V3h5zM3 6h10v8h-1v1H4v-1H3zm2 1v6h1V7zm5 0v6h1V7z",
  save: "M1 1h12v2h2v12H1zM4 2v4h7V2zM4 9v5h8V9zM8 3h2v2H8z",
  find: "M3 1h6v1h2v2h1v5h-1v1h1v1h2v2h1v2h-2v-1h-2v-2H9v-1H3v-1H1V3h2zm0 3v5h6V4z",
  check: "M1 7h3v2h2v2h1V9h2V7h2V5h2V3h2v4h-2v2h-2v2H9v2H7v2H5v-2H3v-2H1z",
  next: "M2 3h3v2h2v2h2v2H7v2H5v2H2v-2h2V9h2V7H4V5H2zm7 0h2v2h2v2h2v2h-2v2h-2v2H9v-2h2V9h2V7h-2V5H9z",
};

function Glyph({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden viewBox="0 0 16 16" width="16" height="16" shapeRendering="crispEdges">
    <path d={paths[name]} fillRule="evenodd" fill="currentColor" />
  </svg>;
}

const variants = [
  ["primary", "play", "Start game", "Player 1 ready"],
  ["secondary", "chip", "Flash ROM", "ROM flashed · CRC OK"],
  ["outline", "code", "Compile", "Build passed · 0 errors"],
  ["ghost", "ghost", "Stealth", "Stealth mode enabled"],
  ["destructive", "flame", "Reset", "Registers cleared"],
] as const;

export function ButtonSpecimen() {
  const [log, setLog] = useState("Ready for input");
  const [flags, setFlags] = useState(0);
  const [items, setItems] = useState(0);
  return (
    <div className={s.board}>
      <div className={s.variants} role="group" aria-label="Button variants">
        {variants.map(([variant, glyph, label, message]) => (
          <div key={variant}>
            <span className={s.legend}>{variant}</span>
            <Button variant={variant} className={`${s.key} ${s[variant]}`}
              aria-pressed={variant === "ghost" ? Boolean(flags & 8) : undefined}
              onClick={() => {
                if (variant === "destructive") { setFlags(0); setItems(0); }
                if (variant === "ghost") setFlags(flags ^ 8);
                setLog(variant === "ghost" && (flags & 8) ? "Stealth mode disabled" : message);
              }}>
              <Glyph name={glyph} />{label}
            </Button>
          </div>
        ))}
      </div>
      <div className={s.line}>
        <span className={s.legend}>Links</span>
        <Button variant="link" className={s.link} href="/playground">Current UI</Button>
        <Button variant="link" className={s.link} href="/about-us">About ACCESS</Button>
      </div>
      <div className={s.line}>
        <span className={s.legend}>Icon slots</span>
        <Button className={`${s.key} ${s.primary}`} onClick={() => setLog("Download queued")}><Glyph name="down" />Download</Button>
        <Button variant="secondary" className={`${s.key} ${s.secondary}`} onClick={() => setLog("Next checkpoint loaded")}>Continue<Glyph name="next" /></Button>
        <Button variant="outline" className={`${s.key} ${s.outline}`} onClick={() => { setItems(items + 1); setLog(`Item ${items + 1} created`); }}><Glyph name="plus" />New item</Button>
        <Button variant="ghost" size="sm" className={`${s.key} ${s.ghost}`} onClick={() => setLog(`Inventory · ${items} found`)}><Glyph name="find" />Search</Button>
        <Button className={`${s.key} ${s.primary}`} onClick={() => setLog("Checkpoint confirmed")}><Glyph name="check" />Confirmed<Glyph name="next" /></Button>
      </div>
      <div className={s.line}>
        <span className={s.legend}>States</span>
        {(["sm", "default", "lg"] as const).map((size, i) => (
          <Button key={size} size={size} className={`${s.key} ${s.primary}`} onClick={() => setLog(`Clock speed · ${[8, 16, 32][i]} MHz`)}>
            {["Small", "Default", "Large"][i]}
          </Button>
        ))}
        <Button loading className={`${s.key} ${s.secondary}`}>Loading</Button>
        <Button disabled variant="secondary" className={`${s.key} ${s.secondary}`}>Disabled</Button>
      </div>
      <div className={s.line} role="group" aria-label="DIP switches">
        <span className={s.legend}>DIP switch</span>
        {["Pin to top", "Mute", "Save"].map((name, index) => {
          const mask = 1 << index;
          return <Button key={name} variant="outline" className={s.dip} aria-pressed={!!(flags & mask)}
            onClick={() => { setFlags(flags ^ mask); setLog(`${name} · ${flags & mask ? "off" : "on"}`); }}>
            <span aria-hidden className={s.switch} />{name}
          </Button>;
        })}
      </div>
      <output className={s.console}><span>SIM &gt; {log}</span><span>0b{flags.toString(2).padStart(4, "0")}</span></output>
    </div>
  );
}

export function IconButtonSpecimen() {
  const [value, setValue] = useState(42);
  const [saved, setSaved] = useState(42);
  const [busy, setBusy] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <div className={s.board}>
      <div className={s.register}>
        <output aria-label="Register value">0x{value.toString(16).toUpperCase().padStart(2, "0")}</output>
        <div className={s.bits} role="group" aria-label="8-bit register">
          {Array.from({ length: 8 }, (_, i) => 7 - i).map(bit => (
            <button type="button" key={bit} aria-label={`Bit ${bit}`} aria-pressed={!!(value & (1 << bit))}
              onClick={() => setValue(value ^ (1 << bit))}>{bit}</button>
          ))}
        </div>
      </div>
      <div className={s.line} role="group" aria-label="Register controls">
        <IconButton className={s.pad} variant="primary" label="Increment register" icon={<Glyph name="plus" />} onClick={() => setValue((value + 1) & 255)} />
        <IconButton className={s.pad} variant="outline" label="Clear register" icon={<Glyph name="trash" />} onClick={() => setValue(0)} />
        <IconButton className={s.pad} label="Load saved byte" icon={<Glyph name="down" />} onClick={() => setValue(saved)} />
        <IconButton className={s.pad} variant="primary" label="Increment disabled" icon={<Glyph name="plus" />} disabled />
        <IconButton className={s.pad} label={busy ? "Saving byte" : "Save byte"} loading={busy}
          icon={<Glyph name="save" />} onClick={() => {
            setBusy(true);
            timer.current = window.setTimeout(() => { setSaved(value); setBusy(false); }, 900);
          }} />
        <output className={s.legend}>Saved 0x{saved.toString(16).toUpperCase().padStart(2, "0")}</output>
      </div>
      <div className={s.line} role="group" aria-label="Icon button loading states">
        <span className={s.legend}>Busy</span>
        <IconButton className={s.pad} label="Loading (small)" size="sm" variant="outline" loading />
        <IconButton className={s.pad} label="Saving" variant="secondary" loading />
        <IconButton className={s.pad} label="Loading (large)" size="lg" loading />
      </div>
    </div>
  );
}
