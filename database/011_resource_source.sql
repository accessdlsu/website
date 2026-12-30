-- A pasted Drive URL must never be treated as an upload we can overwrite.
ALTER TABLE resources ADD COLUMN source TEXT NOT NULL DEFAULT 'db'
  CHECK (source IN ('db', 'external'));

UPDATE resources SET source = 'external'
WHERE drive_url NOT LIKE 'https://drive.google.com/file/d/%';
