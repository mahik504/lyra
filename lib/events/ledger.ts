import fs from "node:fs";
import path from "node:path";
import { redactUnknown } from "./redact";

export interface LedgerEvent {
  id: string;
  ts: number;
  type: string;
  sessionId: string;
  payload: unknown;
}

export interface PendingRecord {
  id: string;
  kind: "write" | "tool";
  createdAt: number;
  sessionId: string;
  body: unknown;
}

interface LedgerFile {
  events: LedgerEvent[];
  pending: PendingRecord[];
}

function dataDir(): string {
  const raw = process.env.LYRA_DATA_DIR?.trim();
  return path.resolve(raw && raw.length > 0 ? raw : path.join(process.cwd(), ".lyra"));
}

function jsonlPath(): string {
  return path.join(dataDir(), "ledger.json");
}

function sqlitePath(): string {
  return path.join(dataDir(), "lyra.sqlite");
}

function ensureDir(): void {
  fs.mkdirSync(dataDir(), { recursive: true });
}

function readFile(): LedgerFile {
  ensureDir();
  const file = jsonlPath();
  if (!fs.existsSync(file)) return { events: [], pending: [] };
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as LedgerFile;
    return {
      events: Array.isArray(parsed.events) ? parsed.events : [],
      pending: Array.isArray(parsed.pending) ? parsed.pending : [],
    };
  } catch {
    return { events: [], pending: [] };
  }
}

function writeFile(data: LedgerFile): void {
  ensureDir();
  fs.writeFileSync(jsonlPath(), JSON.stringify(data, null, 2), "utf8");
}

let sqliteTried = false;
let sqliteOk = false;

function trySqlite(): boolean {
  if (sqliteTried) return sqliteOk;
  sqliteTried = true;
  try {
    // Optional native driver. JSON file is the guaranteed fallback.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Database = require("better-sqlite3") as new (filename: string) => {
      exec(sql: string): void;
      prepare(sql: string): {
        run: (...args: unknown[]) => void;
        get: (...args: unknown[]) => unknown;
        all: (...args: unknown[]) => unknown[];
      };
    };
    ensureDir();
    const db = new Database(sqlitePath());
    db.exec(`
      CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY,
        ts INTEGER NOT NULL,
        type TEXT NOT NULL,
        session_id TEXT NOT NULL,
        payload TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS pending (
        id TEXT PRIMARY KEY,
        kind TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        session_id TEXT NOT NULL,
        body TEXT NOT NULL
      );
    `);
    sqliteOk = true;
    void db;
  } catch {
    sqliteOk = false;
  }
  return sqliteOk;
}

export function ledgerDriver(): "sqlite" | "json" {
  return trySqlite() ? "sqlite" : "json";
}

export function listEvents(limit = 40): LedgerEvent[] {
  const cap = Math.max(1, Math.min(limit, 200));
  if (trySqlite()) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const Database = require("better-sqlite3");
      const db = new Database(sqlitePath());
      const rows = db
        .prepare("SELECT id, ts, type, session_id, payload FROM events ORDER BY ts DESC LIMIT ?")
        .all(cap) as Array<{ id: string; ts: number; type: string; session_id: string; payload: string }>;
      return rows.map((row) => ({
        id: row.id,
        ts: row.ts,
        type: row.type,
        sessionId: row.session_id,
        payload: safeJson(row.payload),
      }));
    } catch {
      // fall through
    }
  }
  return [...readFile().events].reverse().slice(0, cap);
}

function safeJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function appendEvent(event: Omit<LedgerEvent, "id" | "ts"> & { id?: string; ts?: number }): LedgerEvent {
  const row: LedgerEvent = {
    id: event.id ?? `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    ts: event.ts ?? Date.now(),
    type: event.type,
    sessionId: event.sessionId,
    payload: redactUnknown(event.payload),
  };

  if (trySqlite()) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const Database = require("better-sqlite3");
      const db = new Database(sqlitePath());
      db.prepare("INSERT INTO events (id, ts, type, session_id, payload) VALUES (?, ?, ?, ?, ?)").run(
        row.id,
        row.ts,
        row.type,
        row.sessionId,
        JSON.stringify(row.payload),
      );
      return row;
    } catch {
      // fall through to json
    }
  }

  const data = readFile();
  data.events.push(row);
  if (data.events.length > 2000) data.events = data.events.slice(-1500);
  writeFile(data);
  return row;
}

export function putPending(record: PendingRecord): void {
  record.body = redactUnknown(record.body);
  const data = readFile();
  data.pending = data.pending.filter((item) => item.id !== record.id);
  data.pending.push(record);
  writeFile(data);
}

export function takePending(id: string): PendingRecord | null {
  const data = readFile();
  const hit = data.pending.find((item) => item.id === id) ?? null;
  if (!hit) return null;
  data.pending = data.pending.filter((item) => item.id !== id);
  writeFile(data);
  return hit;
}

export function getPending(id: string): PendingRecord | null {
  return readFile().pending.find((item) => item.id === id) ?? null;
}
