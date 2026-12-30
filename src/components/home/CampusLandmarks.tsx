export function CampusDetails({ id }: { id: string }) {
  return (
    <>
      <g id={id+"leaf"}>
        <path fill="#103d36" d="M0 9h3V5h4V2h6V0h8v3h5v4h4v4h3v7h-4v3H17v-2H6v-3H0z"/>
        <path fill="#327548" d="M0 9h3V5h4V2h6V0h8v3h5v4h4v4h-5v3h-5v-3h-7v4H9v-2H0z"/>
        <path fill="#88b746" d="M0 9h3V5h4V2h6V0h8v3h-4v2h-7v3H6v3H0zM19 7h5v2h-5zM14 9h2v2h-2z"/>
        <path fill="#f6d769" d="M4 5h3v2H4zM8 2h5v2H8zM13 0h6v1h-6z"/>
      </g>
      <g id={id+"bay"}>
        <path fill="#e3eae7" d="M0 0h12v42H0z"/>
        {/* 3rd floor dark rectangular window */}
        <path fill="#b8c6c2" d="M0 0h12v2H0z"/>
        <path fill="#1b2d2b" d="M2 3h8v7H2z"/>
        <path fill="#2d4743" d="M3 4h6v2H3z"/>
        <path fill="#f5f8f7" d="M0 10h12v2H0z"/>
        {/* 2nd floor recessed window + white balustrade */}
        <path fill="#1b2d2b" d="M2 13h8v9H2z"/>
        <path fill="#35524d" d="M3 14h6v4H3z"/>
        <path fill="#dce5e2" d="M2 20h8v1H2zM2 22h1v1H2zm2 0h1v1H4zm2 0h1v1H6zm2 0h1v1H8z"/>
        <path fill="#f5f8f7" d="M0 23h12v2H0z"/>
        {/* Ground floor arched colonnade opening */}
        <path fill="#132220" d="M2 41V30h1v-2h2v-1h2v1h2v2h1v11z"/>
        <path fill="#2d4743" d="M3 31h6v2H3z"/>
        <path fill="#f2f6f5" d="M0 2h1v40H0zM11 2h1v40h-1z"/>
        <path fill="#c4d1cd" d="M0 40h12v2H0z"/>
      </g>
    </>
  );
}

function YuchengcoHall({ courtyard }: { courtyard: boolean }) {
  return (
    <g aria-hidden="true" transform={courtyard ? "translate(48 18) scale(.9)" : "translate(105 34) scale(.4 .7)"}>
      {/* Tall solid white attic story with two raised flanking roof blocks */}
      <path fill="#d2d9d6" d="M2 80V4h6V0h22v4h8v3h24V4h8V0h22v4h6v76z"/>
      <path fill="#fffbee" d="M8 1h22v3H8zm62 0h22v3H70zM2 5h36v5H2zm60 0h36v5H62z"/>
      <path fill="#84928e" d="M1 4h37v1H1zm61 0h37v1H62zM1 10h98v1H1z"/>
      {/* Subtle blind rectangular recessed panels on the attic story */}
      {[4, 15, 26, 65, 76, 87].map(x => (
        <g key={x} transform={`translate(${x} 7)`}>
          <path fill="#9ca8a6" d="M1 0h7v1H1zM0 6h9v10H0z"/>
          <path fill="#e9ebe3" d="M1 7h8v9H1z"/>
        </g>
      ))}
      {/* Main lower building mass */}
      <path fill="#eeeee5" d="M1 26h98v54H1z"/>
      <path fill="#a6b1b0" d="M0 25h100v5H0zm2 8h96v2H2z"/>
      <path fill="#faf8e9" d="M0 24h100v2H0z"/>
      {/* Deeply shaded recessed central portico */}
      <path fill="#889692" d="M29 26h42v48H29z"/>
      <path fill="#536261" d="M29 26h42v9H29z"/>
      <path fill="#697976" d="M30 35h40v4H30z"/>
      {/* Flanking teal-blue window bays + vertical pilasters */}
      {[2, 12, 22, 74, 84, 94].map(x => (
        <g key={x} transform={`translate(${x} 35)`}>
          <path fill="#b7c3bf" d="M0 0h4v39H0z"/>
          <path fill="#fffdf1" d="M0 1h3v37H0zM-1 0h6v2h-6z"/>
        </g>
      ))}
      {[44, 54, 64].map(y => (
        <g key={y}>
          {/* Flanking bay windows and recessed portico windows */}
          {[6, 16, 25, 35, 47, 59, 69, 78, 88].map(x => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path fill="#30494f" d="M0 0h6v6H0z"/>
              <path fill="#88a9ac" d="M1 1h2v2H1zm3 0h1v2H4zM1 4h2v1H1zm3 0h1v1H4z"/>
              {/* Subtle white sills */}
              <path fill="#fffbea" d="M-1 6h8v1h-8z"/>
            </g>
          ))}
        </g>
      ))}
      {/* 4 bold tall white Corinthian columns */}
      {[32, 44, 56, 68].map(x => (
        <g key={x} transform={`translate(${x} 28)`}>
          <path fill="#657572" d="M-2 1h6v44h-6z"/>
          <path fill="#d5ddd8" d="M-2 4h4v38h-4zM-4 0h8v3H3v2h-6V3h-1zM-3 42h6v2h1v6h-8v-6h1z"/>
          <path fill="#fffef3" d="M-2 5h3v37h-3zM-4 0h8v1h-8zm1 2h2v2h-2zm4 0h2v2H1zM-3 42h6v1h-6zm-1 2h8v1h-8z"/>
        </g>
      ))}
      {/* Prominent central projecting triangular pediment & dentil cornice */}
      <path fill="#586866" d="M26 19 50 7 74 19 72 28H28z"/>
      <path fill="#faf9ee" d="M26 18 50 6 74 18v2H26z"/>
      <path fill="#8d9997" d="M30 18 50 8 70 18z"/>
      <path fill="#e5e8df" d="M35 17 50 10 65 17zM28 22h44v5H28z"/>
      {Array.from({ length: 15 }, (_, i) => <rect key={i} x={28+i*3} y="20" width="2" height="1" fill="#cbd3cd"/>)}
      {courtyard && <text x="50" y="25.7" textAnchor="middle" fontSize="2.5" fontWeight="bold" textLength="41" lengthAdjust="spacingAndGlyphs" fill="#344943">DON ENRIQUE T. YUCHENGCO HALL</text>}
    </g>
  );
}

