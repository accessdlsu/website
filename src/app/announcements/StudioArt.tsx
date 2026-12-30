import s from "./Broadcast.module.css";

export function Radio() {
  return <svg className={s.radio} aria-hidden viewBox="-28 -27 56 50" shapeRendering="crispEdges">
      <path d="M-9-10L15-24" stroke="#ffdf95" strokeWidth="3"/>
      <path fill="#132435" d="M-23-12h46v31h-46z"/>
      <path fill="#ef7353" d="M-21-10h42v26h-42z"/>
      <path fill="#ffb866" d="M-20-10h40v3h-40z"/>
      <circle cx="-9" cy="3" r="9" fill="#273345"/><circle cx="-9" cy="3" r="5" fill="#687789"/>
      <path fill="#ffe899" d="M3-4h15v6H3zM4 6h5v5H4zm9 0h5v5h-5z"/>
      <path stroke="#8e3630" strokeWidth="2" d="M12-4v6"/>
  </svg>;
}

export function Antenna() {
  return <svg aria-hidden className={s.antenna} viewBox="0 0 126 40" shapeRendering="crispEdges">
    <path fill="none" stroke="#9faab9" strokeWidth="3" d="M60 37L8 4m58 33 51-29"/>
    <path fill="#e8dfbf" d="M6 1h7v7H6zm108 3h7v7h-7z"/>
    <path fill="#111b2a" d="M43 40v-6h7v-6h26v6h7v6z"/>
    <path fill="#997266" d="M48 39v-3h6v-5h18v5h6v3z"/>
  </svg>;
}

export function TapeStack() {
  return <svg aria-hidden className={s.stack} viewBox="0 0 240 79" shapeRendering="crispEdges">
    {[-1,1].map(side=><g key={side} transform={`translate(120 0) scale(${side} 1)`}>
      {["#f48167","#ffd271","#84e0bf","#b0a0f1","#e591bb"].map((color,i)=>
        <g key={color} transform={`translate(${47+i*13} ${14+(i%3)*4})`}>
          <path fill="#101225" d="M0 0h13v50H0z"/>
          <path fill="#383856" d="M1 1h10v47H1z"/>
          <path fill={color} d="M2 4h8v29H2zm0 35h8v3H2z"/>
          <path stroke="#332a44" strokeWidth="2" d="M6 8v15"/>
        </g>)}
    </g>)}
    <path fill="#21192c" d="M0 63h240v10H0z"/><path fill="#c57858" d="M0 63h240v4H0z"/>
    <path fill="#101228" d="M68 9h104v54H68z"/><path fill="#474768" d="M71 12h98v46H71z"/>
    <path fill="#191e34" d="M76 17h88v29H76z"/>
    {["#ff8466","#ffdd86","#77ddbd","#998aec"].map((color,i)=><path key={color} fill={color} d={`M99 ${21+i*5}h42v5H99z`}/>)}
    {[90,150].map(x=><g key={x}><circle cx={x} cy="31" r="11" fill="#d5d2dc"/><circle cx={x} cy="31" r="5" fill="#171a2a"/></g>)}
    <path fill="#bdb7bf" d="M80 50h80v3H80z"/>
  </svg>;
}

const symbols = {
  bulletin: "M1 2h12v3h2v9H1zM3 4v4h4V4zm6 0v1h2V4zm0 3v1h2V7zm-6 3v2h8v-2zm10-3v5h1V7z",
  archive: "M0 2h16v12H0zM2 4v6h12V4zm1 1h3v4H3zm7 0h3v4h-3zM4 11v1h8v-1z",
  save: "M3 1h10v14h-2v-2H9v-2H7v2H5v2H3zM5 3v2h6V3z",
  reset: "M1 8l6-5v4l6-4v10L7 9v4zM14 3h2v10h-2z",
  mail: "M0 2h16v12H0zM2 4l6 5 6-5zm0 3v5h12V7l-6 4z",
  play: "M3 1h2v2h3v2h3v2h3v2h-3v2H8v2H5v2H3z",
  search: "M3 0h6v2h2v2h1v5h-2v2h2v1h2v2h2v2h-4v-2h-2v-2H8v-1H3V9H1V2h2zm1 2v1H3v5h1v1h4V8h2V4H9V2z",
};

export function KeyIcon({ name }: { name: keyof typeof symbols }) {
  return <svg aria-hidden width="18" height="18" viewBox="0 0 16 16" shapeRendering="crispEdges">
    <path fill="currentColor" fillRule="evenodd" d={symbols[name]}/>
  </svg>;
}
