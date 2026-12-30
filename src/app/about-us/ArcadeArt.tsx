function Terminal() {
  return (
    <>
      <path fill="#101326" d="M12 3h40v2h2v25h-3v2h4v3h3v5H6v-5h3v-3h4v-2h-3V5h2z"/>
      <path fill="#a69494" d="M12 5h40v23h-2v3H14v-3h-2z"/>
      <path fill="#fff1cb" d="M12 5h38v21H12z"/>
      <path fill="#ccba9e" d="M14 7h34v17H14z"/>
      <path fill="#102a34" d="M16 8h31v15H16z"/>
      <path fill="#1a4e49" d="M17 9h28v2H19v9h-2z"/>
      <path fill="#85ffad" d="M24 12h3v2h-3v1h-2v1h2v1h3v2h-3v-1h-2v-1h-2v-3h2v-1h2zM37 12h3v1h2v1h2v3h-2v1h-2v1h-3v-2h3v-1h2v-1h-2v-1h-3z"/>
      <path fill="#ffdc78" d="M32 11h2v4h-1v3h-1v3h-2v-4h1v-3h1z"/>
      <path fill="#514b5c" d="M16 27h12v2H16zm25 0h6v2h-6z"/>
      <path fill="#5ef884" d="M42 27h4v1h-4z"/>
      <path fill="#f7dba9" d="M12 32h40v2h3v2h1v2H8v-2h1v-2h3z"/>
      {[14,19,24,29,34,39,44,49].map(x => <rect key={x} fill="#796777" x={x} y="33" width="3" height="2"/>)}
      <path fill="#796777" d="M11 36h9v1h-9zm12 0h18v1H23zm21 0h9v1h-9z"/>
    </>
  );
}

function Meetup() {
  return (
    <>
      {[1,-1].map(side => (
        <g key={side} transform={`translate(32 0) scale(${side} 1)`}>
          <path fill="#101326" d="M2 39V29h3v-3h3v-3H6V13h3V9h12v2h4v4h2v12h-4v2h3v3h2v7z"/>
          <path fill={side === 1 ? "#ff9979" : "#61dacc"} d="M4 37v-7h4v-2h13v2h3v3h2v4z"/>
          <path fill="#fff6ce" d="M9 28h3v2h5v-2h3v3h-3v2h-5v-2H9z"/>
          <path fill={side === 1 ? "#c77b50" : "#ffc68a"} d="M8 16h12v4h3v3h-3v2h-3v3h-6v-3H8z"/>
          <path fill={side === 1 ? "#483551" : "#975033"} d="M8 14h3v-3h10v2h2v3h2v10h-4v-8h-5v-2h-5v2H8z"/>
          <path fill={side === 1 ? "#866695" : "#ef9860"} d="M12 12h7v1h-7zm8 2h2v2h-2z"/>
          <path fill="#19152a" d="M9 19h2v3H9zm6 0h2v3h-2z"/>
          <path fill="#fff4cd" d="M11 23h4v1h-4z"/>
        </g>
      ))}
      <path fill="#0c1730" d="M19 1h26v2h2v11h-3v2h-6v4h-3v-2h-3v-2H22v-2h-5V3h2z"/>
      <path fill="#c2f6ff" d="M20 3h24v9h-2v2h-6v2h-2v-2H22v-2h-2z"/>
      {[25,31,37].map(x => <rect key={x} x={x} y="7" width="3" height="3" fill="#244e82"/>)}
    </>
  );
}

function Study() {
  return (
    <>
      {[1,-1].map(side => (
        <g key={side} transform={`translate(32 0) scale(${side} 1)`}>
          <path fill="#151327" d="M0 21h5v-2h8v-2h10v3h4v17H10v2H4v2H0z"/>
          <path fill="#c95343" d="M0 24h25v11H9v2H3v2H0z"/>
          <path fill="#efb663" d="M0 23h6v-2h17v12H8v2H3v2H0z"/>
          <path fill="#fff0bd" d="M1 22h5v-2h7v-1h8v12H8v2H4v2H1z"/>
          <path fill="#b47e54" d="M5 24h5v-1h8v1h-7v1H5zm0 4h5v-1h8v1h-7v1H5z"/>
          <path fill="#ffe589" d="M15 8h5v2h-5zM13 4h2V2h2v4h-4z"/>
        </g>
      ))}
      <path fill="#b96231" d="M30 2h4v4h6v4h-2v2h-2v6h-3v-2h-2v2h-3v-6h-2v-2h-2V6h6z"/>
      <path fill="#ffdc53" d="M31 1h2v3h2v3h5v2h-3v2h-2v4h-2v-2h-2v2h-2v-4h-2V9h-3V7h5V4h2z"/>
      <path fill="#fffce2" d="M31 5h2v3h2v2h-2v2h-2v-2h-2V8h2z"/>
      <path fill="#359e80" d="M42 30h5v10h-1v-1h-3v1h-1z"/>
    </>
  );
}

const artwork = { workshops: Terminal, network: Meetup, academics: Study };

export function ArcadeArt({ kind }: { kind: keyof typeof artwork }) {
  const Scene = artwork[kind];
  return (
    <svg viewBox="0 0 64 44" aria-hidden="true" shapeRendering="crispEdges">
      <ellipse cx="32" cy="39" rx="28" ry="3" fill="#050416" opacity=".5"/>
      <Scene />
    </svg>
  );
}
