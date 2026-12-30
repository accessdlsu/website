CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('blog','project')),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 140),
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 20000),
  url TEXT CHECK (url IS NULL OR (kind = 'project' AND length(url) <= 2048)),
  published_at TEXT,
  version INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS posts_public ON posts(kind, published_at DESC, id DESC);
