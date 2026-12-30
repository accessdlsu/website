import { Ace } from "@/components/site/Ace";
import s from "./Arena.module.css";

export function Crest({ kind }: { kind: "crown" | "compass" | "cup" | "scroll" }) {
  return <svg aria-hidden className={s.crest} viewBox="-64 -23 128 46" shapeRendering="crispEdges">
    {[1,-1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      <path fill="#b96534" d="M12 0h8v-4h10v-4h12v-4h12v6h-6v6h-7v5h-7v5H23v4H12z"/>
      <path fill="#ffda79" d="M12-2h8v-4h10v-4h12v-4h12v6h-7v5h-8v5h-6v5H22v4H12z"/>
      <path fill="#fff8d1" d="M21-6h9v-4h12v-4h12v3H44v4H32v4H21zM26 1h8v2h-8z"/>
      <path fill="#a3563e" d="M16 5h8v-3h5v3h-4v3h-9zm14-6h8v-2h5v2h-4v2h-9z"/>
      <path className={s.spark} fill="#fff2aa" d="M55 2h2v4h4v2h-4v4h-2V8h-4V6h4zM26-18h3v3h-3z"/>
    </g>)}
    <g className={s.relic}>
      {kind==="crown" && <>
        <path fill="#833d2c" d="M-19-12h5v4h5v4h4v-7h3v-6h4v6h3v7h4v-4h5v-4h5v10h-3v11h-2v7h-28V9h-2V-2h-3z"/>
        <path fill="#ffbb38" d="M-17-10l9 8 8-13 8 13 9-8-4 17h-26zm5 20h24v4h-24z"/>
        <path fill="#fff29a" d="M-17-10l9 8 8-13v6L-7 2h-4zm5 20h16v2h-16z"/>
        <path fill="#0c5d63" d="M0-7l6 7-6 7-6-7z"/><path fill="#6fffe2" d="M0-5l4 5h-8z"/>
      </>}
      {kind==="compass" && <>
        <circle r="17" fill="#252944" stroke="#ffcb6b" strokeWidth="3"/>
        <circle r="13" fill="#11506a" stroke="#61d7e3" strokeDasharray="2 3"/>
        <path fill="#fff8c4" d="M-16 0l13-3L0-16 3-3 16 0 3 3 0 16-3-13z"/>
        <g className={s.needle}><path fill="#ff8665" d="M-4-3L10-12 4 3z"/><path fill="#74ffe7" d="M-4-3l-6 15L4 3z"/><circle r="3" fill="#ffd275"/></g>
      </>}
      {kind==="cup" && <>
        <path fill="none" stroke="#ffd16d" strokeWidth="3" d="M-10-10h-7v8h3v4h8m16-12h7v8h-3v4H6"/>
        <path fill="#cf712e" d="M-12-15h24V0H9v5H4v7h7v6h-22v-6h7V5h-5V0h-3z"/>
        <path fill="#ffd557" d="M-11-14H9V0H6v3H2v10h6v3H-9v-3h7V4h-5V1h-4z"/>
        <path fill="#fff9ba" d="M-12-15h24v3h-24zm3 5h3v9h-3zM0-10l4 5-4 5-4-5z"/>
      </>}
      {kind==="scroll" && <>
        <path fill="#aa5528" d="M-15-15h27v4h3v4h-4v21H7v3h-22v-4h-2V8h4v-19h-2z"/>
        <path fill="#ffe49a" d="M-11-14h22v3H8v23h-19zM-15 9H4v5h-19z"/>
        <path stroke="#99613e" strokeWidth="2" d="M-7-8H5M-7-4H2M-7 0h6"/>
        <path fill="#ab392d" d="M4 6h8v12l-4-3-4 3z"/><circle cx="8" cy="6" r="6" fill="#f26942"/><circle cx="8" cy="6" r="3" fill="#ffdb81"/>
      </>}
    </g>
  </svg>;
}

