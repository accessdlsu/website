export type Kind = "blog" | "project";
export type Post = {
  id: number;
  kind: Kind;
  title: string;
  body: string;
  url: string | null;
  published_at: string | null;
  version: number;
};

export function postPath(kind: Kind, id: number) {
  return (kind === "blog" ? "/blog" : "/academics/projects") + "?id=" + id;
}

export function postId(value: unknown) {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;
  return Number.isSafeInteger(Number(value)) ? Number(value) : null;
}

export function parsePost(input: unknown) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const { id, version, kind, title, body, url, publish } = input as Record<string, unknown>;
  if (kind !== "blog" && kind !== "project") return null;
  if (typeof publish !== "boolean" || typeof title !== "string" || typeof body !== "string" ||
      typeof url !== "string" || !title.trim() || title.length > 140 || !body.trim() ||
      body.length > 20000 || title.includes("\0") || body.includes("\0")) return null;
  let link = null;
  if (url.trim()) {
    if (kind !== "project" || url.length > 2048 || !/^https?:\/\//i.test(url.trim())) return null;
    try {
      const parsed = new URL(url);
      if (parsed.username || parsed.password || parsed.href.length > 2048) return null;
      link = parsed.href;
    } catch { return null; }
  }
  const values = [title.trim(), body.trim(), link, Number(publish), kind];
  if (id === undefined && version === undefined) return { sql: createPost, values };
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 1 ||
      typeof version !== "number" || !Number.isSafeInteger(version) || version < 1) return null;
  return { sql: updatePost, values: [...values, id, version] };
}

const createPost = `INSERT INTO posts(title, body, url, published_at, kind)
  VALUES (?, ?, ?, CASE WHEN ? THEN CURRENT_TIMESTAMP END, ?) RETURNING id`;

const updatePost = `UPDATE posts SET title=?, body=?, url=?,
  published_at=CASE WHEN ? THEN COALESCE(published_at, CURRENT_TIMESTAMP) END,
  version=version+1 WHERE kind=? AND id=? AND version=? RETURNING id`;

export const publicPost = `SELECT id, title, body, url, published_at FROM posts
  WHERE kind=? AND published_at IS NOT NULL AND id=?`;
export const publicList = `SELECT id, title, substr(body,1,180) AS excerpt, published_at FROM posts
  WHERE kind=? AND published_at IS NOT NULL ORDER BY published_at DESC, id DESC LIMIT 13 OFFSET ?`;
