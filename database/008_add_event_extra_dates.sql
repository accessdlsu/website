-- Migration 008: Add optional extra_dates JSON array column to events

ALTER TABLE events ADD COLUMN extra_dates TEXT;
