import { useId } from "react";
import { Ace } from "@/components/site/Ace";
import s from "./Station.module.css";

export function Station({ night }: { night: boolean }) {
  const id = useId();

  return (
    <div className={s.station} data-night={night} aria-hidden="true">
      <svg className={s.panorama} viewBox="0 0 960 430" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--sky-top)" />
            <stop offset=".58" stopColor="var(--sky-mid)" />
            <stop offset="1" stopColor="#091e29" />
          </linearGradient>
          <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#dffff0" stopOpacity=".72" />
            <stop offset=".32" stopColor="#72cdd2" stopOpacity=".22" />
            <stop offset="1" stopColor="#061923" stopOpacity=".92" />
          </linearGradient>
          <linearGradient id={`${id}-marquee`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe994" />
            <stop offset=".45" stopColor="#ffb84e" />
            <stop offset="1" stopColor="#e8664f" />
          </linearGradient>
          <pattern id={`${id}-brick`} width="32" height="18" patternUnits="userSpaceOnUse">
            <path fill="#245361" d="M0 0h30v2H0zm16 9h16v2H16zM0 9h12v2H0z" />
            <path fill="#112f3d" d="M0 3h32v2H0zm0 12h32v2H0z" />
          </pattern>
          <pattern id={`${id}-windows`} width="28" height="34" patternUnits="userSpaceOnUse">
            <path fill="var(--window-dim)" d="M4 5h8v10H4zm14 0h7v10h-7zM4 21h8v9H4zm14 0h7v9h-7z" />
            <path className={s.windowGlow} fill="var(--window-bright)" d="M6 7h4v7H6zm14 16h4v7h-4z" />
          </pattern>
        </defs>

        <rect width="960" height="430" fill={`url(#${id}-sky)`} />
        <path fill="#b7e1d5" opacity=".1" d="M0 148h960v5H0zm0 38h960v3H0z" />
        <g className={s.stars}>
          <path fill="#fff1a9" d="M64 54h4v4h-4zm73 42h2v2h-2zm84-68h4v4h-4zm108 47h3v3h-3zm109-53h2v2h-2zm90 77h4v4h-4zm111-55h3v3h-3zm100 80h4v4h-4zm119-62h2v2h-2z" />
          <path fill="#9be9e1" d="M112 142h3v3h-3zm112-64h2v2h-2zm159 35h4v4h-4zm130-73h2v2h-2zm192 58h3v3h-3zm111-30h2v2h-2z" />
          <path fill="#fff8d7" d="M302 29h2v9h-2zm-4 4h10v2h-10zm425 43h2v9h-2zm-4 4h10v2h-10z" />
        </g>
        <g className={s.moon}>
          <path fill="#ffe9a1" d="M161 58h26v4h7v7h4v20h-4v8h-7v5h-26v-4h-8v-7h-4V70h4v-7h8z" />
          <path fill="#f4c978" d="M158 67h7v6h-7zm19-2h7v8h-7zm-12 20h9v7h-9z" />
        </g>
        <g className={s.clouds}>
          <path fill="var(--cloud)" d="M28 132h16v-8h10v-8h18v5h12v11h18v14H28z" />
          <path fill="var(--cloud)" d="M757 112h15v-8h10v-7h18v7h12v9h18v13h-73z" />
          <path fill="var(--cloud-shade)" d="M28 146h74v5H28zm729-28h74v5h-74z" />
        </g>
        <path fill="var(--mountain-far)" d="M0 265 103 176l53 40 79-69 68 53 75-102 89 98 73-63 87 77 70-49 69 53 58-34 156 71v179H0z" />
        <path fill="var(--mountain-snow)" d="m208 179 27-32 48 53-32-16-12 13-12-18-15 10zm91 18 79-102 86 98-48-27-19 17-22-35-32 38-15-5zm169-11 37-39 50 52-34-14-13 10-12-18-17 11zm151 25 37-26 47 39-32-13-12 10-12-18-16 10z" />
        <path fill="var(--mountain-mid)" d="M0 292 128 207l58 45 77-62 70 58 76-51 65 63 88-70 69 51 78-55 66 57 86-70 97 72v185H0z" />
        <path fill="var(--mountain-shadow)" d="m0 292 128-85-44 87-30 10-17 25zm263-102 70 58-36-12-24 20-35-28zm211 70 88-70-49 84-27 18zm147-8 78-55-49 72-28-9z" />

        <g className={s.distantCity}>
          <rect y="283" width="960" height="147" fill="var(--ground-back)" />
          {Array.from({ length: 20 }, (_, i) => {
            const top = [244, 263, 229, 271, 252, 216, 250, 235, 268, 242][i % 10];
            return <g key={i} transform={`translate(${i * 48} ${top})`}><path fill="var(--city-dark)" d={`M0 0h40v${430 - top}H0z`} /><path fill="var(--city-trim)" d="M0 0h40v5H0z" /><rect x="4" y="10" width="32" height={430 - top - 14} fill={`url(#${id}-windows)`} /></g>;
          })}
          <path fill="#071b28" d="M0 337h960v93H0z" /><path fill="#1d4a53" d="M0 337h960v7H0z" />
        </g>

        <g className={s.tower}>
          <path fill="#071923" d="M744 365h25L759 126h-5z" /><path fill="#9bc8b7" d="M755 365h5l-8-239h-3z" /><path stroke="#bdd4c1" strokeWidth="3" fill="none" d="M730 365 753 126l27 239M780 365 753 126m-20 184h40m-34-42h28m-22-43h18m-14-42h11" />
          <path fill="#9f4f4b" d="M725 360h62v6h-62zm7-47h46v5h-46zm5-45h35v5h-35z" /><path fill="#122d38" d="M716 365h80v6h-80z" /><path className={s.beacon} fill="#ff6c67" d="M748 111h13v11h-13z" /><path fill="#fff2aa" d="M751 113h6v5h-6z" />
          <path className={s.wave} fill="none" stroke="#eff9ca" strokeWidth="3" d="M737 92q-19 14 0 29m35-29q19 14 0 29" /><path className={s.waveWide} fill="none" stroke="#8de8d8" strokeWidth="3" d="M727 77q-31 30 0 59m55-59q31 30 0 59" /><path className={s.waveFar} fill="none" stroke="#b9f0df" strokeWidth="2" d="M718 63q-42 43 0 86m73-86q42 43 0 86" /><path fill="#ffcf6b" d="M750 96h9v8h-9z" />
        </g>
        <g className={s.stationBuilding}>
          <path fill="#071923" d="M255 366V216h24v-18h36v-13h330v13h36v18h24v150z" />
          <rect x="266" y="214" width="428" height="151" fill="#173b48" /><rect x="276" y="224" width="408" height="130" fill={`url(#${id}-brick)`} />
          <path fill="#4d8e8b" d="M255 208h464v9H255zm11 147h442v10H266z" /><path fill="#8ccbb5" d="M273 219h414v5H273zm7 132h400v4H280z" />
          <path fill="#0b2632" d="M256 227h67v139h-67zm395 0h68v139h-68z" /><path fill="#3b787c" d="M260 231h59v4h-59zm395 0h60v4h-60z" />
          <rect x="264" y="241" width="51" height="111" fill={`url(#${id}-windows)`} /><rect x="659" y="241" width="51" height="111" fill={`url(#${id}-windows)`} />
          <path fill="#0a202c" d="M312 229h336v137H312z" /><rect x="324" y="238" width="312" height="112" fill="#214d57" /><path fill="#6eb2a5" d="M324 238h312v7H324zm0 105h312v7H324z" />
          <path fill="#0d2b38" d="M333 249h294v91H333z" /><rect x="340" y="256" width="280" height="77" fill={`url(#${id}-glass)`} /><path fill="#d7f2d0" opacity=".45" d="M347 260h7v68h-7zm266 0h7v68h-7z" />
          <path fill="#143744" d="M340 330h280v10H340z" /><path fill="#d4a45f" d="M349 334h27v4h-27zm39 0h7v4h-7zm15 0h7v4h-7zm15 0h27v4h-27zm117 0h27v4h-27zm39 0h7v4h-7zm15 0h7v4h-7zm15 0h27v4h-27z" />
          {[0, 1, 2, 3].map((index) => { const x = 350 + index * 68; return <g key={index} className={s.cozyWindow}><rect x={x} y="262" width="52" height="62" fill="#f7c86f" opacity=".18" /><path fill="#f5db91" d={`M${x} 262h52v5h-52zm0 57h52v5h-52z`} /><path fill="#d8775f" d={`M${x} 262h7v62h-7zm45 0h7v62h-7z`} /><g transform={`translate(${x + 7} 274) scale(.5)`}><Ace index={index} /></g></g>; })}
          <path fill="#061923" d="M317 188h326v42H317z" /><path fill="#5b9c91" d="M311 184h338v8H311zm14-13h310v10H325z" /><rect x="330" y="194" width="300" height="30" fill="#442d38" /><rect className={s.marquee} x="338" y="200" width="284" height="17" fill={`url(#${id}-marquee)`} />
          <path fill="#ffe8a1" d="M345 203h4v4h-4zm272 0h4v4h-4z" /><text className={s.marqueeText} x="480" y="214" textAnchor="middle" fill="#fff8c7" fontFamily="monospace" fontSize="16" fontWeight="900" letterSpacing="3">ON AIR</text><path fill="#ffdf80" d="M331 220h18v4h-18zm280 0h18v4h-18z" />
          <g transform="translate(432 171)">
            <path fill="#102737" d="M-15 0v-6h10v-14H5v14h10v6z"/>
            <g transform="rotate(-25 0 -22)">
              <path fill="#173549" d="M-30-32h60v9h-6v6h-8v5h-32v-5h-8v-6h-6z"/>
              <path fill="#72a4b1" d="M-28-30h56v5h-8v6H9v4H-9v-4h-11v-6h-8z"/>
              <path fill="#c9efe4" d="M-30-33h60v5h-60z"/>
              <path stroke="#ffd180" strokeWidth="3" fill="none" d="M-14-31L0-48l14 17"/>
              <path fill="#ff9256" d="M-4-52h8v8h-8z"/>
            </g>
          </g>
          <g className={s.rooftop}><path fill="#0a202b" d="M286 180h46v-25h25v25h18v8h-89z" /><path fill="#7bb8a9" d="M294 169h31v5h-31zm47-9h12v5h-12zm-47 28h67v5h-67z" /><path fill="#122f3b" d="M606 181h50v-31h28v31h16v7H606z" /><path fill="#8bd0b8" d="M614 169h34v5h-34zm47-13h15v5h-15zm-47 29h77v5h-77z" /><path fill="#d8a561" d="M372 162h11v18h-11zm7-8h4v8h-4zm171 7h12v20h-12zm7-7h4v8h-4z" /><path className={s.steam} fill="#b9e1d1" d="M377 148h4v-8h5v-9h4v17h-5v9h-8zm177 2h5v-7h4v-10h4v17h-5v8h-8z" /></g>
        </g>

        <g className={s.foreground}><path fill="#091e29" d="M0 371h960v59H0z" /><path fill="#245551" d="M0 371h960v8H0z" /><path fill="#397b6b" d="M53 388h6v42h-6zm12-12h5v54h-5zm13 8h5v46h-5zm801 8h6v38h-6zm12-15h5v53h-5zm13 10h5v43h-5z" /><path fill="#153b44" d="M112 409h736v5H112zm82 13h572v4H194z" /><path className={s.fireflies} fill="#ffe88c" d="M245 356h4v4h-4zm73 18h3v3h-3zm335-20h4v4h-4zm79 14h3v3h-3zm-421 30h3v3h-3z" /></g>
      </svg>
    </div>
  );
}
