"use client";

import { useLanguage } from "@/components/site/Language";
import Link from "next/link";
import { CommandDeck } from "./CommandDeck";
import { translator } from "@/lib/locale";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { flushSync } from "react-dom";
import { Menu } from "lucide-react";
import { DockIcon } from "./DockIcon";
import { Suspense, useEffect, useMemo, useRef, useState, useSyncExternalStore, type AnimationEvent } from "react";
import { AuthErrorHandler } from "./AuthErrorHandler";
import { getCmsNav, getSiteNav } from "./navConfig";
import type { NavItem } from "@/components/ui/navbar";
import { AccountPill } from "./AccountPill";
import { QuestIcon } from "./QuestIcon";
import { Ambient } from "./Ambient";
import { ScrollRail } from "./ScrollRail";
import styles from "./navbar.module.css";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5fa526]";

const SIDEBAR_PREF_KEY = "access:sidebar-mode";
const SIDEBAR_PREF_EVENT = "access:sidebar-pref";

function subscribeSidebarPref(onChange: () => void) {
  const desktop = window.matchMedia("(min-width: 768px)");
  const onMediaChange = () => {
    document.documentElement.dataset.sidebarPref = getSidebarPref() ? "true" : "false";
    onChange();
  };
  window.addEventListener(SIDEBAR_PREF_EVENT, onChange);
  window.addEventListener("storage", onMediaChange);
  desktop.addEventListener("change", onMediaChange);
  return () => {
    window.removeEventListener(SIDEBAR_PREF_EVENT, onChange);
    window.removeEventListener("storage", onMediaChange);
    desktop.removeEventListener("change", onMediaChange);
  };
}

function getSidebarPref(): boolean {
  try {
    return (
      window.matchMedia("(min-width: 768px)").matches &&
      localStorage.getItem(SIDEBAR_PREF_KEY) === "1"
    );
  } catch {
    return false;
  }
}

function setSidebarPref(next: boolean) {
  try {
    localStorage.setItem(SIDEBAR_PREF_KEY, next ? "1" : "0");
  } catch {}
  document.documentElement.dataset.sidebarPref = next ? "true" : "false";
  window.dispatchEvent(new CustomEvent(SIDEBAR_PREF_EVENT));
}

function PanelHeading({ title, onClose }: { title: string; onClose: () => void }) {
  const language = useLanguage();
  return (
    <div className={styles.panelHeading}>
      <span className={`${styles.label} text-[11px]`}>{title}</span>
      <button type="button" className={styles.close} aria-label={language === "fil" ? `Isara ang ${title}` : `Close ${title}`} onClick={onClose} />
    </div>
  );
}

function SectionLinks({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const pathname = usePathname();
  return item.dropdownContent?.map((group) => (
    <div key={group.title} className={styles.section}>
      <p className={`${styles.label} ${styles.caption} px-2 py-1.5 text-[9px]`}>
        {group.title}
      </p>
      {group.items.map((link) => (
        <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}
          onClick={onNavigate}
          onPointerDown={(event) => {
            if (event.button === 0) event.currentTarget.dataset.warp = "true";
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.dataset.warp = "true";
          }}
          onAnimationEnd={(event) => delete event.currentTarget.dataset.warp}
          className={`${styles.destination} ${styles.label} relative flex min-h-11 items-center gap-3 px-2 text-[10px] ${focus}`}>
          <span className={styles.slot}><QuestIcon href={link.href} /></span>
          <span className={styles.destinationName}>{link.label}</span>
          <span aria-hidden className={styles.pixel} />
        </Link>
      ))}
    </div>
  ));
}

function rollEncounter(event: AnimationEvent<HTMLSpanElement>) {
  if (!event.nativeEvent.pseudoElement) {
    event.currentTarget.dataset.golden = String(Math.random() < 0.15);
  }
}

function Chase() {
  return (
    <span aria-hidden className={styles.track}>
      {[0, 1, 2].map((pair) => (
        <span
          key={pair}
          className={styles.pair}
          onAnimationStart={rollEncounter}
          onAnimationIteration={rollEncounter}
        />
      ))}
    </span>
  );
}

