import { Ace } from "@/components/site/Ace";
import s from "./PlazaMap.module.css";

const ink = "#292841";
const wood = "#ae593b";
const cream = "#fff1c1";

function Bench() {
  return <g transform="translate(311 193)">
    <ellipse cy="1" rx="31" ry="4" fill="#253848" opacity=".34"/>
    <path fill={ink} d="M-26-26h5v23h3v5h-10v-5h2zM21-26h5v23h2v5H18v-5h3z"/>
    {[-25,-19,-13].map((y,i) => <g key={y} transform={`translate(0 ${y})`}>
      <path fill={ink} d="M-25-1h50v7h-50z"/>
      <path fill={wood} d="M-24 0h48v5h-48z"/>
      <path fill="#ee9954" d="M-24 0h48v3h-48z"/>
      <path stroke="#ffcf80" d="M-24 0H24"/>
      <path stroke="#9b4e37" d={i===1 ? "M-14 2h9m4 0h10" : "M-8 3H8m3-2h5"}/>
      <path stroke="#613244" strokeWidth="2" d="M-22 2h2m40 0h2"/>
    </g>)}
    <path fill={ink} d="M-25-11h50l4 4v4h-58v-4z"/>
    <path fill="#c06840" d="M-24-10h48l3 3v2h-54v-2z"/>
    <path fill="#fdbb6e" d="M-24-10h48v1h-48zm-2 2h52v1h-52z"/>
    {[-1,1].map(dir => <g key={dir} transform={`scale(${dir} 1)`}>
      <path fill={ink} d="M22-16h6v2h2v10h-3v-8h-5zM24-4h4v5h-4z"/>
      <path fill="#6a8c8b" d="M23-15h4v2h-4zm5 2h1v6h-1zM25-3h1v3h-1z"/>
      <path fill="#ffe0a1" d="M24-24h1v2h-1zm1 12h2v2h-2z"/>
    </g>)}
    <path fill="#402d43" d="M-7-24H7v4H-7z"/>
    <path stroke="#fcd97b" d="M-5-22h3m1 0h6"/>
  </g>;
}

function Fountain() {
  return <g transform="translate(240 154)">
    <ellipse cy="7" rx="43" ry="16" fill="#87583f" opacity=".38"/>
    <ellipse cy="5" rx="40" ry="15" fill="#697588" stroke={ink} strokeWidth="2"/>
    {[-36,-30,-19,-6,6,19,30,36].map(x => <path key={x} stroke="#384760" strokeWidth="2"
      d={`M${x} ${Math.round(15*Math.sqrt(1-x*x/1600))}v5`}/>)}
    <ellipse rx="40" ry="15" fill="#ffdfaa" stroke={ink} strokeWidth="2"/>
    <ellipse rx="37" ry="13" fill="none" stroke="#fffbe1" strokeWidth="2"/>
    <ellipse rx="34" ry="11" fill="#247588" stroke="#535668" strokeWidth="2"/>
    <ellipse cy="2" rx="33" ry="9" fill="#44c0d6"/>
    <ellipse cy="3" rx="28" ry="6" fill="none" stroke="#a8fffa" strokeDasharray="9 4 3 6" className={s.water}/>
    <path fill="#3b5369" stroke={ink} strokeWidth="2" d="M-16 5V0h4v-6h4v-19H8v19h4v6h4v5z"/>
    <path fill="#aec4bc" d="M-7-25H5v17H-7zM-15 0h30v2h-30z"/>
    <path fill="#637d87" d="M-5-21h2v10h-2zm6 0h2v10H1z"/>
    <path fill="#ffe293" stroke={ink} strokeWidth="2" d="M-17-28h34v4h-3v3h-28v-3h-3z"/>
    <path stroke="#ba7444" strokeWidth="2" d="M-14-24h28"/>
    <g transform="translate(-12 -55) scale(.333333)"><Ace index={0}/></g>
    {[-1,1].map(dir => <g key={dir} transform={`scale(${dir} 1)`}>
      <path d="M12-24q14-10 15 24M8-17Q21-17 21 4" fill="none" stroke="#50cfe7" strokeWidth="3"/>
      <path className={s.water} d="M12-25q14-10 15 24M8-18Q21-18 21 3" fill="none" stroke="#e5ffff" strokeWidth="2" strokeDasharray="5 3"/>
      <path className={s.splash} fill="#e4fffa" d="M23-2h3v2h-3zm5-2h2v2h-2zm-9 6h4v2h-4zm10-1h2v2h-2z"/>
    </g>)}
    <path fill="#293550" stroke="#f7c565" d="M-17-9h34V1h-34z"/>
    <text y="-1" fontSize="8" fill={cream}>ACCESS</text>
  </g>;
}

