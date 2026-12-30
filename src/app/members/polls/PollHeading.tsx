import styles from "./polls.module.css";

export function PollHeading() {
  return (
    <h1 className={styles.heading}>
      <svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" shapeRendering="crispEdges">
        <path fill="#04140e" d="M5 1h14v9h3v2h2v10h-2v2H2v-2H0V12h2v-2h3z" />
        <g className={styles.paper}>
        <path fill="#ffe296" d="M7 2h10v11H7z" />
        <path fill="#16613c" d="M9 6h2v2h1V6h2V4h2v3h-2v2h-2v1h-2V8H9z" />
        </g>
        <path fill="#68e9aa" d="M3 11h3v2h12v-2h3v2h2v2H1v-2h2z" />
        <path fill="#207949" d="M1 15h22v6h-2v1H3v-1H1z" />
        <path fill="#ffe296" d="M9 17h6v2H9z" />
      </svg>
      Polls &amp; surveys
    </h1>
  );
}
