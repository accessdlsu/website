"use client";

const ink = "#292841";

/** West plaza shops, drawn in PlazaMap viewBox coordinates (cafe x20, library x118, baseline y118). */
export function WestShops({ dark }: { dark: boolean }) {
  const glass = dark ? "#ffd675" : "#587f92";
  const room = dark ? "#c9832f" : "#38606e";
  const glow = dark ? "#ffca50" : undefined;
  const shade = dark ? "#3a2f45" : "#483551";
  return <g fontFamily="monospace" textAnchor="middle" fill={ink} shapeRendering="crispEdges">
    {/* CAFE */}
    <g transform="translate(20 43)">
      <path fill={shade} opacity=".34" d="M-2 70h88l8 10H4Z"/>
      {/* upper storey */}
      <path fill="#ffe5ae" stroke={ink} strokeWidth="2" d="M4-14h78v42H4Z"/>
      <path fill="#eac78e" d="M4-14h7v42H4ZM68-14h14v42H68Z"/>
      <path stroke="#d9b47f" d="M11 2h8m46 0h10M11 14h8m46 0h10M11 26h8m46 0h10"/>
      {[14,56].map(x => <g key={x}>
        <rect x={x} y={-4} width="16" height="18" fill={glass} stroke={ink} strokeWidth="2"/>
        <path fill={room} d={`${x+2}-2h12v14H${x+2}Z`}/>
        <path fill="#2f4d4c" d={`${x+8}-2v14m-6-14v14m6-7h6m-12 0h6`}/>
        <path fill="#fff3c6" opacity={dark ? .95 : .5} d={`${x+3}8h4v4h-4Z`}/>
        <path stroke={ink} strokeWidth="2" d={`M${x}-4h16M${x+8}-4v18`}/>
        <path fill="#d45443" stroke={ink} strokeWidth="2" d={`M${x-2}14h20v4h-20Z`}/>
        {[0,1,2].map(k => <path key={k} fill={["#ff7663","#ffca52","#9effaf"][k]} d={`M${x+2+k*6}11h3v3h-3Z`}/>)}
      </g>)}
      {/* tiled roof */}
      <path fill="#d45443" stroke={ink} strokeWidth="2" d="M-3-8 10-30H76L89-8Z"/>
      {rangeTiles(9, -30).map((t,i) => <path key={i} stroke={i%2 ? "#ff9670" : "#b83f36"} d={t}/>)}
      <path fill="#763e40" stroke={ink} strokeWidth="2" d="M60-28v12h12v-12Z"/>
      <path fill="#a85450" d="M58-30h16v3H58Z"/>
      <path fill="#fff" opacity=".55" d="M64-28h3v3h-3Z"/>
      {/* storefront */}
      <path fill="#ffe5ae" stroke={ink} strokeWidth="2" d="M4 28h78v47H4Z"/>
      <path fill="#eac78e" d="M4 28h5v47H4ZM73 28h9v47h-9Z"/>
      <rect x="10" y="42" width="22" height="22" fill={glass} stroke={ink} strokeWidth="2"/>
      <path fill={room} d="M12 44h18v18H12Z"/>
      <path fill="#8a4a2f" d="M12 50h18v2H12Zm0 7h18v2H12Z"/>
      <path fill={dark ? "#ffdf8a" : "#9fc4c4"} d="M14 45h4v4h-4Zm7 0h4v4h-4Z"/>
      <path stroke={ink} strokeWidth="2" d="M10 53h22M21 42v22"/>
      <path stroke={ink} strokeWidth="3" d="M8 64h26"/>
      <rect x="36" y="44" width="16" height="31" fill="#8a4a2f" stroke={ink} strokeWidth="2"/>
      <rect x="39" y="48" width="10" height="12" fill={glass} stroke={ink} strokeWidth="2"/>
      <path stroke={ink} d="M44 48v12m-5-6h10"/>
      <rect x="47" y="62" width="3" height="3" fill="#ffe564"/>
      <rect x="56" y="42" width="20" height="22" fill={glass} stroke={ink} strokeWidth="2"/>
      <path fill={room} d="M58 44h16v18H58Z"/>
      <path fill="#fff3c6" d="M60 56h5v6h-5Zm9-8h4v5h-4Z"/>
      <path stroke={ink} strokeWidth="2" d="M66 42v22M56 53h20"/>
      <path stroke={ink} strokeWidth="3" d="M54 64h24"/>
      {/* awning + CAFE sign */}
      <path fill="#fff4cf" stroke={ink} strokeWidth="2" d="M-2 24h86l4 10H-2Z"/>
      {Array.from({length:10},(_,i)=>i).map(i => <path key={i} fill={i%2?"#d45443":"#fff4cf"} d={`M${-2+i*9}24h9v10h-9Z`}/>)}
      <path fill="#d45443" stroke={ink} strokeWidth="2" d="M-2 34h90v3l-3 4H1Z"/>
      <rect x="30" y="37" width="26" height="10" fill="#fff3c9" stroke={ink} strokeWidth="2"/>
      <text x="43" y="45" fontSize="8" fontWeight="700">CAFE</text>
      {/* hanging mug */}
      <path stroke={ink} strokeWidth="2" d="M70 34v6m4-6v6M66 40h12"/>
      <path fill="#fff3c9" stroke={ink} strokeWidth="2" d="M66 40h12v11H66Z"/>
      <path fill="#8a4a2f" d="M69 43h5v5h-5Zm5 1h2v3h-2Z"/>
      <path stroke={ink} d="M71 42v-2m3 2v-2" opacity={dark?1:.55}/>
      {/* steps + outdoor details */}
      <path fill="#f2cf94" stroke={ink} strokeWidth="2" d="M33 75h22v3H33Zm-3 3h28v2H30Z"/>
      <path fill="#763e40" stroke={ink} strokeWidth="2" d="M4 68h7v7H4Z"/>
      {[0,1,2,3].map(k => <path key={k} fill={["#ff7663","#ffca52","#9effaf","#fff3c9"][k]} d={`M${5+(k%2)*3}${66-(k>>1)*3}h2v2h-2Z`}/>)}
      <g transform="translate(9 62)">
        <path stroke={ink} strokeWidth="2" d="M0 0h8m-6 0v12m4-12v12"/>
        <path fill="#fff3c9" stroke={ink} strokeWidth="2" d="M0 6h8v8H0Z"/>
      </g>
      <g transform="translate(68 58)">
        <path fill="#4b3b4f" stroke={ink} strokeWidth="2" d="M0 0h12v14H0Z"/>
        <path stroke="#ffe5ae" d="M2 4h8M2 7h6M2 10h7"/>
      </g>
      <path stroke={ink} strokeWidth="2" d="M6 75h4"/>
    </g>
    {/* LIBRARY */}
    <g transform="translate(118 43)">
      <path fill={shade} opacity=".34" d="M-2 70h88l8 10H4Z"/>
      {/* clocktower */}
      <path fill="#ffcc84" stroke={ink} strokeWidth="2" d="M33-24h20v16H33Z"/>
      <path fill="#e3a967" d="M33-24h4v16h-4Z"/>
      <circle cx="43" cy="-16" r="6.5" fill="#fff3cd" stroke={ink} strokeWidth="2"/>
      <path stroke={ink} strokeWidth="2" d="M43-16v-4m0 4h3"/>
      <path fill="#247466" stroke={ink} strokeWidth="2" d="M29-24 43-31 57-24Z"/>
      <path stroke="#51b28a" strokeWidth="2" d="M33-25h20"/>
      
      {dark && <><circle cx="43" cy="-16" r="10" fill={glow} opacity=".25"/><rect x="41" y="-18" width="4" height="4" fill="#ffdf8a"/></>}
      {/* upper storey + roof */}
      <path fill="#247466" stroke={ink} strokeWidth="2" d="M-3-10 8-26h70l11 16Z"/>
      {rangeTiles(9, -26).map((t,i) => <path key={i} stroke={i%2 ? "#51b28a" : "#1b5b52"} d={t}/>)}
      <path fill="#ffcc84" stroke={ink} strokeWidth="2" d="M4-10h78v38H4Z"/>
      <path fill="#e3a967" d="M4-10h7v38H4ZM68-10h14v38H68Z"/>
      {[14,56].map(x => <g key={x}>
        <path fill={glass} stroke={ink} strokeWidth="2" d={`M${x}0h16v16H${x}Zm2-6h12v6H${x+2}Z`}/>
        <path fill={room} d={`M${x+3}-4h10v18h-10Z`}/>
        <path fill={dark?"#ffdf8a":"#9fc4c4"} d={`M${x+4}-2h3v4h-3Zm5 0h3v4h-3Z`}/>
        <path fill="#8a4a2f" d={`M${x+3}6h10v2h-10Z`}/>
        <path stroke={ink} strokeWidth="2" d={`M${x+8}0v16M${x}8h16`}/>
        <path fill="#51b28a" stroke={ink} strokeWidth="2" d={`M${x-2}16h20v4h-20Z`}/>
      </g>)}
      {/* lower storefront */}
      <path fill="#ffcc84" stroke={ink} strokeWidth="2" d="M4 28h78v47H4Z"/>
      <path fill="#e3a967" d="M4 28h5v47H4ZM73 28h9v47h-9Z"/>
      <path stroke="#cf9a5e" d="M11 34h8m46 0h10M11 46h8m46 0h10M11 58h8m46 0h10M11 70h8m46 0h10"/>
      <rect x="18" y="18" width="50" height="11" fill="#fff3c9" stroke={ink} strokeWidth="2"/>
      <text x="43" y="26.5" fontSize="8" fontWeight="700">LIBRARY</text>
      {[10,60].map(x => <g key={x}>
        <path fill={glass} stroke={ink} strokeWidth="2" d={`M${x}32h16v22H${x}Zm2-5h12v5H${x+2}Z`}/>
        <path fill={room} d={`M${x+2}29h12v23h-12Z`}/>
        <path fill="#8a4a2f" d={`M${x+2}36h12v2h-12Zm0 7h12v2h-12Z`}/>
        {[0,1,2,3].map(k => <path key={k} fill={["#d45443","#51b28a","#ffca52","#fff3c9"][k]} d={`M${x+3+k*3}${33+(k%2)*2}h2v${5-(k%2)*2}h-2Z`}/>)}
        <path stroke={ink} strokeWidth="2" d={`M${x+8}32v22M${x}43h16`}/>
        <path stroke={ink} strokeWidth="3" d={`M${x-2}54h20`}/>
      </g>)}
      {/* entrance */}
      <path fill="#8a4a2f" stroke={ink} strokeWidth="2" d="M35 30h16v45H35Z"/>
      <path fill="#ffcc84" stroke={ink} strokeWidth="2" d="M38 34h10v41H38Z"/>
      <path fill={glass} stroke={ink} strokeWidth="2" d="M40 37h6v10h-6Z"/>
      <path stroke={ink} d="M43 37v10m-3-5h6"/>
      <path fill="#ffe564" d="M45 54h2v3h-2Z"/>
      <path fill="#51b28a" stroke={ink} strokeWidth="2" d="M32 30h3v45h-3Zm16 0h3v45h-3Z"/>
      <path fill="#f2cf94" stroke={ink} strokeWidth="2" d="M31 75h24v3H31Zm-3 3h30v2H28Z"/>
      <path fill="#247466" stroke={ink} strokeWidth="2" d="M33 28h20v3H33Z"/>
      {/* book return + bench + lamp */}
      <path fill="#247466" stroke={ink} strokeWidth="2" d="M4 56h12v12H4Z"/>
      <path fill="#ffcc84" d="M6 60h8v3H6Z"/>
      <path stroke={ink} d="M6 60h8"/>
      <g transform="translate(63 60)">
        <path fill="#8a4a2f" stroke={ink} strokeWidth="2" d="M0 0h16v4H0Zm0 4h16v3H0Z"/>
        <path stroke={ink} strokeWidth="2" d="M2 7v6m12-6v6"/>
        <path fill="#d45443" d="M3 0h3v4H3Z"/>
      </g>
      <g transform="translate(0 48)">
        <path stroke={ink} strokeWidth="2" d="M0 27V8m-3 19h6M-3 8h6"/>
        <rect x="-3" y="2" width="6" height="7" fill="#ffeb94" stroke={ink} strokeWidth="2"/>
        {dark && <circle cy="5" r="10" fill={glow} opacity=".25"/>}
      </g>
      <path fill="#d45443" d="M78 40h4v4h-4Zm2 4h2v10h-2Z"/>
    </g>
  </g>;
}

/** Stepped tile rows for a gabled pixel roof, top at `y`. */
function rangeTiles(n: number, y: number) {
  return Array.from({length:n},(_,i)=>{const x=Math.round(9-i*1.5);return `M${x} ${y+i*2}h${68+i*3}`;});
}
