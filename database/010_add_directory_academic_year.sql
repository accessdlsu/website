-- Migration 010: Add academic_year and archived columns to members and officers
-- Supports per-AY auto-archiving and re-enlisting the same email in a new AY.

PRAGMA foreign_keys = OFF;

-- Rebuild members with UNIQUE(email, academic_year)
CREATE TABLE IF NOT EXISTS members_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  id_number TEXT,
  batch TEXT,
  committee TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  notes TEXT,
  academic_year TEXT NOT NULL DEFAULT '',
  archived INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(email, academic_year)
);

INSERT INTO members_new (id, name, email, id_number, batch, committee, status, notes, academic_year, archived, created_at, updated_at)
SELECT id, name, email, id_number, batch, committee, status, notes, '', 0, created_at, updated_at
FROM members;

DROP TABLE members;
ALTER TABLE members_new RENAME TO members;

CREATE INDEX IF NOT EXISTS idx_members_status ON members(status);
CREATE INDEX IF NOT EXISTS idx_members_ay ON members(academic_year, archived);

-- Rebuild officers with UNIQUE(email, academic_year)
CREATE TABLE IF NOT EXISTS officers_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  position TEXT NOT NULL,
  academic_year TEXT NOT NULL DEFAULT '',
  archived INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(email, academic_year)
);

INSERT INTO officers_new (id, email, name, position, academic_year, archived, created_at)
SELECT id, email, name, position, '', 0, datetime('now')
FROM officers;

DROP TABLE officers;
ALTER TABLE officers_new RENAME TO officers;

CREATE INDEX IF NOT EXISTS idx_officers_ay ON officers(academic_year, archived);

PRAGMA foreign_keys = ON;
