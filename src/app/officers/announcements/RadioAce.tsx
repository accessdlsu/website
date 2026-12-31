import { Ace } from "@/components/site/Ace";
import styles from "./RadioAce.module.css";

export function RadioAce({ success }: { success: boolean }) {
  return (
    <div
      className={[styles.radioAce, success ? styles.success : ""].filter(Boolean).join(" ")}
      data-success={success ? "true" : "false"}
      role={success ? "status" : undefined}
      aria-label={success ? "Announcement transmitted" : undefined}
    >
      <span className={styles.signal} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className={styles.ace} aria-hidden="true">
        <Ace index={0} />
        <svg viewBox="0 0 24 28" shapeRendering="crispEdges">
          <path fill="#101c26" d="M4 9V6h1V4h2V2h2V1h6v1h2v2h2v2h1v3h1v5h-4V8h1V6h-2V4h-2V3h-4v1H8v2H6v2h1v6H3V9z"/>
          <path fill="#ffc65c" d="M5 8V6h1V4h2V3h1V2h6v1h1v1h2v2h1v2h-1V6h-2V4H8v2H6v2zM4 9h2v4H4zm14 0h2v4h-2z"/>
          <path fill="#fff3bc" d="M9 2h5v1H9zM4 9h1v3H4zm14 0h1v3h-1z"/>
          <path fill="#849db7" d="M3 12h1v3h4v1H3zM19 4h1v5h-1z"/>
          <path fill="#ff6554" d="M19 3h2v2h-2zM7 14h3v2H7z"/>
          <path fill="#14243b" d="M5 16h5v-1h4v1h5v5h-1v2H6v-2H5z"/>
          <path fill="#41638b" d="M6 17h4v1h1v4H6zm8 0h4v5h-5v-4h1z"/>
          <path fill="#fff2d0" d="M10 15h4v1h-1v1h-2v-1h-1zM7 19h3v1H7z"/>
          <path fill="#ffbf52" d="M5 16h3v1H5zm11 0h3v1h-3zm-2 3h2v1h-2zM11 21h2v1h-2z"/>
        </svg>
      </span>
      <span className={styles.successBurst} aria-hidden="true">
        <b>TX</b>
        <strong>OK</strong>
      </span>
    </div>
  );
}
