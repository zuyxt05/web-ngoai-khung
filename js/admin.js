/* Dashboard quản trị dữ liệu Ngoài Khung */
(function () {
  const ENDPOINT = (window.NK_CONFIG && window.NK_CONFIG.ENDPOINT) || '/api';
  const TOKEN_KEY = 'nk-admin-token';
  const USER_KEY = 'nk-admin-user';

  const loginSec = $('#adm-login');
  const dashSec = $('#adm-dash');
  const actionsEl = $('#adm-actions');
  const userEl = $('#adm-user');
  const loginForm = $('#login-form');
  const loginErr = $('#login-err');
  const loginBtn = $('#login-btn');

  let state = { tab: 'overview', data: null };

  const TOPIC_MAP = Object.fromEntries(TOPICS.map((t) => [t.id, `Bài ${t.n}: ${t.short}`]));
  const PROMPT_MAP = Object.fromEntries(PROMPTS.map((p) => [p[0], p[1]]));
  const ACT_LABELS = {
    'act-aprons': 'Bài 1 · Đếm tạp dề',
    'act-subject': 'Bài 2 · Ai là người hành động?',
    'act-words': 'Bài 3 · Lời khen, đọc chậm lại',
    'act-hotspot': 'Bài 4 · Nhìn kỹ một cảnh',
    'act-t4-family': 'Bài 4 · Ở nhà bạn, việc này ai làm?',
    'act-slider': 'Bài 5 · Ngày ấy, bây giờ',
    'act-swipe': 'Thử sức · Vẫn vậy hay đã khác?',
    'act-director': 'Thử sức · Phòng đạo diễn',
    'act-ket-thuc': 'Phần kết · Số người đã tới',
  };

  function getToken() {
    return ssx.get(TOKEN_KEY) || '';
  }

  function setSession(token, user) {
    ssx.set(TOKEN_KEY, token);
    ssx.set(USER_KEY, user || '');
  }

  function clearSession() {
    try {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(USER_KEY);
    } catch {}
  }

  function fmtDate(iso) {
    if (!iso) return '–';
    try {
      return new Date(iso).toLocaleString('vi-VN');
    } catch {
      return iso;
    }
  }

  function csvCell(v) {
    const s = String(v == null ? '' : v).replace(/"/g, '""');
    return `"${s}"`;
  }

  function downloadCSV(filename, headers, rows) {
    const lines = [headers.map(csvCell).join(',')].concat(
      rows.map((r) => r.map(csvCell).join(','))
    );
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function apiGet(qs) {
    const r = await fetch(ENDPOINT + (ENDPOINT.includes('?') ? '&' : '?') + qs, {
      headers: { Authorization: 'Bearer ' + getToken() },
    });
    if (r.status === 401) {
      logout('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.');
      return null;
    }
    return r.json();
  }

  async function apiPost(body) {
    const r = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
        Authorization: 'Bearer ' + getToken(),
      },
      body: JSON.stringify(body),
    });
    if (r.status === 401) {
      logout('Phiên đăng nhập đã hết hạn.');
      return null;
    }
    return r.json();
  }

  function logout(msg) {
    clearSession();
    state.data = null;
    loginSec.hidden = false;
    dashSec.hidden = true;
    actionsEl.hidden = true;
    if (msg) loginErr.textContent = msg;
  }

  function aggregateVotes(pollVotes) {
    const byItem = {};
    for (const v of pollVotes) {
      if (!byItem[v.item]) byItem[v.item] = { total: 0, counts: {} };
      byItem[v.item].total++;
      try {
        const parsed = JSON.parse(v.choice);
        const picks = Array.isArray(parsed) ? parsed : [parsed];
        for (const p of picks) {
          const k = String(p);
          byItem[v.item].counts[k] = (byItem[v.item].counts[k] || 0) + 1;
        }
      } catch {}
    }
    return byItem;
  }

  function renderBarList(rows, colorClass = '') {
    if (!rows.length) return '<p class="adm-empty">Chưa có dữ liệu.</p>';
    const max = Math.max(1, ...rows.map((r) => r.value));
    return `<div class="chart-list">${rows
      .map((r) => {
        const pct = Math.round((r.value / max) * 100);
        return `<div class="chart-row">
          <div class="chart-top"><span>${esc(r.label)}</span><b>${esc(r.text ?? r.value)}</b></div>
          <div class="chart-track"><div class="chart-fill ${colorClass}" style="width:${pct}%"></div></div>
        </div>`;
      })
      .join('')}</div>`;
  }

  function renderOverview(d) {
    const cmtByPost = {};
    for (const c of d.comments) {
      if (!c.hidden) cmtByPost[c.post_id] = (cmtByPost[c.post_id] || 0) + 1;
    }
    const postRows = d.postSummary.map((p) => ({
      label: TOPIC_MAP[p.post_id] || p.post_id,
      value: p.views,
      text: `${p.views} xem · ${p.likes} thích · ${cmtByPost[p.post_id] || 0} cmt`,
    }));

    const votesByItem = aggregateVotes(d.pollVotes);
    const actRows = Object.entries(ACT_LABELS).map(([k, label]) => ({
      label,
      value: votesByItem[k]?.total || 0,
      text: `${votesByItem[k]?.total || 0} người`,
    }));

    const pollCards = ['poll-truoc', 'poll-sau', 'poll-nhin-khac'].map((id) => {
      const p = POLLS[id];
      const agg = votesByItem[id] || { total: 0, counts: {} };
      const rows = p.opts.map((opt, idx) => {
        const c = agg.counts[String(idx)] || 0;
        const pct = agg.total ? Math.round((c / agg.total) * 100) : 0;
        return { label: opt, value: c, text: `${c} (${pct}%)` };
      });
      return `<div class="viz-card">
        <h2>${esc(p.label)}: ${esc(p.q)} <small style="font-weight:600;color:var(--ink-3)">(${agg.total} phiếu)</small></h2>
        ${renderBarList(rows, 'gold')}
      </div>`;
    });

    const ratingCounts = [5, 4, 3, 2, 1].map((star) => {
      const c = d.feedback.filter((f) => Number(f.rating) === star).length;
      return { label: `${star} sao`, value: c, text: `${c} lượt` };
    });

    const clarityMap = {};
    for (const f of d.feedback) {
      if (f.clarity) clarityMap[f.clarity] = (clarityMap[f.clarity] || 0) + 1;
    }
    const clarityRows = Object.entries(clarityMap).map(([label, value]) => ({
      label,
      value,
      text: `${value} lượt`,
    }));

    return `<div class="viz-grid">
      <div class="viz-card"><h2>Lượt xem & tương tác theo 5 bài đọc</h2>${renderBarList(postRows)}</div>
      <div class="viz-card"><h2>Số người tham gia từng hoạt động</h2>${renderBarList(actRows, 'green')}</div>
      ${pollCards.join('')}
      <div class="viz-card"><h2>Phân bố điểm đánh giá (Góc của bạn)</h2>${renderBarList(ratingCounts, 'pink')}</div>
      <div class="viz-card"><h2>Độ dễ hiểu nội dung</h2>${renderBarList(clarityRows, 'green')}</div>
    </div>`;
  }

  function renderPostsTab(d) {
    const cmtVisible = {};
    const cmtHidden = {};
    for (const c of d.comments) {
      if (c.hidden) cmtHidden[c.post_id] = (cmtHidden[c.post_id] || 0) + 1;
      else cmtVisible[c.post_id] = (cmtVisible[c.post_id] || 0) + 1;
    }
    return `
    <div class="tbl-head">
      <h2>Bảng thống kê bài viết (post_stats & post_likes)</h2>
      <button class="adm-btn ghost sm" type="button" data-export="posts">Tải CSV</button>
    </div>
    <div class="tbl-wrap"><table class="adm-tbl">
      <thead><tr><th>ID bài</th><th>Tên bài đọc</th><th>Lượt xem</th><th>Lượt thích</th><th>Bình luận hiện</th><th>Bình luận đã ẩn</th></tr></thead>
      <tbody>${d.postSummary
        .map(
          (p) => `<tr>
          <td><code>${esc(p.post_id)}</code></td>
          <td>${esc(TOPIC_MAP[p.post_id] || p.post_id)}</td>
          <td><b>${p.views}</b></td>
          <td><b>${p.likes}</b></td>
          <td>${cmtVisible[p.post_id] || 0}</td>
          <td>${cmtHidden[p.post_id] || 0}</td>
        </tr>`
        )
        .join('')}</tbody>
    </table></div>
    <div class="tbl-head" style="margin-top:24px"><h2>Lịch sử lượt thích gần nhất (${d.postLikes.length})</h2></div>
    <div class="tbl-wrap"><table class="adm-tbl">
      <thead><tr><th>Bài đọc</th><th>Visitor</th><th>Thời gian</th></tr></thead>
      <tbody>${
        d.postLikes.length
          ? d.postLikes
              .map(
                (l) => `<tr><td>${esc(TOPIC_MAP[l.post_id] || l.post_id)}</td><td><code>${esc(l.visitor)}</code></td><td>${esc(fmtDate(l.created_at))}</td></tr>`
              )
              .join('')
          : '<tr><td colspan="3" class="adm-empty">Chưa có lượt thích nào.</td></tr>'
      }</tbody>
    </table></div>`;
  }

  function renderCommentsTab(d) {
    return `
    <div class="tbl-head">
      <h2>Bảng bình luận (comments · ${d.comments.length})</h2>
      <button class="adm-btn ghost sm" type="button" data-export="comments">Tải CSV</button>
    </div>
    <div class="tbl-wrap"><table class="adm-tbl">
      <thead><tr><th>ID</th><th>Bài đọc</th><th>Tên</th><th>Nội dung</th><th>Trạng thái</th><th>Thời gian</th><th>Thao tác</th></tr></thead>
      <tbody>${
        d.comments.length
          ? d.comments
              .map(
                (c) => `<tr>
              <td>#${c.id}${c.parent_id ? ` <span class="pill-tag">Trả lời #${c.parent_id}</span>` : ''}</td>
              <td>${esc(TOPIC_MAP[c.post_id] || c.post_id)}</td>
              <td><b>${esc(c.name)}</b></td>
              <td class="wrap-txt">${esc(c.text)}</td>
              <td><span class="pill-tag ${c.hidden ? 'hide' : 'ok'}">${c.hidden ? 'Đã ẩn' : 'Hiển thị'}</span></td>
              <td>${esc(fmtDate(c.created_at))}</td>
              <td><button class="adm-btn ghost sm" type="button" data-toggle-cmt="${c.id}" data-next-hidden="${c.hidden ? 0 : 1}">${c.hidden ? 'Hiện lại' : 'Ẩn'}</button></td>
            </tr>`
              )
              .join('')
          : '<tr><td colspan="7" class="adm-empty">Chưa có bình luận nào.</td></tr>'
      }</tbody>
    </table></div>`;
  }

  function renderVotesTab(d) {
    const byItem = aggregateVotes(d.pollVotes);
    const summaryRows = Object.entries(byItem).sort((a, b) => b[1].total - a[1].total);
    return `
    <div class="tbl-head">
      <h2>Tổng hợp bình chọn & hoạt động (poll_votes · ${d.pollVotes.length} bản ghi)</h2>
      <button class="adm-btn ghost sm" type="button" data-export="votes">Tải CSV</button>
    </div>
    <div class="tbl-wrap"><table class="adm-tbl">
      <thead><tr><th>Mã mục (item)</th><th>Tên hiển thị</th><th>Số người tham gia</th><th>Chi tiết lựa chọn</th></tr></thead>
      <tbody>${
        summaryRows.length
          ? summaryRows
              .map(
                ([item, info]) => `<tr>
              <td><code>${esc(item)}</code></td>
              <td>${esc(ACT_LABELS[item] || (POLLS[item] && POLLS[item].q) || item)}</td>
              <td><b>${info.total}</b></td>
              <td><code>${esc(JSON.stringify(info.counts))}</code></td>
            </tr>`
              )
              .join('')
          : '<tr><td colspan="4" class="adm-empty">Chưa có dữ liệu poll_votes.</td></tr>'
      }</tbody>
    </table></div>`;
  }

  function renderReflectionsTab(d) {
    return `
    <div class="tbl-head">
      <h2>Bảng chia sẻ của người đọc (reflections · ${d.reflections.length})</h2>
      <button class="adm-btn ghost sm" type="button" data-export="reflections">Tải CSV</button>
    </div>
    <div class="tbl-wrap"><table class="adm-tbl">
      <thead><tr><th>ID</th><th>Câu hỏi</th><th>Nội dung chia sẻ</th><th>Trích ẩn danh</th><th>Thời gian</th></tr></thead>
      <tbody>${
        d.reflections.length
          ? d.reflections
              .map(
                (r) => `<tr>
              <td>#${r.id}</td>
              <td>${esc(PROMPT_MAP[r.prompt] || r.prompt)}</td>
              <td class="wrap-txt">${esc(r.text)}</td>
              <td><span class="pill-tag ${r.allow_quote ? 'ok' : ''}">${r.allow_quote ? 'Cho phép' : 'Không'}</span></td>
              <td>${esc(fmtDate(r.created_at))}</td>
            </tr>`
              )
              .join('')
          : '<tr><td colspan="5" class="adm-empty">Chưa có chia sẻ nào.</td></tr>'
      }</tbody>
    </table></div>`;
  }

  function renderFeedbackTab(d) {
    return `
    <div class="tbl-head">
      <h2>Bảng góp ý (feedback · ${d.feedback.length})</h2>
      <button class="adm-btn ghost sm" type="button" data-export="feedback">Tải CSV</button>
    </div>
    <div class="tbl-wrap"><table class="adm-tbl">
      <thead><tr><th>Điểm</th><th>Độ dễ hiểu</th><th>Phần thích nhất</th><th>Góp ý cải thiện</th><th>Cập nhật lúc</th></tr></thead>
      <tbody>${
        d.feedback.length
          ? d.feedback
              .map(
                (f) => `<tr>
              <td><b>${f.rating}/5 ★</b></td>
              <td>${esc(f.clarity || '–')}</td>
              <td>${esc(f.favorite || '–')}</td>
              <td class="wrap-txt">${esc(f.suggestion || '–')}</td>
              <td>${esc(fmtDate(f.updated_at))}</td>
            </tr>`
              )
              .join('')
          : '<tr><td colspan="5" class="adm-empty">Chưa có góp ý nào.</td></tr>'
      }</tbody>
    </table></div>`;
  }

  function renderDashboard() {
    const d = state.data;
    if (!d) return;

    const totalViews = d.postSummary.reduce((s, p) => s + p.views, 0);
    const totalLikes = d.postSummary.reduce((s, p) => s + p.likes, 0);
    const visibleCmts = d.comments.filter((c) => !c.hidden).length;
    const avgRating = d.feedback.length
      ? (d.feedback.reduce((s, f) => s + Number(f.rating || 0), 0) / d.feedback.length).toFixed(1)
      : '–';

    const tabs = [
      ['overview', 'Tổng quan & Biểu đồ'],
      ['posts', `Bài viết (${d.postSummary.length})`],
      ['comments', `Bình luận (${d.comments.length})`],
      ['votes', `Bình chọn & Hoạt động (${d.pollVotes.length})`],
      ['reflections', `Chia sẻ (${d.reflections.length})`],
      ['feedback', `Góp ý (${d.feedback.length})`],
    ];

    let tabBody = '';
    if (state.tab === 'overview') tabBody = renderOverview(d);
    else if (state.tab === 'posts') tabBody = renderPostsTab(d);
    else if (state.tab === 'comments') tabBody = renderCommentsTab(d);
    else if (state.tab === 'votes') tabBody = renderVotesTab(d);
    else if (state.tab === 'reflections') tabBody = renderReflectionsTab(d);
    else if (state.tab === 'feedback') tabBody = renderFeedbackTab(d);

    dashSec.innerHTML = `
      <div class="adm-head">
        <div>
          <span class="label gold">Thống kê trực tiếp từ Cloudflare D1</span>
          <h1>Tổng hợp dữ liệu Ngoài Khung</h1>
        </div>
        <span class="adm-meta">Cập nhật lúc: ${esc(fmtDate(d.generatedAt))}</span>
      </div>

      <div class="kpi-grid">
        <div class="kpi"><span>Tổng lượt xem</span><b>${totalViews}</b><small>Trên 5 bài đọc</small></div>
        <div class="kpi accent"><span>Tổng lượt thích</span><b>${totalLikes}</b><small>Mỗi trình duyệt 1 lượt/bài</small></div>
        <div class="kpi gold"><span>Bình luận</span><b>${visibleCmts}</b><small>${d.comments.length - visibleCmts} bình luận đang ẩn</small></div>
        <div class="kpi green"><span>Lượt bình chọn / chơi</span><b>${d.pollVotes.length}</b><small>Poll & hoạt động tương tác</small></div>
        <div class="kpi"><span>Chia sẻ & Góp ý</span><b>${d.reflections.length + d.feedback.length}</b><small>Điểm TB: ${avgRating}/5 ★</small></div>
      </div>

      <div class="adm-tabs" role="tablist">
        ${tabs
          .map(
            ([id, label]) =>
              `<button class="adm-tab" type="button" role="tab" data-tab="${id}" aria-selected="${state.tab === id}">${esc(label)}</button>`
          )
          .join('')}
      </div>

      <div>${tabBody}</div>
    `;
  }

  async function loadDashboard() {
    loginSec.hidden = true;
    dashSec.hidden = false;
    actionsEl.hidden = false;
    userEl.textContent = 'Xin chào, ' + (ssx.get(USER_KEY) || 'admin');
    dashSec.innerHTML = '<div class="adm-card">Đang tải dữ liệu từ Cloudflare D1…</div>';
    const res = await apiGet('action=admin_data');
    if (!res || !res.ok) return;
    state.data = res;
    renderDashboard();
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginErr.textContent = '';
    const username = $('#u-name').value.trim();
    const password = $('#u-pass').value;
    if (!username || !password) {
      loginErr.textContent = 'Vui lòng nhập đầy đủ tài khoản và mật khẩu.';
      return;
    }
    loginBtn.disabled = true;
    try {
      const r = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ kind: 'admin_login', username, password }),
      });
      const res = await r.json();
      if (!res.ok) {
        loginErr.textContent = 'Sai tài khoản hoặc mật khẩu.';
        return;
      }
      setSession(res.token, res.user);
      await loadDashboard();
    } catch {
      loginErr.textContent = 'Không kết nối được tới server.';
    } finally {
      loginBtn.disabled = false;
    }
  });

  dashSec.addEventListener('click', async (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      state.tab = tabBtn.dataset.tab;
      renderDashboard();
      return;
    }

    const togBtn = e.target.closest('[data-toggle-cmt]');
    if (togBtn) {
      const id = +togBtn.dataset.toggleCmt;
      const hidden = +togBtn.dataset.nextHidden;
      togBtn.disabled = true;
      const r = await apiPost({ kind: 'admin_comment_toggle', id, hidden });
      if (r && r.ok) {
        const c = state.data.comments.find((x) => x.id === id);
        if (c) c.hidden = hidden;
        renderDashboard();
      } else {
        togBtn.disabled = false;
      }
      return;
    }

    const expBtn = e.target.closest('[data-export]');
    if (expBtn && state.data) {
      const kind = expBtn.dataset.export;
      const d = state.data;
      if (kind === 'posts') {
        downloadCSV(
          'ngoai-khung-bai-viet.csv',
          ['post_id', 'title', 'views', 'likes'],
          d.postSummary.map((p) => [p.post_id, TOPIC_MAP[p.post_id] || p.post_id, p.views, p.likes])
        );
      } else if (kind === 'comments') {
        downloadCSV(
          'ngoai-khung-binh-luan.csv',
          ['id', 'post_id', 'name', 'text', 'hidden', 'created_at'],
          d.comments.map((c) => [c.id, c.post_id, c.name, c.text, c.hidden, c.created_at])
        );
      } else if (kind === 'votes') {
        downloadCSV(
          'ngoai-khung-binh-chon.csv',
          ['item', 'visitor', 'choice', 'created_at'],
          d.pollVotes.map((v) => [v.item, v.visitor, v.choice, v.created_at])
        );
      } else if (kind === 'reflections') {
        downloadCSV(
          'ngoai-khung-chia-se.csv',
          ['id', 'prompt', 'text', 'allow_quote', 'created_at'],
          d.reflections.map((r) => [r.id, r.prompt, r.text, r.allow_quote, r.created_at])
        );
      } else if (kind === 'feedback') {
        downloadCSV(
          'ngoai-khung-gop-y.csv',
          ['rating', 'clarity', 'favorite', 'suggestion', 'updated_at'],
          d.feedback.map((f) => [f.rating, f.clarity, f.favorite, f.suggestion, f.updated_at])
        );
      }
    }
  });

  $('#adm-refresh').addEventListener('click', loadDashboard);
  $('#adm-logout').addEventListener('click', () => logout(''));

  if (getToken()) {
    loadDashboard();
  }
})();
