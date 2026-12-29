import styles from "./ambient.module.css";

export function Ambient() {
  return (
    <span aria-hidden="true" className={styles.ambient}>
      <svg className={styles.slime} width="12" height="7" viewBox="0 0 12 7" shapeRendering="crispEdges">
        <path fill="#193912" d="M3 0h6v1h2v2h1v4H0V3h1V1h2z" />
        <path fill="#8fc84c" d="M3 1h6v1h1v2h1v2H1V4h1V2h1z" />
        <path fill="#e2ffa2" d="M3 2h2v1H3z" />
        <path fill="#193912" d="M6 3h1v2H6zm3 0h1v2H9z" />
      </svg>
    </span>
  );
}
