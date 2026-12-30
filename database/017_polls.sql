CREATE TABLE IF NOT EXISTS polls (
  id INTEGER PRIMARY KEY,
  question TEXT NOT NULL CHECK (length(question) BETWEEN 1 AND 300),
  -- A survey accepts written feedback instead of a choice.
  choices TEXT CHECK (choices IS NULL OR
    (json_valid(choices) AND json_type(choices) = 'array' AND json_array_length(choices) BETWEEN 2 AND 10)),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'closed'))
);

CREATE TABLE IF NOT EXISTS poll_responses (
  id INTEGER PRIMARY KEY,
  poll_id INTEGER NOT NULL REFERENCES polls(id),
  member_email TEXT NOT NULL COLLATE NOCASE,
  answer TEXT NOT NULL CHECK (length(answer) BETWEEN 1 AND 2000),
  UNIQUE (poll_id, member_email)
);
