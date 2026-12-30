"use client";

import { useId, useState } from "react";
import s from "./ChoiceForms.module.css";

const items = [
  {
    value: "links", title: "Manage short links", detail: "Create, expire, and archive links.",
    sprite: <>
      <path fill="#bd772e" d="M1 9h2V7h4V3h2V1h5v2h1v5h-2v2H9v2H7v2H5v1H1z" />
      <path fill="#ffce61" d="M1 12h2v-2h2V8h2V6h1V3h2V2h4v5h-2v2H8v2H6v2H4v1H1z" />
      <path fill="#34251c" d="M10 4h3v3h-3zM3 12h1v2H3z" />
      <path fill="#fff6b8" d="M9 3h3v1H9zM6 8h2v1H6zM2 12h1v1H2z" />
    </>,
  },
  {
    value: "resources", title: "Publish resources", detail: "Upload and tag course files.",
    sprite: <>
      <path fill="#397095" d="M1 3h6v2h8v9H1z" />
      <path fill="#cff8ff" d="M4 2h7v1h2v8H4z" />
      <path fill="#5593a8" d="M6 4h4v1H6zM6 6h6v1H6z" />
      <path fill="#70d8ed" d="M1 7h6v1h8v3h-1v2H2v-2H1z" />
      <path fill="#dcffff" d="M1 7h6v1H1zM3 9h1v2H3z" />
      <path fill="#24647f" d="M9 10h4v1H9z" />
    </>,
  },
  {
    value: "events", title: "Edit events", detail: "Draft and publish the calendar.",
    sprite: <>
      <path fill="#a49683" d="M1 3h14v12H1z" />
      <path fill="#fff0ce" d="M1 6h13v7H1z" />
      <path fill="#ef785e" d="M1 3h14v3H1zM9 10h3v2H9z" />
      <path fill="#42534a" d="M4 1h2v4H4zM10 1h2v4h-2zM3 7h2v2H3zM6 7h2v2H6zM9 7h2v2H9zM3 10h2v2H3zM6 10h2v2H6z" />
    </>,
  },
];

export function CheckboxSpecimen() {
  const [values, setValues] = useState(["links"]);
  return (
    <fieldset className={s.board}>
      <legend>Officer permissions <span>INV {values.length}/3</span></legend>
      {items.map(({ value, title, detail, sprite }) => (
        <label className={s.row} key={value}>
          <svg aria-hidden="true" viewBox="0 0 16 16" shapeRendering="crispEdges">{sprite}</svg>
          <span>{title}<small>{detail}</small></span>
          <input type="checkbox" value={value} checked={values.includes(value)}
            onChange={e => setValues(e.target.checked ? [...values, value] : values.filter(v => v !== value))} />
        </label>
      ))}
    </fieldset>
  );
}

const stations = [
  ["public", "Public", "Anyone with the link.", "90.5"],
  ["member", "Members only", "Signed-in @dlsu.edu.ph accounts.", "98.5"],
  ["officer", "Officers only", "Held for the officer desk.", "106.5"],
];

export function RadioSpecimen() {
  const name = useId();
  const [channel, setChannel] = useState(1);
  return (
    <fieldset className={s.board}>
      <legend>Visibility <span>FM {stations[channel][3]}</span></legend>
      <div className={s.dial} aria-hidden="true">
        <i style={{ left: `${10 + channel * 40}%` }} />
      </div>
      {stations.map(([value, title, detail, frequency], index) => (
        <label className={s.row} key={value}>
          <b>{frequency}</b>
          <span>{title}<small>{detail}</small></span>
          <input type="radio" name={name} value={value} checked={channel === index} onChange={() => setChannel(index)} />
        </label>
      ))}
    </fieldset>
  );
}

export function SliderSpecimen() {
  const [value, setValue] = useState(60);
  return (
    <div className={s.board}>
      <div className={s.level} aria-hidden="true">
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges">
          <path fill="#508a43" d="M3 2h10v2h2v8h-2v2H3v-2H1V4h2z" />
          <path fill="#adee72" d="M3 3h10v8H3zM5 11h6v2H5z" />
          <path fill="#17291b" d="M7 3h4L8 7h3v1l-6 5 2-5H5z" />
          <path fill="#edffd4" d="M3 3h3v1H3zM3 4h1v2H3z" />
        </svg>
        {Array.from({ length: 20 }, (_, i) => (
          <i key={i} data-lit={i * 5 < value} style={{ height: `${24 + 4 * i}%` }} />
        ))}
      </div>
      <label className={s.mixer}>
        Term progress
        <span aria-hidden="true">{value}%</span>
        <input type="range" min={0} max={100} step={5} value={value}
          aria-valuetext={`${value}%`} onChange={event => setValue(event.currentTarget.valueAsNumber)} />
      </label>
      <div className={s.scale} aria-hidden="true">
        <span>0%</span><span>50%</span><span>100%</span>
      </div>
    </div>
  );
}
