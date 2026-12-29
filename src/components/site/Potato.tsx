import styles from "./potato.module.css";

export function Potato() {
  return (
    <span className={styles.potato} aria-hidden="true">
      <svg
        width="112"
        height="100"
        viewBox="0 0 112 100"
        fill="none"
        shapeRendering="crispEdges"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g className={styles.sparkles}>
          <path className={`${styles.sparkle} ${styles.sparkleOne}`} fill="#FFF1A8" d="M16 12h4v4h-4zm-2 4h8v4h-8zm2 4h4v4h-4z" />
          <path className={`${styles.sparkle} ${styles.sparkleTwo}`} fill="#A8F1D0" d="M93 10h4v4h-4zm-2 4h8v4h-8zm2 4h4v4h-4z" />
          <path className={`${styles.sparkle} ${styles.sparkleThree}`} fill="#F5A6D8" d="M101 48h3v3h-3zm-2 3h7v3h-7zm2 3h3v3h-3z" />
          <path className={`${styles.sparkle} ${styles.sparkleFour}`} fill="#FFF1A8" d="M10 58h3v3h-3zm-2 3h7v3H8zm2 3h3v3h-3z" />
        </g>

        <g className={styles.armLeft}>
          <path fill="#6D3D17" d="M27 39h8v7h-5v7h-6v-7h3z" />
          <path fill="#A9601D" d="M24 42h7v7h-4v5h-6v-7h3z" />
          <path fill="#D58A26" d="M21 44h7v6h-4v3h-6v-5h3z" />
          <path fill="#F0B63C" d="M18 43h5v5h-3v3h-5v-5h3z" />
          <path fill="#FFE08A" d="M17 43h4v3h-4z" />
        </g>

        <g className={styles.armRight}>
          <path fill="#6D3D17" d="M77 39h8v7h3v7h-6v-7h-5z" />
          <path fill="#A9601D" d="M81 42h7v5h3v7h-6v-5h-4z" />
          <path fill="#D58A26" d="M84 44h7v4h3v5h-6v-3h-4z" />
          <path fill="#F0B63C" d="M89 43h5v3h3v5h-5v-3h-3z" />
          <path fill="#FFE08A" d="M91 43h4v3h-4z" />
        </g>

        <g className={styles.feet}>
          <g className={styles.footLeft}>
            <path fill="#6D3D17" d="M31 77h16v10h-4v5H30v-5h-5v-5h6z" />
            <path fill="#A9601D" d="M32 79h13v8h-4v3H29v-4h3z" />
            <path fill="#F0B63C" d="M35 80h9v6h-4v2h-9v-3h4z" />
          </g>
          <g className={styles.footRight}>
            <path fill="#6D3D17" d="M65 78h16v4h5v5h-5v5H66v-10h-1z" />
            <path fill="#A9601D" d="M67 80h13v4h4v3h-5v4H68v-8h-1z" />
            <path fill="#F0B63C" d="M69 81h10v4h3v2h-5v3h-8z" />
          </g>
        </g>

        <g className={styles.body}>
          <path fill="#6D3D17" d="M37 20h35v3h10v5h6v9h5v28h-5v9H78v6H35v-5h-9v-8h-5V38h5v-9h7v-6h4z" />
          <path fill="#A9601D" d="M37 24h34v3h10v6h6v9h4v22h-5v9H76v5H36v-5h-9v-9h-3V40h5v-9h8z" />
          <path fill="#D58A26" d="M39 25h30v4h10v6h5v9h4v19h-5v9H73v5H38v-5h-8v-9h-3V42h5v-8h7z" />
          <path fill="#F0B63C" d="M42 28h24v4h10v7h5v8h3v14h-5v9H69v4H41v-5h-7v-8h-3V44h5v-7h6z" />
          <path fill="#F8CF61" d="M45 30h17v4h9v6h5v8h3v8h-4v7H65v5H45v-4h-7v-8h-2V45h5v-7h4z" />
          <path fill="#FFE08A" d="M44 31h11v4h-5v4h-5v6h-4v-5h3zM73 40h4v5h3v5h-4v-4h-3zM39 63h5v6h7v4h-9v-3h-3z" />
          <path fill="#B97220" d="M78 59h6v8h-5v6h-7v4h-7v-5h9v-7h4zM28 54h4v10h4v7h-5v-5h-4z" />

          <path fill="#5B3518" d="M37 44h7v7h-7zM68 44h7v7h-7z" />
          <path fill="#FFF1A8" d="M39 45h3v3h-3zM70 45h3v3h-3z" />
          <path fill="#B84D2C" d="M35 55h6v4h-6zM72 55h6v4h-6z" />
          <path fill="#6D3D17" d="M47 61h4v3h10v-3h4v6h-4v3H51v-3h-4z" />
          <path fill="#8D4B1B" d="M51 65h10v3H51z" />
          <path fill="#FFF1A8" d="M49 23h4v3h-4zM68 28h5v3h-5z" />
        </g>
      </svg>
    </span>
  );
}
