import { useEffect, useState } from "react";
import { Ace, aceNames } from "@/components/site/Ace";
import ui from "./upcoming/Upcoming.module.css";

// Double-density sprites keep the animation coordinates in runway units.
export function Aircraft() {
  return (
    <g id="jet" transform="scale(.5)">
      <path fill="#172f46" d="M7 30 1 3h12l24 24h31L47 6h11l43 21h31l9 3 8 6 8 4v5l-8 4H39L7 39z"/>
      <path fill="#92aebe" d="M52 8h6l40 20H72z"/>
      <path fill="#d8e7ed" d="M53 8h5l34 17H74z"/>
      <path fill="#147459" d="M3 5h9l25 24H9z"/>
      <path fill="#29b77f" d="M3 5h8l6 6H5z"/>
      <path fill="#ffe288" d="M12 12h2v3h4v2h-3v3h-4v-3H8v-2h4z"/>
      <path fill="#c7dce2" d="M8 30h16l16-3h91l10 4 7 6 7 4v3l-8 3H40L8 38z"/>
      <path fill="#fffdf0" d="M8 30h17l14-3h92l9 4 7 6 8 4H31L8 35z"/>
      <path fill="#137655" d="M9 34l31 7h115l-3 3H39L9 37z"/>
      <path fill="#ffbd47" d="M34 39h116v1H34z"/>
      <path fill="#163044" d="M133 31h6l5 4h-9zm-6 0h4l2 4h-6z"/>
      <path fill="#76d2eb" d="M134 31h5l2 2h-6z"/>
      {Array.from({length: 17}, (_, i) => (
        <rect key={i} x={36 + i*5} y="33" width="3" height="4" fill="#24445c"/>
      ))}
      {[26,121].map(x => <rect key={x} x={x} y="31" width="5" height="11" fill="none" stroke="#67838d"/>)}
      <path fill="#253b50" d="M5 31 0 22h6l22 10zM78 38h24L54 58H30z"/>
      <path fill="#edf4f3" d="M5 30 2 23h4l16 7zM79 38h18L51 55H35z"/>
      <path fill="#92b5c6" d="M40 55h12l43-16H84z"/>
      <path fill="#163247" d="M79 43h19v12H79l-5-3v-6z"/>
      <path fill="#18936b" d="M79 44h15v9H79l-3-2v-5z"/>
      <path fill="#9ce7c7" d="M79 45h14v2H79z"/>
      <path fill="#a4bdcb" d="M94 44h3v10h-3z"/>
      <path fill="#ec514b" d="M30 55h6v3h-6z"/>
      {[61,68,134].map(x => (
        <g key={x} transform={`translate(${x} 48)`}>
          <path fill="#405561" d="M0 0h2v9H0z"/>
          <circle cx="1" cy="9" r="3" fill="#101c2c"/>
          <circle cx="1" cy="9" r="1" fill="#cbdde7"/>
        </g>
      ))}
    </g>
  );
}

