"use client";

import type { PageHeaderProps } from "./types";
import { HeadingMark, inter } from "./HeadingMark";
import s from "./headings.module.css";

export function PageHeader({
  title,
  description,
  children,
  className = "",
  centered = true,
}: PageHeaderProps) {
  return (
    <div className={`space-y-6 ${centered ? "text-center" : ""} ${className}`}>
      <div className={`${inter.variable} ${s.page}`} data-centered={centered}>
        <HeadingMark />
        <div className={s.copy}>
          <span aria-hidden="true" className={s.label}>ACCESS</span>
          <h1 className={s.title}>{title}</h1>
          {description && <p className={s.description}>{description}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

export default PageHeader;
