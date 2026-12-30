-- Migration 007: Add Google Wallet ticket codes and attendance check-in columns

ALTER TABLE event_registrations ADD COLUMN ticket_code TEXT;
ALTER TABLE event_registrations ADD COLUMN checked_in_at TEXT;
ALTER TABLE event_registrations ADD COLUMN checked_in_by TEXT;

CREATE INDEX IF NOT EXISTS idx_event_registrations_ticket ON event_registrations(ticket_code);
