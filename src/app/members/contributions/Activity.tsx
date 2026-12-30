"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BookMarked, Users, GitCommitHorizontal, CircleDot, GitPullRequest, GitMerge, Star, GitFork, GitBranch, MessageSquare, CheckCircle2 } from "./Pixels";
import type { ActivityData } from "@/lib/contributions";
import s from "./activity.module.css";

const tabs = [
  ["ACCESS projects", BookMarked],
  ["Top contributors", Users],
  ["Latest commits", GitCommitHorizontal],
  ["Issues", CircleDot],
  ["Pull requests", GitPullRequest],
] as const;
const org = "https://github.com/accessdlsu/";
const format = new Intl.NumberFormat("en-US");

export default function Activity({ data }: { data: ActivityData }) {
  const router = useRouter();
  useEffect(() => {
    const refresh = () => { if (!document.hidden) router.refresh(); };
    const timer = window.setInterval(refresh, 30_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);
  const [tab, select] = useState(0);
  const { projects, issues, pulls } = data;
  const commits = projects?.commits;
  const rows = tab === 3 ? issues : pulls;
  const items = [projects?.repos, projects?.contributors, commits, issues, pulls][tab];
  const partial = tab === 1 && projects?.incompleteStats;
  return (
    <>
      <div role="tablist" aria-label="GitHub contributions" className={s.tabs}>
        {tabs.map(([label, Icon], i) => (
          <button key={label} id={"github-tab-" + i} role="tab" aria-controls="github-content"
            aria-selected={tab === i} tabIndex={tab === i ? 0 : -1} onClick={() => select(i)}
            onKeyDown={event => {
              const keys: Record<string, number> = {
                ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length,
                Home: 0, End: tabs.length - 1,
              };
              const next = keys[event.key];
              if (next === undefined) return;
              event.preventDefault();
              select(next);
              document.getElementById("github-tab-" + next)?.focus();
            }}>
            <Icon size={20} aria-hidden />{label}
          </button>
        ))}
      </div>
      <div id="github-content" role="tabpanel" aria-labelledby={"github-tab-" + tab} tabIndex={0}>
        <div className={s.heading}>
          <h2>{tabs[tab][0]}</h2>
          {items && <span className={s.badge}>{items.length}</span>}
        </div>
        {tab === 1 && <p>Ranked by unique commits across all branches. Lines added and removed cover default branches only.</p>}
        {tab >= 3 && <p>Last 30 updated across all projects</p>}
        {partial && <p role="status">Some project data is pending from GitHub. Try again later.</p>}
        {!items || (tab === 2 && !items.length && projects?.incompleteCommits) ? <p className={s.notice}>GitHub activity is unavailable. Try again later.</p>
          : !items.length && !partial && <p className={s.notice}>No activity yet.</p>}
        {tab === 0 && <div className={s.grid}>
          {projects?.repos.map(repo => (
            <article className={s.card} key={repo.name}>
              <h3><BookMarked size={24} aria-hidden />
                <a translate="no" href={org + repo.name}>{repo.name}</a>
                <span className={s.badge}>Public</span>
              </h3>
              <p translate="no">{repo.description}</p>
              <div className={s.meta}>
                {repo.language && <span translate="no"><i />{repo.language}</span>}
                <span title="Stars"><Star size={16} aria-label="Stars" />{repo.stargazers_count}</span>
                <span title="Forks"><GitFork size={16} aria-label="Forks" />{repo.forks_count}</span>
                <span translate="no"><GitBranch size={16} aria-label="Default branch" />{repo.default_branch}</span>
              </div>
              <small>Last push <time>{repo.pushed_at?.slice(0, 10)}</time></small>
            </article>
          ))}
        </div>}
        {!!items?.length && tab !== 0 && <ol className={s.list}>
          {tab === 1 && projects?.contributors.map((person, i) => (
            <li key={person.login}>
              <code>#{i + 1}</code>
              <span className={s.avatar} aria-hidden translate="no">
                {person.login[0].toUpperCase()}
                {person.authorId && <Image unoptimized alt="" width={48} height={48}
                  src={"https://avatars.githubusercontent.com/u/" + person.authorId + "?s=96"}
                  referrerPolicy="no-referrer" onError={event => { event.currentTarget.hidden = true; }} />}
              </span>
              <div className={s.details}>
                <a translate="no" href={"https://github.com/" + person.login}>@{person.login}</a>
                <small translate="no">{person.repos.join(" · ")}</small>
                <div className={s.meter} aria-hidden><div style={{ width: (100 * person.commits / projects.contributors[0].commits) + "%" }} /></div>
              </div>
              <div className={s.totals}>
                <strong>{format.format(person.commits)} <span>commits</span></strong>
                <div><code className={s.plus}>+{format.format(person.added)}</code>{" "}
                  <code className={s.minus}>−{format.format(person.deleted)}</code></div>
              </div>
            </li>
          ))}
          {tab === 2 && commits?.map(commit => (
            <li key={commit.repo + commit.sha}>
              <GitCommitHorizontal size={20} aria-hidden />
              <div className={s.details} translate="no">
                <a href={org + commit.repo + "/commit/" + commit.sha}>{commit.message}</a>
                <small>{commit.repo} · {commit.branches.join(", ")} · {commit.author} · <time dateTime={commit.date}>{commit.date.slice(0, 10)}</time></small>
              </div>
              <code className={s.hash}>{commit.sha.slice(0, 7)}</code>
            </li>
          ))}
          {tab >= 3 && rows?.map(row => {
            const Icon = row.state === "merged" ? GitMerge : tab === 4 ? GitPullRequest : row.state === "open" ? CircleDot : CheckCircle2;
            return <li key={row.url}>
              <Icon size={19} data-state={row.state} aria-hidden />
              <div className={s.details}>
                <a href={row.url} translate="no">{row.title}</a>
                <small><span data-state={row.state}>{row.state}</span> <span translate="no">{row.repo} #{row.number} · {row.author} · {row.date.slice(0, 10)}</span></small>
              </div>
              <span className={s.comments}><MessageSquare size={16} aria-label="Comments" />{row.comments}</span>
            </li>;
          })}
        </ol>}
      </div>
    </>
  );
}
