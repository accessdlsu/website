CREATE TABLE IF NOT EXISTS contributions (
  email TEXT NOT NULL,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('open', 'merged', 'closed')),
  checked_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (email, url)
);
