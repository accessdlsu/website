export type ArchiveGlyphKind =
  | "assembly"
  | "academics"
  | "credits"
  | "department"
  | "history"
  | "icpep"
  | "materials"
  | "mission"
  | "network"
  | "partnerships"
  | "seminars"
  | "vision"
  | "workshops";

const glyphs = {
  mission: [
    ["#091710", "M10 4h12v2h4v4h2v12h-2v4h-4v2H10v-2H6v-4H4V10h2V6h4z"],
    ["#4e8d1f", "M11 6h10v2h3v3h2v10h-2v3h-3v2H11v-2H8v-3H6V11h2V8h3z"],
    ["#0f2419", "M12 9h8v2h3v3h1v4h-1v3h-3v2h-8v-2H9v-3H8v-4h1v-3h3z"],
    ["#8fdb70", "M13 11h6v2h2v6h-2v2h-6v-2h-2v-6h2z"],
    ["#0f2419", "M14 13h4v6h-4zM13 14h6v4h-6z"],
    ["#ffda84", "M15 15h2v2h-2zM23 5h2v2h-2zm2-2h2v2h-2zm-4 4h2v2h-2zm-2 2h2v2h-2zm-2 2h2v2h-2zm-1 2h2v2h-2z"],
    ["#fff5c9", "M25 2h3v2h-3zm2 2h2v3h-2z"],
  ],
  vision: [
    ["#091710", "M9 8h14v2h4v2h3v2h2v4h-2v2h-3v2h-4v2H9v-2H5v-2H2v-2H0v-4h2v-2h3v-2h4z"],
    ["#326543", "M10 10h12v2h4v2h3v4h-3v2h-4v2H10v-2H6v-2H3v-4h3v-2h4z"],
    ["#0c1a13", "M11 12h10v2h4v4h-4v2H11v-2H7v-4h4z"],
    ["#4e8d1f", "M13 12h6v2h2v4h-2v2h-6v-2h-2v-4h2z"],
    ["#8fdb70", "M14 13h4v2h1v2h-1v2h-4v-2h-1v-2h1z"],
    ["#08110e", "M15 14h2v4h-2zM14 15h4v2h-4z"],
    ["#eef6e8", "M13 13h2v2h-2z"],
    ["#ffda84", "M15 4h2v3h-2zM7 6h2v2H7zm16 0h2v2h-2zM15 25h2v3h-2z"],
  ],
  history: [
    ["#091710", "M3 2h22v2h2v2h2v2h1v21h-2v1H4v-1H2V3h1z"],
    ["#2f5b3f", "M4 4h20v2h2v2h2v20H4z"],
    ["#4e8d1f", "M4 4h20v2H6v22H4z"],
    ["#0b1a12", "M9 4h12v9H9zm-2 13h18v11H7z"],
    ["#c7d6c9", "M10 4h10v8H10z"],
    ["#0b1a12", "M15 6h3v4h-3z"],
    ["#eef6e8", "M8 18h16v9H8z"],
    ["#8fdb70", "M8 18h16v2H8z"],
    ["#526657", "M10 22h12v1H10zm0 3h9v1h-9z"],
    ["#ffda84", "M24 25h2v2h-2z"],
  ],
  workshops: [
    ["#091710", "M18 3h6v2h2v2h2v6h-2v2h-4v2h-2v2h-2v2h-2v2h-2v2h-2v2H9v2H5v-2H3v-4h2v-2h2v-2h2v-2h2v-2h2v-2h2V9h2V5h1z"],
    ["#4e8d1f", "M19 5h4v2h2v4h-2v2h-4v2h-2v2h-2v2h-2v2h-2v2H9v2H6v-2H5v-2h2v-2h2v-2h2v-2h2v-2h2V9h2V7h2z"],
    ["#8fdb70", "M19 6h3v1h-2v2h2v2h-2v1h-2v2h-2v2h-2v2h-2v2H9v2H7v-1h2v-2h2v-2h2v-2h2v-2h2V9h1V7h1z"],
    ["#0c1a13", "M21 5h4v4h-2v2h-2V9h-2V7h2z"],
    ["#ffda84", "M6 23h2v2H6zM4 4h4v2h2v4H8v2H4v-2H2V6h2z"],
    ["#0c1a13", "M5 7h2v2H5z"],
  ],
  network: [
    ["#4e8d1f", "M15 11h2v6h-2zM7 16h18v2H7zm0 2h2v3H7zm16 0h2v3h-2z"],
    ["#091710", "M11 2h10v10H11zM2 20h10v10H2zm18 0h10v10H20z"],
    ["#326543", "M12 3h8v8h-8zM3 21h8v8H3zm18 0h8v8h-8z"],
    ["#b5ef80", "M12 3h8v1h-8zm0 7h8v1h-8zm0-6h1v6h-1zm7 0h1v6h-1zM3 21h8v1H3zm0 7h8v1H3zm0-6h1v6H3zm7 0h1v6h-1zm11-1h8v1h-8zm0 7h8v1h-8zm0-6h1v6h-1zm7 0h1v6h-1z"],
    ["#0c1a13", "M14 5h4v4h-4zM5 23h4v4H5zm18 0h4v4h-4z"],
    ["#ffda84", "M15 6h2v2h-2zM6 24h2v2H6zm18 0h2v2h-2z"],
  ],
  academics: [
    ["#091710", "M1 5h13v2h4V5h13v22H18v2h-4v-2H1z"],
    ["#326543", "M2 6h12v2h4V6h12v20H18v2h-4v-2H2z"],
    ["#eef6e8", "M4 8h10v16H4zm14 0h10v16H18z"],
    ["#b5ef80", "M4 8h10v2H4zm14 0h10v2H18z"],
    ["#526657", "M6 12h6v1H6zm0 3h6v1H6zm0 3h6v1H6zm0 3h4v1H6zm14-9h6v1h-6zm0 3h6v1h-6zm0 3h6v1h-6zm0 3h4v1h-4z"],
    ["#0c1a13", "M15 8h2v17h-2z"],
    ["#ffda84", "M15 2h2v15h-2zm-1 15h4v3h-1v-1h-2v1h-1z"],
  ],
  assembly: [
    ["#091710", "M3 2h5v28H3zm5 2h19v2h3v10h-3v2H8z"],
    ["#326543", "M9 6h17v10H9z"],
    ["#8fdb70", "M9 6h17v2H9zM9 14h17v2H9z"],
    ["#c7d6c9", "M4 4h3v24H4z"],
    ["#ffda84", "M4 2h3v2H4zm12 6h3v2h2v2h-2v2h-3v-2h-2v-2h2z"],
    ["#eef6e8", "M17 9h1v2h-1z"],
  ],
  seminars: [
    ["#091710", "M2 3h28v19H18v4h5v3H9v-3h5v-4H2z"],
    ["#326543", "M3 4h26v17H3zm12 17h2v5h-2zm-5 5h12v2H10z"],
    ["#0c1a13", "M5 6h22v13H5z"],
    ["#4e8d1f", "M8 12h3v5H8zm5-3h3v8h-3zm5 2h3v6h-3zm5-4h3v10h-3z"],
    ["#b5ef80", "M8 12h3v1H8zm5-3h3v1h-3zm5 2h3v1h-3zm5-4h3v1h-3z"],
    ["#ffda84", "M25 2h4v4h-4z"],
  ],
  materials: [
    ["#091710", "M4 2h17v2h2v2h2v2h1v22H4z"],
    ["#eef6e8", "M6 4h14v5h4v19H6z"],
    ["#b5ef80", "M6 4h14v3H6z"],
    ["#c7d6c9", "M20 4h2v2h2v2h-4z"],
    ["#526657", "M9 11h12v2H9zm0 4h12v2H9zm0 4h10v2H9zm0 4h8v2H9z"],
    ["#ffda84", "M23 1h5v5h-5z"],
  ],
  department: [
    ["#091710", "M13 2h6v2h4v2h4v2h3v21h1v2H1v-2h1V8h3V6h4V4h4z"],
    ["#dce5e2", "M3 9h26v20H3z"],
    ["#f4f8f7", "M6 8v-1h4V5h4V3h4v2h4v2h4v1z"],
    ["#326543", "M2 29h28v2H2zM3 9h26v2H3z"],
    ["#0c1a13", "M6 14h4v11H6zm8 0h4v11h-4zm8 0h4v11h-4z"],
    ["#ffda84", "M15 0h2v2h-2zM6 25h4v4H6zm8 0h4v4h-4zm8 0h4v4h-4z"],
  ],
  icpep: [
    ["#091710", "M9 2h14v2h4v4h2v12h-2v5h-4v3h-4v2h-6v-2H9v-3H5v-5H3V8h2V4h4z"],
    ["#326543", "M10 4h12v2h3v3h2v10h-2v4h-3v3h-3v2h-6v-2h-3v-3H7v-4H5V9h2V6h3z"],
    ["#0c1a13", "M11 7h10v2h2v3h1v6h-1v3h-2v2H11v-2H9v-3H8v-6h1V9h2z"],
    ["#ffda84", "M15 8h4v5h3v2h-2v2h-2v4h-2v2h-2v-5h-3v-2h2v-2h2z"],
    ["#fff5c9", "M15 9h2v4h-2z"],
  ],
  partnerships: [
    ["#091710", "M2 9h10v2h2v10h-2v2H2zm18 0h10v14H20v-2h-2V11h2z"],
    ["#326543", "M4 11h6v10H4zm18 0h6v10h-6z"],
    ["#8fdb70", "M4 11h6v2H4zm18 0h6v2h-6z"],
    ["#091710", "M10 13h12v6H10z"],
    ["#ffda84", "M11 14h10v4H11z"],
    ["#fff5c9", "M13 15h6v1h-6z"],
  ],
  credits: [
    ["#091710", "M8 3h16v3h4v7h-3v3h-4v3h-3v4h4v3h2v4H8v-4h2v-3h4v-4h-3v-3H7v-3H4V6h4z"],
    ["#ffda84", "M10 5h12v10h-2v2h-2v2h-4v-2h-2v-2h-2zM6 7h2v5H6zm18 0h2v5h-2zm-10 14h4v5h-4zm-4 5h12v2H10z"],
    ["#b8872a", "M19 6h2v8h-2zm-5 15h4v2h-4zm-4 6h12v1H10z"],
    ["#fff5c9", "M11 6h3v5h-3zm2-5h2v2h-2zm-1 2h4v1h-4z"],
  ],
} as const satisfies Record<ArchiveGlyphKind, readonly (readonly [string, string])[]>;

export function ArchiveGlyph({ kind, className }: { kind: ArchiveGlyphKind; className?: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 32 32" shapeRendering="crispEdges" focusable="false">
      {glyphs[kind].map(([fill, d]) => <path key={d} fill={fill} fillRule="evenodd" d={d} />)}
    </svg>
  );
}
