import s from "./AccessibilitySettings.module.css";

export function PlatformScene() {
  return (
    <svg aria-hidden className={s.scene} viewBox="0 0 96 40" shapeRendering="crispEdges">
      <path fill="currentColor" d="M4 9h2V7h2v2h2v2H8v2H6v-2H4zm56-5h2v2h-2zM33 5h2v2h-2zm12 8h2v2h-2z" />
      <path fill="#ffda73" d="M78 2h8v2h3v3h2v8h-2v3h-3v2h-8v-2h-3v-3h-2V7h2V4h3z" />
      <path className={s.shadow} d="M82 1h7v3h3v10h-4v2h-6v-2h-3v-3h-2V6h2V3h3z" />
      <path
        fill="#497696"
        d="M0 32h5v-4h4v-4h4v-4h4v-4h6v4h4v4h4v4h4v4h10v-4h4v-4h4v-4h4v-4h5v4h4v4h4v4h4v4h22v8H0z"
      />
      <path fill="#d4f7f5" d="M13 20h4v-4h6v4h4v4h-5v-2h-4v2h-5zM53 20h4v-4h5v4h4v4h-4v-2h-5v2h-4z" />
      <path fill="#102034" d="M0 33h44v7H0zm49-5h17v6H49zm23-5h24v17H72z" />
      <path fill="#8fe868" d="M0 33h44v3H0zm49-5h17v3H49zm23-5h24v3H72z" />
      <path
        fill="#438b54"
        d="M3 36h7v2H3zm12 0h4v2h-4zm18 0h6v2h-6zm41-10h6v3h-6zm10 0h9v3h-9zm-4 7h6v3h-6z"
      />
      <path fill="#fff4ce" d="M85 6h2v17h-2z" />
      <path fill="#fa6478" d="M76 7h9v7h-9v-2h2V9h-2z" />
      <g className={s.coin}>
        <path fill="#ffb337" d="M55 8h5v2h2v7h-2v2h-5v-2h-2v-7h2z" />
        <path fill="#fff59c" d="M55 10h3v7h-3z" />
      </g>
      <path fill="#102034" d="M29 15h6v2h2v4h2v4h2v5h-3v3H26v-3h-3v-5h2v-4h2v-4h2z" />
      <path fill="#2cd499" d="M29 17h6v4h2v5h2v2h-3v3h-8v-3h-3v-2h2v-5h2z" />
      <path fill="white" d="M30 18h5v5h-5z" />
      <path fill="#112437" d="M33 19h2v3h-2zm-3 6h5v2h-5z" />
    </svg>
  );
}

const sprites = {
  size: (
    <>
      <path fill="#ffbe67" d="M0 2h9v3H6v9H3V5H0z" />
      <path fill="#fff4ce" d="M9 7h7v2h-2v5h-3V9H9z" />
    </>
  ),
  theme: (
    <>
      <path fill="#87e5ff" d="M5 1h5v2H7v2H5v5h2v2h5v-2h3v2h-2v2h-3v1H5v-1H3v-2H1V5h2V3h2z" />
      <path fill="#ffda73" d="M12 2h2v2h2v2h-2v2h-2V6h-2V4h2z" />
    </>
  ),
  contrast: (
    <path fill="#fffaf0" fillRule="evenodd"
      d="M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2zM8 2v12h3v-2h2v-2h1V6h-1V4h-2V2z" />
  ),
  motion: (
    <>
      <path fill="#fff4ce" d="M2 4h5v2H2zM0 7h7v2H0zm2 3h5v2H2z" />
      <path fill="#ff9387" d="M8 2h3v12H8zm5 0h3v12h-3z" />
    </>
  ),
  language: (
    <path fill="#c3ef87" fillRule="evenodd"
      d="M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2zM7 2h2v5H7zm0 7h2v5H7zM5 3v4H2V5h1V3zm6 0h2v2h1v2h-3zM2 9h3v4H3v-2H2zm9 0h3v2h-1v2h-2z" />
  ),
};

export function ArcadeIcon({ setting }: { setting: keyof typeof sprites }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" shapeRendering="crispEdges">
      {sprites[setting]}
    </svg>
  );
}
