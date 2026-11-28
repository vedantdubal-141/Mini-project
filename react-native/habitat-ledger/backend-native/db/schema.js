export const SCHEMA_SQL = `
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS issues (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  severity TEXT,
  status TEXT NOT NULL,
  pinned INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  closedAt TEXT,
  closureNote TEXT
);

CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY,
  issueId TEXT NOT NULL,
  uri TEXT NOT NULL,
  type TEXT,
  name TEXT,
  createdAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS timeline_events (
  id TEXT PRIMARY KEY,
  issueId TEXT NOT NULL,
  type TEXT,
  note TEXT,
  status TEXT,
  timestamp TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS profile (
  id TEXT PRIMARY KEY,
  fullName TEXT,
  unit TEXT,
  email TEXT,
  phone TEXT,
  moveInDate TEXT,
  leaseEnd TEXT,
  emergencyName TEXT,
  emergencyPhone TEXT,
  propertyManager TEXT,
  gateCode TEXT
);
`;
