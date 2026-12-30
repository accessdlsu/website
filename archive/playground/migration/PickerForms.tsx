"use client";

import { useState } from "react";
import { Combobox, Select } from "@accessdlsu/ui";
import styles from "./PickerForms.module.css";

const courses = [
  { value: "cpe-311", label: "CPE 311 · Software Design" },
  { value: "cpe-312", label: "CPE 312 · Operating Systems" },
  { value: "cpe-313", label: "CPE 313 · Computer Networks" },
];

export function SelectSpecimen() {
  const [course, setCourse] = useState("cpe-312");
  return (
    <div className={styles.slot}>
      <Select className={styles.deck} label="Course cartridge" options={courses}
        value={course} onChange={setCourse} />
      <svg aria-hidden="true" viewBox="0 0 16 16" shapeRendering="crispEdges">
        <path fill="#56844e" d="M1 1h12v1h1v1h1v12H1z" />
        <path fill="#bcde91" d="M1 1h12v1H2v12H1z" />
        <path fill="#243e30" d="M3 2h9v8H3zM3 12h10v3H3zM13 4h2v1h-2zm0 2h2v1h-2zm0 2h2v1h-2z" />
        <path fill="#93e77e" d="M4 3h7v6H4z" />
        <path fill="#133c2a" d="M5 4h1v1h1v2H6v1H5V7h1V5H5zm3 3h2v1H8z" />
        <path fill="#ffda72" d="M4 13h1v2H4zm2 0h1v2H6zm2 0h1v2H8zm2 0h2v2h-2z" />
      </svg>
    </div>
  );
}

const members = ["Mika Santos", "Andre Cruz", "Bea Reyes", "Marco Lim"].map(label => ({
  label,
  value: label.toLowerCase().replace(" ", ".") + "@example.org",
}));

async function findMembers(query: string) {
  const term = query.trim().toLowerCase();
  return members.filter(({ label, value }) => label.toLowerCase().includes(term) || value.includes(term));
}

export function ComboboxSpecimen() {
  const [picked, setPicked] = useState("");
  return (
    <div className={styles.lookup} onChangeCapture={() => setPicked("")}>
      <div className={styles.slot}>
        <Combobox className={styles.radar} label="Member radar" minChars={1}
          placeholder="Search name or email…" emptyLabel="No members found"
          fetcher={findMembers} onSelect={option => setPicked(option.value)}
          renderOption={option => (
            <>
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 12 12" shapeRendering="crispEdges">
                <path fill="#619b77" d="M3 1h6v1h1v5H9v1H3V7H2V2h1zM2 9h8v1h1v2H1v-2h1z" />
                <path fill="#102c22" d="M3 4h6v3H3zm2 5h2v2H5z" />
                <path fill="#baff92" d="M4 2h4v1H4zm0 3h1v1H4zm3 0h1v1H7zM2 9h2v1H2z" />
              </svg>
              <span>{option.label}<small>{option.value}</small></span>
            </>
          )} />
        <svg aria-hidden="true" viewBox="0 0 16 16" shapeRendering="crispEdges">
          <path fill="#427e5b" d="M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2z" />
          <path fill="#0b2a20" d="M5 2h6v1h2v2h1v6h-1v2h-2v1H5v-1H3v-2H2V5h1V3h2z" />
          <path fill="#367354" d="M7 0h1v16H7zM0 8h16v1H0zM4 5h1v6H4zm7 0h1v6h-1zM5 4h6v1H5zm0 7h6v1H5z" />
          <path fill="#a8ff82" d="M7 8h2V7h1V6h1V5h1V4h-1v1h-1v1H9v1H7zM4 9h2v2H4z" />
          <path fill="#ffdf83" d="M10 3h2v2h-2z" />
        </svg>
      </div>
      <p role="status">{picked ? "Selected · " + picked : "Try “Mika” or “@example.org”"}</p>
    </div>
  );
}