export function Airfield({ night }: { night: boolean }) {
  return (
    <>
      <defs>
        <pattern id="airportGlass" width="10" height="14" patternUnits="userSpaceOnUse">
          <path fill="#152f46" d="M0 0h10v14H0z"/>
          <path fill={night ? "#ffcd72" : "#5796b5"} d="M1 1h4v6H1zm5 0h3v6H6zM1 8h4v5H1zm5 0h3v5H6z"/>
          <path fill="#e0fbff" opacity=".36" d="M1 1h8L1 9z"/>
        </pattern>
        <g id="concourse">
          <path fill="#19334b" d="M0 20h8V8h106v12h9v12H0z"/>
          <path fill="url(#airportGlass)" d="M8 10h106v17H8z"/>
          <path fill="#90adb9" d="M3 6h116v5H3zM6 24h111v2H6z"/>
          <path fill="#f8f0d7" d="M0 5h122v3H0zM8 1h25v4H8zm37 0h25v4H45zm37 0h25v4H82z"/>
          {[8,45,82].map(x => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path fill="#4a6574" d="M2 2h20v2H2zM0 10h4v21H0z"/>
              <path fill="#d0deda" d="M0 10h2v21H0z"/>
            </g>
          ))}
          <path fill="#14364b" d="M47 3h31v9H47z"/>
          <text x="62.5" y="9.5" textAnchor="middle" fontSize="5" fontWeight="900" letterSpacing="1" fill="#ffdc70">ACCESS</text>
        </g>
      </defs>
      <path fill="#1c354a" d="M0 79h480v45H0z"/>
      <use href="#concourse" x="-5" y="55"/>
      <use href="#concourse" x="372" y="55"/>
      <path fill="#354d60" d="M110 74h37v8h-6v4h-4v-4h-27zm221 0h39v8h-32v4h-4v-4h-3z"/>
      <path fill="#c6dadf" d="M110 74h37v2h-37zm221 0h39v2h-39z"/>
      <path fill="#20334b" d="M358 87V51h-5v-5h-4l-4-15h41l-4 15h-4v5h-5v36z"/>
      <path fill="#c3d3d7" d="M359 52h12v34h-12z"/>
      <path fill="#fff8dc" d="M359 52h4v34h-4z"/>
      <path fill="#8099a6" d="M368 52h4v34h-4z"/>
      <path fill="#e15b42" d="M359 58h13v5h-13zm0 12h13v5h-13z"/>
      <path fill="#98b2c0" d="M351 45h29v3h-29zm-7-16h43v5h-43z"/>
      <path fill="#f6efd7" d="M343 29h45v2h-45zm8 15h29v2h-29z"/>
      <path fill="url(#airportGlass)" d="M348 35h35l-3 8h-29z"/>
      <path fill="#293f54" d="M351 29v-6h6v-5h2v5h5V10h2v13h7v-9h1v9h6v6z"/>
      <path fill="#e1eef1" d="M352 24h26v3h-26zm10-9h6v2h-6z"/>
      <path className={ui.beacon} fill="#ff5635" d="M363 8h4v3h-4zm9 5h3v2h-3z"/>
      <path fill="#76a693" d="M0 86h480v4H0z"/>
      <path fill="#0c243a" d="M0 90h480v8H0z"/>
      <path stroke="#fff6d9" strokeDasharray="12 7" d="M0 94h480"/>
      <path stroke="#ffca55" strokeDasharray="2 10" strokeWidth="1.5" d="M0 89h480M0 97h480"/>
      <path fill="#7a94a2" d="M0 98h480v26H0z"/>
      <path fill="#243b50" d="M0 100h480v2H0zm0 20h480v4H0z"/>
      <path stroke="#547183" strokeDasharray="1 31" strokeWidth="18" d="M0 111h480"/>
      <path stroke="#e2d8a1" strokeDasharray="8 6" d="M0 112h480"/>
    </>
  );
}

