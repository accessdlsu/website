"use client";

import { useEffect, useState } from "react";
import { Ace } from "@/components/site/Ace";
import s from "./LibraryHall.module.css";

export type RecentItem = {
  id: string;
  label: string;
  course: string;
  externalUrl?: string;
  fileName?: string;
};

type LibraryHallProps = {
  tutorials: boolean;
  courseCount: number;
  volumeCount: number;
  yearCount: number;
  loading: boolean;
  foundAce: boolean;
  onFindAce: () => void;
};

const LEFT_SPINES = [
  ["#8ff1bf", 6, 15], ["#ffda7b", 5, 13], ["#86d9ff", 6, 16], ["#d9b5ff", 5, 14],
  ["#ff9a83", 6, 15], ["#f9f3d9", 5, 12], ["#8ff1bf", 5, 14],
] as const;

const RIGHT_SPINES = [
  ["#ffda7b", 6, 14], ["#86d9ff", 5, 16], ["#f9f3d9", 6, 15], ["#ff9a83", 5, 13],
  ["#8ff1bf", 6, 16], ["#d9b5ff", 5, 14], ["#ffda7b", 5, 15],
] as const;

function ShelfRow({ x, y, spines }: { x: number; y: number; spines: typeof LEFT_SPINES | typeof RIGHT_SPINES }) {
  const offsets = spines.reduce<number[]>((acc, _, i) => {
    acc.push(i === 0 ? 0 : acc[i - 1] + spines[i - 1][1] + 2);
    return acc;
  }, []);
  return (
    <g transform={`translate(${x} ${y})`}>
      {spines.map(([color, w, h], i) => (
        <g key={i}>
          <rect x={offsets[i]} y={18 - h} width={w} height={h} fill={color} />
          <rect x={offsets[i]} y={18 - h + 3} width={w} height="1" fill="#102026" opacity=".45" />
          <rect x={offsets[i]} y={16} width={w} height="1" fill="#102026" opacity=".45" />
        </g>
      ))}
    </g>
  );
}

