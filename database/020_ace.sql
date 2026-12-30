CREATE TABLE IF NOT EXISTS ace_usage (
  account_hash TEXT PRIMARY KEY NOT NULL,
  utc_day TEXT NOT NULL,
  attempts INTEGER NOT NULL
);