// Separate pools keep travelers distinct and leave OG Ace in the cockpit.
function pickVariant(slot: number, previous?: number) {
  const choices = aceNames.map((_, i) => i).filter(i => i > 0 && (i - 1) % 3 === slot && i !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

function AceTraveler({ slot, delay }: { slot: number; delay: number }) {
  const [variant, setVariant] = useState(slot + 1);
  useEffect(() => {
    const timer = setTimeout(() => setVariant(pickVariant(slot)), 0);
    return () => clearTimeout(timer);
  }, [slot]);

  return (
    <g className={ui.aceTraveler} style={{ animationDelay: -delay + "s" }}
      onAnimationIteration={event => {
        if (event.target === event.currentTarget) setVariant(pickVariant(slot, variant));
      }}>
      <ellipse cx="13" cy="119" rx="14" ry="1" fill="#23364b" opacity=".45"/>
      <path fill="#15263c" d="M13 113h3v-2h5v2h-1v-1h-3v2h-4z"/>
      <g transform="translate(0 101) scale(.215)">
        <g className={ui.aceStep}><Ace index={variant} /></g>
      </g>
      <use href="#bag" transform="translate(16 109) scale(.75)" color={["#ffcc56","#6defc1","#ff9275"][slot]}/>
      <path fill="#102337" d="M17 118h2v2h-2zm6 0h2v2h-2z"/>
    </g>
  );
}

export function GroundCrew() {
  return (
    <>
      <defs>
        <g id="bag">
          <path fill="#102337" d="M0 3h4V0h5v3h4v9H0z"/>
          <path fill="currentColor" d="M1 4h11v7H1z"/>
          <path fill="#fff6bc" d="M3 4h1v7H3zm6 0h1v7H9zM5 1h3v2H5z"/>
          <path fill="#14253f" opacity=".38" d="M1 9h11v2H1z"/>
        </g>
        <g id="tire">
          <circle r="5" fill="#0c1826"/><circle r="3" fill="#98abba"/><circle r="1" fill="#243447"/>
        </g>
      </defs>
      <g className={ui.tug}>
        <g transform="translate(0 99) scale(.5)">
          <path fill="#2e4659" opacity=".65" d="M1 36h144v5H1z"/>
          <path fill="#182c3e" d="M0 29h139v3H0z"/>
          {["#ff8760","#64deb6"].map((color,i) => (
            <g key={color} transform={`translate(${i*44} 0)`}>
              <path fill="#13283d" d="M0 8h38v24H0z"/>
              <path fill="#7190a1" d="M2 11h34v14H2z"/>
              <use href="#bag" x="4" y="13" color={color}/>
              <use href="#bag" x="20" y="13" color={i ? "#ffcf59" : "#82bdff"}/>
              <path fill="#e0ebea" d="M0 7h38v3H0zm1 19h36v3H1z"/>
              <path fill="#ff953e" d="M0 27h5v2H0zm33 0h5v2h-5z"/>
              <use href="#tire" x="8" y="35"/><use href="#tire" x="30" y="35"/>
            </g>
          ))}
          <path fill="#142135" d="M89 33V16h10V5h24l5 12h11v3h4v13z"/>
          <path fill="#fca523" d="M91 30V18h34v1h13v3h3v8z"/>
          <path fill="#ffda65" d="M91 18h35v2h13v3H91zM97 4h27v3H97z"/>
          <path fill="#75b8ce" d="M101 8h13v9h-13zm15 0h5l4 9h-9z"/>
          <path fill="#14263c" d="M103 10h7v7h-7zm4 14h12v2h-12zm0 3h12v2h-12z"/>
          <path fill="#efa674" d="M106 12h5v4h-5z"/>
          <path fill="#fffab7" d="M136 23h5v4h-5zM93 20h7v2h-7z"/>
          <path className={ui.beacon} fill="#ff5c29" d="M100 0h5v4h-5z"/>
          <use href="#tire" transform="translate(99 34) scale(1.2)"/>
          <use href="#tire" transform="translate(130 34) scale(1.2)"/>
        </g>
      </g>
      {["#ffd557","#96fdb8","#ff9876"].map((coat,i) => (
        <g key={coat} className={ui.traveler} style={{animationDelay: -i*10+"s"}}>
          <g transform="translate(0 101) scale(.5)">
            <path fill="#42596a" d="M-3 36h39v2H-3z"/>
            <path fill="#151f32" d="M1 3h3V1h10v2h2v11h-3v11H3V14H0V6h1zM4 24h4v12H1v-3h3zm6 0h4v9h2v3h-6z"/>
            <path fill="#ffbf81" d="M1 7h7V5h2v3h3v5H3v-2H1zM14 20h4v4h-4z"/>
            <path fill="#283453" d="M3 7h2v3H3zm10 9h4v4h-4zm5 6h9v6h-2v-4h-7z"/>
            <path fill={coat} d="M1 15h13v10H1z"/>
            <path fill="#ffffff" d="M4 15h4v2H4zM1 22h13v1H1z"/>
            <use href="#bag" x="20" y="23" color="#b48def"/>
            <path fill="#112536" d="M21 35h3v2h-3zm8 0h3v2h-3z"/>
          </g>
        </g>
      ))}
      {[5, 15, 28].map((delay, slot) => <AceTraveler key={delay} slot={slot} delay={delay} />)}
    </>
  );
}
