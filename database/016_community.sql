CREATE TABLE IF NOT EXISTS community_topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK(kind IN ('room','thread','session')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  owner TEXT NOT NULL,
  author TEXT NOT NULL,
  created INTEGER NOT NULL DEFAULT (unixepoch()),
  starts INTEGER,
  discord TEXT,
  CHECK ((kind = 'session' AND starts IS NOT NULL AND discord IS NOT NULL)
      OR (kind <> 'session' AND starts IS NULL AND discord IS NULL))
);
CREATE INDEX IF NOT EXISTS community_kind ON community_topics(kind, id);
CREATE INDEX IF NOT EXISTS community_starts ON community_topics(kind, starts);

CREATE TABLE IF NOT EXISTS community_posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic INTEGER NOT NULL REFERENCES community_topics(id) ON DELETE CASCADE,
  owner TEXT NOT NULL,
  author TEXT NOT NULL,
  body TEXT NOT NULL,
  created INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS community_replies ON community_posts(topic, id);

CREATE TABLE IF NOT EXISTS community_attendees (
  topic INTEGER NOT NULL REFERENCES community_topics(id) ON DELETE CASCADE,
  member TEXT NOT NULL,
  PRIMARY KEY(topic, member)
);
