"use client";

import { useEffect, useRef, useState } from "react";
import { Ace, aceNames } from "@/components/site/Ace";
import s from "./about.module.css";

type Officer = { name: string; role: string };

// The lawn seal spans x=103–187 and y=156–188. Leave room for the full sprite.
const leftEdge = 92;
const rightEdge = 198;
const officerRoutes = [
  [55, 103, 156], [112, 174, 149], [187, 236, 156],
  [36, 83, 174], [204, 252, 174], [52, leftEdge, 194], [rightEdge, 238, 194],
];
// Centers of the front hall bays on either side of the entrance.
const windows = [[45, 57, 69, 81, 93, 105], [185, 197, 209, 221, 233, 245]];
const count = officerRoutes.length + windows.length;
const brothers = [
  { name: "Lasallian Brother", role: "De La Salle University", hair: "#a7acb6", route: [60, leftEdge, 165] },
  { name: "Lasallian Brother", role: "De La Salle University", hair: "#413537", route: [rightEdge, 230, 165] },
  { name: "Lasallian Brother", role: "De La Salle University", hair: "#65616a", white: true, route: [108, 180, 153] },
];
const aceRoutes = [[48, leftEdge, 184], [rightEdge, 242, 184]];
const aceVisit = (index: number) => ({ name: aceNames[index], role: "Ace Multiverse", index });
const shirts = ["#ffce55", "#48dc93", "#8cdfff", "#ff9478", "#e1adff", "#fff4cf", "#65e1c3"];

export function Officers({ roster }: { roster: Officer[] }) {
  const scene = useRef<HTMLDivElement>(null);
  const [team, setTeam] = useState(roster.slice(0, count));
  const [aces, setAces] = useState([5, 7, 2, 3]);
  const cast: (Officer & { index?: number; hair?: string; white?: boolean; route?: number[] })[] = [
    ...team.slice(0, officerRoutes.length).map((officer, i) => ({ ...officer, route: officerRoutes[i] })),
    ...aceRoutes.map((route, i) => ({ ...aceVisit(aces[i]), route })),
    ...brothers,
    ...team.slice(officerRoutes.length),
    ...aces.slice(2).map(aceVisit),
  ];
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const pool = [...roster];
    const timer = setTimeout(() => {
      const variants = aceNames.map((_, index) => index).filter(index => index !== 0 && index !== 6);
      setAces(Array.from({ length: 4 }, () => variants.splice(Math.floor(Math.random() * variants.length), 1)[0]));
      setTeam(Array.from({ length: Math.min(count, pool.length) }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]));
    }, 0);
    return () => clearTimeout(timer);
  }, [roster]);

  useEffect(() => {
    const root = scene.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer: number;
    const walkers = Array.from(root.querySelectorAll<HTMLButtonElement>("button[data-route]"), button => {
      const [left, right] = button.dataset.route!.split(",").map(Number);
      const x = (left + right) / 2;
      return { button, left, right, x, target: x, rest: Math.random() * 2 };
    });

    const visitors = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-window]"), (button, i) => ({
      button, bays: windows[i % 2], sill: i < 2 ? 119 : 109, wait: [1, 4, 2, 6][i],
    }));

    function tick() {
      for (const visitor of visitors) {
        const { button, bays, sill } = visitor;
        if (button.matches(":hover, :focus")) continue;
        visitor.wait -= .08;
        if (visitor.wait > 0) continue;
        const show = button.dataset.show !== "true";
        if (show) {
          const x = bays[Math.floor(Math.random() * bays.length)];
          button.style.left = (x + 95) / 480 * 100 + "%";
          button.style.top = (sill + 12) / 210 * 100 + "%";
          button.style.setProperty("--facing", x < 145 ? "1" : "-1");
        }
        button.dataset.show = String(show);
        visitor.wait = show ? 3 + Math.random() * 2 : 2 + Math.random() * 4;
      }

      for (const walker of walkers) {
        const { button, left, right, x, target } = walker;
        if (button.matches(":hover, :focus")) continue;
        if (walker.rest > 0) {
          walker.rest -= .08;
          continue;
        }
        if (Math.abs(x - target) < 1) {
          walker.target = x < (left + right) / 2 ? right - Math.random() * 15 : left + Math.random() * 15;
          walker.rest = .6 + Math.random() * 3;
          button.dataset.walking = "false";
          continue;
        }
        const direction = Math.sign(target - x);
        walker.x += direction * (button.dataset.brother ? .48 : .8);
        button.style.left = (walker.x + 95) / 480 * 100 + "%";
        button.style.setProperty("--facing", String(direction));
        button.dataset.walking = "true";
      }
    }
    function sync() {
      clearInterval(timer);
      const running = visible && !motion.matches && document.documentElement.dataset.motion !== "reduce";
      root.dataset.running = String(running);
      if (running) timer = window.setInterval(tick, 80);
    }
    const viewport = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    viewport.observe(root);
    const settings = new MutationObserver(sync);
    settings.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    motion.addEventListener("change", sync);
    return () => {
      clearInterval(timer);
      viewport.disconnect();
      settings.disconnect();
      motion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <>
      <div ref={scene} className={s.walkers}>
        {cast.map((character, i) => {
          const { name, role } = character;
          const route = character.route;
          const position = route ? {
            left: ((route[0] + route[1]) / 2 + 95) / 480 * 100 + "%",
            zIndex: route[2],
            top: (route[2] + 12) / 210 * 100 + "%",
            width: (route[2] - 90) / 32 + "%",
          } : undefined;
          return (
            <button key={route ? "ground-" + route.join("-") : "window-" + i} data-route={route?.join(",")}
              aria-label={name + " — " + role} translate="no"
              data-brother={character.hair ? true : undefined}
              data-ace={character.index !== undefined || undefined} data-window={route ? undefined : true} style={position}
              onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)} onBlur={() => setActive(null)}
              onClick={() => setActive(i)}>
              {character.index !== undefined ? <Ace index={character.index} /> : <svg aria-hidden="true" viewBox="0 0 14 20" shapeRendering="crispEdges">
                <ellipse cx="7" cy="18" rx="7" ry="2" fill="#102b2766"/>
                <g fill="#132339">
                  <path className={s.boot} d="M4 14h3v4H3v-2h1z"/>
                  <path className={s.boot} d="M8 14h3v2h1v2H8z"/>
                </g>
                <g className={s.body}>
                  <path fill="#112230" d="M3 9h8v1h2v5h-2v1H3v-1H1v-5h2z"/>
                  {character.hair ? <>
                    <path fill={character.white ? "#fffdf1" : "#10131c"} d="M3 10h8v4h1v3H2v-3h1z"/>
                    <path fill={character.white ? "#bbc9cf" : "#393d49"} d="M4 12h1v4H4zm5 0h1v4H9z"/>
                    {character.white && <path fill="#364356" d="M5 10h5v4H5zM2 16h10v1H2z"/>}
                    <path fill="#fffdf1" d="M5 10h5v1H9v2H8v-2H7v2H6v-2H5z"/>
                  </> : <>
                    <path fill={shirts[i % shirts.length]} d="M4 10h6v1h2v2h-2v2H4v-2H2v-2h2z"/>
                    <path fill="#17624a" d="M5 10h1v1h1v1h1v-1h1v-1h1v2H9v2H7v-2H5z"/>
                    <path fill="white" d="M7 13h2v2H7z"/>
                  </>}
                  <path fill={character.hair ?? (i % 3 ? "#281f2c" : "#56312a")} d="M2 3h1V2h2V1h6v1h1v2h1v4h-2v2H4V9H2z"/>
                  <path fill={i % 2 ? "#ffce95" : "#d99768"} d="M4 6h2V5h2V4h1v1h3v4h-2v1H6V9H4zM2 13h2v2H2zm9 0h2v2h-2z"/>
                  <path fill="#171c2a" d="M7 6h1v2H7zm4 0h1v2h-1z"/>
                  {!character.hair && i % 3 === 0 && <path fill="#154936" d="M2 4V2h2V1h6v1h2v1h2v1z"/>}
                  {!character.hair && i % 3 === 1 && <path fill="#281f2c" d="M2 5h2v7H1V8h1z"/>}
                  {(character.hair ? i % 2 === 1 : i % 3 === 2) && <path fill="#284853" d="M5 5h8v1H5zm0 1h1v2h3V6h1v3H5z"/>}
                </g>
              </svg>}
            </button>
          );
        })}
        <AirDrop />
      </div>
      {active !== null && <div className={s.nameplate} translate="no">
        <strong>{cast[active].name}</strong>
        <span>{cast[active].hair || "index" in cast[active] ? "" : "21st ACCESS · "}{cast[active].role}</span>
      </div>}
    </>
  );
}

