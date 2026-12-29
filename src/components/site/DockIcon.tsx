export function DockIcon({ sidebar }: { sidebar: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      shapeRendering="crispEdges"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="3" y="3" width="22" height="22" fill="#D7AE55" />
      <rect x="5" y="5" width="18" height="18" fill="#14231F" />
      <path d="M9 9h5v3h-2v4h-3V9ZM14 17h4v3h-4v-3ZM19 9h3v5h-3V9Z" fill="#245044" />
      <path d="M5 5h18v4H5z" fill="#63df94"
        style={{ rotate: sidebar ? "-90deg" : "0deg", transformOrigin: "14px 14px" }} />
      <path d="M15 12h3v3h3v3h-3v6h-3v-3h-3v-3h3v-6Z" fill="#FFF3D2" />
      <rect x="4" y="4" width="2" height="2" fill="#F4D987" />
      <rect x="22" y="22" width="2" height="2" fill="#A77A2D" />
    </svg>
  );
}
