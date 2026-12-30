"use client";

import { useState } from "react";
import { Copy, Download } from "lucide-react";
import { Pixel } from "@accessdlsu/ui";
import styles from "./ArchiveData.module.css";

function EqualizerGlyph() {
  return <svg viewBox="0 0 32 24" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#ffcd69" d="M2 20h28v2H2zM5 16h3v4H5zm7-7h3v11h-3zm7 3h3v8h-3zm7-8h3v16h-3z" />
    <path fill="#6fc878" d="M5 11h3v5H5zm7-5h3v3h-3zm7 0h3v6h-3zm7-4h3v4h-3z" />
  </svg>;
}

const chartData = [
  { label: "T1", values: { reviewers: 420, exams: 180 } },
  { label: "T2", values: { reviewers: 610, exams: 240 } },
  { label: "T3", values: { reviewers: 780, exams: 320 } },
  { label: "T4", values: { reviewers: 640, exams: 210 } },
  { label: "T5", values: { reviewers: 830, exams: 360 } },
];

const modes = ["Bar", "Line", "Area", "Step", "Lollipop", "Grouped", "Stacked", "Pie", "Donut", "Equalizer"] as const;
type Mode = typeof modes[number];
const colors = ["#91e68b", "#ffcd69", "#99cfff", "#ddadff", "#ff957c"];
const number = new Intl.NumberFormat("en-US");

