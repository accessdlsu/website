"use client";

import { useEffect, useState } from "react";
import { Ace } from "@/components/site/Ace";
import { PollHeading } from "./PollHeading";
import s from "./VotingHall.module.css";

type VotingHallProps = {
  availablePolls: number;
  availableSurveys: number;
  answeredCount: number;
  totalCount: number;
  celebrating: boolean;
  foundAce: boolean;
  onFindAce: () => void;
  hasAccess: boolean;
};

const STARS = [
  [118, 18], [134, 24], [150, 16], [198, 14], [224, 22], [272, 16], [286, 26], [302, 19],
] as const;

export function VotingHall({
  availablePolls,
  availableSurveys,
  answeredCount,
  totalCount,
  celebrating,
  foundAce,
  onFindAce,
  hasAccess,
}: VotingHallProps) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const hour = new Date().getHours();
      setDark(hour < 6 || hour >= 18);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const openTotal = availablePolls + availableSurveys;
  const allClear = hasAccess && totalCount > 0 && openTotal === 0;
  const statusTone = !hasAccess ? "locked" : openTotal > 0 ? "open" : allClear ? "clear" : "idle";
  const statusText = !hasAccess ? "MEMBERS ONLY" : openTotal > 0 ? "BOOTH OPEN" : allClear ? "ALL CLEAR ★" : "STANDBY";

  const slipCount = answeredCount === 0
    ? 0
    : Math.max(1, Math.min(8, Math.round((answeredCount / Math.max(totalCount, 1)) * 8)));

  const scores = [
    ["Available polls", availablePolls],
    ["Available surveys", availableSurveys],
    ["Ballots cast", answeredCount],
  ] as const;

  return (
    <section className={s.hall} aria-label="ACCESS Voting Hall">
      <header className={s.top}>
        <PollHeading />
        <span className={s.marquee} data-state={statusTone} role="status">
          <span className={s.bulb} aria-hidden />
          {statusText}
        </span>
      </header>

      <div className={s.frame}>
        <div className={s.sceneWrap}>
          <svg
            viewBox="0 0 420 124"
            shapeRendering="crispEdges"
            className={s.scene}
            role="img"
            aria-label="8-bit ACCESS voting hall with two voting booths, Poll Clerk Ace, and a ballot box"
          >
            {/* Hall wall */}
            <rect width="420" height="124" fill={dark ? "#13292d" : "#1c4343"} />
            <rect y="0" width="420" height="6" fill="#0d2224" />
            <rect y="6" width="420" height="2" fill="#8ff1bf" opacity=".35" />

            {/* Subtle wall paneling */}
            {[20, 96, 172, 248, 324, 400].map(x => (
              <rect key={x} x={x} y="8" width="1" height="72" fill="#0c2023" opacity=".35" />
            ))}

            {/* Arched windows showing day or night sky */}
            {[112, 184, 256].map(x => (
              <g key={x} transform={`translate(${x} 12)`}>
                <rect x="-2" y="-2" width="56" height="44" fill="#0c1d24" />
                <rect x="0" y="0" width="52" height="40" fill={dark ? "#13233c" : "#6eb9d4"} />
                <rect x="4" y="-3" width="44" height="3" fill="#0c1d24" />
                <rect x="6" y="-1" width="40" height="2" fill={dark ? "#13233c" : "#6eb9d4"} />
                {dark ? (
                  <>
                    <rect x="6" y="6" width="2" height="2" fill="#fff8c4" />
                    <rect x="38" y="10" width="2" height="2" fill="#fff8c4" />
                    <rect x="20" y="14" width="1" height="1" fill="#cfe9ff" />
                    <rect x="44" y="24" width="1" height="1" fill="#cfe9ff" />
                  </>
                ) : (
                  <>
                    <rect x="6" y="8" width="16" height="4" fill="#eaf7ff" opacity=".8" />
                    <rect x="10" y="6" width="8" height="2" fill="#eaf7ff" opacity=".8" />
                    <rect x="32" y="16" width="14" height="3" fill="#eaf7ff" opacity=".65" />
                  </>
                )}
                {/* Window mullions */}
                <rect x="25" y="0" width="2" height="40" fill="#17343a" />
                <rect x="0" y="19" width="52" height="2" fill="#17343a" />
                <rect x="-3" y="38" width="58" height="4" fill="#b5754b" />
                <rect x="-3" y="38" width="58" height="1" fill="#edbb74" />
              </g>
            ))}

            {/* Extra night stars */}
            {dark && STARS.map(([x, y]) => (
              <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#ffeb99" opacity=".65" />
            ))}
            {dark && (
              <g transform="translate(274 16)">
                <rect x="1" y="0" width="4" height="6" fill="#fff5b8" />
                <rect x="3" y="1" width="3" height="4" fill="#13233c" />
              </g>
            )}

            {/* Banner bunting */}
            <rect x="0" y="10" width="420" height="1" fill="#0d2224" />
            {[16, 44, 72, 100, 320, 348, 376, 404].map((x, i) => (
              <path
                key={x}
                fill={i % 2 === 0 ? "#8ff1bf" : "#ffda7b"}
                d={`M${x} 11h8v3h-2v2h-4v-2h-2z`}
              />
            ))}

            {/* Wood wainscoting */}
            <rect y="74" width="420" height="28" fill="#6d4239" />
            <rect y="74" width="420" height="3" fill="#b5754b" />
            <rect y="74" width="420" height="1" fill="#edbb74" />
            <rect y="99" width="420" height="3" fill="#432620" />

            {/* Checkered hall floor */}
            <rect y="102" width="420" height="22" fill="#1c3533" />
            {Array.from({ length: 21 }, (_, i) => (
              <rect key={`f1-${i}`} x={i * 20} y="102" width="10" height="11" fill="#23413e" />
            ))}
            {Array.from({ length: 21 }, (_, i) => (
              <rect key={`f2-${i}`} x={i * 20 + 10} y="113" width="10" height="11" fill="#23413e" />
            ))}
            <rect y="113" width="420" height="1" fill="#0e2022" opacity=".4" />

            {/* Hidden Ace peeking periodically from behind the left voting booth */}
            {!foundAce && (
              <g transform="translate(40 16)">
                <g className={s.peek}>
                  <g transform="scale(.34)">
                    <Ace index={0} />
                  </g>
                </g>
              </g>
            )}

            {/* Left voting booth */}
            <g transform="translate(22 30)">
              <rect x="0" y="0" width="60" height="72" fill="#0d1c26" />
              <rect x="2" y="2" width="56" height="12" fill="#183838" />
              <rect x="2" y="13" width="56" height="1" fill="#8ff1bf" />
              {/* Glowing VOTE lamp */}
              <rect x="16" y="4" width="28" height="7" fill="#0b1d22" />
              <rect x="18" y="6" width="24" height="3" fill={openTotal > 0 ? "#8ff1bf" : "#ffda7b"} />
              {/* Booth interior */}
              <rect x="4" y="16" width="52" height="54" fill="#142934" />
              <rect x="8" y="46" width="44" height="3" fill="#edbb74" />
              {/* Striped privacy curtain */}
              <rect x="4" y="16" width="28" height="44" fill="#1c5a46" />
              {[8, 16, 24].map(cx => (
                <rect key={cx} x={cx} y="16" width="4" height="44" fill="#28765b" />
              ))}
              <rect x="4" y="58" width="28" height="2" fill="#ffda7b" />
              {/* Booth legs */}
              <rect x="4" y="64" width="4" height="10" fill="#0d1c26" />
              <rect x="52" y="64" width="4" height="10" fill="#0d1c26" />
            </g>

            {/* Right voting booth */}
            <g transform="translate(338 30)">
              <rect x="0" y="0" width="60" height="72" fill="#0d1c26" />
              <rect x="2" y="2" width="56" height="12" fill="#183838" />
              <rect x="2" y="13" width="56" height="1" fill="#86d9ff" />
              <rect x="16" y="4" width="28" height="7" fill="#0b1d22" />
              <rect x="18" y="6" width="24" height="3" fill={availableSurveys > 0 ? "#86d9ff" : "#5a8580"} />
              <rect x="4" y="16" width="52" height="54" fill="#142934" />
              <rect x="8" y="46" width="44" height="3" fill="#edbb74" />
              <rect x="28" y="16" width="28" height="44" fill="#204a6d" />
              {[32, 40, 48].map(cx => (
                <rect key={cx} x={cx} y="16" width="4" height="44" fill="#2d6691" />
              ))}
              <rect x="28" y="58" width="28" height="2" fill="#ffda7b" />
              <rect x="4" y="64" width="4" height="10" fill="#0d1c26" />
              <rect x="52" y="64" width="4" height="10" fill="#0d1c26" />
            </g>

            {/* Poll Clerk OG Ace behind the center desk */}
            <g className={celebrating || allClear ? s.cheer : s.idle}>
              <g transform="translate(186 44) scale(.62)">
                <Ace index={0} />
              </g>
            </g>

            {/* Celebration sparkles */}
            {(celebrating || allClear) && (
              <g className={s.sparkle}>
                <path fill="#ffda7b" d="M168 38h2v-2h2v2h2v2h-2v2h-2v-2h-2z" />
                <path fill="#8ff1bf" d="M234 36h2v-2h2v2h2v2h-2v2h-2v-2h-2z" />
                <rect x="176" y="52" width="3" height="3" fill="#86d9ff" />
                <rect x="228" y="48" width="3" height="3" fill="#ffda7b" />
                <rect x="196" y="26" width="2" height="2" fill="#fff8c4" />
                <rect x="218" y="30" width="2" height="2" fill="#8ff1bf" />
              </g>
            )}

            {/* Center Poll Clerk Desk */}
            <g transform="translate(148 76)">
              <rect x="0" y="0" width="124" height="36" fill="#0d1c26" />
              <rect x="-4" y="0" width="132" height="7" fill="#b5754b" />
              <rect x="-4" y="0" width="132" height="2" fill="#edbb74" />
              <rect x="-4" y="6" width="132" height="2" fill="#5e3528" />
              <rect x="4" y="8" width="116" height="26" fill="#8d5738" />
              <rect x="10" y="13" width="104" height="16" fill="#6d4239" />
              {/* Small ACCESS plaque */}
              <rect x="40" y="17" width="44" height="8" fill="#14283b" />
              <rect x="42" y="19" width="40" height="4" fill="#8ff1bf" />
              <rect x="48" y="20" width="28" height="2" fill="#14283b" />
              {/* Desk trim */}
              <rect x="0" y="32" width="124" height="4" fill="#3a201b" />
            </g>

            {/* Transparent Ballot Box on the clerk desk */}
            <g transform="translate(242 56)">
              {/* Dropping ballot slip animation */}
              {(openTotal > 0 || celebrating) && (
                <g className={s.dropSlip}>
                  <rect x="11" y="-12" width="10" height="10" fill="#f9f3d9" />
                  <rect x="12" y="-10" width="8" height="1" fill="#1f8a5b" />
                  <rect x="12" y="-8" width="6" height="1" fill="#1f8a5b" />
                </g>
              )}
              <rect x="0" y="0" width="32" height="24" fill="#0d1c26" />
              <rect x="2" y="2" width="28" height="20" fill="#183a3a" />
              {/* Glass sheen */}
              <rect x="4" y="4" width="24" height="16" fill="#9ce4bf" opacity=".28" />
              <rect x="5" y="4" width="4" height="16" fill="#ffffff" opacity=".18" />
              {/* Filled paper slips proportional to answeredCount */}
              {Array.from({ length: slipCount }, (_, i) => (
                <rect
                  key={i}
                  x={5 + (i % 3) * 6}
                  y={17 - Math.floor(i / 2) * 3}
                  width="9"
                  height="2"
                  fill={i % 2 === 0 ? "#f9f3d9" : "#ffda7b"}
                />
              ))}
              {/* Lid & slot */}
              <rect x="-1" y="0" width="34" height="4" fill="#8ff1bf" />
              <rect x="9" y="1" width="14" height="2" fill="#0d1c26" />
              {/* Corner seal */}
              <rect x="13" y="10" width="6" height="5" fill="#ffda7b" />
              <rect x="14" y="11" width="4" height="3" fill="#0d1c26" />
            </g>

            {/* Clipboard & pen on left of clerk desk */}
            <g transform="translate(158 68)">
              <rect x="0" y="0" width="14" height="8" fill="#86d9ff" />
              <rect x="2" y="2" width="10" height="4" fill="#f9f3d9" />
              <rect x="5" y="-1" width="4" height="2" fill="#ffda7b" />
            </g>

            {/* Found Ace standing on the checkered hall floor outside the left booth */}
            {foundAce && (
              <g transform="translate(92 84)">
                <rect x="4" y="29" width="18" height="3" fill="#0b1d20" opacity=".45" />
                <g className={s.cheer}>
                  <g transform="scale(.36)">
                    <Ace index={0} />
                  </g>
                </g>
              </g>
            )}
          </svg>

          {!foundAce && (
            <button
              type="button"
              className={s.secretBtn}
              aria-label="Find hidden Ace"
              onClick={onFindAce}
            />
          )}
        </div>
      </div>

      <div className={s.sceneCaption}>
        <span>
          {allClear
            ? "Every open ballot is in the box — Ace salutes you!"
            : "Cast a ballot or file feedback below."}
        </span>
        <span role="status" className={s.secretHint}>
          {foundAce ? "★ Secret Ace found · Stamp unlocked" : "☆ Spot Ace peeking in the booths"}
        </span>
      </div>

      {hasAccess && (
        <dl className={s.counters}>
          {scores.map(([label, count]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{String(count).padStart(2, "0")}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
