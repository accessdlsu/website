import Link from "next/link";
import { githubPixelPath } from "./githubPixelPath";
import styles from "./navbar.module.css";

const socials = [
  ["Facebook", "https://www.facebook.com/AccessDLSU/", "M6 15V9H3V6h3V4h1V2h2V1h4v3h-3v2h3v2h-1v1h-2v6z"],
  ["Instagram", "https://www.instagram.com/dlsu_access/", "M3 1h10v1h1v1h1v10h-1v1h-1v1H3v-1H2v-1H1V3h1V2h1zM3 3v10h10V3zM6 5h4v1h1v4h-1v1H6v-1H5V6h1zM7 7v2h2V7zM11 4h1v1h-1z"],
  ["GitHub", "https://github.com/accessdlsu", githubPixelPath],
  ["LinkedIn", "https://www.linkedin.com/company/accessdlsu/", "M1 1h3v3H1zM1 6h3v9H1zM6 6h3v1h1V6h4v1h1v8h-3V9H9v6H6z"],
];

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div aria-hidden className={styles.magma}><span /><span /><span /></div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/" data-antipode-trigger className={`${styles.label} inline-flex items-center gap-3 text-sm`}>
            <span aria-hidden className={`${styles.emblem} size-8 bg-white`} />
            <span className={styles.wordmark}>ACCESS DLSU</span>
          </Link>
          <p className="text-xs text-[#ebd5b2]">© {new Date().getFullYear()} The Association of Computer Engineering Students</p>
          <p className="mt-1 text-xs text-[#ebd5b2]/80">
            Website made by{" "}
            <a
              href="https://www.linkedin.com/in/win-sy/"
              target="_blank"
              rel="noopener noreferrer"
              className="!inline !min-h-0 underline decoration-[#ffda85]/60 underline-offset-2 hover:text-[#ffda85]"
            >
              Win Clarence Sy
            </a>{" "}
            (20th EVP for Internals).
          </p>
        </div>
        <nav aria-label="Social media" className={styles.socials}>
          {socials.map(([name, href, path]) => (
            <a key={name} href={href} aria-label={name} title={name}>
              <svg width="24" height="24" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
                <path d={path} fill="currentColor" fillRule="evenodd" />
              </svg>
              <svg className={styles.socialEffect} width="40" height="28" viewBox="0 0 20 14" shapeRendering="crispEdges" aria-hidden>
                {name === "Facebook" && <>
                  <path className={styles.like} fill="#80c9ff" d="M1 7h2v6H1zm3 0h1V5h1V3h2v4h3v4h-1v2H4z" />
                  <path className={styles.heart} fill="#ff5874" d="M12 4h3v1h1V4h3v1h1v3h-1v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1V9h-1V8h-1V5h1z" />
                </>}
                {name === "Instagram" && <g className={styles.snapshot}>
                  <path fill="white" d="M4 1h12v13H4z" />
                  <path fill="#ff9261" d="M5 2h10v9H5z" />
                  <path fill="#722983" d="M5 8h2V6h2v2h1v1h2V7h2v1h1v3H5z" />
                  <path fill="#fff49b" d="M11 3h2v2h-2z" />
                </g>}
                {name === "GitHub" && <g className={styles.branch}>
                  <path fill="#bd9bff" d="M5 2h1v11H5zm1 6h5V7h2V4h1v4h-2v1H6z" />
                  <path fill="#eee6ff" d="M4 1h3v3H4zm0 10h3v3H4zm8-9h3v3h-3z" />
                </g>}
                {name === "LinkedIn" && <>
                  <path className={styles.connections} fill="#73ccff" d="M3 4h14v1H3zm6 1h2v5H9z" />
                  <path className={styles.people} fill="#e1f6ff" d="M2 1h3v3H2zM1 5h5v3H1zm14-4h3v3h-3zm-1 4h5v3h-5zM9 7h2v3H9zm-2 4h6v3H7z" />
                </>}
              </svg>
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