function reduceMotion() {
  return document.documentElement.dataset.motion === "reduce" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useExitingPanel(value: string | null) {
  const [last, setLast] = useState(value);
  if (value !== null && value !== last) setLast(value);

  useEffect(() => {
    if (value !== null || last === null) return;
    const animate = !reduceMotion();
    const timeout = window.setTimeout(() => setLast(null), animate ? 160 : 0);
    return () => window.clearTimeout(timeout);
  }, [value, last]);

  return value ?? last;
}

// Retract along the old dock, then build along the new one at native size.
function pixelWipe(vertical: boolean, opening: boolean) {
  const edge = (position: number) => {
    const point = (x: number, y: number) => vertical ? `${y}% ${x}%` : `${x}% ${y}%`;
    const steps = [0, 3, 6, 3, 0].flatMap((offset, i) => [
      point(position + offset, i * 20), point(position + offset, (i + 1) * 20),
    ]);
    return `polygon(${[point(0, 0), ...steps, point(0, 100)].join(",")})`;
  };
  return { clipPath: opening ? [edge(-6), edge(100)] : [edge(100), edge(-6)] };
}

export function SiteNavbar() {
  const language = useLanguage();
  const fil = language === "fil";
  const backLabel = fil ? "Bumalik sa itaas" : "Back to top";
  const pathname = usePathname();
  const { data: session } = useSession();
  const isSignedIn = Boolean(session?.user?.email);
  const isRootAccess = session?.user?.email?.toLowerCase() === "access@dlsu.edu.ph";
  const isCms =
    pathname === "/cms" ||
    pathname.startsWith("/cms/") ||
    pathname === "/officers" ||
    pathname.startsWith("/officers/");
  const activeSections = useMemo(() => {
    if (isCms) {
      const cms = getCmsNav(language);
      if (isRootAccess) return cms;
      return cms.map((item) => {
        if (!item.dropdownContent) return item;
        return {
          ...item,
          dropdownContent: item.dropdownContent.map((group) => ({
            ...group,
            items: group.items.filter((link) => link.href !== "/officers/database"),
          })),
        };
      });
    }
    const sections = getSiteNav(language).filter((item) => !item.requiresOfficer);
    if (!isSignedIn) {
      return sections.filter((item) => item.id !== "members");
    }
    return sections;
  }, [isCms, isRootAccess, isSignedIn, language]);
  const header = useRef<HTMLElement>(null);
  const backTop = useRef<HTMLButtonElement>(null);
  const dockExit = useRef<Animation | null>(null);
  const [panel, setPanel] = useState<string | null>(null);
  const [compact, setCompact] = useState(false);
  const [dockHidden, setDockHidden] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const sidebar = useSyncExternalStore(subscribeSidebarPref, getSidebarPref, () => false);
  const [animateSidebar, setAnimateSidebar] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchDialog = useRef<HTMLDialogElement>(null);
  const [catalog, setCatalog] = useState<{ language: string; translate: (text: string) => string }>();
  useEffect(() => {
    if (language !== "zh-Hans" && language !== "zh-Hant") return;
    let cancelled = false;
    const messages = language === "zh-Hans" ? import("@/lib/locales/zh-Hans.json") : import("@/lib/locales/zh-Hant.json");
    void messages.then(({ default: labels }) => {
      if (!cancelled) setCatalog({ language, translate: translator(labels, language) });
    });
    return () => { cancelled = true; };
  }, [language]);

  const pages = useMemo(() => {
    const translate = (text: string) => catalog?.language === language ? catalog.translate(text) : text;
    const pages = activeSections.flatMap(section => {
      const links = section.href ? [{ label: section.label, href: section.href }]
        : section.dropdownContent?.flatMap(group => group.items) ?? [];
      return links.map(({ label, href }) => ({
        code: translate(section.label), title: translate(label), href, keywords: section.label + " " + label,
      }));
    });
    if (!isCms) pages.unshift({
      code: "ACCESS", title: translate(fil ? "Simula" : "Home"), href: "/", keywords: "Home",
    });
    return pages;
  }, [activeSections, catalog, language, fil, isCms]);

  function openSearch() {
    setPanel(null);
    setError(null);
    searchDialog.current?.showModal();
    searchDialog.current?.querySelector("input")?.focus();
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k" || event.altKey || event.shiftKey) return;
      if (searchDialog.current?.open) {
        event.preventDefault();
        if (!event.repeat) searchDialog.current.close();
        return;
      }
      if (event.repeat || event.defaultPrevented || document.querySelector('dialog[open], [aria-modal="true"]')) return;
      event.preventDefault();
      openSearch();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const visiblePanel = useExitingPanel(panel);
  const visibleError = useExitingPanel(error);

  useEffect(() => {
    const button = backTop.current;
    const footer = document.querySelector<HTMLElement>(`.${styles.footer}`);
    if (!button || !footer) return;
    const update = () => {
      const clearance = window.innerHeight - footer.getBoundingClientRect().top + 29;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const depth = window.scrollY / Math.max(1, range);
      const terrain = depth >= .85 ? "lava" : depth >= .6 ? "cave" : depth >= .4 ? "soil" : "grass";
      if (button.dataset.terrain !== terrain) button.dataset.terrain = terrain;
      button.style.setProperty("--footer-clearance", `${Math.max(0, clearance)}px`);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [showTop, visiblePanel, visibleError, sidebar]);

  useEffect(() => {
    let previous = window.scrollY;
    const scroll = () => {
      const range = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const position = Math.max(0, Math.min(window.scrollY, range));
      setShowTop(position > 300);
      if (sidebar) return;
      if (!desktop.matches) {
        if (position > 80 && Math.abs(position - previous) < 8) return;
        setDockHidden(position > 80 && position > previous);
        previous = position;
        return;
      }
      if (position > 100 && Math.abs(position - previous) < 5) return;
      const down = position > previous;
      previous = position;
      if (header.current?.querySelector(":focus-visible")) return;
      setPanel(null);
      if (position <= 100) setCompact(false);
      else if (down) setCompact(true);
    };
    const outside = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setPanel(null);
    };
    const desktop = window.matchMedia("(min-width: 60rem)");
    const reset = () => {
      dockExit.current?.cancel();
      dockExit.current = null;
      setPanel(null);
      setCompact(false);
      setDockHidden(false);
    };
    desktop.addEventListener("change", reset);
    const initialFrame = requestAnimationFrame(scroll);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      cancelAnimationFrame(initialFrame);
      desktop.removeEventListener("change", reset);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, [sidebar]);

  const switchDock = async () => {
    if (dockExit.current) {
      dockExit.current.cancel();
      dockExit.current = null;
      return;
    }
    const root = header.current!;
    const nav = root.querySelector<HTMLElement>(`.${styles.nav}`)!;
    const canAnimate = () => !reduceMotion();
    if (canAnimate()) {
      const exit = nav.animate(pixelWipe(sidebar, false), { duration: 160, easing: "steps(8, start)", fill: "forwards" });
      dockExit.current = exit;
      await exit.finished.catch(() => {});
      if (dockExit.current !== exit) return;
      dockExit.current = null;
      exit.cancel();
      if (!root.isConnected) return;
    }
    const pills = Array.from(root.querySelectorAll<HTMLElement>(`.${styles.pill}:not(.${styles.nav})`));
    const before = pills.map((pill) => pill.getBoundingClientRect());
    flushSync(() => {
      setPanel(null);
      setCompact(false);
      setAnimateSidebar(true);
      setSidebarPref(!sidebar);
    });
    if (!canAnimate()) return;
    nav.animate(pixelWipe(!sidebar, true), { duration: 240, delay: 80, easing: "steps(12)", fill: "backwards" });
    pills.forEach((pill, index) => {
      const from = before[index];
      const to = pill.getBoundingClientRect();
      pill.animate([
        { translate: `${from.x - to.x}px ${from.y - to.y}px` },
        { translate: "0px 0px" },
      ], { duration: 240, easing: "steps(16)" });
    });
  };

  const toggle = (name: string) => {
    setError(null);
    setPanel((current) => current === name ? null : name);
  };
  const closePanel = () => {
    header.current?.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus();
    setPanel(null);
  };

  return (
    <>
    <header
      lang={language}
      ref={header}
      data-cms={isCms ? "true" : undefined}
      data-dock-hidden={dockHidden && !visiblePanel && !visibleError}
      data-sidebar={sidebar}
      data-sidebar-animate={animateSidebar ? "true" : undefined}
      data-panel-open={visiblePanel !== null || visibleError !== null}
      data-compact={compact}
      className={`${styles.header} fixed z-50 flex items-start justify-center gap-2 text-sm [font-family:var(--font-manrope)]
        [--edge:#244b15] [--face:#3d7018] [--soil:#573925] [--stone:#343138]
        dark:[--edge:#689843] dark:[--face:#305d18] dark:[--soil:#3a291f] dark:[--stone:#201f29]`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && error) {
          setError(null);
          return;
        }
        if (event.key === "Escape" && panel) {
          event.preventDefault();
          closePanel();
          return;
        }
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
        const section = (event.target as HTMLElement).closest<HTMLElement>("[data-section]");
        const id = section?.dataset.section;
        if (!section || !id || !section.querySelector("button[aria-expanded]")) return;
        event.preventDefault();
        setPanel(id);
        const key = event.key;
        requestAnimationFrame(() => {
          const links = Array.from(section.querySelectorAll<HTMLAnchorElement>("a[href]"));
          const current = links.findIndex((link) => link === document.activeElement);
          const last = links.length - 1;
          if (key === "Home") links[0]?.focus();
          if (key === "End") links[last]?.focus();
          if (key === "ArrowDown") links[current === last ? 0 : current + 1]?.focus();
          if (key === "ArrowUp") links[current <= 0 ? last : current - 1]?.focus();
        });
      }}
    >
      <Suspense fallback={null}><AuthErrorHandler onAuthError={setError} /></Suspense>
      {!sidebar && <ScrollRail />}
      <button type="button" className={`${styles.pill} ${styles.dock} ${focus}`} onClick={switchDock}
        aria-label={fil ? (sidebar ? "Ilipat ang menu sa itaas" : "Ilipat ang menu sa gilid") : (sidebar ? "Switch to top app bar" : "Switch to sidebar")}>
        <DockIcon sidebar={!sidebar} />
        <span aria-hidden className={styles.dockHint}>{fil ? (sidebar ? "Sa itaas" : "Sa gilid") : (sidebar ? "Top bar" : "Sidebar")}</span>
      </button>
      <Link href={isCms ? "/cms" : "/"} data-secret-brand={!isCms || undefined} aria-label={fil ? (isCms ? "Unang pahina ng ACCESS CMS" : "Unang pahina ng ACCESS DLSU") : (isCms ? "ACCESS CMS home" : "ACCESS DLSU home")}
        className={`${styles.pill} ${focus} flex h-[54px] shrink-0 items-center gap-2.5 px-4`}>
        <span aria-hidden className={styles.sprout} />
        <span aria-hidden className={styles.sky}>
          <span className={`${styles.sun} dark:translate-y-5`} />
          <span className={`${styles.moon} translate-y-5 dark:translate-y-0`} />
        </span>
        <Chase />
        <span aria-hidden className={`${styles.emblem} h-8 w-7 bg-white`} />
        <span className={`${styles.label} ${styles.wordmark} text-[11px] sm:text-xs`}>{isCms ? "ACCESS CMS" : "ACCESS"}</span>
      </Link>
      <nav aria-label={fil ? (isCms ? "Menu ng CMS para sa mga opisyal" : "Pangunahing menu") : (isCms ? "Officer CMS navigation" : "Primary")} className={`${styles.pill} ${styles.nav} flex h-[54px] items-center p-[5px]`}>
        {!sidebar && <><Ambient /><Chase /></>}
        <div className={styles.links} inert={compact} data-open={activeSections.some((item) => visiblePanel === item.id)}>
          <div className="flex items-center gap-1">
            {activeSections.map((item, index) => (
              <div key={item.id} data-section={item.id} className="relative"
                onBlur={(event) => {
                  if (!sidebar && item.isDropdown && panel === item.id && event.relatedTarget instanceof Node &&
                    !event.currentTarget.contains(event.relatedTarget)) setPanel(null);
                }}>
                {!item.isDropdown && item.href ? (
                  <Link href={item.href}
                    onClick={() => setPanel(null)}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={`${styles.block} ${styles.label} flex h-11 items-center gap-2 rounded-md px-4 text-[10px] transition-colors hover:bg-black/10 aria-[current=page]:bg-black/20 ${focus}`}>
                    <span aria-hidden className={styles.coin} />
                    {sidebar && <span aria-hidden className={styles.level}>{String(index + 1).padStart(2, "0")}</span>}
                    {!sidebar && <span className={styles.tabIcon}><QuestIcon href={item.href} /></span>}
                    {item.label}
                  </Link>
                ) : (
                  <>
                    <button type="button" aria-expanded={panel === item.id}
                      data-current={item.dropdownContent?.some(group => group.items.some(link => link.href === pathname))}
                      aria-controls={panel === item.id ? `nav-${item.id}` : undefined}
                      onClick={() => toggle(item.id)}
                      className={`${styles.block} ${styles.label} flex h-11 items-center gap-2 rounded-md px-4 text-[10px] transition-colors hover:bg-black/10 aria-expanded:bg-black/20 ${focus}`}>
                      <span aria-hidden className={styles.coin} />
                      {sidebar && <span aria-hidden className={styles.level}>{String(index + 1).padStart(2, "0")}</span>}
                      {!sidebar && <span className={styles.tabIcon}><QuestIcon href={item.dropdownContent?.[0]?.items[0]?.href ?? "/about-us"} /></span>}
                      {item.label}
                      <span aria-hidden className={styles.pixel} />
                    </button>
                    {visiblePanel === item.id && (
                      <div id={`nav-${item.id}`} role="region" aria-label={item.label} inert={!panel}
                        className={`${styles.panel} absolute top-[calc(100%+16px)] left-1/2 w-72 -translate-x-1/2`}>
                        {!sidebar && <PanelHeading title={item.label} onClose={closePanel} />}
                        <SectionLinks item={item} onNavigate={() => setPanel(null)} />
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
        <button type="button" className={`${styles.expand} size-11 place-items-center rounded-md hover:bg-black/10 ${focus}`}
          aria-label={fil ? "Palawakin ang menu" : "Expand navigation"} onClick={() => {
            setPanel(null);
            setCompact(false);
            requestAnimationFrame(() => header.current?.querySelector<HTMLButtonElement>(`.${styles.links} button`)?.focus());
          }}>
          <span aria-hidden className={styles.coin} />
          <Menu aria-hidden className="size-5" />
        </button>
      </nav>
      <button type="button" className={`${styles.pill} ${styles.search} ${focus}`}
        aria-label={fil ? "Maghanap" : "Search"} title={fil ? "Maghanap (Ctrl/⌘ K)" : "Search (Ctrl/⌘ K)"}
        aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k" onClick={openSearch}>
        <svg aria-hidden width="24" height="24" viewBox="0 0 12 12" shapeRendering="crispEdges">
          <path fill="currentColor" fillRule="evenodd" d="M3 1h5v1h1v1h1v5H9v1h1v1h1v2H9v-1H8v-1H7V9H3V8H2V7H1V3h1V2h1zM3 3v4h5V3z" />
        </svg>
      </button>
      <AccountPill open={panel === "account"} visible={visiblePanel === "account"} onToggle={() => toggle("account")} />
      {visibleError && (
        <div role="alert" inert={!error} className={`${styles.panel} absolute inset-x-0 top-full z-[60] mt-3`}>
          <PanelHeading title={fil ? "Problema sa pag-sign in" : "Sign-in issue"} onClose={() => setError(null)} />
          <p className="p-4">{fil && visibleError === "Only DLSU email addresses (@dlsu.edu.ph) are allowed to sign in."
            ? "Tanging mga email address ng DLSU (@dlsu.edu.ph) ang puwedeng gamitin sa pag-sign in."
            : visibleError}</p>
        </div>
      )}
    </header>
    <CommandDeck dialog={searchDialog} pages={pages} language={language} navigate={href => router.push(href)} />
    {showTop && !visiblePanel && !visibleError && (
      <button ref={backTop} type="button" lang={language} aria-label={backLabel} title={backLabel}
        className={styles.backTop}
        onClick={() => {
          header.current?.querySelector("a")?.focus({ preventScroll: true });
          window.scrollTo({ top: 0, behavior: reduceMotion() ? "instant" : "smooth" });
        }}>
        <svg aria-hidden width="24" height="24" viewBox="0 0 12 12" shapeRendering="crispEdges">
          <path fill="currentColor" d="M5 1h2v1h1v1h1v1h1v1h1v2H8v4H4V7H1V5h1V4h1V3h1V2h1z" />
        </svg>
      </button>
    )}
    </>
  );
}
