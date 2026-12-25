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