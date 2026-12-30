CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 2000),
  kind TEXT NOT NULL CHECK (kind IN ('general', 'event')),
  url TEXT NOT NULL CHECK (length(url) <= 2048),
  popup INTEGER NOT NULL CHECK (popup IN (0, 1)),
  published INTEGER NOT NULL CHECK (published IN (0, 1)),
  starts_at INTEGER NOT NULL,
  ends_at INTEGER CHECK (ends_at > starts_at),
  revision INTEGER NOT NULL DEFAULT 1
);