export function LibraryHall({
  tutorials,
  courseCount,
  volumeCount,
  yearCount,
  loading,
  foundAce,
  onFindAce,
}: LibraryHallProps) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const hour = new Date().getHours();
      setDark(hour < 6 || hour >= 18);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const plaques = [
    ["Courses", courseCount],
    ["Volumes", volumeCount],
    ["Academic years", yearCount],
  ] as const;

  return (
    <section className={s.hall} aria-label={tutorials ? "Tutorial Wing" : "ACCESS Grand Library"}>
      <header className={s.top}>
        <div className={s.titleGroup}>
          <svg width="46" height="40" viewBox="0 0 23 20" shapeRendering="crispEdges" aria-hidden>
            <rect x="0" y="2" width="23" height="16" fill="#0d1714" />
            <rect x="1" y="3" width="10" height="14" fill="#f9f3d9" />
            <rect x="12" y="3" width="10" height="14" fill="#efe6c2" />
            <rect x="11" y="2" width="1" height="16" fill="#8b5a34" />
            <rect x="3" y="6" width="6" height="1" fill="#3a5e4e" />
            <rect x="3" y="9" width="6" height="1" fill="#3a5e4e" />
            <rect x="3" y="12" width="4" height="1" fill="#3a5e4e" />
            <rect x="14" y="6" width="6" height="1" fill="#3a5e4e" />
            <rect x="14" y="9" width="5" height="1" fill="#3a5e4e" />
            <rect x="15" y="0" width="3" height="7" fill="#e5b961" />
          </svg>
          <div>
            <span className={s.eyebrow} translate="no">ACCESS / ARCHIVE</span>
            <h1>{tutorials ? "Tutorial Wing" : "Grand Library"}</h1>
          </div>
        </div>
        <span className={s.marquee} data-state={loading ? "loading" : "open"} role="status">
          <span className={s.bulb} aria-hidden />
          {loading ? "OPENING STACKS…" : "READING ROOM OPEN"}
        </span>
      </header>

      <div className={s.frame}>
        <div className={s.sceneWrap}>
          <svg
            viewBox="0 0 420 124"
            shapeRendering="crispEdges"
            className={s.scene}
            role="img"
            aria-label="8-bit ACCESS Grand Library reading room with bookshelves, arched windows, Librarian Ace, and a desk lamp"
          >
            {/* Library wall */}
            <rect width="420" height="124" fill={dark ? "#132320" : "#1d3832"} />
            <rect y="0" width="420" height="6" fill="#0d1916" />
            <rect y="6" width="420" height="2" fill="#e5b961" opacity=".45" />

            {/* Arched center windows */}
            {[112, 184, 256].map(x => (
              <g key={x} transform={`translate(${x} 12)`}>
                <rect x="-2" y="-2" width="56" height="50" fill="#1a120d" />
                <rect x="0" y="0" width="52" height="46" fill={dark ? "#111f36" : "#76bdd1"} />
                <rect x="4" y="-3" width="44" height="3" fill="#1a120d" />
                <rect x="6" y="-1" width="40" height="2" fill={dark ? "#111f36" : "#76bdd1"} />
                {dark ? (
                  <>
                    <rect x="8" y="8" width="2" height="2" fill="#fff5b8" />
                    <rect x="38" y="12" width="2" height="2" fill="#fff5b8" />
                    <rect x="20" y="18" width="1" height="1" fill="#cfe9ff" />
                  </>
                ) : (
                  <>
                    <rect x="6" y="10" width="16" height="4" fill="#ebf8ff" opacity=".78" />
                    <rect x="30" y="18" width="14" height="3" fill="#ebf8ff" opacity=".62" />
                  </>
                )}
                <rect x="25" y="0" width="2" height="46" fill="#2b1b13" />
                <rect x="0" y="22" width="52" height="2" fill="#2b1b13" />
                <rect x="-3" y="44" width="58" height="4" fill="#9c643b" />
                <rect x="-3" y="44" width="58" height="1" fill="#e5b961" />
              </g>
            ))}

            {/* Night moon */}
            {dark && (
              <g transform="translate(274 16)">
                <rect x="1" y="0" width="4" height="6" fill="#fff5b8" />
                <rect x="3" y="1" width="3" height="4" fill="#111f36" />
              </g>
            )}

            {/* Brass wall sconces */}
            {[96, 322].map(x => (
              <g key={x} transform={`translate(${x} 36)`}>
                <rect x="-4" y="-4" width="10" height="10" fill="#ffda7b" opacity={dark ? ".3" : ".14"} />
                <rect x="0" y="0" width="2" height="6" fill="#e5b961" />
                <rect x="-2" y="1" width="6" height="3" fill="#fff3b5" />
                <rect x="-1" y="6" width="4" height="2" fill="#8b5a34" />
              </g>
            ))}

            {/* Warm wooden floor */}
            <rect y="98" width="420" height="26" fill="#3a2318" />
            <rect y="98" width="420" height="3" fill="#6b422b" />
            {Array.from({ length: 14 }, (_, i) => (
              <rect key={`p-${i}`} x={i * 30} y="101" width="1" height="23" fill="#26150d" opacity=".6" />
            ))}
            <rect y="111" width="420" height="1" fill="#26150d" opacity=".5" />

            {/* Left floor-to-ceiling bookcase */}
            <g transform="translate(14 14)">
              <rect width="70" height="86" fill="#1c110c" />
              <rect x="3" y="3" width="64" height="80" fill="#4f2e1f" />
              <rect x="6" y="7" width="58" height="20" fill="#28160f" />
              <rect x="6" y="32" width="58" height="20" fill="#28160f" />
              <rect x="6" y="57" width="58" height="20" fill="#28160f" />
              <ShelfRow x={9} y={9} spines={LEFT_SPINES} />
              <ShelfRow x={9} y={34} spines={RIGHT_SPINES} />
              <ShelfRow x={9} y={59} spines={LEFT_SPINES} />
              <rect x="-2" y="0" width="74" height="4" fill="#9c643b" />
              <rect x="-2" y="0" width="74" height="1" fill="#e5b961" />
            </g>

            {/* Hidden Ace peeking behind the right upper bookcase */}
            {!foundAce && (
              <g transform="translate(342 4)">
                <g className={s.peek}>
                  <g transform="scale(.30)">
                    <Ace index={0} />
                  </g>
                </g>
              </g>
            )}

            {/* Right floor-to-ceiling bookcase */}
            <g transform="translate(336 14)">
              <rect width="70" height="86" fill="#1c110c" />
              <rect x="3" y="3" width="64" height="80" fill="#4f2e1f" />
              <rect x="6" y="7" width="58" height="20" fill="#28160f" />
              <rect x="6" y="32" width="58" height="20" fill="#28160f" />
              <rect x="6" y="57" width="58" height="20" fill="#28160f" />
              <ShelfRow x={9} y={9} spines={RIGHT_SPINES} />
              <ShelfRow x={9} y={34} spines={LEFT_SPINES} />
              <ShelfRow x={9} y={59} spines={RIGHT_SPINES} />
              <rect x="-2" y="0" width="74" height="4" fill="#9c643b" />
              <rect x="-2" y="0" width="74" height="1" fill="#e5b961" />
            </g>

            {/* Librarian OG Ace behind circulation desk */}
            <g className={s.idle}>
              <g transform="translate(188 46) scale(.58)">
                <Ace index={0} />
              </g>
            </g>

            {/* Center Mahogany Circulation Desk */}
            <g transform="translate(138 78)">
              <rect x="0" y="0" width="144" height="32" fill="#1c110c" />
              <rect x="-4" y="0" width="152" height="7" fill="#9c643b" />
              <rect x="-4" y="0" width="152" height="2" fill="#e5b961" />
              <rect x="-4" y="6" width="152" height="2" fill="#4f2e1f" />
              <rect x="4" y="8" width="136" height="22" fill="#6b3f2b" />
              <rect x="10" y="13" width="124" height="12" fill="#4f2e1f" />
              {/* Brass library plaque */}
              <rect x="48" y="16" width="48" height="6" fill="#142620" />
              <rect x="50" y="18" width="44" height="2" fill="#e5b961" />
            </g>

            {/* Green Banker's Lamp on left of desk */}
            <g transform="translate(148 62)">
              <rect x="-4" y="-2" width="22" height="12" fill="#8ff1bf" opacity={dark ? ".28" : ".14"} />
              <rect x="5" y="6" width="4" height="10" fill="#e5b961" />
              <rect x="2" y="14" width="10" height="2" fill="#9c643b" />
              <rect x="1" y="2" width="12" height="5" fill="#1e8a5e" />
              <rect x="2" y="3" width="10" height="1" fill="#8ff1bf" />
            </g>

            {/* Stack of reference books on right of desk */}
            <g transform="translate(248 64)">
              <rect x="0" y="10" width="24" height="4" fill="#86d9ff" />
              <rect x="2" y="6" width="22" height="4" fill="#ff9a83" />
              <rect x="4" y="2" width="18" height="4" fill="#ffda7b" />
              <rect x="6" y="3" width="14" height="1" fill="#f9f3d9" />
            </g>

            {/* Found Ace standing on the wooden floor beside the right bookcase */}
            {foundAce && (
              <g transform="translate(296 84)">
                <rect x="4" y="28" width="17" height="3" fill="#140b07" opacity=".55" />
                <g className={s.cheer}>
                  <g transform="scale(.34)">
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
              aria-label="Find hidden Ace in the stacks"
              onClick={onFindAce}
            />
          )}
        </div>
      </div>

      <div className={s.caption}>
        <span>Browse by aisle, pin courses to your Study Desk, or flip cards for past terms.</span>
        <span role="status" className={s.secretHint}>
          {foundAce ? "★ Stack Ace found · Stamp unlocked" : "☆ Spot Ace peeking in the stacks"}
        </span>
      </div>

      <dl className={s.plaques}>
        {plaques.map(([label, count]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{loading ? "--" : String(count).padStart(2, "0")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

type StudyDeskProps = {
  pinnedCourses: string[];
  recent: RecentItem[];
  openedCoursesCount: number;
  foundAce: boolean;
  onSelectCourse: (code: string) => void;
  onUnpinCourse: (code: string) => void;
  onOpenRecent: (item: RecentItem) => void;
};

export function StudyDesk({
  pinnedCourses,
  recent,
  openedCoursesCount,
  foundAce,
  onSelectCourse,
  onUnpinCourse,
  onOpenRecent,
}: StudyDeskProps) {
  const stamps = [
    { name: "First Checkout", earned: recent.length >= 1, hint: "Open 1 file" },
    { name: "Study Desk Ready", earned: pinnedCourses.length >= 1, hint: "Pin 1 course" },
    { name: "Cross-Course Reader", earned: openedCoursesCount >= 2, hint: "2 courses" },
    { name: "Hidden Ace", earned: foundAce, hint: "Stack secret" },
  ];
  const earnedCount = stamps.filter(st => st.earned).length;
  const rank = earnedCount === 0 ? "Library Visitor"
    : earnedCount === 1 ? "Stack Browser"
    : earnedCount < 4 ? "Night Owl"
    : "Archivist";

  return (
    <details className={s.desk}>
      <summary>
        <svg aria-hidden width="24" height="24" viewBox="0 0 12 12" shapeRendering="crispEdges">
          <rect x="0" y="1" width="12" height="10" fill="#e5b961" />
          <rect x="1" y="2" width="10" height="8" fill="#182c26" />
          <rect x="2" y="3" width="3" height="6" fill="#f9f3d9" />
          <rect x="7" y="3" width="3" height="6" fill="#f9f3d9" />
          <rect x="5" y="2" width="2" height="8" fill="#6b3f2b" />
        </svg>
        <strong>Study Desk</strong>
        <span className={s.deskMeta}>
          <span>{rank}</span>
          <span className={s.deskBadge}>{earnedCount}/4 stamps</span>
        </span>
      </summary>

      <div className={s.deskPages}>
        <section>
          <h3>Pinned Courses</h3>
          {pinnedCourses.length === 0 ? (
            <p className={s.deskEmpty}>Pin any course below to build your exam reading list.</p>
          ) : (
            <ul className={s.pinnedList}>
              {pinnedCourses.map(code => (
                <li key={code}>
                  <button type="button" onClick={() => onSelectCourse(code)}>{code}</button>
                  <button
                    type="button"
                    className={s.unpinBtn}
                    aria-label={`Unpin ${code}`}
                    onClick={() => onUnpinCourse(code)}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h3>Recently Opened</h3>
          {recent.length === 0 ? (
            <p className={s.deskEmpty}>Volumes you open or download appear here.</p>
          ) : (
            <ul className={s.recentList}>
              {recent.map(item => (
                <li key={item.id}>
                  <button type="button" onClick={() => onOpenRecent(item)}>
                    <span className={s.recentCourse}>{item.course}</span>
                    <span className={s.recentLabel}>{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h3>Scholar Stamps</h3>
          <ul className={s.deskStamps}>
            {stamps.map(({ name, earned, hint }) => (
              <li key={name} data-earned={earned}>
                <span aria-hidden>{earned ? "★" : "☆"}</span>
                <span>
                  <strong>{name}</strong>
                  <small>{earned ? "Earned" : hint}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </details>
  );
}
