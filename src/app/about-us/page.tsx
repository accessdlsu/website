import Image from "next/image";
import Link from "next/link";
import { ArcadeArt } from "./ArcadeArt";
import { Ace } from "@/components/site/Ace";
import { WavingAce } from "@/components/site/WavingAce";
import pixel from "@/components/site/PixelControls.module.css";
import { Campus } from "./Campus";
import s from "./about.module.css";

export const metadata = {
  title: "About ACCESS | DLSU",
  description: "Association of Computer Engineering Students at De La Salle University",
};

const activities = [
  {
    kind: "workshops",
    href: "/events",
    action: "Explore events",
    title: "Technical Workshops",
    description: "Hands-on learning sessions covering the latest technologies and industry practices.",
  },
  {
    kind: "network",
    href: "/members/alumni",
    action: "Meet our alumni",
    title: "Networking Events",
    description: "Connect with industry professionals, alumni, and fellow students.",
  },
  {
    kind: "academics",
    href: "/academics/resources",
    action: "Find reviewers",
    title: "Academic Support",
    description: "Peer tutoring, study groups, and resource sharing for academic excellence.",
  },
] as const;

export default function AboutPage() {
  return (
    <main className={s.page}>
      <header className={s.sky}>
        <div className={s.stars} aria-hidden="true" />
        <div className={s.intro}>
          <h1>
            <Image src="/logo/access-8bit.svg" alt="" width={120} height={138} unoptimized />
            <span className="sr-only">About </span>
            <span translate="no">ACCESS</span>
          </h1>
          <p>Association of Computer Engineering Students at De La Salle University</p>
          <a className={s.storyLink} href="#story">
            <svg className={s.guide} viewBox="0 0 20 14" shapeRendering="crispEdges" aria-hidden="true">
              <WavingAce hand={s.hand} />
            </svg>
            <span className={pixel.primary}>
              <span>Explore our story</span>
              <svg className={s.chevron} width="18" height="16" viewBox="0 0 9 8" fill="currentColor" aria-hidden="true">
                <path d="M0 0h2v1h2v1h1V1h2V0h2v2H7v1H5v1H4V3H2V2H0zM0 4h2v1h2v1h1V5h2V4h2v2H7v1H5v1H4V7H2V6H0z"/>
              </svg>
            </span>
          </a>
        </div>
        <Campus />
      </header>

      <section id="story" className={s.story}>
        <div className={s.identity}>
          <svg className={s.key} aria-hidden="true" viewBox="0 0 128 54" shapeRendering="crispEdges">
            {[1,-1].map(side => (
              <g key={side} transform={`translate(64 0) scale(${side} 1)`}>
                <path fill="#148b78" d="M12 19h14v-4h12v-4h10v8h-4v6h-6v5h-8v4H12z"/>
                <path fill="#92f5c6" d="M12 18h14v-4h12v-4h10v5h-5v4h-7v4h4v2h-7v4h-7v3H12z"/>
                <path fill="#fffde1" d="M13 18h13v-4h12v-4h10v3h-9v4H28v4H13zm6 6h11v2H19z"/>
                <path className={s.spark} fill="#ffdf7e" d="M52 25h2v5h5v2h-5v5h-2v-5h-5v-2h5zM24 3h2v2h-2zM34 37h3v3h-3z"/>
              </g>
            ))}
            <path fill="#ad5320" d="M58 3h12v3h6v6h3v12h-4v5h-7v6h8v6h-5v4h5v6H61V29h-8v-5h-4V12h3V6h6z"/>
            <path fill="#ffc34e" d="M58 2h12v3h6v6h2v11h-4v4h-8v8h8v5h-6v5h6v4H61V26h-7v-4h-4V11h3V5h5z"/>
            <path fill="#fff3a0" d="M58 2h12v3H58v3h-3v5h-5v-2h3V5h5zm3 22h3v24h-3z"/>
            <path fill="#0a493e" d="M60 8h8v3h3v8h-3v3h-8v-3h-3v-8h3z"/>
            <path fill="#29d986" d="M61 10h6v3h2v5h-3v2h-5v-2h-2v-5h2z"/>
            <path fill="#fff" d="M61 11h4v2h-2v2h-2z"/>
          </svg>
          <h2 lang="en" translate="no"><span>Access your</span> <em>true potential.</em></h2>
          <div className={s.divider}>Who We Are</div>
          <p>ACCESS is the professional organization for Computer Engineering students at DLSU’s College of Engineering. Through academic support and extracurricular activities, we help members pursue excellence, grow as socially aware Christian achievers, and prepare for careers in engineering.</p>
        </div>
      </section>

      <section className={s.mission} aria-labelledby="mission-title">
        <div className={s.circuit} aria-hidden="true">
          <svg viewBox="-240 -54 480 108" fill="none" shapeRendering="crispEdges">
            {[1, -1].map(side => (
              <g key={side} transform={`scale(${side})`}>
                {[-1, 1].map(direction => (
                  <g key={direction} transform={`scale(1 ${direction})`}>
                    {[
                      "M34 6h24l14 14h44l18-18h106",
                      "M34 13h19l20 20h19l13 13h43",
                      "M34 20h13l25 25h15",
                      "M34 27h8l16 16",
                      "M74 9h30l7-7h9M145 12h18l21 21h56",
                      "M125 33h37l13-13h65",
                    ].map((path, i) => (
                      <g key={path}>
                        <path d={path} stroke={i < 4 ? "#af763a" : "#23605c"} strokeWidth="1.6"/>
                        <path className={s.pulse} d={path} pathLength="100" stroke={i % 2 ? "#8effd9" : "#ffe894"}
                          strokeWidth="1.6" strokeDasharray="9 101" style={{ animationDelay: -i * .37 + "s" }}/>
                      </g>
                    ))}
                    {[[148,46],[87,45],[58,43],[74,9],[125,33]].map(([x,y]) => (
                      <g key={x} transform={`translate(${x} ${y})`}>
                        <path fill="#e7a758" d="M-3-3h6v6h-6z"/>
                        <path fill="#153335" d="M-1-1h2v2h-2z"/>
                      </g>
                    ))}
                  </g>
                ))}
                {Array.from({length: 9}, (_, i) => (
                  <path key={i} fill="#ffce71" d={`M30 ${i*7-30}h8v4h-8zM${i*7-30} 30h4v8h-4z`}/>
                ))}
                <path fill="#58ebbf" d="M-30-48h46v2h-46zm49 0h5v2h-5zm8 0h3v2h-3z"/>
              </g>
            ))}
            <path fill="#041718" stroke="#020e13" strokeWidth="3" d="M-33-28h5v-5h56v5h5v56h-5v5h-56v-5h-5z"/>
            <path fill="#315e59" d="M-31-27h4v-4h54v4h4v54h-62z"/>
            <path fill="#173b3c" d="M-31 27l62-54v54h-4v4h-54v-4z"/>
            <path fill="#062526" stroke="#65d7a7" d="M-24-24h48v48h-48z"/>
            {[-27,27].map(x => [-27,27].map(y => (
              <rect key={x+":"+y} x={x-1.5} y={y-1.5} width="3" height="3" fill="#ffe199"/>
            )))}
          </svg>
          <Image src="/logo/access-8bit.svg" alt="" width={80} height={92} unoptimized />
        </div>
        <div className={s.inner}>
          <h2 id="mission-title">Our Mission</h2>
          <p>To foster a community of passionate computer engineering students dedicated to innovation, collaboration, and excellence in technology. We aim to provide resources, opportunities, and support for our members to thrive academically and professionally.</p>
        </div>
      </section>

      <section className={s.vision} aria-labelledby="vision-title">
        <div className={s.aurora} aria-hidden="true" />
        <div className={s.meteors} aria-hidden="true"><i /><i /><i /></div>
        <div className={s.inner}>
          <svg className={s.constellation} viewBox="0 0 160 42" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M4 30 26 18 47 25 80 12 113 25 134 18 156 30" fill="none" stroke="#b6c7ff" strokeDasharray="2 2"/>
            {[1,-1].map(side => (
              <g key={side} transform={`translate(80 0) scale(${side} 1)`}>
                <path fill="#97f5fb" d="M32 23h4v4h-4zM74 28h4v4h-4z"/>
                <path fill="#fff6cc" d="M53 11h2v5h2v1h4v2h-5v2h-1v4h-2v-5h-2v-1h-4v-2h5v-2h1z"/>
              </g>
            ))}
            <g className={s.northStar}>
              <path fill="#ffbb68" d="M78 1h4v7h3v5h5v3h7v4h-7v3h-5v5h-3v7h-4v-7h-3v-5h-5v-3h-7v-4h7v-3h5V8h3z"/>
              <path fill="#fffce0" d="M79 6h2v7h2v3h6v4h-6v3h-2v7h-2v-7h-2v-3h-6v-4h6v-3h2z"/>
            </g>
          </svg>
          <h2 id="vision-title">Our Vision</h2>
          <p>To be the leading student organization that empowers future computer engineers to become industry leaders, innovators, and change-makers in the rapidly evolving world of technology.</p>
        </div>
        <svg className={s.horizon} aria-hidden="true" viewBox="0 0 480 92" shapeRendering="crispEdges">
          <g transform="translate(240 68)">
            <ellipse rx="81" ry="10" transform="rotate(-12)" stroke="#eeb4ff" strokeWidth="3" fill="none"/>
            <path fill="#ffad88" d="M-50 0v-14h5v-9h6v-8h8v-6h10v-5h12v-3H9v3h12v5h10v6h8v8h6v9h5V8H-50z"/>
            <path fill="#ffda97" d="M-39-28h78v4h-78zM-47-13h94v5h-94zM-30-35h60v3h-60z"/>
            <path fill="none" stroke="#ffe3fe" strokeWidth="3" d="M-81 0a81 10 0 0 0 162 0" transform="rotate(-12)"/>
          </g>
          {[1,-1].map(side => (
            <g key={side} transform={`translate(240 0) scale(${side} 1)`}>
              <path fill="#57428b" d="M0 71h34v-5h26V55h16v-8h12v-8h12v9h8v7h20V42h26V29h20V18h16v13h10v8h40v53H0z"/>
              <path fill="#302956" d="M0 80h51V69h36V59h28V47h18V36h12V25h11v-7h10v12h10v15h64v47H0z"/>
              <path fill="#13192f" d="M0 87h38v-5h30v-6h45V64h24v-9h31V41h21V29h24V16h27v76H0z"/>
              <path fill="#ffdd91" d="M74 16h2v4h4v2h-4v4h-2v-4h-4v-2h4zM125 9h2v2h-2zM48 31h2v2h-2z"/>
            </g>
          ))}
          <path fill="#101329" d="M272 92V73h8v-6h36v-6h13v31z"/>
          <path fill="#ae8cff" d="M280 66h36v2h-36zM272 72h8v2h-8z"/>
          <g transform="translate(315 45) scale(-.25 .25)"><Ace index={5} /></g>
          <g transform="translate(288 53)">
            <path fill="#14172d" d="M-1 0h3v5h2v4h2v4H3v-3H1V6h-2v4h-2v3h-3V9h2V5h2z"/>
            <g transform="rotate(23)">
              <path fill="#281e48" d="M-13-5h16v2h6v2h4v3H9v2H1v1h-14z"/>
              <path fill="#ffd776" d="M-12-4H1v8h-13zM3-2h5v5H3z"/>
              <path fill="#ff965d" d="M-10 1H1v2h-11z"/>
              <path fill="#9ff4ff" d="M-14-4h2v8h-2z"/>
            </g>
          </g>
        </svg>
      </section>

      <section className={s.life} aria-labelledby="activities-title">
        <div className={s.inner}>
          <span className={s.label}>Life at ACCESS</span>
          <h2 id="activities-title">What We Do</h2>
          <div className={s.paths}>
            {activities.map(({ kind, title, description, action, href }) => (
              <Link key={kind} href={href}>
                <h3>{title}</h3>
                <div className={s.monitor}>
                  <div className={s.display}>
                    <ArcadeArt kind={kind} />
                    <p>{description}</p>
                  </div>
                </div>
                <div className={s.deck} aria-hidden="true">
                  <svg viewBox="0 0 96 20" shapeRendering="crispEdges">
                    <path fill="#100f22" d="M5 14h24v4H5zM65 11h11v6H65zm15 0h11v6H80z"/>
                    <g className={s.stick}>
                      <path fill="#14152a" d="M14 6h6v10h-6z"/>
                      <path fill="#fff1cf" d="M15 7h2v8h-2z"/>
                      <path fill="#761934" d="M12 1h10v2h2v7h-2v2H12v-2h-2V3h2z"/>
                      <path fill="#ff535b" d="M12 1h10v2h1v5h-2v2h-9V8h-1V3h1z"/>
                      <path fill="#fff1cf" d="M13 3h4v1h-2v2h-2z"/>
                    </g>
                    <g className={s.keys}>
                      <path fill="#f24a67" d="M66 8h9v7h-9z"/>
                      <path fill="#ffd46d" d="M81 8h9v7h-9z"/>
                      <path fill="#fff1cf" d="M66 8h9v2h-9zm15 0h9v2h-9z"/>
                    </g>
                  </svg>
                </div>
                <strong>{action}</strong>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={s.history}>
        <div className={s.inner}>
          <div>
            <span className={s.label}>From our 21st year</span>
            <h2>Our History</h2>
            <p>At De La Salle University, generations of Computer Engineering students have built ACCESS together.</p>
            <p>In our 21st year, members taught Arduino, explored 3D fabrication, and shared reviewers for long quizzes. The year also brought us together outside the classroom at ACCESSChella and CpE Month Culmination Night.</p>
            <Link href="/about-us/21st-archives" className={pixel.primary}>Open the 21st year archive</Link>
          </div>
          <figure>
            <Image src="/21st-archives/general-assembly/social-engagements-1.webp" width={960} height={540}
              alt="Social Engagements — ACCESS 21st Debut, ACe is Dating the Gangster, ACCESSChella" />
            <figcaption>General Assembly</figcaption>
          </figure>
        </div>
      </section>
    </main>
  );
}
