import Database from 'better-sqlite3'

/**
 * @param {string} databasePath
 */
export function openDatabase(databasePath) {
  const db = new Database(databasePath)
  db.pragma('journal_mode = WAL')
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('employee', 'administrator')),
      display_name TEXT
    );

    CREATE TABLE IF NOT EXISTS revoked_tokens (
      jti TEXT PRIMARY KEY,
      expires_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_revoked_expires ON revoked_tokens(expires_at);
  `)
  return db
}

/**
 * @param {import('better-sqlite3').Database} db
 */
export function purgeExpiredRevocations(db) {
  const now = Math.floor(Date.now() / 1000)
  db.prepare('DELETE FROM revoked_tokens WHERE expires_at < ?').run(now)
}
