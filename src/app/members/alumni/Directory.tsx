"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Award,
  Bookmark,
  Briefcase,
  Building2,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { Select } from "@accessdlsu/ui";
import { Ace } from "@/components/site/Ace";
import { PixelSearch } from "@/components/site/PixelSearch";
import { QuestIcon } from "@/components/site/QuestIcon";
import type { Graduate } from "@/lib/alumni";
import s from "./directory.module.css";

const tabs = ["Discover", "People", "Mentors", "Companies", "Batches"] as const;
type Tab = typeof tabs[number];

type ScoutState = {
  viewed: number[];
  mentorChecked: boolean;
  foundAce: boolean;
};

const EMPTY_SCOUT: ScoutState = { viewed: [], mentorChecked: false, foundAce: false };

function SkylineBanner({
  dark,
  foundAce,
  onFindAce,
}: {
  dark: boolean;
  foundAce: boolean;
  onFindAce: () => void;
}) {
  return (
    <div className={s.skylineWrap}>
      <svg
        viewBox="0 0 240 84"
        shapeRendering="crispEdges"
        className={s.skylineSvg}
        role="img"
        aria-label="8-bit city skyline with OG Ace on a rooftop terrace"
      >
        {dark ? (
          <>
            <rect x="26" y="10" width="2" height="2" fill="#fff5b8" />
            <rect x="58" y="18" width="1" height="1" fill="#cce8ff" />
            <rect x="92" y="8" width="2" height="2" fill="#fff5b8" />
            <rect x="148" y="14" width="1" height="1" fill="#cce8ff" />
            <rect x="196" y="8" width="2" height="2" fill="#fff5b8" />
            <rect x="218" y="20" width="1" height="1" fill="#cce8ff" />
            <g transform="translate(38 10)">
              <rect x="2" y="0" width="8" height="12" fill="#ffda88" />
              <rect x="0" y="2" width="12" height="8" fill="#ffda88" />
              <rect x="5" y="2" width="7" height="8" fill="#073d78" />
            </g>
          </>
        ) : (
          <>
            <path fill="#a8e2ff" opacity=".65" d="M22 20h10v-3h12v3h8v3H22z" />
            <path fill="#dff5ff" opacity=".55" d="M126 14h8v-3h10v3h6v2h-24z" />
            <rect x="190" y="8" width="10" height="10" fill="#ffda88" />
            <rect x="188" y="10" width="14" height="6" fill="#ffda88" />
          </>
        )}

        {/* Distant skyline */}
        <path
          fill="#2268a4"
          d="M0 84V56h18V42h20v16h14V34h22v24h10V40h18v18h14V28h24v30h12V44h18v14h14V32h22v26h14V46h20v38z"
        />

        {/* Hidden Ace peeking from behind the center skyscraper roof */}
        {!foundAce && (
          <g transform="translate(110 14)">
            <g className={s.skylinePeek}>
              <g transform="scale(.24)">
                <Ace index={0} />
              </g>
            </g>
          </g>
        )}

        {/* Foreground skyline */}
        <path
          fill="#0b294e"
          d="M0 84V64h22V50h22v34h12V38h28v46h10V52h18V32h28v52h10V56h20v28h8V42h42v42h8V58h12v26z"
        />

        {/* Lit tower windows */}
        <path
          fill="#73dafa"
          d="M6 68h4v4H6zm8 0h4v4h-4zm14-14h4v5h-4zm8 0h4v5h-4zm24-12h4v5h-4zm8 0h4v5h-4zm8 0h4v5h-4zm-16 9h4v5h-4zm16 0h4v5h-4zm36-15h4v5h-4zm8 0h4v5h-4zm8 0h4v5h-4zm-16 9h4v5h-4zm8 0h4v5h-4zm34 15h4v5h-4zm8 0h4v5h-4zm18-12h5v5h-5zm9 0h5v5h-5zm9 0h5v5h-5zm-18 9h5v5h-5zm9 0h5v5h-5zm9 0h5v5h-5z"
        />
        <path
          fill="#ffda88"
          d="M68 42h4v5h-4zm-8 18h4v5h-4zm60-24h4v5h-4zm8 18h4v5h-4zm63-6h5v5h-5zm-9 9h5v5h-5z"
        />

        {/* Rooftop terrace railing */}
        <rect x="174" y="40" width="42" height="2" fill="#5cb7f2" />
        <rect x="174" y="38" width="2" height="4" fill="#5cb7f2" />
        <rect x="214" y="38" width="2" height="4" fill="#5cb7f2" />

        {/* OG Ace on rooftop terrace */}
        <g transform="translate(188 18) scale(.30)">
          <Ace index={0} />
        </g>

        {/* Found Ace joins on the rooftop terrace */}
        {foundAce && (
          <g transform="translate(170 22) scale(.26)">
            <Ace index={0} />
          </g>
        )}
      </svg>

      {!foundAce && (
        <button
          type="button"
          className={s.skylineSecret}
          aria-label="Find hidden Ace in skyline"
          onClick={onFindAce}
        />
      )}
    </div>
  );
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("").toUpperCase();
}

