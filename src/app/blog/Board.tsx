import pixel from "@/components/site/PixelControls.module.css";
import { Ace } from "@/components/site/Ace";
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
  const blog = kind === "blog";
  const heading = blog ? "ACCESS Dispatch" : "Project Gallery";
  const base = blog ? "/blog" : "/academics/projects";
  const icon = <QuestIcon href={base} />;
  if (query.id !== undefined) {
    const id = postId(query.id);
    if (!id) notFound();
    const post = await db.prepare(publicPost).bind(kind, id).first<Omit<Post, "version" | "kind">>();
    if (!post) notFound();
    return (
      <main className={s.page} data-kind={kind}>
        <Link className={s.back} href={base}>{icon} ← {heading}</Link>
        <article className={s.card}>
          {blog && <span className={s.kicker}>ACCESS DLSU • Newsletter</span>}
          {post.published_at && <Published stamp={post.published_at} blog={blog} />}
          <h1 translate="no">{post.title}</h1>
          <p translate="no">{post.body}</p>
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
      {blog ? (
        <header className={s.masthead}>
          <div>
            <span className={s.kicker}>DLSU • Computer Engineering</span>
            <h1>ACCESS <span>Dispatch</span></h1>
            <p>News and stories from the ACCESS community.</p>
          </div>
          <div className={s.stamp} aria-hidden><Ace index={0} /></div>
        </header>
      ) : <header>{icon}<h1>{heading}</h1></header>}
      {blog && <div className={s.edition}>
        <span>{page === 1 ? "Latest stories" : "From the archives"}</span>
        <span>Page {String(page).padStart(2, "0")}</span>
      </div>}
      <div className={s.feed}>
        {!results.length && (blog ? (
          <section className={s.empty}>
            <svg aria-hidden width="64" height="48" viewBox="0 0 32 24" shapeRendering="crispEdges">
              <path fill="currentColor" d="M1 10h2V8h3V6h3V4h3V2h8v2h3v2h3v2h3v2h2v14H1z"/>
              <path fill="#fff6d6" d="M6 3h20v17H6z"/>
              <path fill="#195437" d="M9 6h14v2H9zm0 4h10v2H9z"/>
              <path fill="#ecaa42" d="M3 12h3v2h4v2h4v2h4v-2h4v-2h4v-2h3v10H3z"/>
            </svg>
            <h2>No stories published yet</h2>
            <p>Catch up on campus announcements or find the next ACCESS event.</p>
            <nav aria-label="More from ACCESS">
              <Link className={pixel.primary} href="/announcements">Announcements</Link>
              <Link className={pixel.secondary} href="/events">Events</Link>
            </nav>
          </section>
        ) : <p className={s.empty}>No projects published yet.</p>)}
        {results.slice(0, 12).map(item => (
          <article key={item.id} className={s.card}>
            <Published stamp={item.published_at} blog={blog} />
            <h2><Link href={postPath(kind, item.id)}><span translate="no">{item.title}</span>{blog && <span className={s.read}>Read story →</span>}</Link></h2>
            <p translate="no">{item.excerpt}</p>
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


const publishedDate = new Intl.DateTimeFormat("en-PH", {dateStyle: "long", timeZone: "Asia/Manila"});

function Published({stamp, blog}: {stamp: string; blog: boolean}) {
  const iso = stamp.replace(" ", "T") + "Z";
  return <time dateTime={iso}>{blog ? publishedDate.format(new Date(iso)) : stamp.slice(0, 10)}</time>;
}
