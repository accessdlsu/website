"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useLanguage } from "@/components/site/Language";
import Link from "next/link";
import { Inter, Space_Grotesk } from "next/font/google";
import { signIn, signOut, useSession } from "next-auth/react";
import { QuestIcon } from "./QuestIcon";
import account from "./account.module.css";
import styles from "./navbar.module.css";

const heading = Space_Grotesk({ subsets: ["latin"], weight: "700" });
const caption = Inter({ subsets: ["latin"], weight: "400" });
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4e8d1f]";

export function AccountPill({ open, visible, onToggle }: { open: boolean; visible: boolean; onToggle: () => void }) {
  const language = useLanguage();
  const fil = language === "fil";
  const login = fil ? "Mag-sign in" : "Login";
  const profile = fil ? "Profile ng kasapi" : "Member profile";
  const loadingLabel = fil ? "Nilo-load ang account" : "Loading account";
  const { data: session, status } = useSession();
  const [failedImage, setFailedImage] = useState<string>();
  const [isOfficer, setIsOfficer] = useState(false);
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const actionButton = useRef<HTMLButtonElement>(null);
  const loading = status === "loading";
  const user = session?.user;
  const email = user?.email;
  const isLogin = !user && !loading;

  useEffect(() => {
    if (open && isLogin) actionButton.current?.focus({ preventScroll: true });
  }, [open, isLogin]);

  useEffect(() => {
    if (!email) return;
    let cancelled = false;
    fetch("/api/officers/check")
      .then((res) => (res.ok ? (res.json() as Promise<{ isOfficer?: boolean }>) : null))
      .then((data) => {
        if (!cancelled) setIsOfficer(Boolean(data?.isOfficer));
      })
      .catch(() => {
        if (!cancelled) setIsOfficer(false);
      });
    return () => {
      cancelled = true;
    };
  }, [email]);
  const image = user?.image;
  const avatar = image && image !== failedImage ? (
    <Image src={image} alt="" width={72} height={72} className="size-10 rounded-full object-cover"
      onError={() => setFailedImage(image)} />
  ) : (
    <svg aria-hidden width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges">
      <path fill="#132820" d="M5 0h6v1h2v2h1v6h-1v2h1v1h2v4H0v-4h2v-1h1V9H2V3h1V1h2z" />
      <path fill="#23945c" d="M5 1h6v1h1v1h1v6h-1v2H4V9H3V3h1V2h1zM3 12h10v1h2v3H1v-3h2z" />
      <path fill="#97e977" d="M5 2h5v1H5zm-1 1h1v2H4zM2 13h3v1H2z" />
      <path fill="#102d2a" d="M5 5h6v1h1v3h-1v1H5V9H4V6h1z" />
      <path fill="#fff7cf" d="M6 6h1v3H6zm3 0h1v3H9z" />
      <path fill="#ffca52" d="M4 11h8v1h-2v1H6v-1H4zm3 2h2v2H7z" />
    </svg>
  );

  return (
    <div lang={language} className="shrink-0 min-[60rem]:relative">
      <button
        ref={trigger}
        type="button"
        aria-label={loading ? loadingLabel : user ? profile : login}
        aria-haspopup={isLogin ? "dialog" : undefined}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        disabled={loading}
        onClick={onToggle}
        className={`${styles.pill} ${account.trigger} ${focus} flex h-[54px] min-w-[54px] items-center justify-center gap-2 text-sm font-semibold disabled:cursor-wait`}
      >
        <span aria-hidden className={styles.spark} />
        {(loading || user) && avatar}
        {!loading && (
          <span className={user ? account.badge : "flex items-center gap-2 min-[22rem]:px-3 sm:px-5"}>
            <svg aria-hidden viewBox={open ? "0 0 16 16" : "0 1.5 16 16"} width="24" height="24" shapeRendering="crispEdges">
              <path fill="#241b15" d="M1 7h14v7h-1v1H2v-1H1z" />
              <path fill="#ad4921" d="M2 9h12v4H2z" />
              <path fill="#ffca49" d="M3 9h2v4H3zm8 0h2v4h-2z" />
              {open && <path fill="#fff29a" d="M2 8V7h2V6h2v1h2V5h3v2h3v1z" />}
              <g transform={open ? "translate(0 -4)" : undefined}>
                <path fill="#241b15" d="M1 9V6h1V5h1V4h10v1h1v1h1v3z" />
                <path fill="#e47c31" d="M2 8V6h1V5h10v1h1v2z" />
                <path fill="#ffe17b" d="M3 5h10v1H3zm0 1h2v2H3zm8 0h2v2h-2z" />
              </g>
              <path fill="#241b15" d="M6 8h4v4H6z" />
              <path fill="#ffda56" d="M7 9h2v2H7z" />
            </svg>
            {!user && <span className={`${styles.label} hidden text-[10px] min-[22rem]:inline`}>{login}</span>}
          </span>
        )}
      </button>
      {visible && (
        <section role={isLogin ? "dialog" : undefined}
          aria-describedby={isLogin ? `${panelId}-description` : undefined}
          onKeyDown={(event) => {
            if (!isLogin || event.key !== "Tab") return;
            const first = closeButton.current;
            const last = actionButton.current;
            if (event.target === (event.shiftKey ? first : last)) {
              event.preventDefault();
              (event.shiftKey ? last : first)?.focus();
            }
          }}
          inert={!open} id={panelId} data-account-panel="true" aria-labelledby={`${panelId}-title`}
          className={`${styles.panel} absolute right-0 top-full z-50 mt-3 w-80 max-w-[calc(100vw-2rem)] text-left text-sm`}>
          <div className={styles.panelHeading}>
            <h2 id={`${panelId}-title`} className={`${styles.label} text-[10px]`}>
              {user ? profile : loading ? "Account" : fil ? "Pag-sign in ng kasapi" : "Member login"}
            </h2>
            <button ref={closeButton} type="button" aria-label={fil ? "Isara ang panel ng account" : "Close account panel"} className={styles.close}
              onClick={() => { onToggle(); trigger.current?.focus(); }} />
          </div>
          {loading ? <p role="status" className="p-4">{loadingLabel}…</p> : (
            <div className="px-4 pb-3 pt-7">
              <div className={user ? account.profile : "flex items-center gap-3"}>
                <div className={user ? account.portrait : account.emblem}>
                  {user ? avatar : (
                    <svg aria-hidden width="36" height="24" viewBox="0 0 18 12" shapeRendering="crispEdges">
                      <path fill="#432814" fillRule="evenodd" d="M1 3h2V1h5v2h2v1h8v5h-3V8h-1v2h-3V8h-1v1H8v2H3V9H1zm3 2v2h2V5z" />
                      <path fill="#efad30" fillRule="evenodd" d="M2 4h2V2h3v2h2v1h8v3h-1V7h-3v2h-1V7H9v1H7v2H4V8H2zm1 0v4h4V4z" />
                      <path fill="#fff19b" d="M4 2h3v1H4zm5 3h8v1H9z" />
                    </svg>
                  )}
                </div>
                <div className="min-w-0 wrap-anywhere">
                  <p className={`${heading.className} text-lg leading-6 font-bold`}>
                    {user ? user.name || (fil ? "Kasapi" : "Member")
                      : fil ? "Buksan ang mga kagamitan para sa mga kasapi" : "Unlock member resources"}
                  </p>
                  <p id={`${panelId}-description`} className={`mt-1 text-sm ${styles.caption} ${caption.className}`}>
                    {user ? user.email : fil ? "Gamitin ang iyong Google account na @dlsu.edu.ph." : "Use your @dlsu.edu.ph Google account."}
                  </p>
                </div>
              </div>
              {user && (
                <div className={account.shortcuts}>
                  <Link href="/members" onClick={onToggle} className={`${focus} ${account.dashboard}`}>
                    <QuestIcon href="/members" />
                    <span>
                      <strong className={styles.label}>{fil ? "Aking dashboard" : "My dashboard"}</strong>
                      <small>{fil ? "Profile, iskedyul at mga gantimpala" : "Profile, planner & rewards"}</small>
                    </span>
                  </Link>
                  {isOfficer && (
                    <Link href="/cms" onClick={onToggle} className={`${focus} ${account.cmsBtn}`}>
                      <QuestIcon href="/cms" />
                      <span>
                        <strong className={styles.label}>{fil ? "CMS ng mga opisyal" : "Officer CMS"}</strong>
                        <small>{fil ? "Portal ng pamamahala" : "Command portal"}</small>
                      </span>
                    </Link>
                  )}
                </div>
              )}
              <button
                type="button"
                ref={actionButton}
                onClick={() => user ? signOut() : signIn("google")}
                className={`${focus} mt-4 flex min-h-11 w-full items-center justify-center gap-2 font-semibold ${user ? account.action : account.google}`}
              >
                {user ? (
                  <>
                    <svg aria-hidden width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges">
                      <path fill="#411e19" d="M1 1h10v13h1v1H0v-1h1z" />
                      <path fill="#ffcf70" d="M2 2h8v12H2z" />
                      <path fill="#51291b" d="M3 3h6v11H3z" />
                      <g className={account.door}>
                        <path fill="#de7833" d="M3 3h6v11H3z" />
                        <path fill="#9a4024" d="M4 4h4v4H4zm0 6h4v3H4z" />
                        <path fill="#fff1a3" d="M7 8h2v2H7z" />
                      </g>
                      <path className={account.arrow} fill="#fff6ce" d="M9 7h3V5h1v1h1v1h1v2h-1v1h-1v1h-1V9H9z" />
                    </svg>
                    <span className={`${styles.label} text-[10px]`}>{fil ? "Mag-sign out" : "Sign out"}</span>
                  </>
                ) : (
                  <>
                    <svg aria-hidden width="24" height="24" viewBox="0 0 12 12" shapeRendering="crispEdges" className="shrink-0">
                      <path fill="#ea4335" d="M3 0h6v1h2v1h-1v1H8V2H4v1H3v1H1V2h1V1h1z" />
                      <path fill="#fbbc05" d="M0 4h3v1H2v2h1v1H0z" />
                      <path fill="#34a853" d="M1 8h2v1h1v1h4V9h1v1h1v1H9v1H3v-1H2v-1H1z" />
                      <path fill="#4285f4" d="M6 5h6v3h-1v2H9V9H8V8h1V7H6z" />
                    </svg>
                    <span className={styles.label}>{fil ? "Mag-sign in gamit ang Google" : "Sign in with Google"}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