export function Camp() {
  return <svg className={s.camp} aria-hidden viewBox="0 0 360 112" shapeRendering="crispEdges">
    <defs>
      <radialGradient id="camp-light">
        <stop stopColor="#ffb635" stopOpacity=".9"/>
        <stop offset="1" stopColor="#ff872e" stopOpacity="0"/>
      </radialGradient>
      <g id="camp-stone">
        <path fill="#30263a" d="M0 2h3V0h8v3h3v5H0z"/>
        <path fill="#776175" d="M1 3h3V1h6v3h2v2H1z"/>
        <path fill="#efaa71" d="M3 1h7v2H3z"/>
      </g>
    </defs>
    <path fill="#102327" d="M0 101h17v-5h20V85h85v-4h162v6h46v9h20v6h10v10H0z"/>
    <path fill="#245242" d="M6 101h20v-7h19v-7h263v4h21v8h14v6H6z"/>
    <path fill="#56834d" d="M30 95h78v-4h64v-6h115v6h26v4h-43v5H53z"/>
    <ellipse cx="194" cy="94" rx="82" ry="15" fill="url(#camp-light)"/>
    {/* Ridge tent with overlapping canvas panels, stitched hem and guy lines. */}
    <path fill="#231e2d" d="M26 94L71 21h66l38 67-65 10z"/>
    <path fill="#b85233" d="M74 24h61l36 62-62 8z"/>
    <path fill="#e87b36" d="M77 26h55l32 54-53 6z"/>
    <path fill="#ffad4a" d="M78 26h24l33 57-24 3z"/>
    <path fill="#ffd079" d="M74 23h61v4H74zM30 92l42-68 37 70z"/>
    <path fill="#8b392f" d="M42 91l30-55 27 57z"/>
    <path fill="#312037" d="M48 91l24-48 21 49z"/>
    <path fill="#f28b3c" d="M72 36l-8 40-22 15zm1 0 8 40 17 16z"/>
    <path fill="#ffd579" d="M54 71l12 4-2 4-12-4zm24 4 11-4 2 4-11 4z"/>
    <path fill="#66353a" d="M110 42h20l12 21h-20z"/>
    <path fill="#ffcf65" d="M114 44h15l9 16h-15z"/>
    <path fill="none" stroke="#7e4430" strokeWidth="2" d="M121 43l10 18m-13-9h16"/>
    <path fill="none" stroke="#ffdb92" strokeWidth="1.5" strokeDasharray="3 2" d="M110 90l55-6M102 28l31 54"/>
    <path fill="none" stroke="#fce0a5" strokeWidth="1.5" d="M15 97L72 23l53 76M134 24l43 62"/>
    <path fill="#77412b" d="M12 91h4v10h-4zm111 2h4v10h-4zM65 15h4v5h-4zm10 0h4v5h-4z"/>
    <path fill="#fff2ae" d="M69 19h6v6h-6z"/>
    <circle cx="71" cy="79" r="22" fill="url(#camp-light)"/>
    <path fill="#452938" d="M65 73h3v-4h6v4h3v3h-2v9h2v3H65v-3h2v-9h-2z"/>
    <path fill="#fff394" d="M68 76h6v9h-6z"/>
    {/* Fire pit */}
    <circle cx="196" cy="70" r="48" fill="url(#camp-light)" opacity=".56"/>
    {[168,181,194,207].map((x,i) => <use key={x} href="#camp-stone" x={x} y={i===0||i===3?85:82}/>)}
    <path stroke="#402634" strokeWidth="9" d="M175 94l41-12m-42 0 42 13"/>
    <path stroke="#a8522c" strokeWidth="5" d="M175 94l41-12m-42 0 42 13"/>
    <g className={s.flame}>
      <path fill="#db4227" d="M177 83V65h5v6h5V54h6V37h5v8h5v12h4v14h4v-9h4v21h-5v6h-28v-6z"/>
      <path fill="#ff8b24" d="M181 81v-7h9V59h5V48h4v13h5v15h6v8h-5v5h-20v-8z"/>
      <path fill="#ffdf44" d="M186 84v-7h7V65h5v7h4v7h4v7h-5v4h-12v-6z"/>
      <path fill="#fffbc4" d="M192 89v-6h3v-7h3v6h3v7z"/>
    </g>
    {[164,176,189,202,215].map((x,i) => <use key={x} href="#camp-stone" x={x} y={96-Math.abs(i-2)*2}/>)}
    <path className={s.embers} fill="#ffdf76" d="M184 52h3v4h-3zm20-20h3v4h-3zm6 17h2v3h-2zm-17-26h2v3h-2z"/>
    <svg x="232" y="51" width="36" height="42" viewBox="0 0 72 84"><Ace index={7}/></svg>
    {/* Two carved waymarkers and an enamel mountain badge. */}
    <path fill="#291f29" d="M293 94V19h4v-5h7v5h4v75z"/>
    <path fill="#925336" d="M296 20h8v73h-8z"/>
    <path fill="#c48847" d="M296 20h3v73h-3z"/>
    <path fill="#241f2a" d="M266 25h65l15 13-15 13h-65zM321 52v23h-52l-13-11 13-12z"/>
    <path fill="#a65a32" d="M269 28h61l12 10-12 10h-61zM318 55v17h-48l-10-8 10-9z"/>
    <path fill="#dc9348" d="M269 28h61l12 10-13-6h-60zM270 55h48v3h-48l-10 6z"/>
    <path fill="#69382b" d="M271 44h23v2h-23zm38-9h15v2h-15zm-24 33h26v2h-26z"/>
    <path fill="#fff0ad" d="M302 37h21v-5l10 7-10 6v-5h-21zM291 61h-15v-4l-9 7 9 6v-5h15z"/>
    <path fill="#205152" stroke="#f6bb5f" strokeWidth="2" d="M275 31h20v13h-5v3h-10v-3h-5z"/>
    <path fill="#c1f5ce" d="M276 42l6-8 4 5 3-4 5 7z"/>
    <path fill="#f5bc66" d="M299 60h3v3h-3zm12 0h3v3h-3z"/>
    {[30,113,155,264,310,326].map(x => <path key={x} transform={`translate(${x} 97)`} fill="#74ac5c" d="M0 0v-6h3v3h3v-8h3V0z"/>)}
    <path className={s.spark} fill="#ffdd77" d="M19 63h3v3h-3zm203-36h3v3h-3zm108 52h3v3h-3zM89 9h3v3h-3z"/>
  </svg>;
}

