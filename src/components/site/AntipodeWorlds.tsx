import { useId } from "react";
import s from "./AntipodeTunnel.module.css";

export type WorldId = "japan" | "philippines" | "china" | "us" | "arctic" | "potato";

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
          {/* Detailed two-story Kyoto Machiya townhouses */}
          <g transform="translate(6 52)">
            {/* Left Machiya */}
            <g>
              {/* Curved kawara-tile upper roof + white shikkui ridge */}
              <path fill="#1e222e" d="M0 14h42v4H0zm3-4h36v4H3zm4-3h28v3H7z" />
              <path fill="#40485e" d="M1 14h40v1H1zm4-3h32v1H5z" />
              <path fill="#e6ecf2" d="M7 6h28v2H7z" />
              {/* White plaster upper story + cedar timber beams */}
              <path fill="#ebe4d4" d="M4 18h34v12H4z" />
              <path fill="#4a2e1d" d="M4 18h3v12H4zm31 0h3v12h-3zm-17 0h2v12h-2zM4 28h34v2H4z" />
              {/* Glowing upper shoji screens */}
              <path fill="#ffe299" d="M8 20h9v7H8zm13 0h11v7H21z" />
              <path fill="#6b442b" d="M12 20h1v7h-1zm-4 3h9v1H8zm18-3h1v7h-1zm-5 3h11v1H21z" />
              {/* Lower hisashi eave */}
              <path fill="#262b38" d="M0 30h42v4H0z" />
              <path fill="#4e5870" d="M1 30h40v1H1z" />
              {/* Ground floor cedar wall + cobblestone base */}
              <path fill="#5c3823" d="M4 34h34v16H4z" />
              <path fill="#382012" d="M4 34h3v16H4zm31 0h3v16h-3z" />
              <path fill="#8c8a96" d="M2 49h38v3H2z" />
              {/* Warm shoji entrance + indigo noren curtain */}
              <path fill="#ffda84" d="M8 36h12v13H8zm15 0h10v9H23z" />
              <path fill="#4a2e1d" d="M13 36h1v13h-1zm-5 4h12v1H8zm19-4h1v9h-1zm-4 4h10v1H23z" />
              <path fill="#253b6e" d="M8 34h12v5H8z" />
              <path fill="#182647" d="M11 34h1v5h-1zm5 0h1v5h-1z" />
              {/* Glowing red chochin paper lantern */}
              <path fill="#e6392e" d="M21 34h4v5h-4z" />
              <path fill="#ffda75" d="M22 35h2v3h-2z" />
            </g>
            {/* Right Machiya */}
            <g transform="translate(44 6)">
              {/* Kawara-tile upper roof + ridge */}
              <path fill="#1e222e" d="M0 14h38v4H0zm3-4h32v4H3zm4-3h24v3H7z" />
              <path fill="#40485e" d="M1 14h36v1H1zm4-3h28v1H5z" />
              <path fill="#e6ecf2" d="M7 6h24v2H7z" />
              {/* Plaster upper story + cedar framing */}
              <path fill="#e6dfd0" d="M4 18h30v10H4z" />
              <path fill="#4a2e1d" d="M4 18h3v10H4zm27 0h3v10h-3zm-14 0h2v10h-2zM4 26h30v2H4z" />
              <path fill="#ffda84" d="M8 20h8v5H8zm12 0h9v5h-9z" />
              <path fill="#6b442b" d="M11 20h1v5h-1zm13 0h1v5h-1z" />
              {/* Lower eave */}
              <path fill="#262b38" d="M0 28h38v4H0z" />
              <path fill="#4e5870" d="M1 28h36v1H1z" />
              {/* Ground floor wall + cobblestone base */}
              <path fill="#52311e" d="M4 32h30v12H4z" />
              <path fill="#8c8a96" d="M2 43h34v3H2z" />
              {/* Warm interior screens + vermilion noren + lantern */}
              <path fill="#ffda84" d="M8 34h10v9H8zm13 0h9v8h-9z" />
              <path fill="#4a2e1d" d="M12 34h1v9h-1zm-4 4h10v1H8zm17-4h1v8h-1z" />
              <path fill="#9e241e" d="M21 32h9v4h-9z" />
              <path fill="#e6392e" d="M6 32h4v5H6z" />
              <path fill="#ffda75" d="M7 33h2v3H7z" />
            </g>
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
        {/* Left wing: Rizal Monument (obelisk, bronze statue, tiered granite pedestal) */}
        <g transform="translate(0 0)">
          {/* Luneta Park hedgerows & balustrade */}
          <path fill="#2d522c" d="M0 90h38v14H0zm88 0h40v14H88z" />
          <path fill="#477a3c" d="M2 88h32v4H2zm88 0h34v4H90z" />
          <path fill="#c4ccc8" d="M0 96h36v4H0zm90 0h38v4H90z" />
          {/* Tapered granite obelisk */}
          <g transform="translate(42 18)">
            {/* Golden stars at apex */}
            <path fill="#ffda75" d="M20 0h4v4h-4zm-4 4h2v2h-2zm10 0h2v2h-2z" />
            <path fill="#e3e8e5" d="M18 6h8v50h-8zm-1 16h10v34h-10z" />
            <path fill="#f5f8f6" d="M18 6h4v50h-4zm-1 16h4v34h-4z" />
            <path fill="#adb8b3" d="M24 6h2v50h-2zm1 16h2v34h-2z" />
            {/* Bronze statue of Jose Rizal in front */}
            <path fill="#3d3228" d="M16 64h6v10h-6zm1-4h4v4h-4z" />
            <path fill="#6e563f" d="M17 65h3v7h-3z" />
            <path fill="#f0d9b5" d="M18 61h2v2h-2z" />
            <path fill="#d4b882" d="M22 66h2v3h-2z" />
            {/* Multi-tiered granite pedestal & bronze plaque */}
            <path fill="#cfd6d3" d="M10 56h24v16H10zm-4 14h32v8H6zm-6 6h44v8H0z" />
            <path fill="#f2f6f4" d="M10 56h24v2H10zm-4 14h32v2H6zm-6 6h44v2H0z" />
            <path fill="#9aa6a1" d="M26 56h8v16h-8zm8 14h4v8h-4zm6 6h4v8h-4z" />
            {/* Bronze relief plaque & wreath */}
            <path fill="#8c6239" d="M14 71h16v4H14z" />
            <path fill="#d4a04a" d="M16 72h12v2H16z" />
          </g>
          {/* Flanking coconut palms */}
          <use href={`#${id}ph-palm`} x="8" y="48" />
          <use href={`#${id}ph-palm`} x="94" y="48" />
        </g>
        {/* Right wing: Bohol Chocolate Hills (5 layered conical hills) & Banca boat */}
        <g transform="translate(384 0)">
          {/* Back row hills (misty cocoa-tan) */}
          <path fill="#6b4b2a" d="M0 102V78h8v-8h10v-6h14v6h10v8h8v24zm62 0V74h8v-8h12v-6h16v6h12v8h10v28z" />
          <path fill="#8f6638" d="M18 64h14v6h10v8h8v24H24V72h-6zm64-4h16v6h12v8h10v28H90V68h-8z" />
          {/* Foreground row hills (rich velvet chocolate + sunlit golden slope) */}
          <path fill="#5c3d20" d="M18 102V84h8v-8h12v-4h18v4h12v8h8v18z" />
          <path fill="#9e713c" d="M38 72h18v4h12v8h8v18H46V78h-8z" />
          <path fill="#4d3219" d="M-4 102V86h8v-6h10v-4h14v4h8v6h6v16z" />
          <path fill="#8a6031" d="M14 76h14v4h8v6h6v16H18V82h-4z" />
          <path fill="#5c3d20" d="M84 102V82h8v-6h12v-4h14v4h10v6h4v20z" />
          <path fill="#a87940" d="M104 72h14v4h10v6h4v20h-22V78h-6z" />
          {/* Lush green base tree line */}
          <path fill="#2d522c" d="M0 98h128v6H0zm12-3h12v3H12zm42 1h18v2H54zm42-2h14v4H96z" />
          {/* Coastal Bohol sea & sunlit ripples */}
          <path fill="#237c9c" d="M0 106h128v34H0z" />
          <path fill="#3ea1bd" d="M0 106h128v6H0z" />
          <path fill="#fff0bd" opacity=".45" d="M12 114h34v2H12zm58 6h38v2H70zm-42 8h28v2H28z" />
          {/* Detailed Philippine Banca outrigger boat with katig floats */}
          <g transform="translate(26 106)">
            <path fill="#3b2112" d="M6 6h40v4H6zm-4-2h6v4H2zm44 0h6v4h-6z" />
            <path fill="#d9b06c" d="M10 3h32v4H10z" />
            <path fill="#1c45a6" d="M10 6h32v2H10z" />
            <path fill="#c9362e" d="M10 8h32v2H10z" />
            {/* Canopy & bamboo katig outrigger arms */}
            <path fill="#e6dcc6" d="M16 -1h20v4H16z" />
            <path fill="#8f6b3e" d="M14 4h2v8h-2zm24 0h2v8h-2zM0 11h54v2H0z" />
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
          {/* Layered misty ridges */}
          <path fill="#4a6882" d="M0 102V58h18v-8h24v8h20v-14h26v14h20v-6h20v50z" />
          <path fill="#648399" d="M0 102V72h22v-6h30v6h24v-10h28v10h24v30z" />
          <path fill="#7c9c8c" opacity=".45" d="M0 102V82h34v-4h30v6h34v-6h30v24z" />
          {/* Winding stone Great Wall rampart */}
          <path fill="#8c7d66" d="M0 84h28v-6h26v-6h26v-6h26v-4h22v18h-22v4H80v6H54v6H28v6H0z" />
          <path fill="#c4b59a" d="M0 84h28v-6h26v-6h26v-6h26v-4h22v12h-22v4H80v6H54v6H28v6H0z" />
          <path fill="#a6977d" d="M0 88h28v2H0zm28-6h26v2H28zm26-6h26v2H54zm26-6h26v2H80zm26-4h22v2h-22z" />
          {/* Crenellated battlements / merlons */}
          <path fill="#dfd3bc" d="M2 81h4v3H2zm10 0h4v3h-4zm10 0h4v3h-4zm8-6h4v3h-4zm10 0h4v3h-4zm10 0h4v3h-4zm6-6h4v3h-4zm10 0h4v3h-4zm10 0h4v3h-4zm6-6h4v3h-4zm10 0h4v3h-4zm10-4h4v3h-4zm10 0h4v3h-4z" />
          {/* Lower stone buttress shadow */}
          <path fill="#5c5142" d="M0 96h30v6H0zm30-6h26v12H30zm26-6h26v18H56zm26-6h26v24H82zm26-4h20v28h-20z" />
          {/* Left watchtower */}
          <g transform="translate(14 54)">
            <path fill="#9e8e74" d="M2 6h22v24H2z" />
            <path fill="#c9ba9e" d="M2 6h14v24H2z" />
            <path fill="#7a6d58" d="M18 6h6v24h-6z" />
            {/* Crenellations + tiled cap */}
            <path fill="#dfd3bc" d="M0 4h26v3H0zm2-2h4v2H2zm8 0h4v2h-4zm8 0h4v2h-4z" />
            <path fill="#4a4033" d="M5 12h4v7H5zm8 0h4v7h-4zm-4 11h4v7H9z" />
            {/* Stone courses */}
            <path fill="#8c7d66" d="M2 20h22v1H2zm0-10h22v1H2z" />
            {/* Crimson banner */}
            <path fill="#5c3a21" d="M22 -4h1v8h-1z" />
            <path fill="#b82925" d="M23 -4h5v4h-5z" />
          </g>
          {/* Upper right watchtower */}
          <g transform="translate(76 36)">
            <path fill="#9e8e74" d="M2 8h26v28H2z" />
            <path fill="#cfc0a4" d="M2 8h18v28H2z" />
            <path fill="#756752" d="M20 8h8v28h-8z" />
            {/* Merlon parapet */}
            <path fill="#e6dcc6" d="M0 5h30v4H0zm2-3h4v3H2zm8 0h4v3h-4zm8 0h4v3h-4zm8 0h4v3h-4z" />
            {/* Arched arrow embrasures */}
            <path fill="#3d3428" d="M6 14h4v8H6zm8 0h4v8h-4zm8 0h4v8h-4zm-8 13h4v9h-4z" />
            <path fill="#ffcb6b" opacity=".55" d="M7 16h2v2H7zm8 0h2v2h-2z" />
            <path fill="#8c7d66" d="M2 24h26v1H2zm0-12h26v1H2z" />
            {/* Pole & gold-trimmed banner */}
            <path fill="#5c3a21" d="M4 -8h1v10H4z" />
            <path fill="#b82925" d="M5 -8h7v5H5z" />
            <path fill="#ffda75" d="M7 -6h3v1H7z" />
          </g>
        </g>
        {/* Right wing: Temple of Heaven (Hall of Prayer for Good Harvests) */}
        <g transform="translate(384 0)">
          {/* Distant hillside */}
          <path fill="#527087" d="M0 102V74h34v-10h42v10h52v28z" />
          <path fill="#6d8ea3" d="M0 102V84h28v-6h36v8h34v-6h30v22z" />
          {/* 3-tier circular white marble altar terrace */}
          <g transform="translate(18 22)">
            <path fill="#d8d0be" d="M2 74h80v6H2zm6-7h68v7H8zm6-6h56v6H14z" />
            <path fill="#f7f2e6" d="M2 74h80v2H2zm6-7h68v2H8zm6-6h56v2H14z" />
            {/* Carved marble balustrade posts */}
            <path fill="#c2b8a3" d="M6 72h2v2H6zm10 0h2v2h-2zm10 0h2v2h-2zm28 0h2v2h-2zm10 0h2v2h-2zm10 0h2v2h-2zm-58-7h2v2h-2zm12 0h2v2h-2zm28 0h2v2h-2zm12 0h2v2h-2z" />
            {/* Center imperial stair ramp */}
            <path fill="#fffcf2" d="M36 61h12v19H36z" />
            <path fill="#bdb49f" d="M39 61h6v19h-6z" />
            {/* Vermilion hall & gilded colonnade */}
            <path fill="#9e241e" d="M20 42h44v19H20z" />
            <path fill="#52120e" d="M28 46h6v15h-6zm11 0h6v15h-6zm11 0h6v15h-6z" />
            <path fill="#cf3830" d="M22 42h3v19h-3zm12 0h3v19h-3zm12 0h3v19h-3zm13 0h3v19h-3z" />
            {/* Teal & gold dougong bracket band */}
            <path fill="#1f4c52" d="M18 39h48v4H18z" />
            <path fill="#f5c94c" d="M20 40h4v2h-4zm8 0h4v2h-4zm8 0h4v2h-4zm8 0h4v2h-4zm8 0h4v2h-4zm8 0h4v2h-4z" />
            {/* Lower royal-blue glazed roof with upturned eaves */}
            <path fill="#163573" d="M4 37h76v4H4zm6-4h64v4H10zm6-3h52v3H16z" />
            <path fill="#2d64cc" d="M6 36h72v2H6zm6-3h60v2H12zm6-3h48v1H18z" />
            <path fill="#4a88f0" d="M2 34h4v3H2zm76 0h4v3h-4z" />
            {/* Middle tier walls & roof */}
            <path fill="#1f4c52" d="M24 27h36v4H24z" />
            <path fill="#9e241e" d="M26 24h32v3H26z" />
            <path fill="#163573" d="M14 23h56v4H14zm6-4h44v4H20zm6-3h32v3H26z" />
            <path fill="#2d64cc" d="M16 22h52v2H16zm6-3h40v2H22z" />
            <path fill="#4a88f0" d="M12 20h4v3h-4zm56 0h4v3h-4z" />
            {/* Upper conical royal-blue roof */}
            <path fill="#163573" d="M20 14h44v3H20zm6-4h32v4H26zm6-4h20v4H32zm6-3h8v3h-8z" />
            <path fill="#2d64cc" d="M22 13h40v2H22zm6-4h28v2H28zm6-3h16v1H34z" />
            {/* Golden finial spire */}
            <path fill="#f5c94c" d="M40 -6h4v9h-4zm1-3h2v3h-2z" />
            <path fill="#fff3b0" d="M41 -5h2v4h-2z" />
          </g>
          {/* Weeping willow tree */}
          <g transform="translate(100 58)">
            <path fill="#4a3728" d="M10 24h4v20h-4zm-2 18h8v2H8z" />
            <path fill="#3b6331" d="M0 10h24v12H0zm4-6h16v6H4z" />
            <path fill="#5d9148" d="M2 10h18v6H2zm4-4h10v4H6z" />
            <path fill="#4f7d42" d="M2 22h2v10H2zm6 0h2v8H8zm8 0h2v10h-2zm4-2h2v9h-2z" />
          </g>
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
        {/* Left wing: Statue of Liberty & Art Deco Manhattan skyline */}
        <g transform="translate(0 0)">
          {/* Skyline with Empire State stepped spire */}
          <path fill="#233347" d="M0 98V62h18v36zm18 0V46h20v52zm20 0V58h14v40z" />
          <path fill="#334a66" d="M22 38h12v8H22zm3-8h6v8h-6zm2-10h2v10h-2z" />
          <path fill="#ffe28a" opacity=".82" d="M4 68h2v2H4zm6 0h2v2h-2zm-6 8h2v2H4zm18-24h2v2h-2zm6 0h2v2h-2zm-6 8h2v2h-2zm6 8h2v2h-2zm16-6h2v2h-2zm0 8h2v2h-2z" />
          {/* Liberty Island seawall */}
          <path fill="#3a4c42" d="M52 94h68v6H52z" />
          {/* High-craft Statue of Liberty */}
          <g transform="translate(62 12)">
            {/* Star-fort & multi-tiered granite pedestal */}
            <path fill="#596360" d="M2 74h38v10H2zm6-14h26v14H8zm2-10h22v10H10z" />
            <path fill="#84918d" d="M2 74h22v10H2zm6-14h14v14H8zm2-10h14v10H10z" />
            <path fill="#3f4745" d="M12 52h18v2H12zm0 6h18v2H12zm-4 14h26v2H8z" />
            {/* Draped verdigris robe & tablet */}
            <path fill="#3f8f82" d="M14 26h14v24H14zm-2 8h4v16h-4z" />
            <path fill="#63b8a6" d="M15 26h8v24h-8zm12-10h4v18h-4z" />
            <path fill="#91decb" d="M16 28h3v20h-3zm12-12h2v14h-2z" />
            {/* Tablet in left hand */}
            <path fill="#34756a" d="M11 32h4v6h-4z" />
            {/* Head & 7-ray spiky crown */}
            <path fill="#63b8a6" d="M17 18h8v8h-8z" />
            <path fill="#91decb" d="M18 19h4v5h-4z" />
            <path fill="#7ed1be" d="M15 16h12v2H15zm2-3h2v3h-2zm4-2h2v5h-2zm4 2h2v3h-2z" />
            {/* Raised right arm + glowing golden torch */}
            <path fill="#d49e38" d="M26 10h6v6h-6z" />
            <path fill="#ffda75" d="M27 5h4v5h-4zm1-3h2v3h-2z" />
            <path fill="#fff3b0" opacity=".65" d="M25 2h8v8h-8z" />
          </g>
        </g>
        {/* Right wing: Pier Ferris Wheel & Coastal Lighthouse */}
        <g transform="translate(384 0)">
          {/* Wooden pier deck & support pilings */}
          <path fill="#4a3728" d="M0 92h128v5H0z" />
          <path fill="#2e2118" d="M6 97h4v12H6zm24 0h4v12h-4zm24 0h4v12h-4zm24 0h4v12h-4zm24 0h4v12h-4z" />
          {/* Illuminated Pier Ferris Wheel */}
          <g transform="translate(14 38)">
            {/* A-frame support legs */}
            <path fill="#94a3b8" d="M20 26h2v28h-2zm10 0h2v28h-2z" />
            <path fill="#64748b" d="M16 48h20v4H16z" />
            {/* Outer rim & inner spokes */}
            <path fill="#eef4f8" d="M16 2h20v2h6v6h2v20h-2v6h-6v2H16v-2h-6v-6H8V10h2V4h6z" />
            <path fill="#264c7a" d="M16 6h20v2h4v4h2v16h-2v4h-4v2H16v-2h-4v-4h-2V12h2V8h4z" />
            <path fill="#cbd5e1" opacity=".7" d="M25 6h2v28h-2zM10 19h32v2H10z" />
            <path fill="#ffda75" d="M24 18h4v4h-4z" />
            {/* Colorful gondola cars */}
            <path fill="#ff6b6b" d="M14 2h4v4h-4zm20 32h4v4h-4z" />
            <path fill="#ffda75" d="M34 2h4v4h-4zM14 34h4v4h-4z" />
            <path fill="#5ee0c4" d="M6 18h4v4H6zm36 0h4v4h-4z" />
          </g>
          {/* Tapered red-and-white striped Coastal Lighthouse */}
          <g transform="translate(76 20)">
            {/* Rocky headland */}
            <path fill="#4a5568" d="M4 66h40v8H4zm6-4h28v4H10z" />
            {/* Sweeping golden light beam */}
            <path fill="#fff8c4" opacity=".32" d="M-40 4l54 8v10l-54 8z" />
            <path fill="#ffe88a" opacity=".22" d="M-28 8l42 4v10l-42 4z" />
            {/* Tapered tower body */}
            <path fill="#eef4f8" d="M16 18h16v44H16zm-2 22h20v22H14z" />
            <path fill="#c43b2b" d="M16 26h16v10H16zm-2 20h20v10H14z" />
            <path fill="#cbd5e1" d="M28 18h4v44h-4zm2 22h4v22h-4z" />
            {/* Windows & wooden door */}
            <path fill="#1e293b" d="M22 30h4v5h-4zm-1 25h6v7h-6z" />
            {/* Black gallery railing + glass lantern room + cupola */}
            <path fill="#1e293b" d="M12 16h24v3H12z" />
            <path fill="#ffda75" d="M17 8h14v8H17z" />
            <path fill="#fff8c4" d="M20 9h8v6h-8z" />
            <path fill="#c43b2b" d="M15 4h18v4H15zm4-4h10v4H19zm4-4h2v4h-2z" />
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
              <path fill="#b8c4d4" d={`M${x} ${y}h1v${h}h-1zm${w - 1} 0h1v${h}h-1z`} />
              {/* Top crossbeam, horizontal struts & aviation beacon */}
              <path fill="#7c8a9e" d={`M${x} ${y}h${w}v2H${x}zm0 ${Math.floor(h * 0.25)}h${w}v2H${x}zm0 ${Math.floor(h * 0.5)}h${w}v2H${x}zm0 ${Math.floor(h * 0.75)}h${w}v2H${x}z`} />
              <path fill="#ff5858" d={`M${x + Math.floor(w / 2) - 1} ${y - 2}h2v2h-2z`} />
              {/* Crisp pixel X-bracing diagonals */}
              <path fill="#9aa5b5" d={`M${x + 2} ${y + 4}h2v2h-2zm${w - 6} 0h2v2h-2zm-2 4h2v2h-2zm4 0h2v2h-2zM${x + 2} ${y + 16}h2v2h-2zm${w - 6} 0h2v2h-2zm-2 4h2v2h-2zm4 0h2v2h-2z`} />
              {/* Concrete pier base */}
              <path fill="#1e2430" d={`M${x - 3} 94h${w + 6}v6H${x - 3}z`} />
              <path fill="#475569" d={`M${x - 3} 94h${w + 6}v1H${x - 3}z`} />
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

  if (world === "potato") {
    return (
      <svg className={s.world} viewBox="0 0 512 140" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true">
        <defs>
          <linearGradient id={id + "pt-sky"} x2="0" y2="1">
            <stop stopColor="#4f2d14" />
            <stop offset=".35" stopColor="#a86428" />
            <stop offset=".7" stopColor="#e8ab4f" />
            <stop offset="1" stopColor="#ffe79e" />
          </linearGradient>
          <linearGradient id={id + "pt-ground"} x2="0" y2="1">
            <stop stopColor="#7a4c22" />
            <stop offset=".45" stopColor="#5e3817" />
            <stop offset="1" stopColor="#3d220d" />
          </linearGradient>
        </defs>
        <rect width="512" height="140" fill={`url(#${id}pt-sky)`} />
        {/* Warm golden sun */}
        <circle cx="420" cy="30" r="14" fill="#fff4c4" opacity=".9" />
        <circle cx="420" cy="30" r="19" fill="#ffe17a" opacity=".25" />
        {/* Drifting butter-pat clouds */}
        <g opacity=".92">
          <path fill="#fff1a6" d="M36 22h34v10H36z" />
          <path fill="#ffd95a" d="M36 30h34v3H36z" />
          <path fill="#fff9d6" d="M40 24h26v3H40z" />
          <path fill="#fff1a6" d="M168 14h28v8h-28z" />
          <path fill="#ffd95a" d="M168 20h28v3h-28z" />
          <path fill="#fff1a6" d="M312 24h36v10h-36z" />
          <path fill="#ffd95a" d="M312 32h36v3h-36z" />
          <path fill="#fff9d6" d="M318 26h24v3h-24z" />
        </g>
        {/* Rolling mashed-potato & harvest hills */}
        <path fill="#8c5423" d="M0 104V76h28v-8h36v8h32v10h30v-14h42v-8h38v8h34v16h38v-12h44v-8h36v8h34v14h40v-10h42v-6h38v30z" />
        <path fill="#b87635" d="M0 104V86h46v-8h48v8h44v10h48v-10h54v-8h48v8h52v10h46v-8h44v-6h42v22z" />
        {/* Soil ground */}
        <rect y="102" width="512" height="38" fill={`url(#${id}pt-ground)`} />
        <rect y="102" width="512" height="4" fill="#c78a42" />
        {/* Furrowed potato rows */}
        <path fill="#4a2b12" d="M0 112h512v3H0zm0 10h512v3H0zm0 10h512v3H0z" />

        {/* Left wing: Potato Windmill (stone base, timber tower, thatched cap, lattice sails) */}
        <g transform="translate(26 30)">
          {/* Stone foundation base */}
          <path fill="#5c4f44" d="M14 54h36v18H14z" />
          <path fill="#7a6b5e" d="M16 54h22v18H16z" />
          <path fill="#453b33" d="M14 66h36v6H14z" />
          {/* Tapered cream plaster & timber tower */}
          <path fill="#c49b66" d="M18 36h28v18H18zm4-16h20v16H22z" />
          <path fill="#e6cc99" d="M20 36h16v18H20zm4-16h12v16H24z" />
          {/* Timber beams */}
          <path fill="#693b1a" d="M18 36h28v2H18zm0 16h28v2H18zm4-32h20v2H22zm10 0h2v34h-2z" />
          {/* Conical thatched roof */}
          <path fill="#8c4c1f" d="M18 18h28v4H18zm4-5h20v5H22zm4-4h12v4H26zm4-3h4v3h-4z" />
          <path fill="#b86b2d" d="M20 18h18v2H20zm4-5h14v2H24zm4-4h8v2H28z" />
          {/* Arched door & lit paned window */}
          <path fill="#42210d" d="M26 56h12v16H26zm2-2h8v2h-8z" />
          <path fill="#f5b743" d="M35 63h2v2h-2z" />
          <path fill="#ffe89e" d="M27 40h10v8H27z" />
          <path fill="#693b1a" d="M31 40h2v8h-2zm-4 3h10v2H27z" />
          {/* 4-blade cross-lattice wooden sails */}
          <g transform="translate(32 24)">
            {/* Center hub */}
            <path fill="#3d1e0c" d="M-3 -3h6v6h-6z" />
            <path fill="#f5b743" d="M-1 -1h2v2h-2z" />
            {/* Arms */}
            <path fill="#5c2e12" d="M-2 -26h3v52h-3zM-26 -2h52v3h-52z" />
            {/* Sail cloths with lattice ribs */}
            <path fill="#fff3d6" d="M1 -24h9v18H1zM-10 6h9v18h-9zM6 1h18v9H6zM-24 -10h18v9h-18z" />
            <path fill="#c49b66" d="M1 -18h9v1H1zm0 6h9v1H1zm4-12h1v18H5zM-10 12h9v1h-9zm0 6h9v1h-9zm4-12h1v18h-1zM12 1h1v9h-1zm6 0h1v9h-1zM6 5h18v1H6zm-24 -10h18v1h-18zm6-5h1v9h-1zm6 0h1v9h-1z" />
          </g>
        </g>

        {/* Centerpiece: Giant Crowned Mount Potato */}
        <g transform="translate(198 20)">
          {/* Royal golden crown */}
          <path fill="#f5b743" d="M40 16h36v8H40zm0-8h8v8h-8zm14-4h8v12h-8zm14 4h8v8h-8z" />
          <path fill="#ff5858" d="M56 14h4v4h-4z" />
          <path fill="#5ef2c8" d="M44 16h4v4h-4zm24 0h4v4h-4z" />
          {/* Potato mountain body */}
          <path fill="#5e3315" d="M24 84V52h8V38h10V28h12v-4h18v4h14v10h10v14h8v32z" />
          <path fill="#b57438" d="M28 84V54h8V40h10V30h12v-2h14v2h12v10h8v14h8v30z" />
          <path fill="#d89b52" d="M36 74V46h8V34h16v-2h10v8h8v16h6v18z" />
          {/* Potato eyes & spots */}
          <path fill="#7a461f" d="M36 48h6v4h-6zm42-6h6v4h-6zm-26 24h8v4h-8zm28 4h6v4h-6z" />
          {/* Smiling face */}
          <path fill="#2b1408" d="M46 52h6v8h-6zm20 0h6v8h-6z" />
          <path fill="#fff8dc" d="M47 53h2v2h-2zm20 0h2v2h-2z" />
          <path fill="#ff9e8a" d="M40 60h6v4h-6zm32 0h6v4h-6z" />
          <path fill="#2b1408" d="M52 64h14v3H52zm-2-2h2v2h-2zm16 0h2v2h-2z" />
        </g>

        {/* Right wing: High-craft French-Fry Fortress */}
        <g transform="translate(358 28)">
          {/* 9 staggered crispy golden fries with dark outline, toasted edges & salt flecks */}
          <g>
            <path fill="#a36214" d="M10 18h9v28h-9zm8-12h9v40h-9zm8 6h9v34h-9zm8-14h9v48h-9zm8 4h9v44h-9zm8-8h9v52h-9zm8 10h9v42h-9zm8 2h9v40h-9zm8 10h9v30h-9z" />
            <path fill="#f7cb4d" d="M11 19h7v27h-7zm8-12h7v39h-7zm8 6h7v33h-7zm8-14h7v47h-7zm8 4h7v43h-7zm8-8h7v51h-7zm8 10h7v41h-7zm8 2h7v39h-7zm8 10h7v29h-7z" />
            {/* Butter highlight ridges */}
            <path fill="#fff09c" d="M12 19h2v25h-2zm8-12h2v37h-2zm8 6h2v31h-2zm8-14h2v45h-2zm8 4h2v41h-2zm8-8h2v49h-2zm8 10h2v39h-2zm8 2h2v37h-2zm8 10h2v27h-2z" />
            {/* Salt flecks */}
            <path fill="#ffffff" d="M15 24h1v1h-1zm8-12h1v1h-1zm10 8h1v1h-1zm7-14h1v1h-1zm11 12h1v1h-1zm9-16h1v1h-1zm8 14h1v1h-1zm8 4h1v1h-1zm8 6h1v1h-1z" />
          </g>
          {/* Tapered crimson & gold striped carton fortress */}
          <path fill="#7a1511" d="M4 34h88v4H4zm4 4h80v36H8z" />
          <path fill="#c92822" d="M10 40h76v32H10z" />
          <path fill="#e33e34" d="M10 40h32v32H10z" />
          {/* Golden vertical stripes */}
          <path fill="#f5b743" d="M18 40h7v32h-7zm17 0h7v32h-7zm22 0h7v32h-7zm14 0h7v32h-7z" />
          <path fill="#ffe07d" d="M19 40h2v32h-2zm17 0h2v32h-2zm22 0h2v32h-2zm14 0h2v32h-2z" />
          {/* Scalloped gold rim & crest */}
          <path fill="#f5b743" d="M4 34h88v3H4zm6 36h76v4H10z" />
          <path fill="#fff09c" d="M4 34h88v1H4z" />
          <path fill="#f5b743" d="M42 46h12v10H42z" />
          <path fill="#7a1511" d="M44 48h8v6h-8z" />
          <path fill="#ffe88a" d="M46 50h4v2h-4z" />
          {/* Arched fortress gate */}
          <path fill="#2b1408" d="M42 60h12v14H42zm2-2h8v2h-8z" />
          <path fill="#ffcb6b" opacity=".7" d="M45 62h6v10h-6z" />
        </g>

        {/* Dancing pixel potato villagers */}
        <g>
          <g transform="translate(122 86)">
            <path fill="#5e3315" d="M2 0h10v2h2v10h-2v2H2v-2H0V2h2z" />
            <path fill="#d89b52" d="M2 2h10v10H2z" />
            <path fill="#2b1408" d="M4 5h2v2H4zm6 0h2v2h-2zM5 9h4v1H5z" />
            <path fill="#5ea335" d="M6 -3h2v3H6zm2-2h2v2H8z" />
          </g>
          <g transform="translate(152 90)">
            <path fill="#5e3315" d="M2 0h8v2h2v8h-2v2H2v-2H0V2h2z" />
            <path fill="#e3ac62" d="M2 2h8v8H2z" />
            <path fill="#2b1408" d="M4 4h1v2H4zm5 0h1v2H9zM5 7h4v1H5z" />
          </g>
          <g transform="translate(318 88)">
            <path fill="#5e3315" d="M2 0h10v2h2v10h-2v2H2v-2H0V2h2z" />
            <path fill="#d89b52" d="M2 2h10v10H2z" />
            <path fill="#2b1408" d="M4 5h2v2H4zm6 0h2v2h-2zM5 9h4v1H5z" />
            <path fill="#5ea335" d="M6 -3h2v3H6z" />
          </g>
        </g>
        {/* Scattered sprouts */}
        <path fill="#6bbf3d" d="M96 98h2v4h-2zm-2-2h2v2h-2zm4 0h2v2h-2zM296 98h2v4h-2zm-2-2h2v2h-2zm4 0h2v2h-2zM456 98h2v4h-2zm-2-2h2v2h-2zm4 0h2v2h-2z" />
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
      {/* Left wing: Polar research house & lattice radio tower */}
      <g transform="translate(0 0)">
        <g className={s.aurora} opacity=".7">
          <path fill="#3df2b6" opacity=".4" d="M12 20h92v8H12z" />
        </g>
        <path fill="#2d5575" d="M0 102l44-36 42 36z" />
        {/* Insulated Arctic research house on stilts */}
        <g transform="translate(14 66)">
          {/* Steel stilts */}
          <path fill="#475569" d="M8 28h4v8H8zm18 0h4v8h-4zm20 0h4v8h-4z" />
          {/* Snow-packed pitched roof */}
          <path fill="#ffffff" d="M2 12h54v4H2zm6-4h42v4H8zm8-4h26v4H16z" />
          <path fill="#c8e3f5" d="M4 14h50v2H4z" />
          {/* Bright orange polar safety wall & side airlock */}
          <path fill="#d96b27" d="M6 16h44v12H6z" />
          <path fill="#f08f42" d="M6 16h26v12H6z" />
          <path fill="#cbd5e1" d="M50 20h8v8h-8z" />
          <path fill="#334155" d="M52 22h4v6h-4z" />
          {/* Lit double-pane windows */}
          <path fill="#1e293b" d="M12 19h10v6H12zm16 0h10v6H28z" />
          <path fill="#ffda75" d="M13 20h8v4h-8zm16 0h8v4h-8z" />
          <path fill="#fff3b0" d="M13 20h3v2h-3zm16 0h3v2h-3z" />
          <path fill="#1e293b" d="M17 20h1v4h-1zm16 0h1v4h-1z" />
          {/* Warm chimney & smoke */}
          <path fill="#64748b" d="M36 0h5v8h-5z" />
          <path fill="#e2e8f0" opacity=".6" d="M38 -4h4v3h-4zm3-4h5v3h-5z" />
        </g>
        {/* Lattice steel radio tower with dish & beacon */}
        <g transform="translate(86 22)">
          <path fill="#94a3b8" d="M10 10h2v70h-2zM4 42h2v38H4zm14 0h2v38h-2z" />
          {/* Cross bracing */}
          <path fill="#cbd5e1" d="M6 26h10v2H6zm0 16h12v2H6zm-2 14h16v2H4zm-2 14h20v2H2z" />
          <path fill="#64748b" d="M6 44h2v2H6zm8 0h2v2h-2zm-8 14h2v2H6zm8 0h2v2h-2zm-6 14h2v2H8zm6 0h2v2h-2z" />
          {/* Top antenna + blinking red beacon */}
          <path fill="#e2e8f0" d="M10 0h2v10h-2z" />
          <path fill="#ff5858" d="M9 -2h4v4H9z" />
          <path fill="#ffadad" d="M10 -1h2v2h-2z" />
          {/* Satellite dish */}
          <path fill="#f1f5f9" d="M14 20h6v6h-6zm4-2h4v8h-4z" />
          <path fill="#475569" d="M12 22h2v4h-2z" />
        </g>
      </g>
      {/* Right wing: Detailed Polar Icebreaker Ship & whale tail */}
      <g transform="translate(384 0)">
        <g className={s.aurora} opacity=".7">
          <path fill="#8e78ff" opacity=".35" d="M24 18h84v6H24z" />
        </g>
        {/* Detailed icebreaker ship */}
        <g transform="translate(6 52)">
          {/* Aft radar mast & crane */}
          <path fill="#94a3b8" d="M40 2h2v20h-2zm-6 6h14v2H34z" />
          <path fill="#ff5858" d="M40 0h2v2h-2z" />
          {/* Twin black-and-orange exhaust stacks */}
          <path fill="#1e293b" d="M28 16h8v12h-8zm10 2h6v10h-6z" />
          <path fill="#f08f42" d="M28 20h8v3h-8zm10 2h6v2h-6z" />
          {/* Multi-deck white bridge superstructure */}
          <path fill="#eef5fc" d="M18 24h36v14H18zm4-6h22v6H22z" />
          <path fill="#cbd5e1" d="M18 34h36v4H18z" />
          {/* Bridge & cabin windows */}
          <path fill="#1e293b" d="M26 20h14v3H26z" />
          <path fill="#ffda75" d="M27 21h4v2h-4zm5 0h4v2h-4zm5 0h2v2h-2z" />
          <path fill="#ffda75" d="M22 28h4v3h-4zm8 0h4v3h-4zm8 0h4v3h-4zm8 0h4v3h-4z" />
          {/* Crimson & black armored icebreaker hull */}
          <path fill="#b82c25" d="M2 38h78v10H2zm78-2h14l-6 12h-8z" />
          <path fill="#dc463b" d="M2 38h68v4H2z" />
          {/* White waterline & steel bow */}
          <path fill="#f8fafc" d="M4 44h84v2H4z" />
          <path fill="#1e293b" d="M6 46h80v4H6z" />
          {/* Hull portholes & anchor */}
          <path fill="#ffe28a" d="M14 40h2v2h-2zm10 0h2v2h-2zm10 0h2v2h-2zm10 0h2v2h-2zm10 0h2v2h-2z" />
          <path fill="#e2e8f0" d="M74 40h3v3h-3z" />
        </g>
        {/* Whale tail on icy water */}
        <path fill="#2c4d6e" d="M102 112h6v-8h-8v-4h10v6h4v-6h10v4h-8v8z" />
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
