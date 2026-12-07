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
  visitor TEXT NOT NULL,
  name TEXT NOT NULL,
  text TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_comments_post_visible
  ON comments (post_id, hidden, id DESC);

CREATE TABLE IF NOT EXISTS poll_votes (
  item TEXT NOT NULL,
  visitor TEXT NOT NULL,
  choice TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (item, visitor)
);

CREATE INDEX IF NOT EXISTS idx_poll_votes_item
  ON poll_votes (item);
