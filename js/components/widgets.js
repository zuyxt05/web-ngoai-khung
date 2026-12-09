/* ================= KHỐI GIAO DIỆN DÙNG CHUNG ================= */
function previewNote(){ return '<p class="res-note"><span class="preview-tag">Bản xem trước</span> Kết quả chung của mọi người sẽ hiện ở đây khi trang được kết nối với nơi lưu dữ liệu. Lựa chọn của bạn chưa được gửi đi.</p>'; }
function optButtons(opts){ return opts.map((o,k)=>`<button class="opt" type="button" data-o="${k}" aria-pressed="false"><span class="k">${'abcd'[k]}</span><span>${esc(o)}</span></button>`).join(''); }
function pollBlock(id, dark){
  const p=POLLS[id];
  return `<div class="poll-card" data-poll="${id}" ${dark?'style="background:transparent;padding:0"':''}>
    <div><span class="label gold rule">${esc(p.label)}</span><h2>${esc(p.q)}</h2><p class="hint">${esc(p.hint)}</p></div>
    <div><div class="opts">${optButtons(p.opts)}</div><div class="results" hidden></div></div>
  </div>`;
}
function journeyStrip(){
  const J=[['1','Khám phá','Bắt đầu từ một câu hỏi quen thuộc.','#trang-chu','topics'],['2','Tìm hiểu','Năm chủ đề, mỗi chủ đề một câu hỏi.','#'+TOPICS[0].id,''],['3','Thử sức','Tự đọc ngôn từ quảng cáo như một thám tử.','#thu-suc',''],['4','Suy ngẫm','Bình chọn, kể chuyện của bạn, góp ý cho nhóm.','#goc-cua-ban',''],['5','Đọc thêm','Lý thuyết, dữ liệu và nguồn tham khảo.','#ve-du-an','']];
  return `<section class="section" style="padding-block:24px 8px" data-sec="hanh-trinh"><div class="wrap"><div class="journey">${J.map(j=>`<a href="${j[3]}" ${j[4]?`data-jump="${j[4]}"`:''}><span class="n">${j[0]}</span><strong>${j[1]}</strong><span>${j[2]}</span></a>`).join('')}</div></div></section>`;
}
function bars(res, labels, mine){
  if(!res || !res.total) return '<p class="res-note">Bạn là người đầu tiên trả lời câu này. Kết quả sẽ hiện khi có thêm người tham gia.</p>';
  const mineSet = new Set([].concat(mine).map(String));
  return `<div class="bars">${labels.map((lab,k)=>{ const c=res.counts[String(k)]||0, pct=Math.round(c/res.total*100); return `<div class="bar ${mineSet.has(String(k))?'mine':''}"><div class="bar-top"><span>${esc(lab)}</span><b>${pct}%</b></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div></div>`; }).join('')}</div><p class="res-n">${res.total} người đã trả lời${res.total<5?' · còn ít người, nên tỉ lệ có thể thay đổi nhiều':''}</p>`;
}
async function showResults(el, item, labels, mine){
  el.hidden=false;
  if(!LIVE){ el.innerHTML=previewNote(); return; }
  el.innerHTML='<p class="res-note">Đang tải kết quả chung…</p>';
  const all=await T.results([item]);
  el.innerHTML = all ? bars(all[item], labels, mine) : '<p class="res-note">Chưa tải được kết quả chung. Thử tải lại trang sau ít phút.</p>';
}
async function vote(item, choice){
  lsx.set('nk-vote-'+item, JSON.stringify(choice));
  T.track('vote', item, [].concat(choice).join('+'));
  return T.post('response', { item, choice });
}
function savedVote(item){ try{ return JSON.parse(lsx.get('nk-vote-'+item)); }catch(e){ return null; } }

