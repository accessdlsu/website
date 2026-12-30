import { useId } from "react";
import { CampusDetails, CampusLandmarks } from "@/components/home/CampusLandmarks";
import { officerGroups } from "./21st-archives/OfficerCredits";
import { Officers } from "./Officers";
import s from "./about.module.css";

export function Campus() {
  const id = useId();
  return (
    <div className={s.campus}>
      <svg aria-hidden="true" viewBox="-95 -12 480 210" shapeRendering="crispEdges">
        <defs>
          <CampusDetails id={id} />
          <pattern id={id+"city"} width="72" height="100" y="63" patternUnits="userSpaceOnUse">
            <path fill="#36566a" d="M0 100V22h14V8h10V4h2v4h4v38h5V28h14V14h17v12h6v74z"/>
            <path fill="#638894" d="M16 10h3v42h-3zm5 0h3v42h-3zm30 6h13v3H51zm0 6h13v3H51zm0 6h13v3H51z"/>
            <path fill="#ffd68a" d="M3 26h3v2H3zm5 5h3v2H8zm0 6h3v2H8zm32-6h5v2h-5z"/>
          </pattern>
        </defs>
        <path fill={`url(#${id}city)`} opacity=".7" d="M-95 63h480v90H-95z"/>
        <path fill="#153d30" d="M-95 110h480v88H-95z"/>
        {Array.from({ length: 23 }, (_, i) =>
          <use key={i} href={`#${id}leaf`} x={i*22-100} y={95-i%3*4}/>
        )}
        <CampusLandmarks id={id} courtyard />
        {/* Extend the hall around the courtyard using the same arched bays as the homepage. */}
        <path fill="#87ad3b" d="M-95 144h480v54H-95z"/>
        <path fill="#749c32" d="M-95 144h480v8H-95zm0 43h480v11H-95z"/>
        <ellipse cx="145" cy="188" rx="139" ry="46" fill="#978f80"/>
        <ellipse cx="145" cy="189" rx="138" ry="46" fill="#d8ceba"/>
        <ellipse cx="145" cy="190" rx="117" ry="42" fill="#fbebd0"/>
        <ellipse cx="145" cy="191" rx="116" ry="42" fill="#8eb841"/>
        <g transform="translate(145 172) scale(1 .37)">
          <circle r="42" fill="#eae8d6"/>
          <circle r="39" fill="#637e63"/>
          <circle r="35" fill="none" stroke="#eae8d6" strokeWidth="4" strokeDasharray="3 3"/>
          <circle r="30" fill="#eae8d6"/>
          <path fill="#306143" d="M0-27 6-8 26-8 10 4 16 23 0 11-16 23-10 4-26-8-6-8Z"/>
        </g>
        {[-1, 1].map(side => (
          <g key={side} transform={`translate(145 0) scale(${side} 1)`}>
            <path fill="#245c3c" d="M34 89h96v4H34z"/>
            <path fill="#347a4e" d="M34 89h96v2H34z"/>
            <path fill="#9fb0ac" d="M34 93h96v6H34z"/>
            <path fill="#e3eae7" d="M82 99h48v43H82z"/>
            {[82,94,106,118].map(x => <use key={x} href={`#${id}bay`} x={x} y="99"/>)}
            <CourtyardWing />
            {/* A shared corner pier ties the two elevations together. */}
            <path fill="#f6faf5" d="M128 98h2v44h-2z"/>
            <path fill="#91a6a3" d="M130 98h1v44h-1z"/>
            {[96,109,122,140].map(y =>
              <rect key={y} x="34" y={y} width="96" height="2" fill="#f7faf9"/>
            )}
            <path fill="#224c2c" d="M34 142h96l96 31v6l-96-33H34z"/>
            <path fill="#62933b" d="M34 142h96l96 31v2l-96-31H34z"/>
            <path fill="#355e34" d="M130 144l96 31v4l-96-33z"/>
            <path fill="#103d36" d="M173 169h67v29H117v-8h33v-9h23z"/>
            <path fill="#103d36" d="M223 90h17v90h-17z"/>
            <use href={`#${id}leaf`} transform="translate(214 76) scale(1.7)"/>
            {[2.4, 3, 2.8].map((scale, i) =>
              <use key={i} href={`#${id}leaf`} transform={`translate(${166+i*25} ${148-i*34}) scale(${scale})`}/>
            )}
            {[112, 138, 162, 186, 210].map((x, i) =>
              <use key={x} href={`#${id}leaf`} x={x} y={189-i*6}/>
            )}
          </g>
        ))}
      </svg>
      <Officers roster={officerGroups.flatMap(group => group.officers)} />
    </div>
  );
}

