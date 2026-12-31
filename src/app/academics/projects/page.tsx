import { notFound } from "next/navigation";
import { getDB } from "@/lib/db";
import { postId, postPath, publicPost, type Post } from "@/app/blog/posts";
import Share from "@/app/blog/Share";
import { MuseumHall, RotundaExhibit } from "./MuseumHall";

export const metadata = { title: "Project Gallery · Grand Museum | ACCESS DLSU" };
export const dynamic = "force-dynamic";

type Params = Record<string, string | string[] | undefined>;
type Query = { searchParams: Promise<Params> };

export default async function Projects({ searchParams }: Query) {
  const query = await searchParams;
  const search = typeof query.q === "string" ? query.q.trim().slice(0, 100) : "";
  const page = query.page === undefined ? 1 : postId(query.page);
  if (!page || !Number.isSafeInteger(page * 12)) notFound();
  const db = await getDB();

  if (query.id !== undefined) {
    const id = postId(query.id);
    if (!id) notFound();
    const post = await db
      .prepare(publicPost)
      .bind("project", id)
      .first<Omit<Post, "version" | "kind">>();
    if (!post) notFound();
    return (
      <RotundaExhibit
        backHref={`/academics/projects?page=${page}&q=${encodeURIComponent(search)}#colonnade`}
        exhibit={{
          id,
          title: post.title,
          body: post.body,
          url: post.url ?? null,
          published_at: post.published_at,
        }}
        shareSlot={<Share title={post.title} path={postPath("project", id)} />}
      />
    );
  }

  const { results } = await db
    .prepare(`SELECT id, title, substr(body,1,180) AS excerpt, published_at FROM posts
      WHERE kind='project' AND published_at IS NOT NULL
      AND (?1='' OR instr(lower(title),lower(?1)) OR instr(lower(body),lower(?1)))
      ORDER BY published_at DESC, id DESC LIMIT 13 OFFSET ?2`)
    .bind(search, (page - 1) * 12)
    .all<{ id: number; title: string; excerpt: string; published_at: string }>();
  if (page > 1 && !results.length) notFound();

  return <MuseumHall search={search} items={results.slice(0, 12)} page={page} hasNext={results.length > 12} />;
}
