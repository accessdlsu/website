CREATE TABLE IF NOT EXISTS challenges (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  instructions TEXT NOT NULL,
  steps TEXT,
  points INTEGER NOT NULL CHECK (points BETWEEN 1 AND 1000),
  badge TEXT NOT NULL,
  created_by TEXT NOT NULL,
  closed INTEGER NOT NULL DEFAULT 0 CHECK (closed IN (0,1))
);

-- An approved submission is the award. The same ID identifies its certificate.
CREATE TABLE IF NOT EXISTS challenge_submissions (
  id TEXT PRIMARY KEY NOT NULL,
  challenge_id INTEGER NOT NULL REFERENCES challenges(id),
  email TEXT NOT NULL COLLATE NOCASE,
  participant TEXT NOT NULL,
  evidence TEXT NOT NULL,
  submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','returned')),
  reviewed_by TEXT,
  reviewed_at TEXT,
  UNIQUE (challenge_id, email)
);
CREATE INDEX IF NOT EXISTS challenge_member ON challenge_submissions(email, status);
CREATE INDEX IF NOT EXISTS challenge_queue ON challenge_submissions(status, submitted_at);
