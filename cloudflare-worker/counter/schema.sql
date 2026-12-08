-- ANKOMMER counter: two totals and a per-day tally. No personal data.
CREATE TABLE IF NOT EXISTS counters (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS daily (
  day TEXT NOT NULL,
  k   TEXT NOT NULL,
  n   INTEGER NOT NULL,
  PRIMARY KEY (day, k)
);
-- Starting values: the last totals the previous counter service recorded.
INSERT OR IGNORE INTO counters (k, n) VALUES ('visitors', 2245);
INSERT OR IGNORE INTO counters (k, n) VALUES ('bjorn-questions', 345);