export function GalleryWindows() {
  return <svg aria-hidden className={s.windows} viewBox="0 0 480 200" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges">
    {[1,-1].map(side => <g key={side} transform={`translate(240 0) scale(${side} 1)`}>
      {[85,162].map(x => <g key={x} transform={`translate(${x} 25)`}>
        <path fill="#17142d" d="M0 142V35h5V23h6v-8h9V8h9V0h12v8h9v7h9v8h6v12h5v107z"/>
        <path fill="#544379" d="M7 124V38h5V26h6V18h9v-7h16v7h9v8h6v12h5v86z"/>
        <path fill="#372f67" d="M11 120V41h5V29h7v-7h8v-7h8v7h8v7h7v12h5v79z"/>
        <path fill="#6763a2" d="M14 44h11v73H14zm31 0h11v73H45zM28 30h14v87H28z"/>
        <path fill="#a878a3" d="M14 65l11-13v24L14 89zm31 12V53l11 12v24zm-17 4V58l7 7 7-7v23l-7 7z"/>
        <path fill="#ebae85" d="M35 18l14 20-14 20-14-20z"/>
        <path fill="#624676" d="M35 22l10 16-10 16-10-16z"/>
        <path fill="#ffeda9" className={s.spark} d="M35 26l2 10 6 2-6 2-2 10-2-10-6-2 6-2z"/>
        <path fill="#211933" d="M3 120h64v7H3zm5 12h54v5H8z"/>
        <path fill="#b98671" d="M6 120h58v2H6zm7 12h44v1H13z"/>
        <path fill="#efcbff" opacity=".1" d="M13 45h14l-49 105h-22zm30 0h10L8 150H-7z"/>
      </g>)}
      <path fill="#100f22" d="M0 172h240v28H0z"/>
      {[0,1,2,3,4].map(i => <path key={i} fill="#43325b" d={`M0 ${143+i*6}h${100+12*i}v3H0z`}/>)}
    </g>)}
  </svg>;
}