function Bulletin() {
  return <g transform="translate(51 184)">
    <ellipse rx="30" ry="4" fill="#185348" opacity=".45"/>
    <path stroke={ink} strokeWidth="6" d="M-20 0v-34M20 0v-34"/>
    <path stroke={wood} strokeWidth="3" d="M-20 0v-34M20 0v-34"/>
    <path fill="#804436" stroke={ink} strokeWidth="2" d="M-25-34h50v28h-50z"/>
    <path fill="#cc8854" d="M-22-31h44v22h-44z"/>
    {[-19,-6,7].map((x,i) => <g key={x} transform={`translate(${x} ${i===1?-26:-29})`}>
      <path fill="#79403b" d="M1 2h11v15H1z"/>
      <path fill={[cream,"#a3dce7","#ffbb92"][i]} d="M0 0h11v15H0z"/>
      <path fill="#b53e43" d="M4-1h3v3H4z"/>
      <path stroke="#734550" d="M2 5h7M2 8h6m-6 3h4"/>
    </g>)}
    <path fill="#21554e" stroke={ink} strokeWidth="2" d="M-29-31v-4h4v-4h4v-4h42v4h4v4h4v4z"/>
    <path fill="#60bd88" d="M-21-42h42v2h-42zm-4 4h50v2h-50z"/>
    <path stroke="#ffda84" strokeWidth="2" d="M-28-33h56"/>
  </g>;
}

function PostBox() {
  return <g transform="translate(425 184)">
    <ellipse rx="21" cy="1" ry="4" fill="#204445" opacity=".36"/>
    <path fill="#3f4861" stroke={ink} strokeWidth="2" d="M-14 0v-4h5v-15H9v15h5v4z"/>
    <path fill="#8096a5" d="M-7-13h3v9h-3zm-5 10h23v1h-23z"/>
    <path fill="#a53043" stroke={ink} strokeWidth="2" d="M-16-9v-25h3v-4h4v-2H9v2h4v4h3v25z"/>
    <path fill="#f45649" d="M-14-11v-22h3v-4h4v-2H5v3h4v25z"/>
    <path fill="#ff9b6b" d="M-13-33h2v20h-2zm3-3h3v2h-3zm4-2h8v2h-8z"/>
    <path fill={ink} d="M-11-31H7v5h-18zM13-45h2v20h-2z"/>
    <path fill="#ffd263" d="M14-45h9v6h-9zM-10-27H6v1h-16zM12-28h3v3h-3z"/>
    <path fill={cream} stroke="#883443" d="M-10-23H6v10h-16zM-10-23l8 6 8-6"/>
  </g>;
}

function Campfire() {
  return <g transform="translate(140 198)">
    <ellipse fill="#6c473c" rx="26" ry="10"/>
    <circle className={s.glow} fill="#ffc04a" cy="-11" r="27" opacity=".3"/>
    {Array.from({length:12},(_,i) => <g key={i} transform={`translate(${Math.round(20*Math.cos(i*Math.PI/6))} ${Math.round(7*Math.sin(i*Math.PI/6))})`}>
      <path fill="#766678" stroke={ink} d="M-5 2v-4h2v-2h6v2h2v4z"/>
      <path fill="#c9ac89" d="M-3-3h6v2h-6z"/>
    </g>)}
    {[-1,1].map(dir => <g key={dir} transform={`scale(${dir} 1)`}>
      <path stroke={ink} strokeWidth="7" d="M-12-5l24 8"/>
      <path stroke={wood} strokeWidth="5" d="M-12-5l24 8"/>
      <circle cx="12" cy="3" r="3" fill="#f7ba6d" stroke={ink}/>
    </g>)}
    <g className={s.flame}>
      <path fill="#e44c29" d="M-13-4v-12h4v4h2v-12h4v5h3v-13h3v6h4v12h3v-5h3v14H9v4H-9v-3Z"/>
      <path fill="#ff9b29" d="M-9-4v-6h4v-7h4v5h3v-11h2v12h4v8H4v2H-6v-3z"/>
      <path fill="#fff690" d="M-4-1v-8l3 2 2-7 4 10v3z"/>
    </g>
    <path className={s.embers} fill="#ffe188" d="M-10-21h2v3h-2zm13-9h2v2H3zm5 6h2v3H8z"/>
  </g>;
}

export function PlazaPark() {
  return <>
    <Fountain/><Bulletin/><PostBox/><Bench/><Campfire/>
    {([["BOARD",51,192],["POST",425,193],["BENCH",311,204],["CAMPFIRE",140,217]] as const).map(([label,x,y]) =>
      <g key={label} transform={`translate(${x} ${y})`}>
        <path fill="#392a3d" stroke="#291e31" d="M-25-5h2v-3h46v3h2v9h-2v2h-46V4h-2z"/>
        <path stroke="#ecb760" d="M-22-6h44M-22 4h44"/>
        <text y="2" fontSize="8" fill="#fff6cd">{label}</text>
      </g>)}
  </>;
}
