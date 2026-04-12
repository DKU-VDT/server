import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

// 테이블 초기화 (앱 시작 시 한 번 실행)
export async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id           SERIAL PRIMARY KEY,
      name         TEXT NOT NULL,
      email        TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      level        INTEGER DEFAULT 1,
      created_at   TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS verification_codes (
      id         SERIAL PRIMARY KEY,
      email      TEXT NOT NULL,
      code       TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      used       BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      id            SERIAL PRIMARY KEY,
      user_id       INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      push_enabled  BOOLEAN DEFAULT TRUE,
      sound_enabled BOOLEAN DEFAULT TRUE,
      updated_at    TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS sensors (
      id           SERIAL PRIMARY KEY,
      user_id      INTEGER UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      device_name  TEXT,
      device_id    TEXT,
      battery      INTEGER,
      connected    BOOLEAN DEFAULT FALSE,
      connected_at TIMESTAMPTZ,
      updated_at   TIMESTAMPTZ DEFAULT NOW()
    );
  `);
  console.log('[DB] 테이블 초기화 완료');
}

export default pool;
