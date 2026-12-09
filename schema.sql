-- Schema SQLite cho Cloudflare D1 (Ngoài Khung)
-- Lưu lượt xem bài viết, lượt thích và bình luận công khai

CREATE TABLE IF NOT EXISTS post_stats (
  post_id TEXT PRIMARY KEY,
  views INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS post_likes (
  post_id TEXT NOT NULL,
  visitor TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (post_id, visitor)
);

CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id TEXT NOT NULL,
  parent_id INTEGER DEFAULT NULL,
  visitor TEXT NOT NULL,
  name TEXT NOT NULL,
  text TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_comments_post_visible
  ON comments (post_id, hidden, id DESC);

CREATE INDEX IF NOT EXISTS idx_comments_parent
  ON comments (parent_id);

CREATE TABLE IF NOT EXISTS poll_votes (
  item TEXT NOT NULL,
  visitor TEXT NOT NULL,
  choice TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (item, visitor)
);

CREATE INDEX IF NOT EXISTS idx_poll_votes_item
  ON poll_votes (item);

CREATE TABLE IF NOT EXISTS reflections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visitor TEXT NOT NULL,
  prompt TEXT NOT NULL,
  text TEXT NOT NULL,
  allow_quote INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_reflections_visitor
  ON reflections (visitor, id DESC);

CREATE TABLE IF NOT EXISTS feedback (
  visitor TEXT PRIMARY KEY,
  rating INTEGER NOT NULL,
  clarity TEXT NOT NULL,
  favorite TEXT NOT NULL,
  suggestion TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
