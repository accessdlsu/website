import pixel from "@/components/site/PixelControls.module.css";
import { QuestIcon } from "@/components/site/QuestIcon";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireOfficerOrRedirect } from "@/lib/requireOfficer";
import { postId, postPath, type Post } from "@/app/blog/posts";
import type { Query } from "@/app/blog/Board";
import cms from "../OfficerCms.module.css";
import s from "./Posts.module.css";
import Editor from "./Editor";

export default async function Posts({ searchParams }: Query) {
  const { db } = await requireOfficerOrRedirect();
  const { id } = await searchParams;
  let post = null;
  if (id !== undefined) {
    const key = postId(id);
    if (!key) notFound();
    post = await db.prepare("SELECT * FROM posts WHERE id=?").bind(key).first<Post>();
    if (!post) notFound();
  }
  const { results } = await db.prepare("SELECT id, title, kind, published_at FROM posts ORDER BY id DESC")
    .all<Pick<Post, "id" | "title" | "kind" | "published_at">>();
  return (
    <main className={cms.page}>
      <div className={[cms.inner, s.workspace].join(" ")}>
        <section>
          <h1><QuestIcon href="/cms" />{post ? "Edit entry" : "New entry"}</h1>
          <Editor key={post?.id ?? "new-" + results[0]?.id} post={post} />
        </section>
        <section>
          <h2><QuestIcon href="/academics/projects" />Blog & projects</h2>
          {!results.length && <p>No entries yet.</p>}
          <ul>
            {results.map(item => (
              <li key={item.id}>
                <span className={cms.status} data-status={item.published_at ? "published" : "draft"}>
                  {item.kind} · {item.published_at ? "Published" : "Draft"}
                </span>
                <Link className={s.edit} href={"/officers/posts?id=" + item.id}>Edit {item.title}</Link>
                {item.published_at && <Link className={pixel.secondary} href={postPath(item.kind, item.id)}>View</Link>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