const _actSeen = new Set();
async function loadActivityCounts(keys){
  if(!LIVE) return;
  const boxes = $$('[data-act-count]').filter(el=>!keys || keys.includes(el.dataset.actCount));
  if(!boxes.length) return;
  const items = Array.from(new Set(boxes.map(el=>el.dataset.actCount)));
  const all = await T.results(items);
  if(!all) return;
  boxes.forEach(box=>{
    const total = all[box.dataset.actCount]?.total ?? 0;
    const nEl = $('[data-act-n]', box);
    if(nEl) nEl.textContent = String(total);
  });
}
async function markActivityPlayed(actKey){
  if(!actKey || _actSeen.has(actKey)) return;
  _actSeen.add(actKey);
  if(!lsx.get('nk-act-'+actKey)){
    lsx.set('nk-act-'+actKey, '1');
    if(LIVE) await T.post('response', { item: actKey, choice: 1 });
  }
  loadActivityCounts([actKey]);
}

/* ================= BÀI: LƯỢT XEM, THÍCH, BÌNH LUẬN ================= */
const ICON = {
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5C19 15.6 12 20 12 20z"/></svg>',
  chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>'
};
function postBar(id){
  return `<div class="postbar" data-postbar="${id}">
    <span class="pb" title="Lượt xem bài này">${ICON.eye}<span data-pb="views">–</span><span class="sr">lượt xem</span></span>
    <button class="pb like" type="button" aria-pressed="false" data-like>${ICON.heart}<span data-pb="likes">–</span> Thích</button>
    <a class="pb" href="#${id}" data-to-comments>${ICON.chat}<span data-pb="comments">–</span> Bình luận</a>
    ${LIVE?'':'<span class="pb-note"><span class="preview-tag">Bản xem trước</span> Số liệu chỉ hiện ở bản web đã kết nối.</span>'}
  </div>`;
}
function commentsSection(id){
  return `<section class="section band" id="binh-luan" data-sec="binh-luan"><div class="wrap comments">
    <div>
      <span class="label gold rule">Bình luận</span>
      <h2 style="font-size:clamp(1.9rem,3.6vw,2.8rem);margin:14px 0 12px">Bạn nghĩ gì về bài này?</h2>
      <p style="color:var(--ink-2);max-width:46ch">Bình luận hiện công khai dưới bài. Bạn có thể để trống tên. Đừng ghi số điện thoại, địa chỉ hay thông tin để nhận ra ai đó.</p>
      <form class="form" data-cform style="margin-top:20px" novalidate>
        <div><label for="c-name">Tên hiển thị <span style="font-weight:400;color:var(--ink-3)">(không bắt buộc)</span></label><input type="text" id="c-name" maxlength="30" placeholder="Ẩn danh"></div>
        <div><label for="c-text">Bình luận</label><textarea id="c-text" maxlength="400" style="min-height:100px"></textarea><div class="count" data-ccount>0/400</div></div>
        <div><button class="btn" type="submit">Đăng bình luận</button></div>
        <p class="form-status" data-cstatus aria-live="polite"></p>
      </form>
    </div>
    <div><p class="pb-note" data-cempty style="margin-bottom:10px">${LIVE?'Đang tải bình luận…':'<span class="preview-tag">Bản xem trước</span> Bình luận chỉ hiện ở bản web đã kết nối.'}</p><div class="cmt-list" data-clist></div></div>
  </div></section>`;
}
function cmtHTML(c, fresh, repliesHTML, rootId){
  let when=''; try{ when=new Date(c.at).toLocaleDateString('vi-VN'); }catch(e){}
  const author=c.name||'Ẩn danh';
  const targetId=rootId||c.id;
  const replyBtn = (LIVE && targetId) ? `<div class="cmt-foot"><button type="button" class="cmt-reply-btn" data-reply-to="${targetId}" data-reply-author="${esc(author)}">Phản hồi</button></div>` : '';
  return `<article class="cmt ${fresh?'new':''} ${rootId?'is-reply':''}" data-cmt-id="${c.id||''}"><div class="cmt-top"><b>${esc(author)}</b><span>${esc(when)}</span></div><p>${esc(c.text)}</p>${replyBtn}${repliesHTML?`<div class="cmt-replies">${repliesHTML}</div>`:''}</article>`;
}
function renderCommentsList(comments, freshId){
  const roots = comments.filter(c=>!c.parent_id);
  const byParent = {};
  comments.filter(c=>c.parent_id).forEach(r=>{
    if(!byParent[r.parent_id]) byParent[r.parent_id]=[];
    byParent[r.parent_id].push(r);
  });
  return roots.map(root=>{
    const replies = (byParent[root.id]||[]).slice().sort((a,b)=>(a.id||0)-(b.id||0));
    const rHTML = replies.map(rp=>cmtHTML(rp, rp.id===freshId, '', root.id)).join('');
    return cmtHTML(root, root.id===freshId, rHTML, '');
  }).join('');
}
async function bindPost(id){
  const bar=$(`[data-postbar="${id}"]`); if(!bar) return;
  const set=(k,v)=>{ const el=$(`[data-pb="${k}"]`,bar); if(el) el.textContent=String(v); };
  const likeBtn=$('[data-like]',bar), list=$('[data-clist]'), empty=$('[data-cempty]'), form=$('[data-cform]');
  const replyBar=$('[data-reply-bar]',form), replyName=$('[data-reply-name]',form), replyCancel=$('[data-reply-cancel]',form);
  let likes=0, comments=0, liked=false, allComments=[], replyTo=null;
  const setReply=(target)=>{
    replyTo=target;
    if(replyBar){ replyBar.hidden=!target; if(target && replyName) replyName.textContent=target.name; }
  };
  if(replyCancel) replyCancel.addEventListener('click',()=>setReply(null));
  $('[data-to-comments]',bar).addEventListener('click',e=>{ e.preventDefault(); const s=document.getElementById('binh-luan'); if(s) s.scrollIntoView({behavior:'smooth',block:'start'}); });
  const tx=$('#c-text'); tx.addEventListener('input',()=>{ $('[data-ccount]').textContent=tx.value.length+'/400'; });
  list.addEventListener('click',e=>{
    const btn=e.target.closest('[data-reply-to]'); if(!btn) return;
    setReply({ id:+btn.dataset.replyTo, name:btn.dataset.replyAuthor||'Ẩn danh' });
    tx.focus({preventScroll:true});
    const rect=form.getBoundingClientRect();
    if(rect.top<70 || rect.bottom>innerHeight) form.scrollIntoView({behavior:'smooth',block:'center'});
  });
  if(LIVE){
    try{
      const r=await (await fetch(NK.ENDPOINT+(NK.ENDPOINT.indexOf('?')>=0?'&':'?')+'action=post&id='+encodeURIComponent(id)+'&visitor='+encodeURIComponent(T.vid))).json();
      if(r.ok){ likes=r.likes; comments=r.commentCount; liked=r.liked; allComments=r.comments||[]; set('views',r.views); set('likes',likes); set('comments',comments); likeBtn.setAttribute('aria-pressed',liked?'true':'false');
        list.innerHTML=renderCommentsList(allComments); empty.textContent = allComments.length ? '' : 'Chưa có bình luận nào. Bạn là người đầu tiên nhé.'; empty.hidden=!!allComments.length; }
      else empty.textContent='Chưa tải được bình luận.';
    }catch(e){ empty.textContent='Chưa tải được bình luận. Thử tải lại trang.'; }
  }
  likeBtn.addEventListener('click',async()=>{
    if(!LIVE) return;
    liked=!liked; likes+=liked?1:-1; if(likes<0) likes=0; likeBtn.setAttribute('aria-pressed',liked?'true':'false'); set('likes',likes);
    T.track('interact','thich-'+id, liked?'1':'0');
    const r=await T.post('like',{ post:id, liked });
    if(!r.ok){ liked=!liked; likes+=liked?1:-1; likeBtn.setAttribute('aria-pressed',liked?'true':'false'); set('likes',likes); }
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault(); const st=$('[data-cstatus]'); st.className='form-status';
    const text=tx.value.trim(); if(text.length<2){ st.textContent='Bạn hãy viết ít nhất vài chữ nhé.'; tx.focus(); return; }
    if(!LIVE){ st.textContent='Đây là bản xem trước nên bình luận chưa được đăng.'; return; }
    const btn=$('button[type=submit]',form); btn.disabled=true; st.textContent='Đang đăng…';
    const payload={ post:id, name:$('#c-name').value.trim(), text };
    if(replyTo && replyTo.id) payload.parent_id=replyTo.id;
    const r=await T.post('comment',payload);
    btn.disabled=false;
    if(r.ok){ T.track('interact','binh-luan-'+id,''); allComments.unshift(r.comment); list.innerHTML=renderCommentsList(allComments, r.comment.id); empty.hidden=true; comments++; set('comments',comments); tx.value=''; $('[data-ccount]').textContent='0/400'; setReply(null); st.className='form-status ok'; st.textContent='Đã đăng bình luận của bạn.'; }
    else st.textContent = r.error==='limit' ? 'Bạn đã bình luận đủ số lần cho bài này. Cảm ơn bạn!' : r.error==='rate_limited' ? 'Bạn thao tác hơi nhanh, thử lại sau một phút nhé.' : 'Chưa đăng được. Kiểm tra mạng rồi thử lại nhé.';
  });
}

