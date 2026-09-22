CREATE TABLE IF NOT EXISTS words (
  id SERIAL PRIMARY KEY,
  term TEXT NOT NULL,
  definition TEXT NOT NULL,
  example TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'learning', 'known')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