function AirDrop() {
  return (
    <div aria-hidden="true" className={s.air}>
      <div className={s.chopper}>
        <svg viewBox="0 0 60 32" shapeRendering="crispEdges">
          <path fill="#142437" d="M3 10h4v4h12v-4h6V7h8V3h3v4h8v3h5v4h4v9h-4v3h-4v3h6v-2h3v4H17v-2h8v-3h-5v-4h-3v-4H3z"/>
          <path fill="#279054" d="M5 15h17v-4h6V9h14v3h5v4h4v6H23v-3h-4v-2H5z"/>
          <path fill="#ffd36c" d="M22 20h29v2H22zM2 9h5v4H2zM27 7h4v2h-4z"/>
          <path fill="#112f3b" d="M32 10h11v2h4v4h3v4H32zM23 12h7v7h-7z"/>
          <path fill="#94e6ed" d="M44 13h2v4h3v2h-5zM24 13h5v5h-5z"/>
          <path className={s.rotor} fill="#172337" d="M10 1h49v2H10z"/>
        </svg>
        <div className={s.pilot}><Ace index={0} /></div>
      </div>
      <div className={s.jumper}>
        <svg className={s.chute} viewBox="0 0 32 24" shapeRendering="crispEdges">
          <path fill="none" stroke="#fff9ce" d="M2 11l11 12M10 11l4 12M22 11l-4 12M30 11L19 23"/>
          <path fill="#193144" d="M0 14V8h3V5h3V3h5V1h10v2h5v2h3v3h3v6h-3v-2h-6v2h-3v-2h-8v2H9v-2H3v2z"/>
          <path fill="#ff994b" d="M2 11V8h3V5h4V4h14v1h4v3h3v3z"/>
          <path fill="#fff6c5" d="M9 11V7h2V4h2V3h6v1h2v3h2v4z"/>
          <path fill="#f45149" d="M14 3h4v8h-4z"/>
        </svg>
        <Ace index={6} />
      </div>
    </div>
  );
}
