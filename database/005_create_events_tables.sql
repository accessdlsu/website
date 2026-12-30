-- Migration 005: Create events and event_registrations tables for the Officer CMS Portal

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  description TEXT NOT NULL DEFAULT '',
  date_start TEXT NOT NULL,
  date_end TEXT,
  location TEXT NOT NULL DEFAULT '',
  poster_url TEXT,
  registration_mode TEXT NOT NULL DEFAULT 'builtin',
  external_registration_url TEXT,
  capacity INTEGER,
  status TEXT NOT NULL DEFAULT 'draft',
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS event_registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  id_number TEXT,
  course TEXT,
  notes TEXT,
  registered_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(event_id, email)
);

CREATE INDEX IF NOT EXISTS idx_events_status_date ON events(status, date_start);
CREATE INDEX IF NOT EXISTS idx_event_registrations_event ON event_registrations(event_id);
