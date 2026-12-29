"use client";

import { Check, Code2, Cpu, Download, Minus, Play, Terminal, ZoomIn } from "lucide-react";
import { useState } from "react";
import { Button, ButtonGroup, IconButton, SplitButton } from "@accessdlsu/ui";
import styles from "./GroupActions.module.css";

const commands = {
  "Run tests": "npm test",
  "Build preview": "npm run build",
  "Typecheck": "tsc --noEmit",
  "Lint project": "eslint --cache .",
};

const ranges = ["Day", "Week", "Month"] as const;
const hardwareModes = ["DEV", "JTAG", "FPGA", "UART"] as const;

type Range = (typeof ranges)[number];
type HardwareMode = (typeof hardwareModes)[number];

export function ButtonGroupSpecimen() {
  const [range, setRange] = useState<Range>("Week");
  const [hardwareMode, setHardwareMode] = useState<HardwareMode>("JTAG");
  const [zoom, setZoom] = useState(100);
  const [lastAction, setLastAction] = useState("");
  const [command, setCommand] = useState<keyof typeof commands>("Run tests");
  function preview(next: keyof typeof commands) {
    setCommand(next);
    setLastAction(next);
  }

  return (
    <div className={styles.specimen}>
      <div className={styles.featureGrid}>
        <section className={styles.module}>
          <div className={styles.moduleHeader}>
            <span>01 / BOARD PROFILE</span>
            <span>SIMULATOR</span>
          </div>
          <div className={styles.moduleBody}>
            <p className={styles.controlLabel}>
              <Cpu aria-hidden /> Hardware mode selector
            </p>
            <p className={styles.controlHint}>Select a board profile to change the active route.</p>
            <ButtonGroup aria-label="Hardware mode" className={styles.hardwareGroup}>
              {hardwareModes.map((mode) => (
                <Button
                  key={mode}
                  size="sm"
                  variant={hardwareMode === mode ? "primary" : "secondary"}
                  aria-pressed={hardwareMode === mode}
                  onClick={() => {
                    setHardwareMode(mode);
                    setLastAction(`Hardware: ${mode}`);
                  }}
                >
                  {mode}
                </Button>
              ))}
            </ButtonGroup>
            <div className={styles.readout}>
              <span className={styles.readoutLabel}>ACTIVE ROUTE</span>
              <span className={styles.readoutValue}>
                {hardwareMode} <Check aria-hidden />
              </span>
            </div>
          </div>
        </section>

        <section className={styles.module}>
          <div className={styles.moduleHeader}>
            <span>02 / BUILD TERMINAL</span>
            <span>BRANCH: MAIN</span>
          </div>
          <div className={styles.moduleBody}>
            <p className={styles.controlLabel}>
              <Terminal aria-hidden /> Build commands
            </p>
            <p className={styles.controlHint}>Use the arrow to preview a different command.</p>
            <div className={styles.commandRow}>
              <SplitButton
                className={styles.commandButton}
                actions={[
                  {
                    children: <><Play aria-hidden /> Run tests</>,
                    onClick: () => preview("Run tests"),
                  },
                  { label: "Build preview", onClick: () => preview("Build preview") },
                  { label: "Typecheck", onClick: () => preview("Typecheck") },
                  { label: "Lint project", onClick: () => preview("Lint project") },
                ]}
              />
            </div>
            <div className={styles.commandLine}>
              <Code2 aria-hidden />
              <code>{commands[command]}</code>
            </div>
          </div>
        </section>
      </div>

      <section className={styles.referencePanel}>
        <div className={styles.referenceGrid}>
          <div className={styles.referenceCard}>
            <p className={styles.referenceLabel}>Date range</p>
            <ButtonGroup aria-label="Date range" className={styles.rangeGroup}>
              {ranges.map((label) => (
                <Button
                  key={label}
                  variant={range === label ? "primary" : "secondary"}
                  aria-pressed={range === label}
                  onClick={() => {
                    setRange(label);
                    setLastAction(`Range: ${label}`);
                  }}
                >
                  {label}
                </Button>
              ))}
            </ButtonGroup>
          </div>
          <div className={styles.referenceCard}>
            <p className={styles.referenceLabel}>Download formats</p>
            <SplitButton
              className={styles.downloadButton}
              actions={[
                {
                  children: <><Download aria-hidden /> Download</>,
                  onClick: () => setLastAction("Download"),
                },
                { label: "Download as PDF", onClick: () => setLastAction("Download as PDF") },
                { label: "Download as TXT", onClick: () => setLastAction("Download as TXT") },
              ]}
            />
          </div>
        </div>
      </section>

      <section className={styles.previewPanel}>
        <div className={styles.panelHeader}>
          <h3 className={styles.panelTitle}>Preview zoom</h3>
          <span className={styles.panelMeta}>25 — 200%</span>
        </div>
        <ButtonGroup inset aria-label="Preview controls" className={styles.previewControls}>
          <Button variant="ghost" size="sm" className={styles.fitButton} onClick={() => setZoom(100)}>
            Fit
          </Button>
          <ButtonGroup highlight="ring" aria-label="Zoom" className={styles.zoomGroup}>
            <IconButton label="Zoom out" size="sm" onClick={() => setZoom(Math.max(25, zoom - 25))}>
              <Minus aria-hidden />
            </IconButton>
            <Button
              variant="ghost"
              size="sm"
              className={styles.zoomValue}
              aria-label={`Zoom level ${zoom}%, reset`}
              onClick={() => setZoom(100)}
            >
              {zoom}%
            </Button>
            <IconButton label="Zoom in" size="sm" onClick={() => setZoom(Math.min(200, zoom + 25))}>
              <ZoomIn aria-hidden />
            </IconButton>
          </ButtonGroup>
          <Button variant="ghost" size="sm" className={styles.fitButton} onClick={() => setZoom(125)}>
            Fill
          </Button>
        </ButtonGroup>
        <div className={styles.zoomTelemetry} aria-live="polite">
          <span>viewport zoom</span>
          <strong>{zoom}%</strong>
        </div>
      </section>

      <p role="status" className={styles.actionStatus}>
        <span aria-hidden className={styles.statusMark} />
        {lastAction ? `Last action: ${lastAction}` : "Choose a grouped or split action to test the menu."}
      </p>
    </div>
  );
}