function pinsHTML(prefix, hiddenFirst){
  return PINS.map((p,i)=>`<button class="pin" type="button" data-pin="${i}" data-group="${prefix}" style="left:${p.x*100}%;top:${p.y*100}%" aria-pressed="false" aria-label="Chi tiết ${i+1}: ${esc(p.t)}" ${hiddenFirst?'hidden':''}>${i+1}</button>`).join('');
}

function noticeBlock(t){
  if(t.notice==='aprons'){
    const items=[['Yakult · 2026','Ai đeo tạp dề?','Người phụ nữ, người duy nhất trong nhà'],['Knorr · 2026','Ai đeo tạp dề?','Người mẹ, tay cầm chảo'],['Panasonic · 2026','Ai đeo tạp dề?','Người phụ nữ cầm hoá đơn tiền điện'],['FPT Shop · 2026','Ai đeo tạp dề?','Người mẹ. Bố ngồi ở bàn ăn'],['Sunlight · 2025','Ai đeo tạp dề?','Cô con gái lớn, kể cả khi cả nhà cùng dọn']];
    return `<p class="widget-intro">Năm quảng cáo, năm căn bếp. Bấm vào từng thẻ để xem ai là người đeo tạp dề.</p>
    <div class="aprons">${items.map((it,i)=>`<button class="apron" type="button" data-apron="${i}" aria-pressed="false"><span class="b">${it[0]}</span><span class="q">${it[1]}</span><span class="a" hidden>${it[2]}</span></button>`).join('')}</div>
    <div class="tally"><div><strong id="ap-w">0</strong><span>tạp dề trên người phụ nữ</span></div><div><strong id="ap-m">0</strong><span>tạp dề trên người đàn ông</span></div><p class="res" id="ap-res" hidden>Năm quảng cáo, năm chiếc tạp dề. Không chiếc nào trên người đàn ông.</p></div>`;
  }
  if(t.notice==='subject'){
    const L=[
      ['Trước khi Milo đến, ','<span class="s">mẹ</span> đã <span class="v">bên con</span> từ những ngày đầu'],
      ['Trước khi Milo trao dinh dưỡng, ','<span class="s">mẹ</span> đã <span class="v">tiếp sức</span> để con vươn xa'],
      ['Trước khi Milo sát cánh, ','dù ở đâu con cũng có <span class="s">mẹ</span> <span class="v">đồng hành</span>'],
      ['Trước khi Milo cùng con chinh phục, ','chính <span class="s">mẹ</span> là người <span class="v">tiếp lửa</span> tiềm năng']
    ];
    return `<p class="widget-intro">Bốn câu trong quảng cáo Nestlé MILO (2025). Bấm vào từng câu để xem ai là người hành động.</p>
    <div class="lines">${L.map((l,i)=>`<button class="line" type="button" data-line="${i}" aria-pressed="false">${l[0]}${l[1]}</button>`).join('')}</div>
    <div class="legend"><span><i style="background:var(--wine)"></i>Người hành động</span><span><i style="background:var(--rose-soft);box-shadow:inset 0 -2px 0 var(--wine)"></i>Hành động</span></div>
    <p class="reply" id="line-res" hidden style="margin-top:20px"><span class="label wine">Bạn có nhận ra không?</span>Trong cả bốn câu, mẹ là người hành động, con là người nhận. Trong bốn câu này, không có chữ “bố”.</p>
    <div class="steps" aria-label="Bốn bước của việc nghĩ, minh hoạ bằng quảng cáo Bổ phế">
      <div><span class="label gold">Bước 1</span><h4>Nhận ra</h4><p>Cả nhà ho mãi không dứt, người vợ lo lắng.</p></div>
      <div><span class="label gold">Bước 2</span><h4>Tìm cách</h4><p>Thử nhiều cách, kể cả chanh, vẫn không khỏi.</p></div>
      <div><span class="label gold">Bước 3</span><h4>Quyết định</h4><p>Gọi bà nội, chọn sản phẩm bà mang đến.</p></div>
      <div><span class="label gold">Bước 4</span><h4>Theo dõi</h4><p>Cả nhà khỏi ho, hai người phụ nữ cùng cười.</p></div>
    </div>
    <p class="cap"><span>Bốn bước của “việc nghĩ” (Daminger, 2019), đọc qua quảng cáo <b>Bổ phế Nam Hà</b> (2024)</span></p>`;
  }
  if(t.notice==='words'){
    const W=[
      ['nàng công chúa','MaxKleen','được nâng niu','Nhưng công chúa này “bận luôn tay” và “vẫn không xong hết việc”.'],
      ['gồng vai','VIM','thừa nhận sự vất vả','Vai vẫn phải gồng, chỉ là gồng nhẹ hơn.'],
      ['mẹ hiền, dâu ngoan','VIM','một lời khen','Một tiêu chuẩn cần đạt cho tròn vai.'],
      ['hiền lương, thục đức','VIM','nét đẹp truyền thống','Chuẩn mực chỉ đặt ra cho phụ nữ.'],
      ['tay trọn yêu thương','MaxKleen','tình cảm gia đình','Việc nhà được gọi là yêu thương, nên rất khó kêu mệt.'],
      ['mẹ chọn năng động','OMO','tự do lựa chọn','Bận rộn được kể như lựa chọn của chính mẹ.'],
      ['mẹ vẫn hết mình','OMO','sự khâm phục','Mệt cũng không được dừng.'],
      ['xả sạch vai','VIM','được nghỉ ngơi','Áp lực được “xả”, còn công việc thì giữ nguyên.']
    ];
    return `<div class="vai"><span class="w">vai</span><dl><div><dt>Nghĩa 1: vai diễn</dt><dd>“Nhập vai” mẹ hiền, dâu ngoan, như một nhân vật có kịch bản viết sẵn.</dd></div><div><dt>Nghĩa 2: bờ vai</dt><dd>“Gồng vai”, nơi gánh nặng đè lên. VIM dùng cả hai nghĩa trong cùng một chữ.</dd></div></dl></div>
    <p class="widget-intro">Lời khen, đọc chậm lại. Bấm vào thẻ để lật xem mỗi cụm từ có thể ngầm nói gì.</p>
    <div class="cards">${W.map((w,i)=>`<button class="flip" type="button" data-flip="${i}" aria-pressed="false" aria-label="Lật thẻ: ${esc(w[0])}"><div class="flip-in"><div class="face"><small>${w[1]}</small><span class="ph-w">“${w[0]}”</span><span class="sounds">Nghe như: <b>${w[2]}</b></span><span class="turn">Lật thẻ ↻</span></div><div class="face back"><small>Có thể ngầm nói</small><span class="means">${w[3]}</span><span class="turn">Lật lại ↻</span></div></div></button>`).join('')}</div>`;
  }
  if(t.notice==='hotspot'){
    return `<div class="split">
      <div><div class="frame"><div class="hot shot" id="t4-hot"><span class="tag">TVC · FPT Shop · 2026</span><img src="img/fpt-1.jpg" alt="Cảnh 1 quảng cáo FPT Shop">${pinsHTML('t4', false)}</div></div>
      <p class="cap"><span>Bấm vào năm điểm trên ảnh</span><span id="t4-count">0/5 chi tiết</span></p></div>
      <div><ol class="notes" id="t4-notes">${PINS.map((p,i)=>`<li data-note="${i}"><b>${i+1}</b><span><strong style="font-weight:600;color:inherit">${p.t}.</strong> <span class="nd" hidden>${p.d}</span><span class="nh">Chưa mở</span></span></li>`).join('')}</ol></div>
    </div>
    <div class="split" style="margin-top:48px;align-items:center">
      <div class="frame">${shot('img/fpt-3.jpg','TVC · FPT Shop · 2026 · cảnh cuối')}</div>
      <div class="prose"><span class="label wine">Và cảnh cuối</span><p style="margin-top:10px;font-family:var(--serif);font-size:1.4rem;line-height:1.3">Mẹ rửa bát một mình. Máy quay đặt sau lưng, ta không thấy mặt cô.</p><p style="margin-top:14px;color:var(--ink-2)">Màu gần như xám hẳn, trái với hai cảnh ấm áp trước đó. Cảnh này không có lời thoại. Quảng cáo có vẻ nhìn thấy gánh nặng, nhưng chỉ cho thấy nó ở khoảnh khắc không ai nhìn.</p></div>
    </div>`;
  }
  if(t.notice==='slider'){
    return `<div class="split">
      <div>
        <div class="frame"><div class="slider" id="sl" style="--x:50%"><img src="img/sun-1.jpg" alt="Ngày ấy: bé gái cọ nồi cạnh mẹ, cảnh màu nâu cũ"><img class="after" src="img/sun-2.jpg" alt="Bây giờ: cô gái đeo tạp dề trong căn bếp hiện đại"><span class="bar"></span><span class="lab l">Ngày ấy</span><span class="lab r">Bây giờ</span></div></div>
        <label class="label" for="sl-range" style="display:block;margin-top:14px">Kéo để so sánh</label>
        <input class="range" id="sl-range" type="range" min="0" max="100" value="50">
      </div>
      <div class="prose"><span class="label wine">Ngày ấy, bây giờ</span><p style="margin-top:10px;font-family:var(--serif);font-size:1.4rem;line-height:1.3">Bé gái cọ nồi cạnh mẹ. Nhiều năm sau, cô là người đeo tạp dề.</p><p style="margin-top:14px;color:var(--ink-2)">Căn bếp đã hiện đại hơn, máy móc nhiều hơn. Người đứng ở vị trí trung tâm thì vẫn theo cùng một dòng: bà, mẹ, con gái.</p></div>
    </div>
    <div class="split" style="margin-top:56px">
      <div><div class="frame"><div class="find" id="find"><img src="img/sun-4.jpg" alt="Cả nhà cùng dọn dẹp trong quảng cáo Sunlight. Hãy tìm người đeo tạp dề."></div></div></div>
      <div><span class="label wine">Thử tìm</span><h3 style="font-size:1.8rem;margin:10px 0">Cả nhà cùng dọn. Ai đang đeo tạp dề?</h3><p style="color:var(--ink-2)">Bấm vào người bạn nghĩ đang đeo tạp dề trong cảnh này.</p><p class="find-status" id="find-status" aria-live="polite"></p><button class="small-btn" type="button" id="find-hint">Xem đáp án</button></div>
    </div>`;
  }
  return '';
}

