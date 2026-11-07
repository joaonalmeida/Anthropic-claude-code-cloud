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

  -- ---------------------------------------------------------------------
  -- Receção (front office). Regra do Gandum: os dados pessoais dos hóspedes
  -- ficam no PMS (HOST). Aqui identifica-se a estadia pela unidade e pela
  -- referência da reserva, nunca pelo nome.
  -- ---------------------------------------------------------------------

  CREATE TABLE IF NOT EXISTS stays (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    room_id     INTEGER REFERENCES rooms(id) ON DELETE SET NULL,
    host_ref    TEXT,                           -- n.º da reserva no HOST
    arrival     TEXT NOT NULL,                  -- YYYY-MM-DD
    departure   TEXT NOT NULL,                  -- YYYY-MM-DD
    adults      INTEGER NOT NULL DEFAULT 2,
    children    INTEGER NOT NULL DEFAULT 0,
    eta         TEXT,                           -- hora prevista de chegada
    voucher_code TEXT,
    notes       TEXT,                           -- pedidos especiais, alergias, pet…
    status      TEXT NOT NULL DEFAULT 'previsto', -- previsto | em_casa | saiu | cancelado
    payment     TEXT NOT NULL DEFAULT 'pendente', -- pendente | pago
    checkin_at  TEXT,
    checkout_at TEXT,
    created     TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS handovers (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    date         TEXT NOT NULL,
    shift        TEXT NOT NULL,                 -- primeiro | intermedio | segundo
    author       TEXT NOT NULL,                 -- inicial
    feito        TEXT,
    por_fazer    TEXT,
    hospedes     TEXT,
    caixa        TEXT,
    manutencao   TEXT,
    recados      TEXT,
    created      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS followups (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    handover_id  INTEGER REFERENCES handovers(id) ON DELETE CASCADE,
    text         TEXT NOT NULL,
    owner        TEXT,
    status       TEXT NOT NULL DEFAULT 'aberto', -- aberto | concluido
    closed_note  TEXT,                           -- FEITO / PAGO / Entregue
    closed_by    TEXT,
    closed_at    TEXT,
    created      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS feedback (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    date         TEXT NOT NULL,
    room_id      INTEGER REFERENCES rooms(id) ON DELETE SET NULL,
    host_ref     TEXT,
    channel      TEXT NOT NULL,
    sentiment    TEXT NOT NULL,                 -- positivo | neutro | negativo
    category     TEXT NOT NULL,
    text         TEXT NOT NULL,
    action       TEXT,
    status       TEXT NOT NULL DEFAULT 'aberto', -- aberto | resolvido
    author       TEXT,
    created      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS vouchers (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    code         TEXT NOT NULL UNIQUE,
    kind         TEXT NOT NULL,                 -- unica | multipla | permuta | cortesia
    counterpart  TEXT,                          -- comprador / hotel / parceiro
    service      TEXT,                          -- serviço ou descrição
    value        REAL,
    issued       TEXT,
    valid_until  TEXT,
    doc_ref      TEXT,                          -- documento emitido no HOST
    authorized_by TEXT,
    status       TEXT NOT NULL DEFAULT 'emitido', -- emitido | usado | caducado
    used_at      TEXT,
    used_ref     TEXT,                          -- reserva onde foi usado
    used_by      TEXT,
    notes        TEXT,
    created      TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS quotes (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    client_name  TEXT NOT NULL,
    client_email TEXT,
    lang         TEXT NOT NULL DEFAULT 'pt',    -- pt | en
    arrival      TEXT NOT NULL,
    departure    TEXT NOT NULL,
    adults       INTEGER NOT NULL DEFAULT 2,
    children     INTEGER NOT NULL DEFAULT 0,
    rooms_qty    INTEGER NOT NULL DEFAULT 0,    -- Quartos da Terra
    rooms_price  REAL NOT NULL DEFAULT 0,       -- € / noite / quarto
    houses_qty   INTEGER NOT NULL DEFAULT 0,    -- Casas do Monte
    houses_price REAL NOT NULL DEFAULT 0,       -- € / noite / casa
    extras_desc  TEXT,
    extras_value REAL NOT NULL DEFAULT 0,
    discount_pct REAL NOT NULL DEFAULT 0,
    valid_until  TEXT,
    notes        TEXT,
    author       TEXT,
    status       TEXT NOT NULL DEFAULT 'rascunho', -- rascunho | enviada | aceite | recusada
    sent_at      TEXT,
    created      TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export default db;
