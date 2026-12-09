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
const ADMIN_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

function toBase64Url(bytes) {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const pad = str.length % 4 ? '='.repeat(4 - (str.length % 4)) : '';
  const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function getAdminKey(env) {
  const secret = String(env?.ADMIN_SECRET || 'nk-admin-signing-key-2026-vnu-ulis');
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

async function signAdminToken(username, env) {
  const payload = JSON.stringify({ u: username, exp: Date.now() + ADMIN_TOKEN_TTL_MS });
  const payloadB64 = toBase64Url(new TextEncoder().encode(payload));
  const key = await getAdminKey(env);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadB64));
  return `${payloadB64}.${toBase64Url(new Uint8Array(sig))}`;
}

async function verifyAdminToken(request, env) {
  const auth = String(request.headers.get('Authorization') || '');
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const dot = token.indexOf('.');
  if (dot <= 0) return null;
  const payloadB64 = token.slice(0, dot);
  const sigB64 = token.slice(dot + 1);
  try {
    const key = await getAdminKey(env);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      fromBase64Url(sigB64),
      new TextEncoder().encode(payloadB64)
    );
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(payloadB64)));
    if (!payload?.u || !payload?.exp || Date.now() > payload.exp) return null;
    return payload.u;
  } catch {
    return null;
  }
}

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
        `SELECT id, parent_id, name, text, created_at AS at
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

  let parentId = null;
  if (body.parent_id !== undefined && body.parent_id !== null && body.parent_id !== '') {
    const pid = Number(body.parent_id);
    if (!Number.isInteger(pid) || pid <= 0) {
      return json({ ok: false, error: 'bad_parent' }, 400);
    }
    const target = await db
      .prepare('SELECT id, parent_id FROM comments WHERE id = ? AND post_id = ? AND hidden = 0 LIMIT 1')
      .bind(pid, postId)
      .first();
    if (!target) {
      return json({ ok: false, error: 'bad_parent' }, 400);
    }
    parentId = target.parent_id ? Number(target.parent_id) : Number(target.id);
  }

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
  const inserted = await db
    .prepare(
      `INSERT INTO comments (post_id, parent_id, visitor, name, text, hidden, created_at)
       VALUES (?, ?, ?, ?, ?, 0, ?)
       RETURNING id`
    )
    .bind(postId, parentId, visitor, name, text, at)
    .first();

  return json({ ok: true, comment: { id: Number(inserted?.id || 0), parent_id: parentId, name, text, at } });
}

async function handleGetStats(db) {
  const [viewsRes, likesRes, commentsRes] = await db.batch([
    db.prepare('SELECT post_id, views FROM post_stats'),
    db.prepare('SELECT post_id, COUNT(*) AS cnt FROM post_likes GROUP BY post_id'),
    db.prepare('SELECT post_id, COUNT(*) AS cnt FROM comments WHERE hidden = 0 GROUP BY post_id'),
  ]);

  const stats = {};
  for (const id of VALID_POSTS) {
    stats[id] = { views: 0, likes: 0, comments: 0 };
  }
  for (const r of viewsRes.results || []) {
    if (stats[r.post_id]) stats[r.post_id].views = Number(r.views || 0);
  }
  for (const r of likesRes.results || []) {
    if (stats[r.post_id]) stats[r.post_id].likes = Number(r.cnt || 0);
  }
  for (const r of commentsRes.results || []) {
    if (stats[r.post_id]) stats[r.post_id].comments = Number(r.cnt || 0);
  }

  return json({ ok: true, stats });
}

async function handleGetResults(db, url) {
  const items = String(url.searchParams.get('items') || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s.length <= 60)
    .slice(0, 10);

  const results = {};
  if (!items.length) return json({ ok: true, results });

  const stmts = items.map((item) =>
    db.prepare('SELECT choice FROM poll_votes WHERE item = ?').bind(item)
  );
  const responses = await db.batch(stmts);

  items.forEach((item, idx) => {
    const rows = responses[idx]?.results || [];
    const counts = {};
    for (const row of rows) {
      try {
        const parsed = JSON.parse(row.choice);
        const picks = Array.isArray(parsed) ? parsed : [parsed];
        for (const p of picks) {
          const k = String(p);
          counts[k] = (counts[k] || 0) + 1;
        }
      } catch {}
    }
    results[item] = { total: rows.length, counts };
  });

  return json({ ok: true, results });
}

async function handleVote(db, body, visitor) {
  const item = String(body.item || '').trim().slice(0, 60);
  if (!item || !visitor || body.choice === undefined || body.choice === null) {
    return json({ ok: false, error: 'bad_request' }, 400);
  }

  const choiceJson = JSON.stringify(body.choice);
  const now = new Date().toISOString();

  await db
    .prepare(
      `INSERT INTO poll_votes (item, visitor, choice, created_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(item, visitor) DO UPDATE SET
         choice = excluded.choice,
         created_at = excluded.created_at`
    )
    .bind(item, visitor, choiceJson, now)
    .run();

  return json({ ok: true });
}

async function handleReflection(db, body, visitor) {
  const prompt = String(body.prompt || '').trim().slice(0, 40);
  const text = String(body.text || '').trim().slice(0, 500);
  if (!visitor || !prompt || text.length < 2) {
    return json({ ok: false, error: 'bad_request' }, 400);
  }

  const limits = await db
    .prepare(
      `SELECT COUNT(*) AS total, MAX(created_at) AS last_at
       FROM reflections
       WHERE visitor = ?`
    )
    .bind(visitor)
    .first();

  if (Number(limits?.total || 0) >= 5) {
    return json({ ok: false, error: 'limit' }, 429);
  }
  if (limits?.last_at) {
    const elapsed = Date.now() - Date.parse(limits.last_at);
    if (Number.isFinite(elapsed) && elapsed < 30_000) {
      return json({ ok: false, error: 'rate_limited' }, 429);
    }
  }

  await db
    .prepare(
      `INSERT INTO reflections (visitor, prompt, text, allow_quote, created_at)
       VALUES (?, ?, ?, ?, ?)`
    )
    .bind(visitor, prompt, text, body.quote ? 1 : 0, new Date().toISOString())
    .run();

  return json({ ok: true });
}

async function handleFeedback(db, body, visitor) {
  const rating = Number(body.rating);
  if (!visitor || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return json({ ok: false, error: 'bad_request' }, 400);
  }

  const clarity = String(body.clarity || '').trim().slice(0, 40);
  const favorite = String(body.favorite || '').trim().slice(0, 80);
  const suggestion = String(body.suggestion || '').trim().slice(0, 500);
  const now = new Date().toISOString();

  const existing = await db
    .prepare('SELECT 1 AS ok FROM feedback WHERE visitor = ? LIMIT 1')
    .bind(visitor)
    .first();

  await db
    .prepare(
      `INSERT INTO feedback (visitor, rating, clarity, favorite, suggestion, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(visitor) DO UPDATE SET
         rating = excluded.rating,
         clarity = excluded.clarity,
         favorite = excluded.favorite,
         suggestion = excluded.suggestion,
         updated_at = excluded.updated_at`
    )
    .bind(visitor, rating, clarity, favorite, suggestion, now)
    .run();

  return json({ ok: true, updated: Boolean(existing) });
}

async function handleAdminLogin(body, env) {
  const user = String(body.username || '').trim();
  const pass = String(body.password || '');
  const expectedUser = String(env?.ADMIN_USER || 'hoangquynhadmin');
  const expectedPass = String(env?.ADMIN_PASS || 'hoangquynh110705');

  if (user !== expectedUser || pass !== expectedPass) {
    return json({ ok: false, error: 'invalid_credentials' }, 401);
  }
  const token = await signAdminToken(user, env);
  return json({ ok: true, token, user });
}

async function handleAdminData(db) {
  const [statsRes, likesCountRes, likesListRes, commentsRes, votesRes, reflRes, fbRes] =
    await db.batch([
      db.prepare('SELECT post_id, views FROM post_stats ORDER BY post_id'),
      db.prepare('SELECT post_id, COUNT(*) AS cnt FROM post_likes GROUP BY post_id'),
      db.prepare(
        'SELECT post_id, visitor, created_at FROM post_likes ORDER BY created_at DESC LIMIT 300'
      ),
      db.prepare(
        'SELECT id, post_id, parent_id, visitor, name, text, hidden, created_at FROM comments ORDER BY id DESC LIMIT 300'
      ),
      db.prepare(
        'SELECT item, visitor, choice, created_at FROM poll_votes ORDER BY created_at DESC LIMIT 600'
      ),
      db.prepare(
        'SELECT id, visitor, prompt, text, allow_quote, created_at FROM reflections ORDER BY id DESC LIMIT 300'
      ),
      db.prepare(
        'SELECT visitor, rating, clarity, favorite, suggestion, updated_at FROM feedback ORDER BY updated_at DESC LIMIT 300'
      ),
    ]);

  const likeMap = {};
  for (const r of likesCountRes.results || []) {
    likeMap[r.post_id] = Number(r.cnt || 0);
  }
  const viewMap = {};
  for (const r of statsRes.results || []) {
    viewMap[r.post_id] = Number(r.views || 0);
  }
  const postSummary = Array.from(VALID_POSTS).map((id) => ({
    post_id: id,
    views: viewMap[id] || 0,
    likes: likeMap[id] || 0,
  }));

  return json({
    ok: true,
    generatedAt: new Date().toISOString(),
    postSummary,
    postLikes: likesListRes.results || [],
    comments: commentsRes.results || [],
    pollVotes: votesRes.results || [],
    reflections: reflRes.results || [],
    feedback: fbRes.results || [],
  });
}

async function handleAdminCommentToggle(db, body) {
  const id = Number(body.id);
  const hidden = body.hidden ? 1 : 0;
  if (!Number.isInteger(id) || id <= 0) {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  await db.prepare('UPDATE comments SET hidden = ? WHERE id = ?').bind(hidden, id).run();
  return json({ ok: true, id, hidden });
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const action = url.searchParams.get('action');

  if (!env?.DB) {
    return json({ ok: false, error: 'db_not_bound' }, 500);
  }

  try {
    if (action === 'admin_data') {
      const adminUser = await verifyAdminToken(request, env);
      if (!adminUser) return json({ ok: false, error: 'unauthorized' }, 401);
      return await handleAdminData(env.DB);
    }
    if (action === 'stats') {
      return await handleGetStats(env.DB);
    }
    if (action === 'results') {
      return await handleGetResults(env.DB, url);
    }
    if (action === 'post') {
      return await handleGetPost(env.DB, url);
    }
    return json({ ok: false, error: 'bad_action' }, 400);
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

  if (kind === 'admin_login') {
    return await handleAdminLogin(body, env);
  }

  // Các sự kiện đo lường thụ động chưa lưu DB ở phase này
  if (kind === 'hit' || kind === 'events') {
    return json({ ok: true });
  }
  if (!env?.DB) {
    return json({ ok: false, error: 'db_not_bound' }, 500);
  }

  if (kind === 'admin_comment_toggle') {
    const adminUser = await verifyAdminToken(request, env);
    if (!adminUser) return json({ ok: false, error: 'unauthorized' }, 401);
    try {
      return await handleAdminCommentToggle(env.DB, body);
    } catch (err) {
      console.error('POST admin_comment_toggle error:', err);
      return json({ ok: false, error: 'server_error' }, 500);
    }
  }

  const visitor = cleanVisitor(body?.visitor);

  try {
    if (kind === 'like') {
      return await handleLike(env.DB, body, visitor);
    }
    if (kind === 'comment') {
      return await handleComment(env.DB, body, visitor);
    }
    if (kind === 'response') {
      return await handleVote(env.DB, body, visitor);
    }
    if (kind === 'reflection') {
      return await handleReflection(env.DB, body, visitor);
    }
    if (kind === 'feedback') {
      return await handleFeedback(env.DB, body, visitor);
    }
    return json({ ok: false, error: 'bad_kind' }, 400);
  } catch (err) {
    console.error('POST /api error:', err);
    return json({ ok: false, error: 'server_error' }, 500);
  }
}
