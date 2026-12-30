"use client";

import { useId, useSyncExternalStore } from "react";
import { Ace } from "@/components/site/Ace";
import { getLocalMinutes, getLocalSky, subscribeTime } from "@/components/site/localSky";
import styles from "./Room.module.css";

export function CollectorRoom() {
  const id = useId();
  const minutes = useSyncExternalStore(subscribeTime, getLocalMinutes, () => 18 * 60);
  const { colors, phase } = getLocalSky(minutes);

  return (
    <div className={styles.room} aria-hidden="true">
      <svg className={styles.scene} viewBox="0 0 192 118" preserveAspectRatio="xMidYMax meet" shapeRendering="crispEdges">
        <defs>
          <linearGradient id={id + "sky"} x2="0" y2="1">
            {colors.map((color, i) => <stop key={i} offset={i / 3} stopColor={color} />)}
          </linearGradient>
          <linearGradient id={id + "foil"} x2="1" y2="1">
            {["#fffeba", "#62efcf", "#b799ff", "#fff", "#ffae89", "#ffeb86"].map((color, i) =>
              <stop key={color} offset={i / 5} stopColor={color} />
            )}
          </linearGradient>
          <radialGradient id={id + "light"}>
            <stop stopColor="#ffa95b" stopOpacity=".42" />
            <stop offset="1" stopColor="#ffa95b" stopOpacity="0" />
          </radialGradient>
          <pattern id={id + "wall"} width="12" height="18" patternUnits="userSpaceOnUse">
            <path fill="#123037" d="M0 0h12v18H0z" />
            <path fill="#183b40" d="M1 0h1v18H1zm5 4h1v7H6z" />
            <path fill="#0b242d" d="M0 0h1v18H0z" />
          </pattern>
          <path id={id + "spark"} fill="#fffacd" d="M0-3h1v2h1v1h2v1H2v1H1v2H0V2h-1V1h-2V0h2v-1h1z" />
          <g id={id + "card"}>
            <path fill="#091724" d="M-1-1h14v19H-1z" />
            <path fill={`url(#${id}foil)`} d="M0 0h12v17H0z" />
            <path fill="currentColor" d="M1 1h10v11H1zm1 12h8v1H2zm0 2h5v1H2z" />
            <path fill={`url(#${id}foil)`} d="M5 2h2v2h2v2h1v4H2V6h1V4h2z" />
            <path fill="#14233b" d="M5 5h2v2H5z" />
            <path fill="#fff" opacity=".32" d="M0 8l8-8h3L0 11z" />
          </g>
        </defs>

        <path fill={`url(#${id}wall)`} d="M0 0h192v118H0z" />
        {/* Recessed window and distant campus */}
        <path fill="#071822" d="M29 8h65v64H29z" />
        <path fill="#96604a" d="M31 10h61v57H31z" />
        <path fill={`url(#${id}sky)`} d="M33 12h57v53H33z" />
        <path fill="#fff4c7" d="M46 21h7v2h2v7h-2v2h-7v-2h-2v-7h2z" />
        {phase === "night" ? (
          <path fill="#fff" d="M38 17h1v1h-1zm18 17h1v1h-1zm14-12h1v1h-1zm13 7h1v1h-1zM40 48h1v1h-1z" />
        ) : (
          <path fill="#fff" opacity=".66" d="M66 28h4v-3h4v-2h6v3h4v2h4v2H66zM34 35h5v-3h7v2h5v3H34z" />
        )}
        <path fill="#34566a" d="M33 55h5v-8h8v5h7V41h8v8h7v-5h9v9h3v-6h10v18H33z" />
        <path fill="#172f42" d="M33 61h11V51h6v-3h1v3h5v8h12V48h13v7h9v10H33z" />
        <path fill="#ffcf83" d="M46 54h2v2h-2zm6 0h2v2h-2zm18-3h2v2h-2zm6 4h2v2h-2zm8 3h2v2h-2z" />
        <path fill="#372d34" d="M60 11h3v55h-3zM32 38h59v3H32zm-5 28h69v5H27z" />
        <path fill="#db9361" d="M27 66h69v1H27zM31 10h61v1H31z" />

        {/* Display cabinet */}
        <path fill="#091923" d="M122 7h70v79h-70z" />
        {[9, 41, 73].map(y => (
          <g key={y} transform={`translate(120 ${y})`}>
            <path fill="#583b39" d="M0 0h72v5H0zM3 5h3v27H3z" />
            <path fill="#bd7850" d="M0 0h72v2H0zM3 5h1v27H3z" />
            <path fill="#ffd28b" d="M8 5h59v1H8z" />
          </g>
        ))}
        <g transform="translate(130 17)">
          <path fill="#b66b27" d="M0 2h23v8h-2v3h-5v-3h4V5H3v5h4v3H2v-3H0z" />
          <path fill="#ffc34b" d="M4 0h15v10h-2v3h-3v2h-1v4h4v2H6v-2h4v-4H9v-2H6v-3H4z" />
          <path fill="#fff4ad" d="M4 0h15v2H4zm2 3h2v7H6z" />
          <path fill="#cb7126" d="M11 4h1v2h2v2h-1v2h-3V8H9V6h2z" />
          <path fill="#854434" d="M4 21h15v3H4z" />
          <path fill="#ffd989" d="M8 22h7v1H8z" />
        </g>
        {["#337872", "#be5d4c", "#465b93", "#c99146", "#247260"].map((fill, i) => (
          <g key={fill} transform={`translate(${158 + i * 6} 41) scale(1 ${1 - (i % 3) * .12})`}>
            <path fill={fill} d="M0-21h5V0H0z" />
            <path fill="#ffdfa1" d="M1-19h3v1H1zm0 3h3v4H1zm0 13h3v1H1z" />
          </g>
        ))}
        {["#284a67", "#833f68", "#176053", "#555299"].map((color, i) =>
          <use key={color} href={`#${id}card`} color={color} x={130 + i * 15} y="54" />
        )}

        <g className={styles.floating}>
          <use href={`#${id}card`} color="#773584" transform="translate(74 36) rotate(-14)" />
          <use href={`#${id}spark`} x="72" y="45" />
        </g>
        {/* Brass task lamp, chair and Ace */}
        <circle cx="69" cy="73" r="43" fill={`url(#${id}light)`} />
        <path fill="#19202c" stroke="#96604b" strokeWidth="2" d="M87 90V60h4v-4h24v4h4v30z" />
        <g transform="translate(79 42) scale(.67)"><Ace index={0} /></g>
        <path fill="none" stroke="#bc7440" strokeWidth="3" d="M47 89L39 68l18-15 6 6" />
        <path fill="#123a3c" d="M37 65h5v6h-5zm3 21h15v4H40zm15-24h3v-5h10v5h3v4H55z" />
        <path fill="#ffdc84" d="M55 65h16v2H55zm5 2h6v2h-6zM38 67h3v2h-3z" />
        <path fill="#ffe68f" opacity=".13" d="M55 67h16l15 27H41z" />

        {/* Desk, open binder and loose foils */}
        <path fill="#462f33" d="M16 88h176v30H16z" />
        <path fill="#a35c41" d="M28 88h164v15H16z" />
        <path fill="#d78b56" d="M28 88h164v2H28zm-12 14h176v2H16zm16-7h18v1H32zm104 3h32v1h-32z" />
        <path fill="#241f2c" d="M16 105h176v3H16zm20 6h97v7H36zm104 0h48v7h-48z" />
        <path fill="#b77848" d="M159 113h11v2h-11z" />
        <path fill="#153544" d="M75 86h50l9 15H65z" />
        <path fill="#ffdfa0" d="M78 86h17l5 2 5-2h17l7 12h-24l-5 2-5-2H71z" />
        <path fill="#bc8056" d="M99 88h2v11h-2z" />
        <g transform="translate(80 88) skewX(-24) scale(1.15 .5)">
          <use href={`#${id}card`} color="#226c62" />
          <use href={`#${id}card`} color="#824b71" x="24" />
        </g>
        <use href={`#${id}card`} color="#245578" transform="translate(143 76) rotate(-12)" />
        <use href={`#${id}card`} color="#8d4265" transform="translate(158 75) rotate(10)" />
        <use href={`#${id}card`} color="#164e4c" x="151" y="79" />
        {[[133, 18], [144, 56], [186, 69], [162, 79], [74, 81], [112, 35]].map(([x, y]) =>
          <use className={styles.spark} key={x} href={`#${id}spark`} x={x} y={y} />
        )}
      </svg>
    </div>
  );
}