function Plot({ mode, values }: { mode: Mode; values: number[] }) {
  const total = values.reduce((sum, value) => sum + value, 0);
  if (mode === "Pie" || mode === "Donut") {
    const stops = values.map((value, i) => {
      const start = values.slice(0, i).reduce((sum, n) => sum + n, 0);
      return `${colors[i]} ${100 * start / total}% ${100 * (start + value) / total}%`;
    });
    return (
      <div className={styles.share} aria-hidden>
        <div className={styles.disc} style={{ background: `conic-gradient(${stops.join(",")})` }}>
          {mode === "Donut" && <strong>{number.format(total)}</strong>}
        </div>
        <ul>{values.map((value, i) => (
          <li key={i}><i style={{ background: colors[i] }}/>{chartData[i].label}
            <b>{value}</b><span>{(value * 100 / total).toFixed(1)}%</span>
          </li>
        ))}</ul>
      </div>
    );
  }

  const scale = mode === "Stacked" ? 1200 : 1000;
  const x = (i: number) => 94 + i * 108;
  const y = (value: number) => 236 - 200 * value / scale;
  const path = values.map((value, i) =>
    i === 0 ? `M${x(i)} ${y(value)}` : mode === "Step" ? `H${x(i)} V${y(value)}` : `L${x(i)} ${y(value)}`
  ).join(" ");
  const trace = mode === "Line" || mode === "Area" || mode === "Step";
  return (
    <svg className={styles.plot} viewBox="0 0 600 276" aria-hidden>
      {[0,1,2,3,4].map(i => (
        <g key={i}>
          <path stroke="#48615d" strokeDasharray={i ? "4 6" : undefined} d={`M44 ${236-i*50}h548`}/>
          <text x="37" y={241-i*50} textAnchor="end">{scale*i/4}</text>
        </g>
      ))}
      {mode === "Area" && <path d={`${path} V236 H94 Z`} fill="#91e68b" opacity=".25"/>}
      {trace && <path d={path} stroke="#91e68b" strokeWidth="4" fill="none"/>}
      {values.map((value, i) => {
        const { reviewers, exams } = chartData[i].values;
        const stacked = mode === "Stacked";
        const grouped = mode === "Grouped";
        const top = y(grouped ? reviewers : value);
        return (
          <g key={i} transform={`translate(${x(i)} 0)`}>
            <text y="263">{chartData[i].label}</text>
            {trace || mode === "Lollipop" ? <>
              {!trace && <path stroke="#91e68b" strokeWidth="4" d={`M0 236 V${top}`}/>}
              <rect x="-6" y={top-6} width="12" height="12" fill="#ffcd69" stroke="#141f22" strokeWidth="2"/>
            </> : grouped || stacked ? <>
              <rect x={grouped ? -36 : -26} y={y(reviewers)} width={grouped ? 32 : 52} height={236-y(reviewers)} fill="#91e68b"/>
              <rect x={grouped ? 4 : -26} y={stacked ? top : y(exams)} width={grouped ? 32 : 52} height={236-y(exams)} fill="#ffcd69"/>
              <text x={grouped ? 20 : 0} y={grouped ? y(exams)-8 : top+20} fill={stacked ? "#302716" : "#ffcd69"}>{exams}</text>
              {stacked && <text y={y(reviewers)+22} fill="#102916">{reviewers}</text>}
            </> : mode === "Equalizer" ?
              Array.from({ length: 20 }, (_, j) => (
                <rect key={j} x="-20" y={227-10*j} width="40" height="8"
                  fill={j >= Math.round(value/50) ? "#213c35" : j >= 15 ? "#ff9370" : j >= 10 ? "#ffcd69" : "#91e68b"}/>
              )) :
              <rect x="-26" width="52" y={top} height={236-top} fill="#91e68b"/>
            }
            <text x={grouped ? -20 : 0} y={top-13} fill="#fff4ce">{grouped ? reviewers : value}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function ChartCardSpecimen() {
  const [mode, setMode] = useState<Mode>("Bar");
  const [track, setTrack] = useState<"reviewers" | "exams">("reviewers");
  const compare = mode === "Grouped" || mode === "Stacked";
  const trackLabel = track === "reviewers" ? "Reviewers" : "Past exams";
  const values = chartData.map(({values: v}) => compare ? v.reviewers + v.exams : v[track]);
  const total = values.reduce((sum, n) => sum + n, 0);
  const peak = Math.max(...values);
  const rows = chartData.map(({ label, values: v }, i) =>
    compare ? [label, v.reviewers, v.exams, values[i]] : [label, values[i]]);
  const headers = compare ? ["Term", "Reviewers", "Past exams", "Total"] : ["Term", trackLabel];
  const csv = [headers, ...rows].map(row => row.join(",")).join("\n");

  return (
    <section className={`${styles.specimen} ${styles.equalizer}`} aria-labelledby="archive-chart-title">
      <header className={styles.sectionHead}>
        <div className={styles.illustration}><EqualizerGlyph /></div>
        <div><Pixel className={styles.kicker}>ARCHIVE / ANALYTICS</Pixel><h2 id="archive-chart-title">Downloads by term</h2></div>
        <a className={styles.download} href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
          download={`access-${compare ? "both" : track}-downloads.csv`}><Download aria-hidden /> CSV</a>
      </header>
      <div className={styles.chartControls} role="group" aria-label="Chart type">
        {modes.map(name => <button key={name} type="button" aria-pressed={mode === name} onClick={() => setMode(name)}>{name}</button>)}
      </div>
      <figure className={styles.chartFigure}>
        <figcaption className={styles.chartReadout}>
          {compare ? <span className={styles.legend}>Reviewers <b>Past exams</b></span> :
            <div role="group" aria-label="Resource type">
              <button type="button" aria-pressed={track === "reviewers"} onClick={() => setTrack("reviewers")}>Reviewers</button>
              <button type="button" aria-pressed={track === "exams"} onClick={() => setTrack("exams")}>Past exams</button>
            </div>}
          <span aria-live="polite">{mode} · {compare ? "Both series" : trackLabel}</span>
        </figcaption>
        <div key={mode + track} className={styles.viewport} role="region" tabIndex={0} aria-label="Downloads chart. Exact values are available in the data table below.">
          <Plot mode={mode} values={values}/>
        </div>
        <dl className={styles.stats}>
          <div><dt>Total</dt><dd>{number.format(total)}</dd></div>
          <div><dt>Mean</dt><dd>{number.format(total / values.length)}</dd></div>
          <div><dt>Peak · {chartData[values.indexOf(peak)].label}</dt><dd>{number.format(peak)}</dd></div>
        </dl>
      </figure>
      <details className={styles.raw}><summary>View data table</summary>
        <table><caption className={styles.srOnly}>Downloads by term</caption>
          <thead><tr>{headers.map(name => <th scope="col" key={name}>{name}</th>)}</tr></thead>
          <tbody>{rows.map(([label,...cells]) => <tr key={label}><th scope="row">{label}</th>{cells.map((n,i) => <td key={i}>{n}</td>)}</tr>)}</tbody>
        </table>
      </details>
    </section>
  );
}

export function KeyValueListSpecimen() {
  const [copied, setCopied] = useState("");
  const copyValue = async (label: string, value: string) => {
    try { await navigator.clipboard.writeText(value); setCopied(`${label} copied`); } catch { setCopied("Clipboard unavailable"); }
  };
  const values = [
    ["Board", "ACCESS-ARCHIVE-01"],
    ["Firmware", "v2.6.13-green"],
    ["Storage", "128 GB / 42% used"],
    ["Bus", "CPE-LAB / 1 Gbps"],
  ] as const;
  return <section className={styles.keyValueSpecimen} aria-labelledby="archive-bios-title">
    <h2 id="archive-bios-title" className={styles.srOnly}>Hardware dossier</h2>
    <dl className={styles.keyValues}>
      {values.map(([label, value]) => (
        <div className={styles.keyValueRow} key={label}>
          <dt>{label}</dt>
          <dd className={styles.valueCell}>
            <span>{value}</span>
            <button type="button" aria-label={`Copy ${label}`} onClick={() => copyValue(label, value)}><Copy aria-hidden /></button>
          </dd>
        </div>
      ))}
    </dl>
    <p className={styles.status} role="status">{copied}</p>
  </section>;
}
