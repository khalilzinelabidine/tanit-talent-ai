-- ================================================
-- SCHÉMA POSTGRESQL — TANIT-TALENT AI
-- Run this in pgAdmin Query Tool on tanit_talent database
-- ================================================

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) DEFAULT 'candidat'
    CHECK (role IN ('candidat','recruteur','admin')),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profils (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  cv_path TEXT,
  bio TEXT,
  competences TEXT[],
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE profils ADD CONSTRAINT IF NOT EXISTS profils_user_id_unique UNIQUE (user_id);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_profils_user_id ON profils(user_id);
