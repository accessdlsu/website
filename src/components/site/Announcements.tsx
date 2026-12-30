"use client";

import { useLanguage } from "./Language";
import { PageHeader } from "@/components/ui/page-header";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { QuestIcon } from "./QuestIcon";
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

function useAnnouncements(popups: boolean) {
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
        const response = await fetch("/api/announcements", { signal: controller.signal, cache: "no-store" });
        if (!response.ok) throw new Error();
        const { announcements } = (await response.json()) as { announcements: Announcement[] };
        if (controller.signal.aborted) return;
        const active = announcements.filter(
          (post) =>
            (!post.ends_at || post.ends_at * 1000 > Date.now()) &&
            (!popups || (post.popup && !wasDismissed(post))),
        );
        setPosts(active);
        setFailed(false);
        clearTimeout(expiry);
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
  }, [popups]);

  function dismiss(post: Announcement) {
    dismissed.set(post.id, post.revision);
    try {
      localStorage.setItem(keyFor(post), String(post.revision));
    } catch {
      // In private browsing the in-memory dismissal still works.
    }
    setPosts((current) => current?.filter((item) => item.id !== post.id) ?? null);
  }

  return { posts, failed, dismiss };
}

function Post({ post, onDismiss }: { post: Announcement; onDismiss?: () => void }) {
  const language = useLanguage();
  const fil = language === "fil";
  const event = post.kind === "event";
  const date = new Date(post.starts_at * 1000);
  return (
    <article lang="en" className={s.card} data-event={event}>
      <header lang={language}>
        <QuestIcon href={event ? "/events/upcoming" : "/announcements"} />
        {fil ? (event ? "Kaganapan" : "Pangkalahatan") : event ? "Event" : "General"}
        <time dateTime={date.toISOString()}>
          {date.toLocaleDateString(fil ? "fil-PH" : "en-PH", {
            dateStyle: "medium",
            timeZone: "Asia/Manila",
          })}
        </time>
        {onDismiss && (
          <button aria-label={fil ? "Isara ang anunsyo" : "Dismiss announcement"} onClick={onDismiss}>
            <svg aria-hidden width="18" height="18" viewBox="0 0 9 9" shapeRendering="crispEdges">
              <path fill="currentColor" d="M0 0h2v2h2v1h1V2h2V0h2v2H7v2H6v1h1v2h2v2H7V7H5V6H4v1H2v2H0V7h2V5h1V4H2V2H0z" />
            </svg>
          </button>
        )}
      </header>
      <div className={s.body} tabIndex={onDismiss ? 0 : undefined}>
        <h2>{post.title}</h2>
        <p>{post.message}</p>
        <div className={s.links} lang={language}>
          {post.url && isAnnouncementUrl(post.url) && (
            <a href={post.url} onClick={onDismiss}>
              {fil ? (event ? "Tingnan ang kaganapan" : "Alamin pa") : event ? "View event" : "Learn more"}{" "}
              <span aria-hidden>↗</span>
            </a>
          )}
          {onDismiss && (
            <Link href="/announcements" onClick={onDismiss}>
              {fil ? "Lahat ng anunsyo" : "All announcements"}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export function AnnouncementBoard() {
  const { posts, failed } = useAnnouncements(false);
  const language = useLanguage();
  const fil = language === "fil";
  return (
    <div lang={language}>
      <PageHeader
        title={fil ? "Mga Anunsyo" : "Announcements"}
        description={
          fil
            ? "Mga paalala at balita mula sa mga opisyal ng ACCESS."
            : "Event reminders and updates from ACCESS officers."
        }
      />
      <section className={s.board} aria-label={fil ? "Mga kasalukuyang anunsyo" : "Current announcements"}>
        {failed || !posts?.length ? (
          <p className={s.empty} role="status" data-failed={failed}>
            <QuestIcon href="/announcements" />
            {failed
              ? fil
                ? "Hindi makuha ang mga anunsyo. Susubukang muli."
                : "Announcements are unavailable. Retrying shortly."
              : posts
                ? fil
                  ? "Walang anunsyo sa ngayon."
                  : "No current announcements."
                : fil
                  ? "Kinukuha ang mga anunsyo…"
                  : "Loading announcements…"}
          </p>
        ) : (
          posts.map((post) => <Post key={post.id} post={post} />)
        )}
      </section>
    </div>
  );
}

function Popup({ plaza }: { plaza: boolean }) {
  const { posts, failed, dismiss } = useAnnouncements(true);
  const post = posts?.[0];
  const language = useLanguage();
  return (
    <aside data-plaza={plaza} className={s.popup} aria-live="polite" lang={language} aria-label={language === "fil" ? "Mga anunsyo" : "Site announcements"}>
      {!failed && post && <Post key={post.id} post={post} onDismiss={() => dismiss(post)} />}
    </aside>
  );
}

export function AnnouncementPopup() {
  const pathname = usePathname();
  if (/^\/(announcements|cms|officers|playground)(\/|$)/.test(pathname)) return null;
  return <Popup plaza={pathname === "/place"} />;
}