function Avatar({ person, size = "card" }: { person: Graduate; size?: "card" | "modal" | "mini" }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={size === "modal" ? s.modalAvatar : size === "mini" ? s.miniAvatar : s.cardAvatar}
      data-mentor={person.mentor}
      translate="no"
      aria-hidden
    >
      {person.photo && !failed ? (
        <Image
          unoptimized
          src={person.photo}
          width={size === "modal" ? 96 : size === "mini" ? 40 : 76}
          height={size === "modal" ? 96 : size === "mini" ? 40 : 76}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        initials(person.name)
      )}
      {person.mentor && size !== "mini" && (
        <span className={s.mentorRing}>#MENTOR</span>
      )}
    </span>
  );
}

function ProfileCardItem({
  person,
  isSaved,
  onToggleSave,
  onOpen,
  onPickSkill,
}: {
  person: Graduate;
  isSaved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
  onPickSkill: (skill: string) => void;
}) {
  const headline = [person.role, person.company].filter(Boolean).join(" at ");
  return (
    <article className={s.profileCard}>
      <div className={s.cardCover} data-color={person.id % 3}>
        {person.honorary && (
          <span className={s.honoraryRibbon}>
            <Award size={13} aria-hidden />
            Honorary
          </span>
        )}
      </div>

      <div className={s.cardTop}>
        <Avatar person={person} size="card" />
        <button
          type="button"
          className={s.saveBtn}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${person.name} from saved` : `Save ${person.name}`}
          onClick={onToggleSave}
        >
          <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} aria-hidden />
        </button>
      </div>

      <div className={s.cardBody}>
        <div className={s.identity}>
          <h3 translate="no">
            <button type="button" className={s.nameBtn} onClick={onOpen}>
              {person.name}
            </button>
          </h3>
          {person.batch && (
            <span className={s.batchPill} translate="no">
              <GraduationCap size={13} aria-hidden />
              {person.batch}
            </span>
          )}
        </div>

        {headline && <p className={s.headline} translate="no">{headline}</p>}

        {person.industry && (
          <p className={s.metaLine} translate="no">
            <Building2 size={14} aria-hidden />
            <span>{person.industry}</span>
          </p>
        )}

        {person.bio && <p className={s.excerpt} translate="no">{person.bio}</p>}

        {person.skills.length > 0 && (
          <div className={s.skillsRow}>
            {person.skills.slice(0, 4).map(skill => (
              <button
                key={skill}
                type="button"
                className={s.skillBtn}
                translate="no"
                onClick={() => onPickSkill(skill)}
              >
                {skill}
              </button>
            ))}
            {person.skills.length > 4 && (
              <span className={s.moreSkills}>+{person.skills.length - 4}</span>
            )}
          </div>
        )}

        <div className={s.cardActions}>
          <button type="button" className={s.primaryBtn} onClick={onOpen}>
            View profile
          </button>
          {person.linkedin && (
            <a
              href={person.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={s.secondaryLink}
            >
              LinkedIn
              <ExternalLink size={14} aria-hidden />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function options(values: string[], label: string) {
  return [{ value: "", label }, ...values.map(value => ({ value, label: value }))];
}

export default function Directory({ people, account }: { people: Graduate[]; account: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Graduate>();
  const [networkOpen, setNetworkOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("Discover");
  const [query, search] = useState("");
  const [batch, setBatch] = useState("");
  const [industry, setIndustry] = useState("");
  const [skill, setSkill] = useState("");
  const [mentorsOnly, setMentorsOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [scout, setScout] = useState<ScoutState>(EMPTY_SCOUT);
  const [dark, setDark] = useState(false);

  const saveKey = "access:alumni:saved:" + account;
  const scoutKey = "access:alumni:scout:" + account;

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const hour = new Date().getHours();
      setDark(hour < 6 || hour >= 18);
      try {
        const raw = localStorage.getItem(saveKey);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.every(n => typeof n === "number" && Number.isInteger(n))) {
            setSavedIds(parsed);
          }
        }
        const rawScout = localStorage.getItem(scoutKey);
        if (rawScout) {
          const parsed: unknown = JSON.parse(rawScout);
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            const input = parsed as Record<string, unknown>;
            const viewed = Array.isArray(input.viewed) && input.viewed.every(n => typeof n === "number" && Number.isInteger(n))
              ? input.viewed
              : [];
            setScout({
              viewed,
              mentorChecked: input.mentorChecked === true,
              foundAce: input.foundAce === true,
            });
          }
        }
      } catch { /* Memory only. */ }
    });
    return () => cancelAnimationFrame(id);
  }, [saveKey, scoutKey]);

  function updateScout(updater: (prev: ScoutState) => ScoutState) {
    setScout(prev => {
      const next = updater(prev);
      try { localStorage.setItem(scoutKey, JSON.stringify(next)); } catch { /* Memory only. */ }
      return next;
    });
  }

  function handleFindAce() {
    updateScout(prev => ({ ...prev, foundAce: true }));
  }

  function handleOpenProfile(person: Graduate) {
    setSelected(person);
    updateScout(prev => ({
      ...prev,
      viewed: prev.viewed.includes(person.id) ? prev.viewed : [...prev.viewed, person.id],
      mentorChecked: prev.mentorChecked || person.mentor,
    }));
  }

  function toggleSave(id: number) {
    setSavedIds(prev => {
      const next = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      try { localStorage.setItem(saveKey, JSON.stringify(next)); } catch { /* Memory only. */ }
      return next;
    });
  }

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (selected) {
      if (!el.open) el.showModal();
      else el.scrollTo(0, 0);
    } else if (el.open) {
      el.close();
    }
  }, [selected]);

  function applySkill(nextSkill: string) {
    setSkill(prev => (prev === nextSkill ? "" : nextSkill));
    if (tab === "Discover") setTab("People");
    setSelected(undefined);
  }

  function applyIndustry(nextIndustry: string) {
    setIndustry(prev => (prev === nextIndustry ? "" : nextIndustry));
    if (tab === "Discover") setTab("People");
  }

  function clearFilters() {
    search("");
    setBatch("");
    setIndustry("");
    setSkill("");
    setMentorsOnly(false);
    setSavedOnly(false);
  }

  const distinct = (key: "batch" | "company" | "industry") =>
    [...new Set(people.flatMap(person => person[key] ? [person[key]] : []))];

  const batches = distinct("batch");
  const companies = distinct("company");
  const industries = distinct("industry").sort();
  const mentorCount = people.filter(p => p.mentor).length;

  const industryCounts = new Map<string, number>();
  const skillCounts = new Map<string, number>();
  for (const person of people) {
    if (person.industry) {
      industryCounts.set(person.industry, (industryCounts.get(person.industry) ?? 0) + 1);
    }
    for (const sName of person.skills) {
      skillCounts.set(sName, (skillCounts.get(sName) ?? 0) + 1);
    }
  }
  const topIndustries = [...industryCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const topSkills = [...skillCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);

  const hasActiveFilters = Boolean(query.trim() || batch || industry || skill || mentorsOnly || savedOnly);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

  const results = people.filter(person => {
    if (batch && person.batch !== batch) return false;
    if (industry && person.industry !== industry) return false;
    if (skill && !person.skills.includes(skill)) return false;
    if ((mentorsOnly || tab === "Mentors") && !person.mentor) return false;
    if (savedOnly && !savedIds.includes(person.id)) return false;
    if (!words.length) return true;
    const text = [person.name, person.company, person.role, person.batch, person.industry, person.bio ?? "", ...person.skills]
      .join(" ")
      .toLowerCase();
    return words.every(word => text.includes(word));
  });

  const groupKey = tab === "Companies" ? "company" : tab === "Batches" ? "batch" : null;
  const groups = new Map<string, Graduate[]>();
  for (const person of results) {
    const key = groupKey ? person[groupKey] : "";
    if (key === null || (groupKey && !key)) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(person);
  }

  const showDiscover = tab === "Discover" && !hasActiveFilters;
  const featured = results.filter(person => person.spotlight);
  const mentorsList = people.filter(person => person.mentor);
  const visibleCount = groupKey ? [...groups.values()].flat().length : results.length;

  const scoutBadges = [
    { name: "First View", earned: scout.viewed.length >= 1 },
    { name: "Mentor Seeker", earned: scout.mentorChecked },
    { name: "Shortlister", earned: savedIds.length >= 1 },
    { name: "Skyline Spotter", earned: scout.foundAce },
  ];
  const scoutEarned = scoutBadges.filter(b => b.earned).length;
  const scoutRank = scoutEarned === 0 ? "Freshman Scout"
    : scoutEarned === 1 ? "Career Explorer"
    : scoutEarned < 4 ? "Network Builder"
    : "Alumni Connector";

  const renderGrid = (list: Graduate[]) => (
    <div className={s.profileGrid}>
      {list.map(person => (
        <ProfileCardItem
          key={person.id}
          person={person}
          isSaved={savedIds.includes(person.id)}
          onToggleSave={() => toggleSave(person.id)}
          onOpen={() => handleOpenProfile(person)}
          onPickSkill={applySkill}
        />
      ))}
    </div>
  );

  const related = selected
    ? people
        .filter(p => p.id !== selected.id && ((selected.company && p.company === selected.company) || (selected.batch && p.batch === selected.batch)))
        .slice(0, 3)
    : [];

  return (
    <main className={s.page}>
      <div className={s.shell}>
        <button type="button" className={s.railToggle} aria-controls="alumni-network-tools"
          aria-expanded={networkOpen} onClick={() => setNetworkOpen(open => !open)}>
          <span>Network &amp; quick filters</span>
          <span aria-hidden>{networkOpen ? "−" : "+"}</span>
        </button>
        <aside id="alumni-network-tools" className={s.rail} aria-label="Network summary and quick filters">
          <section className={s.railCard}>
            <div className={s.railCover}>
              <span className={s.monogram} translate="no" aria-hidden>in</span>
            </div>
            <div className={s.railBody}>
              <h2>Alumni Network</h2>
              <p className={s.railSub}>De La Salle University · CpE</p>

              <dl className={s.railStats}>
                <div><dt>Alumni</dt><dd>{people.length}</dd></div>
                <div><dt>Companies</dt><dd>{companies.length}</dd></div>
                <div><dt>Batches</dt><dd>{batches.length}</dd></div>
                <div><dt>Mentors</dt><dd>{mentorCount}</dd></div>
              </dl>

              <div className={s.railToggles}>
                <button
                  type="button"
                  aria-pressed={mentorsOnly}
                  onClick={() => {
                    setMentorsOnly(prev => !prev);
                    updateScout(prev => ({ ...prev, mentorChecked: true }));
                    if (tab === "Discover") setTab("People");
                  }}
                >
                  <span><Sparkles size={14} aria-hidden /> Open to mentoring</span>
                  <b>{mentorCount}</b>
                </button>
                <button
                  type="button"
                  aria-pressed={savedOnly}
                  onClick={() => {
                    setSavedOnly(prev => !prev);
                    if (tab === "Discover") setTab("People");
                  }}
                >
                  <span><Bookmark size={14} aria-hidden /> Saved profiles</span>
                  <b>{savedIds.length}</b>
                </button>
              </div>
            </div>
          </section>

          <section className={s.scoutCard} aria-label="Network Scout progress">
            <div className={s.scoutHead}>
              <h3>Network Scout</h3>
              <span className={s.scoutCount}>{scoutEarned}/4</span>
            </div>
            <p className={s.scoutRank}>{scoutRank}</p>
            <div
              className={s.scoutMeter}
              role="progressbar"
              aria-valuenow={scoutEarned * 25}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div style={{ width: scoutEarned * 25 + "%" }} />
            </div>
            <ul className={s.scoutBadges}>
              {scoutBadges.map(({ name, earned }) => (
                <li key={name} data-earned={earned}>
                  <span aria-hidden>{earned ? "★" : "☆"}</span>
                  <span>{name}</span>
                </li>
              ))}
            </ul>
          </section>

          {topIndustries.length > 0 && (
            <section className={s.railSection}>
              <h3>Top industries</h3>
              <ul>
                {topIndustries.map(([name, count]) => (
                  <li key={name}>
                    <button
                      type="button"
                      aria-pressed={industry === name}
                      onClick={() => applyIndustry(name)}
                    >
                      <span translate="no">{name}</span>
                      <b>{count}</b>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {topSkills.length > 0 && (
            <section className={s.railSection}>
              <h3>Top skills</h3>
              <div className={s.railSkills}>
                {topSkills.map(([name, count]) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={skill === name}
                    onClick={() => applySkill(name)}
                  >
                    <span translate="no">{name}</span>
                    <small>{count}</small>
                  </button>
                ))}
              </div>
            </section>
          )}

          <nav className={s.railLinks} aria-label="Community links">
            <h3>Explore ACCESS</h3>
            <Link href="/members/directory">
              <span className={s.railLinkLabel}><Users size={15} aria-hidden /> Member Directory</span>
              <ChevronRight size={15} aria-hidden />
            </Link>
            <Link href="/members/community">
              <span className={s.railLinkLabel}><Sparkles size={15} aria-hidden /> ACCESS Plaza</span>
              <ChevronRight size={15} aria-hidden />
            </Link>
            {people.length > 0 && (
              <Link href="/about-us/21st-archives#credits">
                <span className={s.railLinkLabel}><Award size={15} aria-hidden /> Officer Archives</span>
                <ChevronRight size={15} aria-hidden />
              </Link>
            )}
          </nav>
        </aside>

        <div className={s.main}>
          <header className={s.hero}>
            <div className={s.heroCopy}>
              <div className={s.heroEyebrow} translate="no">ACCESS / DLSU</div>
              <h1>Alumni Network</h1>
              <p>Connect with Computer Engineering graduates across industries, companies, and batches.</p>
              <span className={s.heroHint} role="status">
                {scout.foundAce ? "★ Skyline Ace spotted · Badge unlocked" : "☆ Spot Ace peeking in the skyline"}
              </span>
            </div>
            <SkylineBanner dark={dark} foundAce={scout.foundAce} onFindAce={handleFindAce} />
          </header>

          <nav className={s.tabs} aria-label="Alumni Network views">
            {tabs.map(label => {
              const count = label === "People" ? people.length
                : label === "Mentors" ? mentorCount
                : label === "Companies" ? companies.length
                : label === "Batches" ? batches.length
                : null;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={label === tab}
                  onClick={() => {
                    setTab(label);
                    if (label === "Mentors") updateScout(prev => ({ ...prev, mentorChecked: true }));
                  }}
                >
                  <span>{label}</span>
                  {count !== null && <span className={s.tabCount}>{count}</span>}
                </button>
              );
            })}
          </nav>

          <div className={s.toolbar}>
            <PixelSearch
              value={query}
              onChange={search}
              count={visibleCount}
              placeholder="Search name, role, company, or skill"
            />
            <Select label="Batch" value={batch} onChange={setBatch} options={options(batches, "All batches")} />
            <Select label="Industry" value={industry} onChange={setIndustry} options={options(industries, "All industries")} />
          </div>

          {hasActiveFilters && (
            <div className={s.activeFilters} role="status" aria-label="Active filters">
              {batch && (
                <button type="button" onClick={() => setBatch("")}>
                  Batch: {batch} <X size={13} aria-hidden />
                </button>
              )}
              {industry && (
                <button type="button" onClick={() => setIndustry("")}>
                  Industry: {industry} <X size={13} aria-hidden />
                </button>
              )}
              {skill && (
                <button type="button" onClick={() => setSkill("")}>
                  Skill: {skill} <X size={13} aria-hidden />
                </button>
              )}
              {mentorsOnly && (
                <button type="button" onClick={() => setMentorsOnly(false)}>
                  Mentors only <X size={13} aria-hidden />
                </button>
              )}
              {savedOnly && (
                <button type="button" onClick={() => setSavedOnly(false)}>
                  Saved only <X size={13} aria-hidden />
                </button>
              )}
              <button type="button" className={s.clearAllBtn} onClick={clearFilters}>
                Clear all
              </button>
            </div>
          )}

          {!people.length ? (
            <section className={s.empty}>
              <QuestIcon href="/members/alumni" />
              <h2>No alumni spotlights are published yet.</h2>
              <p>Explore past ACCESS teams in the officer archives.</p>
              <Link href="/about-us/21st-archives#credits">Officer archives</Link>
            </section>
          ) : !visibleCount ? (
            <section className={s.empty} role="status">
              <h2>No alumni match these filters.</h2>
              <button type="button" onClick={() => { clearFilters(); setTab("People"); }}>
                Clear filters
              </button>
            </section>
          ) : showDiscover ? (
            <>
              <section className={s.sectionBlock}>
                <div className={s.sectionHead}>
                  <h2>Graduate spotlights</h2>
                  <button type="button" className={s.sectionLink} onClick={() => setTab("People")}>
                    Browse all alumni
                  </button>
                </div>
                {renderGrid((featured.length ? featured : results).slice(0, 6))}
              </section>

              {mentorsList.length > 0 && (
                <section className={s.sectionBlock}>
                  <div className={s.sectionHead}>
                    <h2>Mentors ready to connect</h2>
                    <button type="button" className={s.sectionLink} onClick={() => setTab("Mentors")}>
                      View all mentors ({mentorsList.length})
                    </button>
                  </div>
                  {renderGrid(mentorsList.slice(0, 4))}
                </section>
              )}
            </>
          ) : groupKey ? (
            <div className={s.groupList}>
              {[...groups]
                .sort(([a], [b]) => groupKey === "company" ? a.localeCompare(b) : b.localeCompare(a, undefined, { numeric: true }))
                .map(([name, list]) => {
                  const groupIndustries = [...new Set(list.map(p => p.industry).filter(Boolean))];
                  const groupMentors = list.filter(p => p.mentor).length;
                  return (
                    <details className={s.group} key={groupKey + name}>
                      <summary>
                        <span className={s.companyMonogram} translate="no" aria-hidden>
                          {groupKey === "company" ? initials(name) : name.slice(-2)}
                        </span>
                        <span className={s.groupMeta}>
                          <strong translate="no">{name}</strong>
                          <small>
                            {groupKey === "company"
                              ? groupIndustries.join(" · ") || "ACCESS Alumni Employer"
                              : `${groupMentors} ${groupMentors === 1 ? "mentor" : "mentors"} available`}
                          </small>
                        </span>
                        <span className={s.groupCount}>
                          {list.length} {list.length === 1 ? "alum" : "alumni"}
                        </span>
                      </summary>
                      <div className={s.groupBody}>{renderGrid(list)}</div>
                    </details>
                  );
                })}
            </div>
          ) : (
            renderGrid(results)
          )}
        </div>
      </div>

      <dialog
        ref={dialog}
        className={s.dialog}
        aria-labelledby="graduate-name"
        onClose={() => setSelected(undefined)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      >
        {selected && (
          <>
            <div className={s.modalCover} data-color={selected.id % 3}>
              <button
                type="button"
                className={s.modalClose}
                aria-label="Close"
                onClick={() => dialog.current?.close()}
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <div className={s.modalBody}>
              <div className={s.modalTop}>
                <Avatar person={selected} size="modal" />
                <div className={s.modalBadges}>
                  {selected.honorary && (
                    <span className={s.honoraryRibbon}>
                      <Award size={13} aria-hidden /> Honorary Alumni
                    </span>
                  )}
                  {selected.mentor && (
                    <span className={s.mentorBadge}>
                      <Sparkles size={13} aria-hidden /> Open to mentoring
                    </span>
                  )}
                </div>
              </div>

              <div className={s.modalHead}>
                <h3 id="graduate-name" translate="no">{selected.name}</h3>
                {(selected.role || selected.company) && (
                  <p className={s.modalHeadline} translate="no">
                    {[selected.role, selected.company].filter(Boolean).join(" at ")}
                  </p>
                )}
                <div className={s.modalMeta}>
                  {selected.industry && (
                    <span translate="no"><Building2 size={14} aria-hidden /> {selected.industry}</span>
                  )}
                  {selected.batch && (
                    <span translate="no"><GraduationCap size={14} aria-hidden /> Batch {selected.batch}</span>
                  )}
                </div>
                <div className={s.modalActions}>
                  {selected.linkedin && (
                    <a
                      href={selected.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={s.primaryBtn}
                    >
                      Connect on LinkedIn
                      <ExternalLink size={14} aria-hidden />
                    </a>
                  )}
                  <button
                    type="button"
                    className={s.secondaryBtn}
                    aria-pressed={savedIds.includes(selected.id)}
                    onClick={() => toggleSave(selected.id)}
                  >
                    <Bookmark size={15} fill={savedIds.includes(selected.id) ? "currentColor" : "none"} aria-hidden />
                    {savedIds.includes(selected.id) ? "Saved" : "Save profile"}
                  </button>
                </div>
              </div>

              {selected.bio && (
                <section className={s.modalSection}>
                  <h4>About</h4>
                  <p translate="no">{selected.bio}</p>
                </section>
              )}

              {selected.career && (
                <section className={s.modalSection}>
                  <h4><Briefcase size={15} aria-hidden /> Experience</h4>
                  <ol className={s.timeline} translate="no">
                    {selected.career.split("\n").filter(line => line.trim()).map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ol>
                </section>
              )}

              {selected.positions && (
                <section className={s.modalSection}>
                  <h4><Award size={15} aria-hidden /> ACCESS Leadership</h4>
                  <ol className={s.leadership} translate="no">
                    {selected.positions.split("\n").filter(line => line.trim()).map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ol>
                </section>
              )}

              {selected.skills.length > 0 && (
                <section className={s.modalSection}>
                  <h4>Skills</h4>
                  <div className={s.skillsRow}>
                    {selected.skills.map(skillName => (
                      <button
                        key={skillName}
                        type="button"
                        className={s.skillBtn}
                        translate="no"
                        onClick={() => applySkill(skillName)}
                      >
                        {skillName}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {related.length > 0 && (
                <section className={s.modalSection}>
                  <h4>More from {selected.company || `Batch ${selected.batch}`}</h4>
                  <ul className={s.relatedList}>
                    {related.map(peer => (
                      <li key={peer.id}>
                        <button type="button" onClick={() => handleOpenProfile(peer)}>
                          <Avatar person={peer} size="mini" />
                          <span>
                            <strong translate="no">{peer.name}</strong>
                            <small translate="no">
                              {[peer.role, peer.company].filter(Boolean).join(" · ") || peer.batch}
                            </small>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </>
        )}
      </dialog>
    </main>
  );
}
