"use client";

import type { ReactNode } from "react";
import styles from "./Rocker.module.css";

type RockerProps = {
  label: string;
  icon?: ReactNode;
  stateLabels?: [string, string];
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function Rocker({ label, icon, stateLabels = ["OFF", "ON"], checked, onCheckedChange }: RockerProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={styles.rocker}
      onClick={() => onCheckedChange(!checked)}
    >
      {icon && (
        <span className={styles.sprite} aria-hidden>
          {icon}
        </span>
      )}
      <span className={styles.caption}>
        {label}
        <small aria-hidden>{stateLabels[Number(checked)]}</small>
      </span>
      <span className={styles.socket} aria-hidden>
        <i>
          <svg width="16" height="16" viewBox="0 0 8 8" shapeRendering="crispEdges">
            <path
              fill="currentColor"
              d={checked ? "M0 3h2v2h1V4h1V3h1V2h1V1h2v2H7v1H6v1H5v1H4v1H2V6H1V5H0z" : "M1 3h6v2H1z"}
            />
          </svg>
        </i>
      </span>
    </button>
  );
}
