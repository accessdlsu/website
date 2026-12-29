"use client";

import type { SectionHeaderProps } from "./types";
import { HeadingMark, inter } from "../page-header/HeadingMark";
import s from "../page-header/headings.module.css";

export function SectionHeader({ title, className = "" }: SectionHeaderProps) {
  return (
    <h2 className={`${inter.variable} ${s.section} text-center ${className}`}>
      <HeadingMark ticket />
      <span className={s.title}>{title}</span>
    </h2>
  );
}

export default SectionHeader;
