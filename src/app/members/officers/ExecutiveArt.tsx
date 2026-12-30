import { Ace } from "@/components/site/Ace";

const floors = {
  president: ["President’s corner office", "#503242", "#a4543b", "#ffab68", "#ffdf91"],
  evp: ["Executive boardroom", "#193e48", "#227970", "#4cabb0", "#aef6ce"],
  vp: ["Conference room", "#343259", "#565098", "#9682d6", "#ffc2ad"],
  lobby: ["Reception with Ace", "#154452", "#11857a", "#53b8bb", "#fff3bc"],
  archive: ["Records archives", "#443547", "#945037", "#d58449", "#ffd28a"],
};
const ink = "#0b162d", steel = "#344962", mint = "#78ffcd", gold = "#ffb650", ivory = "#fff1ce";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function Worker({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  const skin = x % 2 ? "#cd8058" : "#ffbd84";
  return <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <path fill={ink} d="M-6 0v-21h12v19h3v3H1v-9h-2v9h-7v-1z"/>
    <path fill={steel} d="M-5-9v-10h10v9H0v2z"/>
    <path fill={ivory} d="M0-20h5v3H3v4H2v-4H0z"/>
    <path fill={mint} d="M2-19h2v5H2z"/>
    <g className="exec-nod" style={{ animationDelay: `-${x % 4}s` }}>
      <path fill={ink} d="M-6-20v-9h2v-3h9v2h2v9H5v2h-8v-1z"/>
      <path fill={skin} d="M-4-25h4v-3h6v7H3v2H0v-2h-2v-2h-2z"/>
      <path fill={x % 2 ? "#784136" : steel} d="M-5-26v-3h2v-2h7v2H0v2h-3v1z"/>
      <path fill={ink} d="M4-26h1v2H4z"/>
      <path fill={gold} d="M-3-23h1v2h-1z"/>
    </g>
    <g className="exec-type">
      <path fill={ink} d="M-5-17h4v3h10v4H-5z"/>
      <path fill="#55708a" d="M-4-17h3v4h6v2h-9z"/>
      <path fill={skin} d="M5-14h4v3H5z"/>
    </g>
  </g>;
}

function Palm({ x }: { x: number }) {
  return <g transform={`translate(${x} 76)`}>
    <path fill="#083337" d="M-9-13H9v12H6v3H-6v-3h-3z"/>
    <path fill="#258077" d="M-7-12H6v10H-6z"/>
    <path fill={gold} d="M-9-13H9v2H-9zm4 10h10v1H-5z"/>
    <path fill="#119575" d="M-1-13v-9h-6v-3h-4v-7h6v3h3v4h2v-12h4v-3h3v10H4v6h3v-4h6v5h-3v3H3v7z"/>
    <path fill={mint} d="M-10-31h4v2h-4zm11-5h2v6H1zm7 9h4v2H8z"/>
  </g>;
}

function Shelves({ x }: { x: number }) {
  return <g transform={`translate(${x} 13)`}>
    <rect width="48" height="58" fill={ink}/>
    {range(4).map(row => <g key={row} transform={`translate(2 ${row * 14 + 2})`}>
      {range(7).map(i => <g key={i} transform={`translate(${i*6+1} 0)`}>
        <rect y={(i+row)%3} width="5" height={11-(i+row)%3} fill={["#a96043",steel,"#257574","#ce9359"][(i*3+row)%4]}/>
        <path fill={ivory} d="M1 4h3v2H1zm0 5h3v1H1z"/>
      </g>)}
      <path fill="#90513b" d="M0 11h44v2H0z"/>
      <path fill={gold} d="M0 11h44v1H0z"/>
    </g>)}
  </g>;
}

export function ExecutiveArt({ kind }: { kind: keyof typeof floors }) {
  const [name, wall, trim, sky, glow] = floors[kind];
  const lobby = kind === "lobby", archive = kind === "archive", board = kind === "evp";
  const meeting = board || kind === "vp";
  return <svg role="img" aria-label={`${name} and elevator cutaway`} viewBox="0 0 300 100" width="100%" style={{ display: "block" }} shapeRendering="crispEdges">
    <style>{`
      @media (prefers-reduced-motion: no-preference) {
        @keyframes exec-up { 50% { transform: translateY(-2px) } }
        @keyframes exec-steam { to { transform: translateY(-7px); opacity: 0 } }
        @keyframes exec-lift { 0%,20% {transform: translateY(0)} 80%,100% {transform: translateY(37px)} }
        .exec-nod { animation: exec-up 3s steps(2) infinite }
        .exec-type { animation: exec-up .65s steps(2) infinite }
        .exec-steam { animation: exec-steam 2s steps(7) infinite }
        .exec-lift { animation: exec-lift 9s steps(37) infinite alternate }
      }
      @media (prefers-reduced-motion: reduce) { .exec-ace * { animation: none !important } }
    `}</style>
    <rect width="300" height="100" fill={ink}/>
    <path fill={wall} d="M4 6h254v87H4z"/>
    <path fill={trim} d="M4 68h254v24H4z"/>
    <path fill={ink} opacity=".45" d="M4 71h254v4H4zm0 12h254v1H4zm0 7h254v2H4z"/>
    {range(11).map(i => <path key={i} stroke={wall} d={`M${31+i*20} 68l${(i-5)*5} 24`}/>)}
    <rect x="12" y="11" width="238" height="48" fill={sky}/>
    <path fill={glow} d="M12 31h238v28H12z" opacity=".6"/>
    <path fill={ivory} d="M48 18h10v2h2v10h-2v2H48v-2h-2V20h2zM66 24h22v1H66zm131-4h19v1h-19z"/>
    {range(24).map(i => <g key={i} transform={`translate(${12+i*10} ${33+(i*13)%19})`}>
      <path fill={i%2 ? steel : wall} d="M0 0h3v-3h4v3h3v26H0z"/>
      <path fill={i%3 ? gold : mint} d="M2 2h2v2H2zm4 0h2v2H6zM2 6h2v2H2zm4 4h2v2H6z"/>
    </g>)}
    <path fill={wall} d="M4 59h254v9H4zM250 31h4v28h-4z"/>
    {range(9).map(i => <g key={i} transform={`translate(${10+i*30} 9)`}>
      <path fill={ink} d="M0 0h4v52H0z"/>
      <path fill={trim} d="M3 0h1v50H3z"/>
    </g>)}
    <path fill={ink} d="M4 58h254v4H4zM4 6h254v5H4z"/>
    <path fill={gold} d="M8 58h246v1H8zm0-51h246v1H8z"/>
    {archive && [8,57,155,204].map(x => <Shelves key={x} x={x}/>)}
    {kind === "president" && <>
      <Shelves x={202}/>
      <path fill={ink} d="M15 62h56v14H15zM20 53h47v12H20z"/>
      <path fill="#bd6543" d="M21 54h21v10H21zm23 0h22v10H44zM16 63h7v8h-7zm48 0h6v8h-6z"/>
      <path fill={gold} d="M23 65h41v2H23z"/>
      <path fill={ink} d="M110 68V41h4v-4h23v4h4v27z"/>
      <path fill={trim} d="M113 63V42h25v21z"/>
    </>}
    {(meeting || lobby) && <g transform={`translate(${board ? 91 : lobby ? 96 : 159} 13)`}>
      <rect width="70" height="36" fill={ink}/>
      <rect x="2" y="2" width="66" height="32" fill={wall} stroke={gold}/>
      {lobby ? <>
        <path fill={mint} fillRule="evenodd" d="M31 6h8v4h4v6h4v5H23v-5h4v-6h4zm2 6h4v5h-4z"/>
        <text x="35" y="30" textAnchor="middle" fill={ivory} fontFamily="monospace" fontSize="8" fontWeight="bold" letterSpacing="2">ACCESS</text>
      </> : <>
        <path fill={ivory} d="M7 6h23v2H7zm0 5h14v1H7zm0 3h17v1H7zM7 28h56v1H7z"/>
        <path fill={mint} d="M32 27v-7h5v7zm8 0V16h5v11zm8 0V18h5v9zm8 0V9h5v18z"/>
        <path fill={gold} className="exec-nod" d="M56 6h5v2h-5z"/>
      </>}
    </g>}
    {(kind === "vp" ? [33,83,143,240] : [33,83,179,229]).map(x => <g key={x} transform={`translate(${x} 0)`}>
      <path fill={ink} d="M-1 4h2v12h4v3h2v3H-7v-3h2v-3h4z"/>
      <path fill={gold} d="M-6 20H6v3H-6z"/>
      <path fill={ivory} d="M-4 21H4v2H-4z"/>
      <path fill={glow} opacity=".14" d="M-6 23H6l12 26h-36z"/>
    </g>)}
    {!archive && <><Palm x={lobby ? 57 : 19}/><Palm x={lobby ? 203 : 241}/></>}
    <path fill={ink} opacity=".55" d="M49 85l14-14h137l14 14z"/>
    <path fill={wall} stroke={gold} d="M57 83l10-10h128l10 10z"/>
    {lobby ? <g transform="translate(118 39) scale(.36)"><g className="exec-ace exec-nod"><Ace index={0}/></g></g>
      : meeting ? <>
        {(board ? [63,101,145,183] : [64,102,143]).map(x => <Worker key={x} x={x} y={71} flip={x>120}/>)}
        {!board && <Worker x={210} y={66} flip/>}
      </> : <Worker x={archive ? 113 : 124} y={72}/>}
    <g transform={`translate(130 0) scale(${board ? 1.55 : lobby ? 1.16 : 1} 1)`}>
      <path fill={ink} d="M-54 63h108v5h-5v12h-98V68h-5z"/>
      <path fill={lobby ? "#cfb986" : trim} d="M-47 68h94v10h-94z"/>
      <path fill={wall} d="M-42 70h84v7h-84z"/>
      <path fill={meeting ? "#a15a3f" : "#d18755"} d="M-54 63l7-5h94l7 5v2H-54z"/>
      <path fill={ivory} d="M-54 63h108v1H-54z"/>
      <path fill={gold} d="M-47 68h94v1h-94zm8 4h10v1h-10zm68 0h10v1H29z"/>
    </g>
    {(board ? [74,119,164,207] : [lobby ? 101 : 146]).map(x => <g key={x} transform={`translate(${x} 61)`}>
      <path fill={ink} d="M-10-12h20v10H2v1h5v2H-7v-2h5v-1h-8z"/>
      <path fill={steel} d="M-9-11H9v8H-9z"/>
      <path className="exec-type" fill={mint} d="M-2-7h4v2h-4z"/>
    </g>)}
    {meeting && (board ? [83,128,173] : [90,174]).map(x => <g key={x} transform={`translate(${x} 86)`}>
      <path fill={ink} d="M-10-6v-17h2v-2H8v2h2v17H2v4h7v2H-9v-2h7v-4z"/>
      <path fill={wall} d="M-8-22H8v13H-8z"/>
      <path fill={trim} d="M-8-22H8v3H-8z"/>
    </g>)}
    {archive && [37,62,191,215].map(x => <g key={x} transform={`translate(${x} 80)`}>
      <path fill={ink} d="M0 0v-18h23V0z"/>
      <path fill="#bc7647" d="M2-16h19v14H2z"/>
      <path fill={ivory} d="M1-17h21v3H1zm5 6h10v5H6z"/>
      <path fill={steel} d="M8-10h6v2H8z"/>
    </g>)}
    <g transform={`translate(${meeting ? 97 : lobby ? 154 : 105} 61)`}>
      <path fill={ink} d="M-4-6h11v5H4v2h-8z"/>
      <path fill={ivory} d="M-3-5h6v5h-6zm6 0h3v3H5v-2H3z"/>
      <path className="exec-steam" fill={ivory} d="M-2-8v-3h1v3zm3-3v-3h1v3z"/>
    </g>
    <path fill={steel} d="M4 94h254v2H4zm260-94h2v100h-2zm30 0h2v100h-2z"/>
    {range(10).map(i => <path key={i} fill={steel} d={`M262 ${i*10}h7v2h-7zm29 0h7v2h-7z`}/>)}
    <path stroke="#8298a4" d="M271 100V11h17v89m-13 0V11h9v89"/>
    {[273,286].map(x => <g key={x} transform={`translate(${x} 10)`}>
      <path fill={gold} d="M-6-3h3v-3h6v3h3v6H3v3h-6V3h-3z"/>
      <path fill={steel} d="M-4-3h8v6h-8z"/>
      <path className="exec-type" fill={ivory} d="M-1 0h2v2h-2z"/>
    </g>)}
    <g className="exec-lift">
      <path fill={ink} stroke={gold} d="M268 21h24v35h-24z"/>
      <path fill={steel} d="M270 27h20v26h-20z"/>
      <path fill={trim} d="M271 29h8v23h-8zm10 0h8v23h-8z"/>
      <path fill={mint} d="M273 23h14v2h-14zm0 9h1v13h-1zm10 0h1v13h-1z"/>
      <path fill={gold} d="M271 54h4v2h-4zm7 0h4v2h-4zm7 0h4v2h-4z"/>
    </g>
  </svg>;
}
