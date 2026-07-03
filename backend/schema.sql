CREATE TABLE IF NOT EXISTS ideas (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT NOT NULL,
  status TEXT DEFAULT 'draft', -- draft | active | paused | shipped
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS idea_links (
  id SERIAL PRIMARY KEY,
  idea_id_1 INT REFERENCES ideas(id) ON DELETE CASCADE,
  idea_id_2 INT REFERENCES ideas(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL, -- e.g. 'relates-to', 'extends', 'blocks', 'inspired-by'
  reason TEXT, -- the agent's explanation for why it made this link
  created_at TIMESTAMP DEFAULT now()
);
