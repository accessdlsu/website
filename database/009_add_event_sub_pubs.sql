-- Migration 009: Add optional sub_pubs JSON array column to events (poster_url holds Main Pub)

ALTER TABLE events ADD COLUMN sub_pubs TEXT;
