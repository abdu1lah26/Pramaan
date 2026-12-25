CREATE TABLE artisans (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  group_name TEXT,
  phone TEXT UNIQUE,
  pin_hash TEXT,
  failed_attempts INT NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE pieces (
  id UUID PRIMARY KEY,
  artisan_id UUID REFERENCES artisans(id),
  title TEXT NOT NULL,
  claim_code_hash TEXT NOT NULL,
  claimed_at TIMESTAMPTZ,
  claim_attempts INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  repeat_claims INT NOT NULL DEFAULT 0
);

CREATE TABLE events (
  id UUID PRIMARY KEY,
  piece_id UUID REFERENCES pieces(id),
  seq INT NOT NULL,
  kind TEXT NOT NULL,
  note TEXT,
  photo_hash TEXT,
  captured_at TIMESTAMPTZ NOT NULL,
  prev_hash TEXT NOT NULL,
  hash TEXT NOT NULL,
  signature TEXT NOT NULL,
  UNIQUE (piece_id, seq)
);

CREATE TABLE photos (
  hash TEXT PRIMARY KEY,
  data BYTEA NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scans (
  id BIGSERIAL PRIMARY KEY,
  piece_id UUID NOT NULL REFERENCES pieces(id) ON DELETE CASCADE,
  session_hash TEXT NOT NULL,
  city TEXT,
  region TEXT,
  country TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS scans_piece_time ON scans (piece_id, created_at DESC);