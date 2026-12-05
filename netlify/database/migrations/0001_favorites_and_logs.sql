-- Rows belong to a Netlify Identity user (the JWT `sub`, stored as text).

-- A pinned currency pair. One row per user and direction (USD→EUR and EUR→USD are different pairs).
CREATE TABLE IF NOT EXISTS favorites (
  user_id    text NOT NULL,
  base       char(3) NOT NULL,
  quote      char(3) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, base, quote),
  CHECK (base <> quote)
);

-- A conversion the user chose to log, with the rate used at the time.
CREATE TABLE IF NOT EXISTS conversion_logs (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    text NOT NULL,
  base       char(3) NOT NULL,
  quote      char(3) NOT NULL,
  amount     numeric(20, 6) NOT NULL CHECK (amount >= 0),
  result     numeric(24, 6) NOT NULL,
  rate       numeric(20, 10) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS conversion_logs_user_created_idx ON conversion_logs (user_id, created_at DESC);
