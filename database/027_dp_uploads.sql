-- Manila calendar date of the original upload. Legacy records have no reliable date.
ALTER TABLE dp_frames ADD COLUMN uploaded_on TEXT;
UPDATE dp_frames SET status='archive' WHERE status='live' AND asset IS NOT NULL;

-- Resolve the academic year on read so rollover needs no scheduled job.
CREATE VIEW dp_frame_library AS
WITH dated AS (
  SELECT id, title, caption, asset, revision, status, uploaded_on,
    strftime('%Y', uploaded_on, 'start of month', '-8 months') AS start_year,
    strftime('%Y', 'now', '+8 hours', 'start of month', '-8 months') AS current_year
  FROM dp_frames
), classified AS (
  SELECT *, (uploaded_on IS NULL OR start_year < current_year) AS past
  FROM dated
)
SELECT id, title, caption, asset, revision, uploaded_on, past,
  start_year || '-' || (start_year + 1) AS academic_year,
  CASE WHEN status='live' AND past THEN 'archive' ELSE status END AS status
FROM classified;
