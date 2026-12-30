"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Post } from "@/app/blog/posts";
import pixel from "@/components/site/PixelControls.module.css";
import cms from "../OfficerCms.module.css";

export default function Editor({ post }: { post: Post | null }) {
  const router = useRouter();
  const [kind, setKind] = useState<string>(post?.kind ?? "blog");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    if (!(submitter instanceof HTMLButtonElement)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/officers/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: post?.id, version: post?.version, kind,
          title: form.get("title"), body: form.get("body"), url: form.get("url") ?? "",
          publish: submitter.value === "publish",
        }),
      });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        setError(result.error || "Could not save this entry.");
        setBusy(false);
        return;
      }
      router.replace("/officers/posts");
      router.refresh();
    } catch {
      setError("Could not confirm the save. Check your connection and the entry list before retrying.");
      setBusy(false);
    }
  }

  return (
    <form className={pixel.panel} onSubmit={save}>
      <fieldset disabled={busy} aria-busy={busy} className="grid min-w-0 gap-5 p-4 sm:p-6">
        <label>Type
          <select className={pixel.input} disabled={!!post} value={kind} onChange={event => setKind(event.target.value)}>
            <option value="blog">Blog post</option>
            <option value="project">Project</option>
          </select>
        </label>
        <label>Title<input className={pixel.input} name="title" required maxLength={140} defaultValue={post?.title} /></label>
        <label>Text (plain text)<textarea className={pixel.input} rows={10} name="body" required maxLength={20000} defaultValue={post?.body} /></label>
        {kind === "project" && <label>Project link (optional)
          <input className={pixel.input} name="url" placeholder="https://…" type="url" maxLength={2048} defaultValue={post?.url ?? ""} />
        </label>}
        {error && <p role="alert" className={cms.errorBanner}>{error}</p>}
        <div className="flex flex-wrap items-center gap-4">
          {!post?.published_at && <button className={pixel.secondary} value="draft">Save draft</button>}
          <button className={pixel.primary} value="publish">{post?.published_at ? "Update live entry" : "Publish"}</button>
          {post?.published_at && <button className={pixel.danger} value="draft">Unpublish and save draft</button>}
          {post && <Link className={pixel.secondary} href="/officers/posts">Cancel</Link>}
        </div>
      </fieldset>
      <p role="status">{busy && "Saving entry…"}</p>
    </form>
  );
}
