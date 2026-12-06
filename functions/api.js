/**
 * Cloudflare Pages Function: /api
 * Hỗ trợ đếm lượt xem bài, thả/bỏ thích và bình luận công khai bằng Cloudflare D1.
 */

const VALID_POSTS = new Set([
  'ai-lam-viec-nha',
  'nghi-cho-ca-nha',
  'nguoi-phu-nu-hoan-hao',
  'dan-ong-o-dau',
  'khuon-mau-truyen-lai',
]);

const COMMENT_LIMIT_PER_POST = 5;
const COMMENT_COOLDOWN_MS = 30_000;
const MAX_COMMENTS_SHOWN = 100;

function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

function cleanVisitor(value) {
  return String(value || '').trim().slice(0, 64);
}

async function handleGetPost(db, url) {
  const postId = String(url.searchParams.get('id') || '').trim();
  const visitor = cleanVisitor(url.searchParams.get('visitor'));

  if (!VALID_POSTS.has(postId)) {
    return json({ ok: false, error: 'not_found' }, 404);
  }

  const statRow = await db
    .prepare(
      `INSERT INTO post_stats (post_id, views) VALUES (?, 1)
       ON CONFLICT(post_id) DO UPDATE SET views = views + 1
       RETURNING views`
    )
    .bind(postId)
    .first();

  const [likesRes, likedRes, countRes, commentsRes] = await db.batch([
    db.prepare('SELECT COUNT(*) AS cnt FROM post_likes WHERE post_id = ?').bind(postId),
    db
      .prepare('SELECT 1 AS ok FROM post_likes WHERE post_id = ? AND visitor = ? LIMIT 1')
      .bind(postId, visitor || '__none__'),
    db
      .prepare('SELECT COUNT(*) AS cnt FROM comments WHERE post_id = ? AND hidden = 0')
      .bind(postId),
    db
      .prepare(
        `SELECT name, text, created_at AS at
         FROM comments
         WHERE post_id = ? AND hidden = 0
         ORDER BY id DESC
         LIMIT ?`
      )
      .bind(postId, MAX_COMMENTS_SHOWN),
  ]);

  const likes = Number(likesRes.results?.[0]?.cnt || 0);
  const liked = Boolean(visitor && likedRes.results?.length);
  const commentCount = Number(countRes.results?.[0]?.cnt || 0);

  return json({
    ok: true,
    views: Number(statRow?.views || 0),
    likes,
    commentCount,
    liked,
    comments: commentsRes.results || [],
  });
}

async function handleLike(db, body, visitor) {
  const postId = String(body.post || '').trim();
  if (!VALID_POSTS.has(postId) || !visitor) {
    return json({ ok: false, error: 'bad_request' }, 400);
  }

  const now = new Date().toISOString();
  if (body.liked) {
    await db
      .prepare('INSERT OR IGNORE INTO post_likes (post_id, visitor, created_at) VALUES (?, ?, ?)')
      .bind(postId, visitor, now)
      .run();
  } else {
    await db
      .prepare('DELETE FROM post_likes WHERE post_id = ? AND visitor = ?')
      .bind(postId, visitor)
      .run();
  }

  return json({ ok: true });
}

async function handleComment(db, body, visitor) {
  const postId = String(body.post || '').trim();
  if (!VALID_POSTS.has(postId) || !visitor) {
    return json({ ok: false, error: 'bad_request' }, 400);
  }

  const text = String(body.text || '').trim().slice(0, 400);
  if (text.length < 2) {
    return json({ ok: false, error: 'too_short' }, 400);
  }

  const name = String(body.name || '').trim().slice(0, 30) || 'Ẩn danh';

  const limits = await db
    .prepare(
      `SELECT COUNT(*) AS total, MAX(created_at) AS last_at
       FROM comments
       WHERE post_id = ? AND visitor = ?`
    )
    .bind(postId, visitor)
    .first();

  if (Number(limits?.total || 0) >= COMMENT_LIMIT_PER_POST) {
    return json({ ok: false, error: 'limit' }, 429);
  }

  if (limits?.last_at) {
    const elapsed = Date.now() - Date.parse(limits.last_at);
    if (Number.isFinite(elapsed) && elapsed < COMMENT_COOLDOWN_MS) {
      return json({ ok: false, error: 'rate_limited' }, 429);
    }
  }

  const at = new Date().toISOString();
  await db
    .prepare(
      `INSERT INTO comments (post_id, visitor, name, text, hidden, created_at)
       VALUES (?, ?, ?, ?, 0, ?)`
    )
    .bind(postId, visitor, name, text, at)
    .run();

  return json({ ok: true, comment: { name, text, at } });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const action = url.searchParams.get('action');

  if (action === 'results') {
    return json({ ok: true, results: {} });
  }
  if (action !== 'post') {
    return json({ ok: false, error: 'bad_action' }, 400);
  }
  if (!env?.DB) {
    return json({ ok: false, error: 'db_not_bound' }, 500);
  }

  try {
    return await handleGetPost(env.DB, url);
  } catch (err) {
    console.error('GET /api error:', err);
    return json({ ok: false, error: 'server_error' }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return json({ ok: false, error: 'bad_json' }, 400);
  }

  const kind = body?.kind;

  // Các sự kiện đo lường thụ động hoặc poll chưa nối DB ở phase này
  if (kind === 'hit' || kind === 'events' || kind === 'response') {
    return json({ ok: true });
  }
  if (kind === 'reflection' || kind === 'feedback') {
    return json({ ok: false, error: 'preview' });
  }
  if (!env?.DB) {
    return json({ ok: false, error: 'db_not_bound' }, 500);
  }

  const visitor = cleanVisitor(body?.visitor);

  try {
    if (kind === 'like') {
      return await handleLike(env.DB, body, visitor);
    }
    if (kind === 'comment') {
      return await handleComment(env.DB, body, visitor);
    }
    return json({ ok: false, error: 'bad_kind' }, 400);
  } catch (err) {
    console.error('POST /api error:', err);
    return json({ ok: false, error: 'server_error' }, 500);
  }
}
