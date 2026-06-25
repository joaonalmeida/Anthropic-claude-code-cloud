import Database from "better-sqlite3";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "..", "data");
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = process.env.GANDUM_DB || path.join(dataDir, "gandum.db");
const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// --- Schema ---------------------------------------------------------------
// The schema describes the full Operations vision; the UI fills in over time.
db.exec(`
  CREATE TABLE IF NOT EXISTS staff (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    name      TEXT NOT NULL,
    role      TEXT NOT NULL DEFAULT 'staff',   -- 'manager' | 'staff'
    phone     TEXT,
    active    INTEGER NOT NULL DEFAULT 1,
    created   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS rooms (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    number    TEXT NOT NULL UNIQUE,
    name      TEXT,                            -- e.g. "Garden Suite"
    capacity  INTEGER NOT NULL DEFAULT 2,
    -- housekeeping status: 'clean' | 'dirty' | 'in_progress' | 'out_of_service'
    hk_status TEXT NOT NULL DEFAULT 'clean',
    assigned_to INTEGER REFERENCES staff(id) ON DELETE SET NULL,
    notes     TEXT,
    updated   TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    title      TEXT NOT NULL,
    detail     TEXT,
    type       TEXT NOT NULL DEFAULT 'general', -- 'maintenance' | 'housekeeping' | 'general'
    priority   TEXT NOT NULL DEFAULT 'normal',  -- 'low' | 'normal' | 'high'
    status     TEXT NOT NULL DEFAULT 'open',    -- 'open' | 'in_progress' | 'done'
    room_id    INTEGER REFERENCES rooms(id) ON DELETE SET NULL,
    assigned_to INTEGER REFERENCES staff(id) ON DELETE SET NULL,
    due        TEXT,
    created    TEXT NOT NULL DEFAULT (datetime('now')),
    completed  TEXT
  );

  CREATE TABLE IF NOT EXISTS shifts (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id   INTEGER NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
    date       TEXT NOT NULL,                   -- YYYY-MM-DD
    start_time TEXT NOT NULL DEFAULT '09:00',
    end_time   TEXT NOT NULL DEFAULT '17:00',
    role       TEXT,
    created    TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export default db;
