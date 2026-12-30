ALTER TABLE announcements RENAME TO announcements_legacy;

CREATE TABLE announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 2000),
  kind TEXT NOT NULL CHECK (kind IN ('general', 'event', 'urgent', 'academic', 'recruitment', 'achievement')),
  url TEXT NOT NULL CHECK (length(url) <= 2048),
  popup INTEGER NOT NULL CHECK (popup IN (0, 1)),
  published INTEGER NOT NULL CHECK (published IN (0, 1)),
  starts_at INTEGER NOT NULL,
  ends_at INTEGER CHECK (ends_at > starts_at),
  priority INTEGER NOT NULL DEFAULT 0 CHECK (priority IN (0, 1)),
  featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
  attachment TEXT NOT NULL DEFAULT '' CHECK (length(attachment) <= 2048),
  event_at INTEGER CHECK (event_at IS NULL OR (event_at >= 0 AND event_at <= 253402300799)),
  revision INTEGER NOT NULL DEFAULT 1
);

INSERT INTO announcements
  (id, title, message, kind, url, popup, published, starts_at, ends_at, revision)
SELECT id, title, message, kind, url, popup, published, starts_at, ends_at, revision
FROM announcements_legacy;

DROP TABLE announcements_legacy;
