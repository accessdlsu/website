import { Ace } from "@/components/site/Ace";
import s from "./Mountain.module.css";

type Climber = { name: string; points: number; rank: number; avatar: number };

const ledges = [
  [600, 174], [378, 230], [822, 230], [225, 294], [975, 294], [456, 306],
  [744, 306], [334, 366], [866, 366], [524, 366], [676, 366], [600, 310],
] as const;
const stars = [[72, 78, 3], [156, 126, 2], [260, 58, 2], [364, 94, 3], [478, 42, 2], [706, 68, 3], [824, 116, 2], [974, 48, 3], [1106, 102, 2]] as const;
const fireflies = [[118, 352], [178, 382], [296, 327], [920, 350], [1012, 378], [1090, 328]] as const;

export function Mountain({ players }: { players: Climber[] }) {
  return <div className={s.scene} aria-hidden>
    <svg viewBox="0 0 1200 500" preserveAspectRatio="xMidYMax meet" shapeRendering="crispEdges">
      <defs>
        <linearGradient id="mountain-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#365787" />
          <stop offset=".33" stopColor="#536da0" />
          <stop offset=".62" stopColor="#b17b9b" />
          <stop offset=".82" stopColor="#d99882" />
          <stop offset="1" stopColor="#101c32" />
        </linearGradient>
        <linearGradient id="mountain-aurora" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#9fffe1" stopOpacity="0" />
          <stop offset=".35" stopColor="#9fffe1" stopOpacity=".34" />
          <stop offset=".62" stopColor="#c4a9ff" stopOpacity=".22" />
          <stop offset="1" stopColor="#9fffe1" stopOpacity="0" />
        </linearGradient>
        <g id="mountain-pine">
          <path fill="#152a42" d="M0 0h-5v-9h-9v-5h5v-6h-4v-5h6v-8h5v-9h5v9h5v8h6v5h-4v6h5v5H5v9z" />
          <path fill="#277e78" d="M-12-14h6v-7h-4v-4h6v-8h4v20H2v5h-14z" />
          <path fill="#49b485" d="M-5-33h4v10h-4zm-7 19h6v4h-6z" />
        </g>
        <g id="mountain-cloud">
          <path fill="#d8d8ef" opacity=".25" d="M0 12V5h18V-3h22v-9h19v6h27v9h21v9h15v7H0z" />
          <path fill="#f3e2e6" opacity=".55" d="M9 8V2h20v-8h17v-7h13v8h24v7h18v6H9z" />
        </g>
        <g id="mountain-island">
          <path fill="#1c2b44" d="M0 0h118v14h-13v13H89v13H73v11H53V43H36V33H18V21H0z" />
          <path fill="#4c435d" d="M11 7h62v13H58v12H35V21H11z" />
          <path fill="#74d49d" d="M0 0h118v7H0z" />
          <path fill="#b7f3aa" d="M8 7h36v4H8zm58 0h30v4H66z" />
          <use href="#mountain-pine" x="23" y="0" />
          <use href="#mountain-pine" x="78" y="0" transform="scale(.72) translate(30 0)" />
        </g>
        <radialGradient id="cottage-light">
          <stop stopColor="#ffbf55" stopOpacity=".65"/>
          <stop offset="1" stopColor="#ff9533" stopOpacity="0"/>
        </radialGradient>
        <g id="cottage-window">
          <rect width="9" height="11" fill="#392537"/>
          <path fill="#ffa84f" d="M1 1h7v8H1z"/>
          <path fill="#fff7ad" d="M1 1h7v5H1z"/>
          <circle className={s.lantern} cx="4" cy="5" r="11" fill="url(#cottage-light)"/>
          <path fill="#723c32" d="M4 1h1v8H4zM1 4h7v1H1z"/>
          <path fill="#ffcf89" d="M-1 10h11v1H-1z"/>
        </g>
        <g id="mountain-cottage">
          {/* Stone chimney, plaster gable and shaded timber side wall. */}
          <path fill="#242339" d="M36 20V6h-2V2h12v4h-2v14zM4 48V23L18 8h22l12 15v25z"/>
          <path fill="#926777" d="M37 6h5v12h-5zM35 3h10v2H35z"/>
          <path fill="#deb396" d="M37 7h3v2h-3zm2 4h3v2h-3z"/>
          <path fill="#efba7c" d="M6 44V24L18 10l12 14v20z"/>
          <path fill="#996052" d="M32 26h18v18H32z"/>
          <path fill="#623747" d="M6 26h24v3H6zm2 3h2v15H8zm16 0h2v15h-2zm-7-15h2v12h-2zm15 14h18v3H32zm0 5h18v2H32zm0 6h18v2H32z"/>
          <path fill="#302337" d="M0 24h3v-4h3v-4h3v-4h3V8h3V5h26v4h3v4h3v4h3v4h3v3h3v4H30v-4h-3v-4h-3v-4h-3v-4h-6v4h-3v4H9v4H6v4H0z"/>
          <path fill="currentColor" d="M3 23h2v-3h3v-4h3v-4h3V8h3V6h23v4h3v4h3v4h3v4h3v3H32v-3h-3v-4h-3v-4h-3v-4h-8v4h-3v4H9v4H6v3H3z"/>
          <path fill="#341e40" opacity=".4" d="M24 11h19v2H24zm3 4h19v2H27zm3 4h19v2H30zm3 4h19v2H33z"/>
          <path fill="#ffdbab" d="M16 6h24v2H16zm-3 4h3v3h-3zm-3 4h3v3h-3zm-3 4h3v3H7zm-3 4h3v2H4z"/>
          <path fill="#503141" d="M13 46V32h2v-2h6v2h2v14z"/>
          <path fill="#93523b" d="M15 33h6v12h-6z"/>
          <path fill="#ffdc76" d="M19 38h2v2h-2z"/>
          <use href="#cottage-window" x="14" y="16"/>
          <use href="#cottage-window" x="37" y="31"/>
          <path fill="#70607a" d="M5 45h7v2H5zm19 0h10v2H24zm12 0h7v2h-7zm9 0h6v2h-6z"/>
          <path fill="#cf9f79" d="M12 45h12v2H12zm-2 2h16v1H10z"/>
        </g>
        <pattern id="summit-rock" width="96" height="64" patternUnits="userSpaceOnUse">
          <rect width="96" height="64" fill="#293951"/>
          <path fill="#394963" d="M0 0h24v30H12v13H0zm42 9h30v22H60v10H42zm34 31h20v16H76zM21 48h27v16H21z"/>
          <path fill="#1c2f48" d="M27 0h9v37h-6v8h-9v-9h6zm47 0h22v18H85v15H74zM51 46h19v18H51z"/>
          <path fill="#4b5d72" d="M0 0h18v5H0zm42 9h20v5H42zM21 48h13v4H21zm55-8h13v4H76z"/>
        </pattern>
        <pattern id="summit-grass" width="58" height="16" patternUnits="userSpaceOnUse">
          <rect width="58" height="16" fill="#1f665c"/>
          <path fill="#39a274" d="M0 0h58v7H38v5H21V8H9v6H0z"/>
          <path fill="#6bd98b" d="M13 3h10v3H13zm30 0h9v5h-9z"/>
        </pattern>
      </defs>

      <rect width="1200" height="500" fill="url(#mountain-sky)" />
      <path className={s.aurora} fill="url(#mountain-aurora)" d="M-40 120q170-90 340 0t340 0t340 0t260 0v35q-170-90-340 0t-340 0t-340 0t-260 0z" />
      <g className={s.stars}>
        {stars.map(([x, y, size], i) => <path key={i} stroke={i % 3 === 0 ? "#fff0b0" : "#bdf7ff"} d={`M${x - size} ${y}h${size * 2}M${x} ${y - size}v${size * 2}`} />)}
        <path fill="#fff0b0" d="M101 42h4v4h4v3h-4v4h-4v-4h-4v-3h4zM1070 152h3v3h3v3h-3v3h-3v-3h-3v-3h3z" />
      </g>
      <g transform="translate(1000 74)">
        <g className={s.moon}>
          <path fill="#ffd996" d="M0 0h28v5h7v7h5v28h-5v7h-7v5H0v-5h-7v-7h-5V12h5V5h7z" />
          <path fill="#e9a77f" d="M5 8h8v6H5zm18 13h9v7h-9zM8 35h7v6H8z" />
        </g>
        <path fill="#ffe9ae" opacity=".35" d="M-19 24h5V9h7V2h34v7h7v15h5v10h-5v-7h-7V19H20v-7H8v7H-5v8h-14z" />
      </g>
      <g className={s.cloud}>
        <use href="#mountain-cloud" x="38" y="119" />
        <use href="#mountain-cloud" x="714" y="142" transform="scale(.82) translate(160 31)" />
      </g>

      <rect y="287" width="1200" height="213" fill="#354a73" />
      {[38, 242, 450, 678, 894, 1110].map((x,i) => (
        <g key={x} transform={`translate(${x} ${[226,172,198,162,185,216][i]})`}>
          <path fill="#526993" d="M-158 154L-14 0h28l144 154z"/>
          <path fill="#40577f" d="M0 0h14l144 154H-42L6 56l-22 10z"/>
          <path fill="#becfe7" d="M-52 41L-14 0h28l32 34-23-8-8 13L-5 21l-18 17-6-9z"/>
        </g>
      ))}
      <path fill="#293f62" d="M0 314l100-62 82 51 94-93 91 74 226-79 220 71 133-68 95 101 81-61 78 49v203H0z"/>
      <g className={s.float}>
        <use href="#mountain-island" x="54" y="203" />
        <svg x="134" y="161" width="36" height="42" viewBox="0 0 72 84"><Ace index={6}/></svg>
        <svg x="1091" y="149" width="30" height="35" viewBox="0 0 72 84"><Ace index={7}/></svg>
        <use href="#mountain-island" x="1025" y="184" transform="scale(.82) translate(225 40)" />
      </g>

      <rect y="345" width="1200" height="155" fill="#192c44"/>
      {[1,-1].map(side => (
        <g key={side} transform={`translate(600 0) scale(${side} 1)`}>
          <path fill="#26384d" d="M0 174h76v22h16v17h18v17h180v21h12v22h17v21h121v23h14v19h146v120H0z"/>
          <path fill="#42516a" d="M68 180h8v16h16v17h18v17h-9v31H80v-38H68zM260 240h30v11h12v22h17v21h-32v-17h-27z"/>
          <use href="#mountain-cottage" transform="translate(488 288)" color="#cc5960"/>
          <use href="#mountain-cottage" transform="translate(544 300) scale(.75)" color="#438e94"/>
          <g transform="translate(528 288)" fill="#e7e2f5">
            <path className={s.smoke} d="M-3 0v-4h-3v-5h5v-3h6v6H2v6zM4-16h7v-5H4z"/>
          </g>
          <use href="#mountain-pine" transform="translate(477 336) scale(1.4)"/>
          <use href="#mountain-pine" x="585" y="336"/>
          <use href="#mountain-pine" x="139" y="230"/>
          <use href="#mountain-pine" transform="translate(167 230) scale(.7)"/>
          <use href="#mountain-pine" x="414" y="294"/>
          <use href="#mountain-pine" transform="translate(334 294) scale(.72)"/>
          <path fill="#21655d" d="M440 336h160v14H440z"/>
          <path fill="#6fbc7d" d="M440 336h160v4H440z"/>
        </g>
      ))}
      {/* Each ledge has a continuous grass lip and a solid cliff face beneath it. */}
      {[
        [520,174,160,144],[306,230,196,140],[698,230,196,140],
        [154,294,234,124],[812,294,234,124],[382,306,436,97],
        [238,366,724,88],
      ].map(([x,y,w,h]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect x="8" width={w-16} height={h} fill="#1b2e46"/>
          <rect x="8" y="10" width={w-16} height={h-12} fill="url(#summit-rock)"/>
          <path fill="#14263c" d={`M0 6h${w}v12h-9v7H9v-7H0z`}/>
          <rect width={w} height="16" fill="url(#summit-grass)"/>
          <path fill="#87e99e" d={`M0 0h${w}v4H0z`}/>
          {[24,w-31].map(offset => <g key={offset} transform={`translate(${offset} 0)`}>
            <path fill="#52bd80" d="M0 0v-6h3v3h4v-7h3V0zm5 12h5v17H5zm8 0h4v10h-4z"/>
            <path fill="#ffde87" d="M6-12h5v5H6z"/>
          </g>)}
        </g>
      ))}
      <path fill="#267996" d="M575 325h50v115h-50z"/>
      <path fill="#48c9cd" d="M581 325h35v115h-35z"/>
      <path className={s.water} fill="none" stroke="#a4f6ed" strokeWidth="4" strokeDasharray="17 10" d="M584 327v107m10-100v100m14-107v106m10-98v102"/>
      <path fill="#affff4" d="M575 325h50v5h-13v4h-16v-4h-21zm-11 106h10v-7h8v5h13v-4h11v6h14v-6h10v8h9v6h-75z"/>
      <path fill="#318698" d="M496 438h208v6h-26v7H522v-7h-26z"/>
      <path fill="#74ddd3" d="M536 439h58v3h-58zm82 5h47v3h-47z"/>
      {[8,51,105,151,196,241,284,395,474,725,785,915,965,1014,1064,1110,1155,1191].map((x,i) =>
        <use key={x} href="#mountain-pine" transform={`translate(${x} 454) scale(${x<225 || x>975 ? 1.6+i%3*.45 : .8+i%2*.45})`}/>
      )}
      <g className={s.fireflies}>
        {fireflies.map(([x,y]) => <rect key={x} x={x} y={y} width="4" height="4" fill="#ffe990"/>)}
      </g>

      <g transform={players.length ? "translate(600 75)" : "translate(600 148)"}>
        <g className={s.crown}>
          <path fill="#52324b" d="M-35 18h70v8h-70z" />
          <path fill="#d08355" d="M-27 11h54v8h-54z" />
          <path fill="#ffd34d" stroke="#6e3e37" strokeWidth="2" d="M-25 10l-5-27 15 10 15-17 15 17 15-10-5 27z" />
          <path fill="#fff1a0" d="M-24 5h48v5h-48zM-22-6l7 5h-8zm22-9l8 9H0zm22 9h-8l-7 5h15z" />
        </g>
      </g>

      {ledges.map(([x, y], i) => {
        const p = players[i];
        const size = i === 0 ? 64 : i < 3 ? 52 : 34;
        return <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          {i < 3 && <g transform="translate(0 17)">
            <path fill="#101c32" d="M-36 0h72v32H20v5H8v5H-8v-5h-12v-5h-16z"/>
            <path fill={["#ffcf54","#cbe5fc","#f1a273"][i]} d="M-32 2h64v26H18v5H6v5H-6v-5h-12v-5h-14z"/>
            <path fill="#233047" d="M-28 5h56v20H15v4H4v4h-8v-4h-11v-4h-13z"/>
            <text textAnchor="middle" y="21" fontSize="15" fontWeight="900" fill="#fff7cf">#{i+1}</text>
          </g>}
          {p && <g>
            <title>{p.name} · {p.points} pts</title>
            <svg x={-size / 2} y={-size * 1.12} width={size} height={size * 1.17} viewBox="0 0 72 84"><Ace index={p.avatar} /></svg>
          </g>}
        </g>;
      })}

      <path fill="#101c32" d="M0 451h1200v49H0z" />
      <path fill="#17273e" d="M0 474h182v-7h76v7h85v26H0zm1200 0h-182v-7h-76v7h-85v26h343z" />
    </svg>
  </div>;
}
