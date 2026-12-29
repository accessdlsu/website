import { useId } from "react";
import s from "./AntipodeTunnel.module.css";

export type WorldId = "japan" | "philippines" | "china" | "us" | "arctic";

export function WorldArt({ world }: { world: WorldId }) {
  const id = useId();

  if (world === "japan") {
    return (
      <svg className={s.world} viewBox="0 0 512 140" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
        <defs>
          <linearGradient id={id + "jp-sky"} x2="0" y2="1">
            <stop stopColor="#2e3f6e" />
            <stop offset=".32" stopColor="#7a6d9c" />
            <stop offset=".6" stopColor="#e89bb2" />
            <stop offset=".88" stopColor="#ffe1cc" />
          </linearGradient>
          <linearGradient id={id + "jp-sea"} x2="0" y2="1">
            <stop stopColor="#f2b8c6" />
            <stop offset=".35" stopColor="#5b7aa6" />
            <stop offset="1" stopColor="#1e3152" />
          </linearGradient>
          <g id={id + "jp-cloud"}>
            <path fill="#f7bdd0" d="M0 10h8V7h7V4h10V1h14v3h7v3h9v3h7v2H0z" />
            <path fill="#fff3ee" d="M4 9h54v2H4zM12 6h36v2H12zM22 3h16v2H22z" />
          </g>
        </defs>
        <rect width="512" height="140" fill={`url(#${id}jp-sky)`} />
        <rect y="104" width="512" height="36" fill={`url(#${id}jp-sea)`} />
        <path fill="#6d648c" d="M0 98h512v8H0z" />
        {/* Left wing: Tokyo Tower & Bamboo Grove */}
        <g transform="translate(0 0)">
          <use href={`#${id}jp-cloud`} x="22" y="26" opacity=".75" />
          {/* Distant bamboo ridge */}
          <path fill="#1e3d2b" d="M0 92h128v14H0z" />
          <path fill="#31613f" d="M8 52h3v44H8zm8 8h3v36h-3zm10-14h3v50h-3zm8 12h3v38h-3zm10-8h3v46h-3z" />
          <path fill="#6da35b" d="M4 50h10v3H4zm12 6h10v3H16zm8-12h12v3H24zm10 12h10v3H34z" />
          {/* Tokyo Tower */}
          <g transform="translate(68 18)">
            <path fill="#d4352a" d="M16 0h2v18h-2zM14 18h6v18h-6zm-3 18h12v22H11zm-4 22h20v20H7zm-4 20h28v8H3z" />
            <path fill="#fff6eb" d="M14 24h6v5h-6zm-3 22h12v6H11zm-4 22h20v5H7z" />
            <path fill="#ffda75" d="M16 0h2v3h-2zm-3 46h8v2h-8z" />
            <path fill="#3a1f24" d="M12 78h10v8H12z" />
          </g>
        </g>
        {/* Right wing: Machiya townhouses, glowing lanterns & sakura hill */}
        <g transform="translate(384 0)">
          <use href={`#${id}jp-cloud`} x="36" y="20" opacity=".75" />
          <path fill="#2d4c3b" d="M0 94h128v12H0z" />
          {/* Traditional Machiya townhouses */}
          <g transform="translate(12 66)">
            <path fill="#2e2a38" d="M0 10h42v6H0zm46 4h38v6H46z" />
            <path fill="#6b442b" d="M4 16h34v22H4zm46 4h30v18H50z" />
            <path fill="#ffda84" d="M8 22h6v8H8zm10 0h6v8h-6zm10 0h6v8h-6zm26 4h6v6h-6zm10 0h6v6h-6z" />
            <path fill="#e6392e" d="M16 16h4v5h-4zm48 4h4v5h-4z" />
          </g>
          {/* Right sakura hill */}
          <path fill="#c46284" d="M90 66h38v18H90z" />
          <path fill="#ff9cb8" d="M94 60h34v14H94z" />
          <path fill="#ffd9e6" d="M100 58h16v4h-16z" />
          <path fill="#402924" d="M108 78h5v24h-5z" />
        </g>
        <g transform="translate(128 0)">
        {/* Soft glowing sun */}
        <path fill="#fff2cf" d="M126 30h24v2h6v4h4v6h2v16h-2v6h-4v4h-6v2h-24v-2h-6v-4h-4v-6h-2V42h2v-6h4v-4h6z" />
        <path fill="#ffffff" opacity=".4" d="M132 34h12v2h4v4h2v12h-2v4h-4v2h-12v-2h-4v-4h-2V40h2v-4h4z" />
        <use href={`#${id}jp-cloud`} x="16" y="20" />
        <use href={`#${id}jp-cloud`} x="176" y="14" />
        <use href={`#${id}jp-cloud`} x="84" y="48" opacity=".65" />
        {/* Distant lavender hills */}
        <path fill="#6d648c" d="M0 98h256v14H0zM0 94h28v4H0zm38-4h32v8H38zm136 2h40v6h-40zm48-6h34v12h-34z" />
        {/* Shaded snow-capped Mt. Fuji */}
        <path fill="#3d5073" d="M72 104h132v-4h-6v-4h-6v-4h-6v-4h-5v-5h-5v-5h-5v-6h-5v-6h-4v-6h-4v-6h-3v-5h-16v5h-3v6h-4v6h-4v6h-5v6h-5v5h-5v5h-6v4h-6v4h-6v4h-6z" />
        <path fill="#5c7299" d="M138 45h8v5h3v6h4v6h4v6h5v6h5v5h5v5h6v4h6v4h6v4h6v4h-68z" />
        <path fill="#f2f7fc" d="M130 45h16v5h3v6h4v6h-5v-3h-4v4h-4v-4h-5v5h-4v-6h-4v3h-4v-3h-3v-6h4v-6h3z" />
        <path fill="#cddff2" d="M138 45h8v5h3v6h4v6h-5v-3h-4v4h-4v-4h-2z" />
        {/* Reflective water bay */}
        <rect y="104" width="256" height="36" fill={`url(#${id}jp-sea)`} />
        <path fill="#ffe8d6" opacity=".55" d="M118 109h38v1h-38zm-6 4h50v1h-50zm10 5h30v1h-30zm-8 5h42v1h-42z" />
        {/* Streaking Shinkansen bullet train across mid viaduct */}
        <path fill="#455670" d="M0 99h256v2H0z" />
        <g className={s.train}>
          <path fill="#eef5fc" d="M0 94h34v4H0zM34 96h5v2h-5z" />
          <path fill="#1d65c1" d="M0 96h35v1H0z" />
          <path fill="#ffe28a" d="M36 96h2v1h-2zM4 95h3v1H4zm5 0h3v1H9zm5 0h3v1h-3zm5 0h3v1h-3zm5 0h3v1h-3z" />
        </g>
        {/* Left island + 5-tier Pagoda */}
        <path fill="#1e362b" d="M0 100h74v10H0zM0 96h58v4H0z" />
        <path fill="#2d523e" d="M0 98h64v2H0z" />
        <g transform="translate(24 38)">
          {/* Spire */}
          <path fill="#ffd973" d="M15 0h2v10h-2zM14 4h4v1h-4zm0 3h4v1h-4z" />
          {/* 5 tiers */}
          {[
            [10, 10, 12, 8],
            [8, 19, 16, 8],
            [6, 28, 20, 9],
            [4, 38, 24, 9],
            [2, 48, 28, 11],
          ].map(([x, y, w, h], i) => (
            <g key={`pg-${i}`}>
              <path fill="#261f2b" d={`M${x - 3} ${y}h${w + 6}v3H${x - 3}z`} />
              <path fill="#4a3f54" d={`M${x - 4} ${y + 2}h${w + 8}v2H${x - 4}z`} />
              <path fill="#b82925" d={`M${x} ${y + 4}h${w}v${h - 2}H${x}z`} />
              <path fill="#7a1b18" d={`M${x + w - 3} ${y + 4}h3v${h - 2}h-3z`} />
              <path fill="#ffdc80" d={`M${x + 3} ${y + 6}h2v2h-2zm${w - 8} 0h2v2h-2z`} />
            </g>
          ))}
        </g>
        {/* Itsukushima Floating 6-pillar Ryōbu Torii Gate */}
        <g transform="translate(166 56)">
          {/* Verdigris-green curved top roof cap */}
          <path fill="#4a7d6c" d="M2 0h4v2h4v1h38V2h4V0h4v3h-4v2h-4v1H10V5H6V3H2z" />
          {/* Curved vermilion-orange upper lintel (kasagi) */}
          <path fill="#e35622" d="M0 2h4v2h4v2h42V4h4V2h4v4h-4v2h-4v1H8V8H4V6H0z" />
          <path fill="#9e3310" d="M4 6h50v2H4z" />
          {/* Black center plaque */}
          <path fill="#1b1817" d="M26 8h6v10h-6z" />
          <path fill="#ffda75" d="M28 10h2v6h-2z" />
          {/* Lower tie beam (nuki) */}
          <path fill="#e35622" d="M6 16h46v4H6z" />
          {/* Two thick main pillars */}
          <path fill="#e35622" d="M16 8h5v48h-5zm21 0h5v48h-5z" />
          <path fill="#a3330f" d="M20 8h1v48h-1zm21 0h1v48h-1z" />
          {/* 4 flanking support legs (chigo-bashira) + crossbeams */}
          <path fill="#d44518" d="M8 28h4v28H8zm16 0h3v28h-3zm7 0h3v28h-3zm15 0h4v28h-4z" />
          <path fill="#7a250b" d="M6 27h8v2H6zm16 0h14v2H22zm22 0h8v2h-8z" />
          <path fill="#d44518" d="M8 36h18v2H8zm24 0h18v2H32zM8 44h18v2H8zm24 0h18v2H32z" />
          {/* Dark wet tide bases */}
          <path fill="#38402e" d="M8 52h4v5H8zm8 0h5v5h-5zm8 0h3v5h-3zm7 0h3v5h-3zm6 0h5v5h-5zm9 0h4v5h-4z" />
          {/* Soft water reflection */}
          <path fill="#c4562d" opacity=".42" d="M16 57h5v16h-5zm21 0h5v16h-5zM8 61h42v2H8zm4 6h34v2H12z" />
        </g>
        {/* Foreground sakura trees & drifting petals */}
        <path fill="#402924" d="M14 82h4v22h-4zm228-4h5v28h-5z" />
        <path fill="#c46284" d="M2 66h28v16H2zm218-4h34v18h-34z" />
        <path fill="#ff9cb8" d="M4 62h24v12H4zm12-6h14v8H16zm206 2h30v12h-30z" />
        <path fill="#ffd9e6" d="M6 60h10v4H6zm220-2h14v4h-14z" />
        <g className={s.floatSlow} fill="#ffcce0">
          <rect x="64" y="34" width="2" height="2" />
          <rect x="98" y="68" width="2" height="2" />
          <rect x="148" y="54" width="2" height="2" />
          <rect x="192" y="38" width="2" height="2" />
          <rect x="224" y="84" width="2" height="2" />
          <rect x="82" y="92" width="2" height="2" />
        </g>
        </g>
      </svg>
    );
  }

  if (world === "philippines") {
    return (
      <svg className={s.world} viewBox="0 0 512 140" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
        <defs>
          <linearGradient id={id + "ph-sky"} x2="0" y2="1">
            <stop stopColor="#2673b8" />
            <stop offset=".36" stopColor="#5fb0e0" />
            <stop offset=".68" stopColor="#ffd08a" />
            <stop offset=".9" stopColor="#fff0b5" />
          </linearGradient>
          <linearGradient id={id + "ph-sea"} x2="0" y2="1">
            <stop stopColor="#ffd496" />
            <stop offset=".3" stopColor="#2e89a8" />
            <stop offset="1" stopColor="#124259" />
          </linearGradient>
          <g id={id + "ph-palm"}>
            <path fill="#5c3d26" d="M12 18h3v36h-3zm-1-4h3v6h-3z" />
            <path fill="#1e542a" d="M2 12h12v3H2zm12-2h14v3H14zM0 16h10v2H0zm16-1h12v2H16z" />
            <path fill="#478c3a" d="M4 10h10v2H4zm10-2h12v2H14zM6 6h14v2H6z" />
            <path fill="#88bd4b" d="M8 5h8v2H8zm10 3h6v1h-6z" />
          </g>
        </defs>
        <rect width="512" height="140" fill={`url(#${id}ph-sky)`} />
        <rect y="102" width="512" height="38" fill="#6b8f38" />
        <path fill="#8fad42" d="M0 106h512v10H0zm0 16h512v12H0z" />
        <path fill="#2d522c" d="M0 98h512v8H0z" />
        {/* Left wing: Rizal Monument obelisk & stone balustrade */}
        <g transform="translate(0 0)">
          <path fill="#d9e0dc" d="M56 38h6v54h-6zm-4 54h14v8H52zm-8 6h30v6H44z" />
          <path fill="#b7c2be" d="M60 38h2v54h-2z" />
          <path fill="#ffda75" d="M56 34h6v4h-6z" />
          <path fill="#335e32" d="M0 94h36v10H0zm84 0h44v10H84z" />
          <use href={`#${id}ph-palm`} x="12" y="48" />
          <use href={`#${id}ph-palm`} x="90" y="50" />
        </g>
        {/* Right wing: Chocolate Hills & Banca outrigger boat */}
        <g transform="translate(384 0)">
          <path fill="#7a542e" d="M0 102V82h8v-6h12v-4h16v4h12v6h8v20z" />
          <path fill="#a3723d" d="M12 76h16v26H12z" />
          <path fill="#664424" d="M44 102V78h8v-8h14v-4h18v4h14v8h10v24z" />
          <path fill="#8f6232" d="M58 70h22v32H58z" />
          <path fill="#2e89a8" d="M0 108h128v32H0z" />
          <path fill="#fff0bd" opacity=".4" d="M18 114h32v2H18zm64 6h28v2H82z" />
          {/* Banca outrigger boat */}
          <g transform="translate(34 106)">
            <path fill="#5c3620" d="M8 6h32v4H8zm-6 2h44v1H2z" />
            <path fill="#c49a5c" d="M14 2h20v4H14z" />
            <path fill="#1c45a6" d="M22 0h4v4h-4z" />
          </g>
        </g>
        <g transform="translate(128 0)">
        {/* Radiant sun */}
        <path fill="#fff3b0" d="M188 22h22v2h6v4h4v6h2v14h-2v6h-4v4h-6v2h-22v-2h-6v-4h-4v-6h-2V34h2v-6h4v-4h6z" />
        <path fill="#ffffff" opacity=".45" d="M194 26h10v2h4v4h2v10h-2v4h-4v2h-10v-2h-4v-4h-2V32h2v-4h4z" />
        {/* Clouds */}
        <path fill="#ffeed1" d="M14 24h34v6H14zm8-4h18v4H22zM108 18h40v6h-40zm10-4h22v4h-22z" />
        {/* Sculpted symmetrical Mayon Volcano (slate-purple + green fluted ridges) */}
        <path fill="#526273" d="M58 104l58-62h14l58 62z" />
        <path fill="#3f4c5c" d="M123 42h7l58 62h-65z" />
        <path fill="#6d8f5d" d="M98 74l-14 30h18l10-22zm26-2l-10 32h18l6-24zm18 4l12 28h14l-14-30z" />
        <path fill="#82a668" d="M116 42h4l-12 24h-4zm12 4h3l8 20h-4z" />
        {/* Wispy rising volcano smoke */}
        <g className={s.rise}>
          <path fill="#eef7fa" opacity=".88" d="M118 36h18v5h-18zm6-6h22v6h-22zm12-5h18v5h-18z" />
        </g>
        {/* Golden-green rice field foreground */}
        <rect y="102" width="256" height="38" fill="#6b8f38" />
        <path fill="#8fad42" d="M0 106h256v10H0zm0 16h256v12H0z" />
        <path fill="#b8ba4a" opacity=".55" d="M0 112h256v4H0zm0 18h256v6H0z" />
        {/* Lush tree line at volcano base */}
        <path fill="#2d522c" d="M0 98h256v8H0zM8 94h14v4H8zm24-2h18v6H32zm160 2h24v4h-24zm32-3h20v7h-20z" />
        {/* Bahay Kubo (bamboo stilts, porch railing, ladder, green-thatch roof) */}
        <g transform="translate(14 58)">
          {/* Concrete footings & bamboo stilts */}
          <path fill="#b0b8b5" d="M6 38h4v6H6zm32 0h4v6h-4zm-16 0h3v6h-3z" />
          <path fill="#a3824c" d="M7 22h2v16H7zm32 0h2v16h-2zm-16 8h2v8h-2z" />
          {/* Sawali walls & open bamboo porch railing */}
          <path fill="#d4b882" d="M8 18h30v14H8z" />
          <path fill="#9c7e4a" d="M10 20h10v10H10z" />
          <path fill="#2b1e12" d="M12 22h6v6h-6z" />
          {/* Bamboo porch railing & vertical slats */}
          <path fill="#b8985e" d="M6 26h34v2H6zm0 5h34v2H6z" />
          {[8, 12, 16, 20, 24, 28, 32, 36].map(x => (
            <path key={`bk-${x}`} fill="#8f7242" d={`M${x} 26h1v6h-1z`} />
          ))}
          {/* Bamboo ladder steps */}
          <path fill="#c4a66e" d="M12 31h2v13h-2zm8 0h2v13h-2zm0 2h-8v2h8zm0 4h-8v2h8zm0 4h-8v2h8z" />
          {/* Thick hipped green-thatch roof */}
          <path fill="#2f6e3a" d="M0 18L10 6h28l10 12z" />
          <path fill="#52a35a" d="M4 16l8-9h24l8 9z" />
          <path fill="#84cc7e" d="M10 9h28v2H10z" />
          <path fill="#1e4a26" d="M0 18h48v2H0z" />
        </g>
        {/* Cruising ornate red/yellow/teal Jeepney */}
        <g className={s.cruise}>
          <g transform="translate(158 72)">
            {/* Main red body + yellow stripe */}
            <path fill="#d6322d" d="M0 12h48v16H0z" />
            <path fill="#f5c93d" d="M0 18h48v4H0zM0 26h48v2H0z" />
            {/* Open passenger windows */}
            <path fill="#1e2a30" d="M4 13h10v5H4zm12 0h10v5H16zm12 0h10v5H28z" />
            {/* Red roof canopy + teal signboard */}
            <path fill="#e04640" d="M-2 9h44v3H-2z" />
            <path fill="#14a38b" d="M36 6h12v5H36z" />
            <path fill="#f5c93d" d="M38 7h8v3h-8z" />
            {/* Front teal radiator hood + chrome bullbar + yellow plate */}
            <path fill="#14a38b" d="M46 14h6v12h-6z" />
            <path fill="#2b2f36" d="M47 16h4v7h-4z" />
            <path fill="#eef5f7" d="M51 22h4v6h-4zm-2 0h2v1h-2z" />
            <path fill="#f5c93d" d="M48 24h4v2h-4z" />
            {/* Wheels */}
            <path fill="#1b1e24" d="M6 25h8v8H6zm32 0h8v8h-8z" />
            <path fill="#a8b5bd" d="M8 27h4v4H8zm32 0h4v4h-4z" />
          </g>
        </g>
        <use href={`#${id}ph-palm`} x="66" y="48" />
        <use href={`#${id}ph-palm`} x="220" y="46" />
        </g>
      </svg>
    );
  }

  if (world === "china") {
    return (
      <svg className={s.world} viewBox="0 0 512 140" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
        <defs>
          <linearGradient id={id + "cn-sky"} x2="0" y2="1">
            <stop stopColor="#35527a" />
            <stop offset=".34" stopColor="#7aa8cf" />
            <stop offset=".68" stopColor="#e8c8a2" />
            <stop offset=".95" stopColor="#fff0cc" />
          </linearGradient>
        </defs>
        <rect width="512" height="140" fill={`url(#${id}cn-sky)`} />
        <rect y="102" width="512" height="38" fill="#e6decc" />
        <path fill="#c4bba6" d="M0 102h512v4H0zm0 10h512v2H0zm0 12h512v2H0z" />
        {/* Left wing: Great Wall & watchtowers */}
        <g transform="translate(0 0)">
          <path fill="#5d7d94" d="M0 102V64h38V52h34v12h56v38z" />
          <path fill="#b8aa92" d="M0 78h34v-8h26v-6h36v8h32v14H0z" />
          <path fill="#8c7d66" d="M0 80h128v3H0z" />
          {/* Watchtowers */}
          <path fill="#9e8f76" d="M18 58h20v20H18zm64-8h22v22H82z" />
          <path fill="#4a4033" d="M22 64h4v6h-4zm8 0h4v6h-4zm56-8h4v6h-4zm10 0h4v6h-4z" />
          <path fill="#b8a88e" d="M16 56h24v2H16zm64-8h26v2H80z" />
        </g>
        {/* Right wing: Temple of Heaven blue pagoda */}
        <g transform="translate(384 0)">
          <path fill="#5d7d94" d="M0 102V74h42v-8h34v8h52v28z" />
          <g transform="translate(34 26)">
            <path fill="#f2ece0" d="M6 68h52v8H6zm6-6h40v6H12z" />
            <path fill="#b82c25" d="M16 44h32v18H16z" />
            <path fill="#1d448f" d="M4 44h56v4H4zm6-10h44v10H10zm8-12h28v12H18zm8-10h12v10H26z" />
            <path fill="#386fd4" d="M6 43h52v2H6zm6-9h40v2H12zm8-12h24v2H20z" />
            <path fill="#ffda75" d="M30 4h4v8h-4z" />
          </g>
          {/* Willow tree */}
          <path fill="#4a3728" d="M104 82h4v22h-4z" />
          <path fill="#4f7d42" d="M92 68h28v12H92zm4-6h20v6H96z" />
        </g>
        <g transform="translate(128 0)">
        {/* Clouds */}
        <path fill="#fff7e2" d="M18 22h38v5H18zm8-4h20v4H26zM186 16h44v5h-44zm10-4h24v4h-24z" />
        {/* Misty Guilin karst peaks */}
        <path fill="#6d8fa8" d="M0 102V74h10v-8h8v8h12v14h16V68h10v-6h8v6h10v34zm184 0V66h10v-8h10v8h12v12h14V58h12v-6h14v50z" />
        <path fill="#8eb0c4" d="M14 78h16v24H14zm188-10h18v34h-18z" />
        {/* White marble terrace & grand courtyard */}
        <rect y="102" width="256" height="38" fill="#e6decc" />
        <path fill="#c4bba6" d="M0 102h256v4H0zm0 10h256v2H0zm0 12h256v2H0z" />
        {/* Grand Hall of Supreme Harmony (curved golden roof, teal dougong frieze, 3-tier marble terrace) */}
        <g transform="translate(26 16)">
          {/* Upper double-eave curved golden-yellow glazed roof */}
          <path fill="#b87e1b" d="M22 36h160v4H22zm8-6h144v6H30zm12-8h120v8H42zm14-8h92v8H56zm10-6h72v6H66z" />
          <path fill="#e0a42a" d="M26 35h152v2H26zm8-5h136v2H34zm10-8h116v2H44zm14-8h88v2H58zm10-6h68v2H68z" />
          {/* Upturned corner eaves + dragon ridge finials (chiwen) */}
          <path fill="#f5c94c" d="M18 33h6v4h-6zm162 0h6v4h-6zM62 2h5v8h-5zm75 0h5v8h-5z" />
          <path fill="#ffd966" d="M67 8h70v2H67z" />
          {/* Teal-blue painted dougong bracket frieze + center blue/red plaque */}
          <path fill="#1f4c52" d="M36 40h132v5H36z" />
          <path fill="#d4af37" d="M38 42h6v1h-6zm10 0h6v1h-6zm10 0h6v1h-6zm10 0h6v1h-6zm10 0h6v1h-6zm38 0h6v1h-6zm10 0h6v1h-6zm10 0h6v1h-6zm10 0h6v1h-6zm10 0h6v1h-6z" />
          <path fill="#b82925" d="M97 38h10v11H97z" />
          <path fill="#1c45a6" d="M98 39h8v8h-8z" />
          <path fill="#ffda75" d="M101 41h2v4h-2z" />
          {/* Lower sweeping golden eave */}
          <path fill="#b87e1b" d="M4 52h196v5H4zm14-7h168v7H18z" />
          <path fill="#e0a42a" d="M6 51h192v2H6zm14-6h164v2H20z" />
          <path fill="#f5c94c" d="M0 49h6v4H0zm198 0h6v4h-6z" />
          {/* Lower teal dougong frieze */}
          <path fill="#1f4c52" d="M22 57h160v4H22z" />
          {/* Vermilion hall & colonnade pillars */}
          <path fill="#9e241e" d="M22 61h160v22H22z" />
          <path fill="#4f110d" d="M46 65h12v18H46zm24 0h12v18H70zm24 0h14v18H94zm26 0h12v18h-12zm24 0h12v18h-12z" />
          {[26, 40, 62, 86, 112, 136, 158, 174].map(x => (
            <path key={`cn-p-${x}`} fill="#c9362e" d={`M${x} 61h4v22h-4z`} />
          ))}
        </g>
        {/* 3-tier carved white marble terrace + staircases */}
        <path fill="#f2ece0" d="M16 98h224v6H16zm-6 6h236v6H10zm-6 6h248v8H4z" />
        <path fill="#cbc2b0" d="M16 98h224v2H16zm-6 6h236v2H10zm-6 6h248v2H4z" />
        {/* Triple carved marble stair ramps */}
        <path fill="#fffcf2" d="M48 98h20v20H48zm68 0h24v20h-24zm72 0h20v20h-20z" />
        <path fill="#b5ab98" d="M56 98h4v20h-4zm68 0h8v20h-8zm72 0h4v20h-4z" />
        {/* Rising golden sky lanterns */}
        <g className={s.lanternRise}>
          <path fill="#ff8f42" d="M28 56h5v7h-5zm194-12h5v7h-5zm-64-18h4v6h-4zm-92 8h4v6h-4z" />
          <path fill="#ffe28a" d="M29 58h3v4h-3zm194-12h3v4h-3zm-64-18h2v3h-2zm-92 8h2v3h-2z" />
        </g>
        </g>
      </svg>
    );
  }

  if (world === "us") {
    return (
      <svg className={s.world} viewBox="0 0 512 140" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
        <defs>
          <linearGradient id={id + "us-sky"} x2="0" y2="1">
            <stop stopColor="#264c7a" />
            <stop offset=".32" stopColor="#5b82b0" />
            <stop offset=".62" stopColor="#e89a78" />
            <stop offset=".9" stopColor="#ffdfa8" />
          </linearGradient>
          <linearGradient id={id + "us-sea"} x2="0" y2="1">
            <stop stopColor="#e8a684" />
            <stop offset=".25" stopColor="#2c5c85" />
            <stop offset="1" stopColor="#122742" />
          </linearGradient>
        </defs>
        <rect width="512" height="140" fill={`url(#${id}us-sky)`} />
        <rect y="98" width="512" height="42" fill={`url(#${id}us-sea)`} />
        {/* Left wing: Statue of Liberty & skyline */}
        <g transform="translate(0 0)">
          <path fill="#2d4059" d="M0 98V66h20v32zm24 0V52h18v46z" />
          <path fill="#ffe28a" opacity=".8" d="M6 72h2v2H6zm28-14h2v2h-2zm6 10h2v2h-2z" />
          {/* Statue of Liberty */}
          <g transform="translate(64 26)">
            <path fill="#6d7875" d="M6 52h18v20H6zm2-6h14v6H8z" />
            <path fill="#63b8a6" d="M10 18h10v28H10zm2-6h6v6h-6zM20 8h3v14h-3z" />
            <path fill="#ffda75" d="M20 4h4v4h-4z" />
            <path fill="#91decb" d="M11 10h8v2h-8z" />
          </g>
        </g>
        {/* Right wing: Coastal Lighthouse & Pier Ferris Wheel */}
        <g transform="translate(384 0)">
          <path fill="#2a3d4f" d="M0 92h128v8H0z" />
          {/* Pier Ferris Wheel */}
          <g transform="translate(22 44)">
            <path fill="#eef4f8" d="M16 4h16v2h6v6h2v16h-2v6h-6v2H16v-2h-6v-6H8V12h2V6h6z" />
            <path fill="#264c7a" d="M16 8h16v2h4v4h2v12h-2v4h-4v2H16v-2h-4v-4h-2V14h2v-4h4z" />
            <path fill="#ffda75" d="M23 19h2v2h-2zM14 6h3v3h-3zm17 0h3v3h-3zm-23 12h3v3H8zm29 0h3v3h-3z" />
            <path fill="#64748b" d="M14 36h2v14h-2zm18 0h2v14h-2z" />
          </g>
          {/* Coastal Lighthouse */}
          <g transform="translate(88 30)">
            <path fill="#eef4f8" d="M6 12h12v54H6z" />
            <path fill="#d4352a" d="M6 22h12v10H6zm0 20h12v10H6z" />
            <path fill="#ffda75" d="M8 6h8v6H8z" />
            <path fill="#fff8c4" opacity=".45" d="M-24 2h32v14l-32-6z" />
            <path fill="#262e3d" d="M6 2h12v4H6z" />
          </g>
        </g>
        <g transform="translate(128 0)">
        {/* Low sunset sun */}
        <path fill="#fff0ba" d="M116 56h24v2h6v4h4v8h-34v-8h4v-4h6z" />
        {/* Clouds */}
        <path fill="#ffe8c7" opacity=".8" d="M12 20h42v5H12zm10-4h20v4H22zM182 26h48v5h-48zm12-4h24v4h-24z" />
        {/* Distant San Francisco skyline (including Transamerica Pyramid) */}
        <path fill="#2d4059" d="M0 98h256v8H0zM8 58h18v40H8zm20-16h16v56H28zm20 22h14v34H48zm144-10h16v44h-16zm20-18h18v62h-18zm22 14h16v48h-16z" />
        {/* Transamerica Pyramid */}
        <path fill="#3b516e" d="M180 98l8-64h4l8 64z" />
        <path fill="#526c8c" d="M190 34h2l8 64h-10z" />
        {/* Lit skyline windows */}
        <path fill="#ffe28a" opacity=".85" d="M12 64h2v2h-2zm6 0h2v2h-2zm-6 8h2v2h-2zm20-24h2v2h-2zm6 6h2v2h-2zm-6 12h2v2h-2zm18 4h2v2h-2zm148-8h2v2h-2zm16-14h2v2h-2zm6 8h2v2h-2zm16 4h2v2h-2z" />
        {/* Marin headlands */}
        <path fill="#3a4c42" d="M0 84h46v14H0zm212 4h44v10h-44z" />
        {/* San Francisco Bay Bridge at dusk (X-braced steel towers, glowing deck, white cable LEDs) */}
        <g aria-hidden="true">
          {/* Glowing orange-red under-deck truss */}
          <path fill="#262e3d" d="M0 84h256v6H0z" />
          <path fill="#ff5e2b" opacity=".88" d="M0 85h256v2H0z" />
          <path fill="#ffaa42" opacity=".75" d="M0 84h256v1H0z" />
          {/* Receding steel X-braced suspension towers */}
          {[
            [42, 54, 8, 44],
            [114, 34, 12, 64],
            [188, 16, 16, 82],
          ].map(([x, y, w, h], i) => (
            <g key={`bb-${i}`}>
              {/* Outer steel legs */}
              <path fill="#4a5568" d={`M${x} ${y}h2v${h}h-2zm${w - 2} 0h2v${h}h-2z`} />
              <path fill="#9aa5b5" d={`M${x} ${y}h1v${h}h-1zm${w - 1} 0h1v${h}h-1z`} />
              {/* Top crossbeam + X-bracing diagonals */}
              <path fill="#64748b" d={`M${x} ${y}h${w}v2H${x}zm0 ${Math.floor(h * 0.35)}h${w}v2H${x}zm0 ${Math.floor(h * 0.7)}h${w}v2H${x}z`} />
              <path fill="#7c8a9e" d={`M${x + 2} ${y + 6}h2v2h-2zm${w - 6} 0h2v2h-2zm-2 4h2v2h-2zm4 0h2v2h-2z`} />
              {/* Concrete pier base */}
              <path fill="#1e2430" d={`M${x - 3} 94h${w + 6}v6H${x - 3}z`} />
            </g>
          ))}
          {/* Main steel suspension cables + white LED pearls */}
          <path fill="#94a3b8" d="M0 80h18v-2h14v-4h10v-8h4v-10h2v2h-2v10h-4v8H32v4H18v2H0z" />
          <path fill="#94a3b8" d="M50 56h12v10h12v8h12v4h14v-4h10v-10h6v-12h4v-14h2v2h-2v14h-4v12h-6v10H98v4H86v-4H74v-8H62V66H50z" />
          <path fill="#94a3b8" d="M126 36h10v14h10v12h12v8h14v4h10v-8h8v-14h6v-16h4v-18h2v2h-2v18h-4v16h-6v14h-8v8h-10v-4h-14v-8h-12V50h-10V36z" />
          <path fill="#94a3b8" d="M204 18h12v14h14v12h14v8h12v2h-12v-8h-14V44h-14V32h-12z" />
          {/* Vertical suspender cables */}
          <path fill="#64748b" opacity=".55" d="M68 68h1v16h-1zm14 4h1v12h-1zm14 4h1v8h-1zm38-28h1v36h-1zm14 14h1v22h-1zm14 10h1v12h-1zm14-8h1v20h-1zm42-28h1v48h-1zm14 14h1v34h-1z" />
          {/* Glowing white LED string lights along deck & cables */}
          <path fill="#fffbe8" d="M16 81h2v2h-2zm24 0h2v2h-2zm32 0h2v2h-2zm24 0h2v2h-2zm40 0h2v2h-2zm24 0h2v2h-2zm32 0h2v2h-2zm24 0h2v2h-2zm-106-30h2v2h-2zm68-18h2v2h-2zm-12 22h2v2h-2z" />
        </g>
        {/* Bay water & sunset shimmer */}
        <rect y="98" width="256" height="42" fill={`url(#${id}us-sea)`} />
        <path fill="#ffdfa8" opacity=".55" d="M108 104h40v1h-40zm-8 5h56v1h-56zm12 5h32v1h-32zm-10 6h48v1h-48z" />
        <path fill="#d43f2f" opacity=".3" d="M76 98h8v24h-8zm96 0h8v24h-8z" />
        {/* Drifting San Francisco fog bank */}
        <g className={s.fogDrift} fill="#ffffff" opacity=".28">
          <path d="M-12 72h56v8h-56zm16-6h32v6H4zm184 8h64v8h-64zm12-5h38v5h-38z" />
        </g>
        {/* Sailing boat across the bay */}
        <g className={s.sail}>
          <path fill="#fff8eb" d="M64 100h1v10h-1zm1 2h4v6h-4zm2 2h3v4h-3z" />
          <path fill="#4a2e20" d="M60 110h12v2H60zm2 2h8v1h-8z" />
        </g>
        </g>
      </svg>
    );
  }

  return (
    <svg className={s.world} viewBox="0 0 512 140" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
      <defs>
        <linearGradient id={id + "arc-sky"} x2="0" y2="1">
          <stop stopColor="#050b18" />
          <stop offset=".42" stopColor="#0c1f3a" />
          <stop offset=".78" stopColor="#17385c" />
          <stop offset="1" stopColor="#265475" />
        </linearGradient>
        <linearGradient id={id + "arc-ice"} x2="0" y2="1">
          <stop stopColor="#f2fbff" />
          <stop offset=".35" stopColor="#b8dcf2" />
          <stop offset="1" stopColor="#5689b0" />
        </linearGradient>
      </defs>
      <rect width="512" height="140" fill={`url(#${id}arc-sky)`} />
      <rect y="102" width="512" height="38" fill={`url(#${id}arc-ice)`} />
      <rect y="102" width="512" height="3" fill="#ffffff" />
      {/* Left wing: Polar research outpost & radio tower */}
      <g transform="translate(0 0)">
        <g className={s.aurora} opacity=".7">
          <path fill="#3df2b6" opacity=".4" d="M12 22h88v8H12z" />
        </g>
        <path fill="#2d5575" d="M0 102l42-34 38 34z" />
        {/* Research dome + warm cabin */}
        <path fill="#d4e6f2" d="M36 80h40v22H36zm4-6h32v6H40z" />
        <path fill="#ff8f42" d="M36 80h40v4H36z" />
        <path fill="#ffda75" d="M44 88h8v6h-8zm16 0h8v6h-8z" />
        {/* Radio mast */}
        <path fill="#94a3b8" d="M88 38h2v64h-2zm-4 14h10v2H84z" />
        <path fill="#ff5858" d="M88 36h2v2h-2z" />
      </g>
      {/* Right wing: Icebreaker ship & whale tail */}
      <g transform="translate(384 0)">
        <g className={s.aurora} opacity=".7">
          <path fill="#8e78ff" opacity=".35" d="M24 18h84v6H24z" />
        </g>
        {/* Icebreaker hull */}
        <g transform="translate(18 70)">
          <path fill="#c43b2b" d="M6 22h56v10H6zm56-2h10l-4 12H62z" />
          <path fill="#eef5fc" d="M16 10h24v12H16zm6-6h12v6H22z" />
          <path fill="#1e293b" d="M26 0h6v6h-6z" />
          <path fill="#ffe28a" d="M20 14h4v3h-4zm8 0h4v3h-4z" />
        </g>
        {/* Whale tail on icy water */}
        <path fill="#2c4d6e" d="M98 112h6v-8h-8v-4h10v6h4v-6h10v4h-8v8z" />
      </g>
      <g transform="translate(128 0)">
      {/* Twinkling polar stars */}
      <g className={s.twinkle} fill="#ffffff">
        <rect x="18" y="10" width="2" height="2" />
        <rect x="52" y="18" width="1" height="1" />
        <rect x="92" y="8" width="2" height="2" />
        <rect x="134" y="14" width="1" height="1" />
        <rect x="176" y="10" width="2" height="2" />
        <rect x="216" y="20" width="1" height="1" />
        <rect x="240" y="12" width="2" height="2" />
        <rect x="34" y="34" width="1" height="1" />
        <rect x="158" y="30" width="1" height="1" />
      </g>
      {/* Layered Aurora Borealis curtains */}
      <g className={s.aurora}>
        <path fill="#3df2b6" opacity=".48" d="M8 22h56v8H8zm24-8h68v8H32zm60 12h78v8H92zm56-10h74v8h-74z" />
        <path fill="#6cf7ff" opacity=".32" d="M16 30h44v6H16zm40-10h54v6H56zm64 14h62v6h-62zm48-12h58v6h-58z" />
        <path fill="#8e78ff" opacity=".3" d="M40 36h48v4H40zm76-8h64v4h-64zm56 10h60v4h-60z" />
      </g>
      {/* Distant glacier peaks */}
      <path fill="#2d5575" d="M0 98l26-26 22 18 24-28 30 36zm146 0l32-34 26 22 24-26 28 38z" />
      {/* Faceted foreground icebergs */}
      <g>
        <path fill="#75a8cc" d="M12 102l32-44 26 44z" />
        <path fill="#dff4ff" d="M44 58l14 22-10-4-6 6-10-4z" />
        <path fill="#75a8cc" d="M180 102l34-48 28 48z" />
        <path fill="#dff4ff" d="M214 54l16 24-12-5-6 7-10-4z" />
      </g>
      {/* Cozy snow-block igloo with warm glowing doorway */}
      <g transform="translate(96 72)">
        <path fill="#cbe4f5" d="M8 30V16h4V10h6V6h18v4h6v6h4v14z" />
        <path fill="#f2faff" d="M10 28V16h4V10h6V7h14v3h4v6h4v12z" />
        {/* Ice block seams */}
        <path fill="#a3c8e0" d="M10 16h32v1H10zm0 6h32v1H10zm10-12h1v6h-1zm10 0h1v6h-1zm-14 6h1v6h-1zm16 0h1v6h-1z" />
        {/* Warm glowing tunnel entrance */}
        <path fill="#5d8fb5" d="M20 18h14v12H20z" />
        <path fill="#ffda75" d="M22 20h10v10H22z" />
        <path fill="#fff3b0" d="M24 22h6v8h-6z" />
      </g>
      {/* Waddling pixel penguin family */}
      <g className={s.waddle}>
        <g transform="translate(152 86)">
          <path fill="#141a24" d="M0 0h7v14H0z" />
          <path fill="#ffffff" d="M2 3h4v10H2z" />
          <path fill="#ffaa33" d="M6 3h2v2H6zm-1 11h3v2H5z" />
          <path fill="#141a24" d="M12 5h5v9h-5z" />
          <path fill="#ffffff" d="M13 7h3v6h-3z" />
          <path fill="#ffaa33" d="M16 7h2v2h-2z" />
        </g>
      </g>
      {/* Snow plain & icy reflections */}
      <rect y="102" width="256" height="38" fill={`url(#${id}arc-ice)`} />
      <rect y="102" width="256" height="3" fill="#ffffff" />
      <path fill="#47f2be" opacity=".18" d="M36 112h56v2H36zm114 8h64v2h-64z" />
      {/* Drifting snow */}
      <g className={s.floatSlow} fill="#ffffff">
        <rect x="28" y="42" width="2" height="2" />
        <rect x="74" y="66" width="2" height="2" />
        <rect x="122" y="38" width="2" height="2" />
        <rect x="168" y="58" width="2" height="2" />
        <rect x="218" y="44" width="2" height="2" />
        <rect x="142" y="88" width="2" height="2" />
      </g>
      </g>
    </svg>
  );
}
