import pixel from "@/components/site/PixelControls.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDB } from "@/lib/db";
import { postId, postPath, publicList, publicPost, type Kind, type Post } from "./posts";
import Share from "./Share";
import s from "./Posts.module.css";

type Params = Record<string, string | string[] | undefined>;
export type Query = { searchParams: Promise<Params> };

export default async function Board({ kind, query }: { kind: Kind; query: Params }) {
  const db = await getDB();
  const heading = kind === "blog" ? "ACCESS Blog" : "Project Gallery";
  const base = kind === "blog" ? "/blog" : "/academics/projects";
  const icon = kind === "project" ? <QuestIcon href={base} /> : (
    <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" shapeRendering="crispEdges">
      <path fill="#ffda78" d="M3 2h15v4h3v16H3z" />
      <path fill="#fff6ce" d="M5 4h10v5h4v10H5z" />
      <path fill="#20533a" d="M7 6h6v3H7zM7 11h10v2H7zM7 15h7v2H7z" />
    </svg>
  );
  if (query.id !== undefined) {
    const id = postId(query.id);
    if (!id) notFound();
    const post = await db.prepare(publicPost).bind(kind, id).first<Omit<Post, "version" | "kind">>();
    if (!post) notFound();
    return (
      <main className={s.page} data-kind={kind}>
        <Link className={s.back} href={base}>{icon} ← {heading}</Link>
        <article className={s.card}>
          <time>{post.published_at?.slice(0, 10)}</time>
          <h1>{post.title}</h1>
          <p>{post.body}</p>
          {post.url && <a className={pixel.primary} href={post.url} rel="noreferrer">Visit project ↗ {new URL(post.url).hostname}</a>}
          <Share title={post.title} path={postPath(kind, id)} />
        </article>
      </main>
    );
  }
  const page = query.page === undefined ? 1 : postId(query.page);
  if (!page || !Number.isSafeInteger(page * 12)) notFound();
  const { results } = await db.prepare(publicList).bind(kind, (page - 1) * 12)
    .all<{ id: number; title: string; excerpt: string; published_at: string }>();
  if (page > 1 && !results.length) notFound();
  return (
    <main className={s.page} data-kind={kind}>
      <header>{icon}<h1>{heading}</h1></header>
      <div className={s.feed}>
        {!results.length && <p className={s.empty}>No {kind === "blog" ? "posts" : "projects"} published yet.</p>}
        {results.slice(0, 12).map(item => (
          <article key={item.id} className={s.card}>
            <time>{item.published_at.slice(0, 10)}</time>
            <h2><Link href={postPath(kind, item.id)}>{item.title}</Link></h2>
            <p>{item.excerpt}</p>
          </article>
        ))}
      </div>
      {(page > 1 || results.length > 12) && <nav aria-label="Pages">
        {page > 1 && <Link className={pixel.secondary} href={base + "?page=" + (page - 1)}>← Newer</Link>}
        {results.length > 12 && <Link className={pixel.secondary} href={base + "?page=" + (page + 1)}>Older →</Link>}
      </nav>}
    </main>
  );
}