// Project both mirrored wings toward the same horizon at the roof cornice.
function CourtyardWing() {
  const edges = [0, 7, 15, 24, 35, 47, 61, 77, 96];
  function point(x: number, y: number) {
    return [x, y + (y - 96) * x / 144];
  }
  function band(top: number, bottom: number) {
    return [point(0, top), point(96, top), point(96, bottom), point(0, bottom)].join(" ");
  }
  return (
    <g transform="translate(130 0)">
      <polygon fill="#234635" points={band(89, 93)}/>
      <polygon fill="#416f50" points={band(89, 91)}/>
      <polygon fill="#879e98" points={band(93, 96)}/>
      <polygon fill="#bccbc9" points={band(96, 142)}/>
      <polygon fill="#183b32" opacity=".36" points="0,142 96,173 96,188 -10,146"/>
      {edges.slice(1).map((right, i) => {
        const left = edges[i];
        const width = right - left;
        // Each opening widens toward the viewer. Its vertical jambs stay upright.
        const pt = (x: number, y: number) => point(left + width * x / 12, y).join(",");
        return (
          <g key={left}>
            <path fill="#83999b" d={`M${pt(0,98)} L${pt(1,98)} ${pt(1,141)} ${pt(0,141)}Z`}/>
            <path fill="#e5ebe4" d={`M${pt(10,98)} L${pt(12,98)} ${pt(12,141)} ${pt(10,141)}Z`}/>
            {[102,112].map(y => (
              <g key={y}>
                <path fill="#567273" d={`M${pt(2,y)} L${pt(10,y)} ${pt(10,y+7)} ${pt(2,y+7)}Z`}/>
                <path fill="#142d31" d={`M${pt(3,y+1)} L${pt(10,y+1)} ${pt(10,y+7)} ${pt(3,y+7)}Z`}/>
                <path fill="#365153" d={`M${pt(4,y+2)} L${pt(9,y+2)} ${pt(9,y+4)} ${pt(4,y+4)}Z`}/>
              </g>
            ))}
            <path fill="#647e80" d={`M${pt(1,142)} L${pt(1,130)} Q${pt(1,125)} ${pt(6,125)} T${pt(11,130)} L${pt(11,142)}Z`}/>
            <path fill="#10272a" d={`M${pt(3,142)} L${pt(3,131)} Q${pt(3,126)} ${pt(7,126)} T${pt(11,131)} L${pt(11,142)}Z`}/>
            <path fill="#324a48" d={`M${pt(4,131)} L${pt(10,131)} ${pt(10,133)} ${pt(4,133)}Z`}/>
          </g>
        );
      })}
      <path fill="#173436" opacity=".18" d="M0 96h6l-4 46H0z"/>
      {[96, 109, 122, 140].map(y => (
        <g key={y}>
          <polygon fill="#354d57" opacity=".52" points={band(y+2, y+3)}/>
          <polygon fill="#edf1e2" points={band(y, y+1)}/>
          <polygon fill="#93a9a9" points={band(y+1, y+2)}/>
        </g>
      ))}
    </g>
  );
}