function figHTML(items){
  return `<div class="figs figs-${Math.min(items.length,4)}">${items.map(f=>`<figure class="fig"><button type="button" class="fig-btn" data-zoom="${f[0]}" data-cap="${esc(f[1])}" aria-label="Phóng to: ${esc(f[1])}"><img src="${f[0]}" alt="${esc(f[1])}" loading="lazy"></button><figcaption>${esc(f[1])}</figcaption></figure>`).join('')}</div>`;
}
function blockHTML(b){
  if(b[0]==='p') return `<p>${esc(b[1])}</p>`;
  if(b[0]==='h') return `<h4 class="subh">${esc(b[1])}</h4>`;
  if(b[0]==='ev') return `<aside class="ev"><span class="ev-l">Nghiên cứu nói gì</span><p>${esc(b[1])}</p></aside>`;
  if(b[0]==='fig') return figHTML(b[1]);
  return '';
}
function activityHTML(t){
  return `<section class="act-in" data-sec="hoat-dong" id="hoat-dong"><div class="act-in-head"><div class="act-top"><span class="label act-l">Hoạt động · Dừng lại một chút</span><span class="act-players" data-act-count="act-${t.notice}" ${LIVE?'':'hidden'}><b data-act-n>–</b> người đã chơi</span></div><h3>${NOTICE_TITLE[t.notice]}</h3><p>Một hoạt động nhỏ trước khi đọc tiếp. Không có điểm, không có đáp án sai.</p></div>${noticeBlock(t)}</section>`;
}
function discussHTML(t){
  const d=t.discuss, hasSt=d.starters&&d.starters.length;
  return `<section class="section band-soft talk-sec" id="binh-luan" data-sec="binh-luan"><div class="wrap talk">
  <div class="talk-card">
    <span class="label">Câu hỏi suy ngẫm · Bình luận</span>
    <h2>${esc(d.title)}</h2>
    ${d.intro?`<p class="talk-intro">${esc(d.intro)}</p>`:''}
    ${d.items&&d.items.length?`<ul class="dq">${d.items.map(q=>`<li>${esc(q)}</li>`).join('')}</ul>`:''}
    ${d.outro?`<p class="talk-intro">${esc(d.outro)}</p>`:''}
    ${hasSt?`<p class="dh">${esc(d.hint||'Chọn một cách bắt đầu, rồi viết tiếp ngay bên dưới:')}</p><div class="starters" role="group" aria-label="Chọn một cách bắt đầu">${d.starters.map(s=>`<button type="button" class="starter" data-starter="${esc(s)}" aria-pressed="false">${esc(s)}</button>`).join('')}</div>`:''}
    <form class="talk-form" data-cform novalidate>
      <div class="reply-banner" data-reply-bar hidden><span>Đang phản hồi <b data-reply-name></b></span><button type="button" data-reply-cancel>Hủy</button></div>
      <label for="c-text" class="sr">Bình luận của bạn</label>
      <textarea id="c-text" maxlength="400" rows="3" placeholder="${hasSt?'Bấm một câu ở trên, hoặc tự viết suy nghĩ của bạn…':'Viết suy nghĩ của bạn…'}"></textarea>
      <div class="talk-row">
        <label for="c-name" class="sr">Tên hiển thị (không bắt buộc)</label>
        <input type="text" id="c-name" maxlength="30" placeholder="Tên của bạn (để trống = Ẩn danh)">
        <span class="count" data-ccount>0/400</span>
        <button class="btn" type="submit">Đăng</button>
      </div>
      <p class="form-status" data-cstatus aria-live="polite"></p>
      <p class="talk-note">Bình luận hiện công khai dưới bài. Đừng ghi số điện thoại, địa chỉ hay thông tin để nhận ra ai đó.</p>
    </form>
  </div>
  <div class="talk-list">
    <span class="label gold rule">Mọi người đã nói</span>
    <p class="pb-note" data-cempty style="margin:12px 0 10px">${LIVE?'Đang tải bình luận…':'<span class="preview-tag">Bản xem trước</span> Bình luận chỉ hiện ở bản web đã kết nối.'}</p>
    <div class="cmt-list" data-clist></div>
  </div>
</div></section>`;
}