export function CampusLandmarks({ id, courtyard = false }: { id: string; courtyard?: boolean }) {
  return (
    <>
      {/* Background DLSU landmarks: Yuchengco Hall, Skybridge, and Henry Sy Sr. Hall */}
      <g transform={courtyard ? "translate(119 0) scale(.83 1)" : undefined} data-rear-campus="">
        {/* Don Enrique T. Yuchengco Hall */}
        <YuchengcoHall courtyard={courtyard} />
        {/* Skybridge between Yuchengco and Henry Sy Sr. Hall */}
        <g transform={courtyard ? "translate(-96 0) scale(1.6 1)" : undefined}>
          <path fill="#c8d5d1" d="M146 54h14v5h-14z"/>
          <path fill="#8aa39d" d="M146 55h14v2h-14z"/>
          <path fill="#f2f6f5" d="M146 54h14v1h-14z"/>
        </g>
        {/* Henry Sy, Sr. Hall (right-of-center, sweeping diagonal louver fins) */}
        <g aria-hidden="true" transform={courtyard ? "translate(-112 -14) scale(1.7 1.16)" : undefined}>
          {/* Outer concrete/metal frame */}
          <path fill="#c8d4d2" d="M160 14h56v80h-56z"/>
          <path fill="#8ea19d" d="M160 14h5v80h-5z"/>
          {/* Dark blue-grey glass curtain wall */}
          <path fill="#2b434d" d="M165 16h50v64h-50z"/>
          {/* Subtle reflective glass bands + dark recessed floors */}
          <path fill="#3e5d68" d="M165 16h50v10h-50zm0 16h50v8h-50zm0 18h50v12h-50zm0 18h50v10h-50z"/>
          <path fill="#1b2d34" d="M165 26h50v4h-50zm0 18h50v4h-50zm0 20h50v3h-50z"/>
          {/* Vertical curtain-wall mullions */}
          <defs>
            <pattern id={id+"panes"} width="3" height="4" patternUnits="userSpaceOnUse">
              <path d="M0 4V0H3" fill="none" stroke="#142c3a" strokeWidth=".7"/>
            </pattern>
            <clipPath id={id+"facade"}><rect x="161" y="14" width="55" height="66"/></clipPath>
          </defs>
          <rect x="165" y="16" width="50" height="64" fill={`url(#${id}panes)`}/>
          {/* Steeply sweeping diagonal silver-white louver fins (bottom-left to top-right) */}
          <g clipPath={`url(#${id}facade)`} fill="none" shapeRendering="geometricPrecision">
            {Array.from({ length: 48 }, (_, i) => {
              const y = 15 + i * 2.6;
              const curve = `M160 ${y} C184 ${y-3} 193 ${y-10} 217 ${y-60}`;
              return (
                <g key={i}>
                  <path d={curve} stroke="#142739" strokeWidth="1.35" transform="translate(0 .8)"/>
                  <path d={curve} stroke={i % 3 ? "#c6d2d4" : "#f6f8ee"} strokeWidth=".65"/>
                </g>
              );
            })}
          </g>
          {/* Trim fins cleanly to the right facade edge */}
          <path fill="#d6e2df" d="M215 14h2v66h-2z"/>
          <path fill="#a3b5b0" d="M216 14h1v80h-1z"/>
          {/* Mint-green signage band along the lower edge of the glass facade */}
          <path fill="#1a3d33" d="M165 76h50v4h-50z"/>
          <text x="190" y="79" textAnchor="middle" fontSize="2.5" fontWeight="bold" fill="#a7e6c7"
            textLength="47" lengthAdjust="spacingAndGlyphs">DE LA SALLE UNIVERSITY HENRY SY SR. HALL</text>
          {/* Circular DLSU green-and-white seal at top-left corner */}
          <path fill="#eef6f2" d="M169 19h4v1h1v4h-1v1h-4v-1h-1v-4h1z"/>
          <path fill="#2e7d47" d="M170 20h2v1h1v2h-1v1h-2v-1h-1v-2h1z"/>
          <path fill="#eef6f2" d="M171 21h1v2h-1z"/>
          {/* Cantilevered soffit shadow + 4 thick white cylindrical pilotis */}
          <path fill="#4e5954" d="M165 80h50v4h-50z"/>
          <path fill="#c9b89e" d="M165 84h50v10h-50z"/>
          {[169, 181, 194, 206].map(x => (
            <g key={`hs-col-${x}`}>
              <path fill="#b7c6c2" d={`M${x} 80h5v14h-5z`}/>
              <path fill="#f2f6f5" d={`M${x + 1} 80h3v14h-3z`}/>
            </g>
          ))}
        </g>
      </g>
      {/* White neoclassical St. La Salle Hall with green hipped roof, twin wings, central pediment, and flags */}
      {/* Dark green hipped roof peeking above the wing parapets */}
      <path fill="#245c3c" d="M66 89h160v5H66z"/>
      <path fill="#347a4e" d="M68 89h156v2H68z"/>
      {/* Roof & top cornice of wings */}
      <path fill="#9fb0ac" d="M62 93h168v3H62z"/>
      <path fill="#f4f8f7" d="M60 96h172v2H60z"/>
      <path fill="#c2cfcc" d="M62 98h168v1H62z"/>
      {/* Left wing (4 bays) and right wing (4 bays) */}
      {[63, 75, 87, 99, 179, 191, 203, 215].map(x => (
        <use key={x} href={`#${id}bay`} x={x} y="99"/>
      ))}
      {/* Continuous horizontal white cornices across both wings */}
      <path fill="#f7faf9" d="M61 109h170v2H61zM61 122h170v2H61zM61 140h170v2H61z"/>
      <path fill="#9fb0ac" d="M61 142h170v2H61z"/>
      {/* Slightly taller central pavilion */}
      <path fill="#9fb0ac" d="M111 86h68v3h-68z"/>
      <path fill="#f2f6f5" d="M111 89h68v53h-68z"/>
      <path fill="#c5d2cf" d="M111 89h2v53h-2zM177 89h2v53h-2z"/>
      {/* Triangular neoclassical pediment + apex finial */}
      <path fill="#c9d5d2" d="M144 76h2v4h-2z"/>
      <path fill="#f7faf9" d="M116 93v-2h5v-2h6v-2h6v-2h6v-2h4v-2h4v2h4v2h6v2h6v2h6v2h5v2z"/>
      <path fill="#b7c6c2" d="M122 92v-1h5v-2h6v-2h6v-2h4v-1h4v1h4v2h6v2h6v2h5v1z"/>
      <path fill="#7c8f8b" d="M135 88h20v1h-20zm4-2h12v1h-12z"/>
      <path fill="#f7faf9" d="M114 93h62v3h-62z"/>
      <path fill="#9fb0ac" d="M115 96h60v1h-60z"/>
      {courtyard && <text x="145" y="95.6" textAnchor="middle" fill="#293932" fontFamily="serif" fontWeight="bold" fontSize="2.8" letterSpacing=".35">DE LA SALLE UNIVERSITY</text>}
      {/* 2 small arched flanking windows on upper central pavilion */}
      <path fill="#9fb0ac" d="M116 110h5v8h-5zm53 0h5v8h-5z"/>
      <path fill="#dce5e2" d="M117 111h3v6h-3zm53 0h3v6h-3z"/>
      {/* Recessed upper portico wall + 4 tall white columns */}
      <path fill="#d3ddda" d="M124 98h42v25h-42z"/>
      <path fill="#9eb0ac" d="M127 101h8v7h-8zm12 0h10v7h-10zm14 0h8v7h-8z"/>
      <path fill="#c5d2cf" d="M127 112h8v9h-8zm12 0h10v9h-10zm14 0h8v9h-8z"/>
      <path fill="#e3eae7" d="M128 113h6v7h-6zm12 0h8v7h-8zm14 0h6v7h-6z"/>
      {[123, 136, 150, 163].map(x => (
        <g key={x} transform={`translate(${x} 97)`}>
          <path fill="#b7c6c2" d="M0 0h4v2h-1v22h1v2H0v-2h1V2H0z"/>
          <path fill="#f7faf9" d="M0 0h4v1H0zM1 2h2v22H1zM0 24h4v1H0z"/>
        </g>
      ))}
      {/* Two vertical hanging Philippine flag banners flanking the center bay */}
      {[127, 154].map(x => (
        <g key={`ph-${x}`} transform={courtyard ? `translate(${x - 1} 98) scale(1.25 1.05)` : `translate(${x} 99)`}>
          {/* Left blue vertical half & right red vertical half */}
          <path fill="#1c45a6" d="M0 0h4v22H0z"/>
          <path fill="#d62839" d="M4 0h4v22H4z"/>
          {/* White top triangle */}
          <path fill="#f8fafc" d="M0 0h8v2H0zm1 2h6v2H1zm1 2h4v2H2zm1 2h2v1H3z"/>
          {/* Golden sun & corner stars */}
          <path fill="#ffd23f" d="M3 1h2v3H3zM2 2h4v1H2zM1 0h1v1H1zm6 0h1v1H7z"/>
          {/* Subtle bottom shadow */}
          <path fill="#0f2338" d="M0 21h4v1H0z"/>
          <path fill="#8a1824" d="M4 21h4v1H4z"/>
        </g>
      ))}
      <path fill="#f7faf9" d="M111 122h68v2h-68z"/>
      {/* Ground floor 3 central arched entrance doors */}
      <path fill="#132220" d="M127 141v-11h1v-2h2v-1h4v1h2v2h1v11zm13 0v-11h1v-2h2v-1h4v1h2v2h1v11zm13 0v-11h1v-2h2v-1h4v1h2v2h1v11z"/>
      <path fill="#eef4f2" d="M129 133h6v8h-6zm13 0h6v8h-6zm13 0h6v8h-6z"/>
      <path fill="#8fa09c" d="M132 133h1v8h-1zm13 0h1v8h-1zm13 0h1v8h-1z"/>
      {/* Two small decorative palms flanking the central entrance */}
      <g transform="translate(115 131)">
        <path fill="#132e22" d="M3 8h4v3H3z"/>
        <path fill="#2d6338" d="M1 4h2v2h2v1h2V6h2V4h2v2H9v2H1zM3 1h2v3H3zm4 0h2v3H7z"/>
        <path fill="#5d9946" d="M4 2h1v3H4zm3 0h1v3H7z"/>
      </g>
      <g transform="translate(164 131)">
        <path fill="#132e22" d="M3 8h4v3H3z"/>
        <path fill="#2d6338" d="M1 4h2v2h2v1h2V6h2V4h2v2H9v2H1zM3 1h2v3H3zm4 0h2v3H7z"/>
        <path fill="#5d9946" d="M4 2h1v3H4zm3 0h1v3H7z"/>
      </g>
      {!courtyard && (
        <>
          {/* Flagpole + green ACCESS/DLSU flag */}
          <path fill="#246345" d="M144 58h1v18h-1zM145 58h10v2h6v7h-7v-2h-9z"/>
          <path fill="#fff6c3" d="M149 60h2v1h2v2h-5v-2h1z"/>
        </>
      )}
      {!courtyard && <>
        {/* Foreground green lawn + curved hedge + semi-circular walkway */}
        <path fill="#2a5735" d="M60 142h172v3H60z"/>
        <path fill="#6d9c38" d="M0 145h256v55H0z"/>
        <path fill="#84b546" d="M0 145h256v10H0z"/>
        {/* Semi-circular paved walkway/driveway framing the front lawn */}
        <path fill="#c7bfb2" d="M96 168h98v3H96zm10-3h78v3h-78zm10-3h58v3h-58z"/>
        <path fill="#b2a99c" d="M90 171h110v2H90z"/>
        <path fill="#d8d1c5" d="M100 167h90v1h-90z"/>
        {/* Circular Lasallian Star lawn emblem in perspective */}
        <path fill="#dce5e2" d="M122 149h46v2h10v2h8v3h4v4h-4v3h-8v2h-10v2h-46v-2h-10v-2h-8v-3h-4v-4h4v-3h8v-2h10z"/>
        <path fill="#eef4f2" d="M126 151h38v2h8v2h6v3h-6v3h-8v2h-38v-2h-8v-3h-6v-3h6v-2h8z"/>
        <path fill="#326543" d="M143 151h4v3h9v2h-6v2h4v3h-5v-2h-4v-1h-4v1h-5v2h-4v-3h4v-2h-6v-2h9z"/>
      </>}
    </>
  );
}
