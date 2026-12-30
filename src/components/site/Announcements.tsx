"use client";

import { useLanguage } from "./Language";
import { Ace } from "./Ace";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { isAnnouncementUrl, type Announcement } from "@/lib/announcements";
import s from "./Announcements.module.css";

const keyFor = (post: Announcement) => `access:announcement:${post.id}`;
const dismissed = new Map<number, number>();

function wasDismissed(post: Announcement) {
  if (dismissed.get(post.id) === post.revision) return true;
  try {
    return localStorage.getItem(keyFor(post)) === String(post.revision);
  } catch {
    return false;
  }
}

export function useAnnouncements(popups: boolean, archive = false) {
  const [posts, setPosts] = useState<Announcement[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    let expiry: number | undefined;

    async function refresh() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const response = await fetch(archive ? "/api/announcements?archive=1" : "/api/announcements", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error();
        const { announcements } = (await response.json()) as { announcements: Announcement[] };
        if (controller.signal.aborted) return;
        const active = archive ? announcements : announcements.filter(
          (post) =>
            (!post.ends_at || post.ends_at * 1000 > Date.now()) &&
            (!popups || (post.popup && !wasDismissed(post))),
        );
        setPosts(active);
        setFailed(false);
        clearTimeout(expiry);
        if (archive) return;
        const nextEnd = Math.min(...active.map((post) => post.ends_at ?? Infinity));
        const delay = nextEnd * 1000 - Date.now();
        if (delay > 0 && delay <= 2147483647) {
          expiry = window.setTimeout(() => {
            setPosts(
              (current) =>
                current?.filter((post) => !post.ends_at || post.ends_at > Date.now() / 1000) ?? null,
            );
            void refresh();
          }, delay);
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        pending = false;
      }
    }

    void refresh();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearInterval(timer);
      clearTimeout(expiry);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [popups, archive]);

  function dismiss(post: Announcement, remember = false) {
    dismissed.set(post.id, post.revision);
    if (remember) try {
      localStorage.setItem(keyFor(post), String(post.revision));
    } catch {
      // In private browsing the in-memory dismissal still works.
    }
    setPosts((current) => current?.filter((item) => item.id !== post.id) ?? null);
  }

  return { posts, failed, dismiss };
}

export const channels = {
  general: ["General", "Pangkalahatan"], event: ["Event", "Kaganapan"],
  academic: ["Academic", "Akademiko"], urgent: ["Urgent", "Mahalaga"],
  recruitment: ["Recruitment", "Pagrekrut"], achievement: ["Achievement", "Tagumpay"],
};

export function Post({ post, onDismiss, children }: {
  post: Announcement; onDismiss?: (remember?: boolean) => void; children?: React.ReactNode;
}) {
  const language = useLanguage();
  const fil = language === "fil";
  const event = post.kind === "event";
  const date = new Date(post.starts_at * 1000);
  return (
    <article id={onDismiss ? undefined : `broadcast-${post.id}`} lang={language} className={s.card} data-kind={post.kind}>
      <header lang={language}>
        {onDismiss && <Ace index={post.kind === "urgent" ? 7 : 1} />}
        <span>{channels[post.kind][fil ? 1 : 0]}</span>
        <time dateTime={date.toISOString()}>
          {date.toLocaleDateString(language === "en" ? "en-PH" : language, {
            dateStyle: "medium",
            timeZone: "Asia/Manila",
          })}
        </time>
        {onDismiss && (
          <button aria-label={fil ? "Isara ang anunsyo" : "Dismiss announcement"} onClick={onDismiss ? () => onDismiss() : undefined}>
            <svg aria-hidden width="18" height="18" viewBox="0 0 9 9" shapeRendering="crispEdges">
              <path fill="currentColor" d="M0 0h2v2h2v1h1V2h2V0h2v2H7v2H6v1h1v2h2v2H7V7H5V6H4v1H2v2H0V7h2V5h1V4H2V2H0z" />
            </svg>
          </button>
        )}
      </header>
      <div className={s.body} tabIndex={onDismiss ? 0 : undefined}>
        <h2 translate="no">{post.title}</h2>
        <p translate="no">{post.message}</p>
        <div className={s.links} lang={language}>
          {post.url && isAnnouncementUrl(post.url) && (
            <a href={post.url} onClick={onDismiss ? () => onDismiss() : undefined}>
              {fil ? (event ? "Tingnan ang kaganapan" : "Alamin pa") : event ? "View event" : "Learn more"}{" "}
              <span aria-hidden>↗</span>
            </a>
          )}
          {post.attachment && isAnnouncementUrl(post.attachment) &&
            <a href={post.attachment}>{fil ? "Buksan ang kalakip" : "Open attachment"} ↗</a>}
          {onDismiss && (
            <Link href="/announcements" onClick={onDismiss ? () => onDismiss() : undefined}>
              {fil ? "Lahat ng anunsyo" : "All announcements"}
            </Link>
          )}
        </div>
        {children}
        {onDismiss && <button className={s.remember} onClick={() => onDismiss(true)}>
          {fil ? "Huwag nang ipakita" : "Don’t show again"}
        </button>}
      </div>
    </article>
  );
}

function Popup({ plaza }: { plaza: boolean }) {
  const { posts, failed, dismiss } = useAnnouncements(true);
  const post = posts?.[0];
  const language = useLanguage();
  return (
    <aside data-plaza={plaza} className={s.popup} aria-live="polite" lang={language} aria-label={language === "fil" ? "Mga anunsyo" : "Site announcements"}>
      {!failed && post && <Post key={post.id + ":" + post.revision} post={post} onDismiss={remember => dismiss(post, remember)} />}
    </aside>
  );
}

export function AnnouncementPopup() {
  const pathname = usePathname();
  if (/^\/(announcements|cms|officers|playground)(\/|$)/.test(pathname)) return null;
  return <Popup plaza={pathname === "/place"} />;
}
