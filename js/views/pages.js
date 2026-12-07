/* ================= VIEWS ================= */

function progressSteps(curId){
  return `<ol class="steps5" aria-label="Tiến trình 5 bài">${TOPICS.map(t=>{ const s=statusOf(t); return `<li class="${s} ${t.id===curId?'cur':''}"><a href="#${t.id}" aria-label="Bài ${t.n}: ${esc(t.short)} (${STATUS_TXT[s]})${t.id===curId?', đang xem':''}"><span>${t.n}</span></a></li>`; }).join('')}</ol>`;
}

function journeyMap(){
  const n=doneCount();
  return `<section class="series" id="hanh-trinh" data-sec="hanh-trinh"><div class="wrap">
  <div class="series-head">
    <span class="kick">Nội dung chính · chuỗi 5 bài</span>
    <h2>Năm bài đọc<span>một khung hình quen.</span></h2>
    <div><p>Mỗi bài mở rộng khung nhìn thêm một chút. Đọc theo thứ tự sẽ dễ theo nhất, nhưng bài nào cũng đọc riêng được.</p>
    <p class="series-meter" aria-live="polite"><b>${n}</b> / 5 bài đã đọc</p></div>
  </div>
  <ol class="idx">${TOPICS.map((t,i)=>{ const s=statusOf(t); return `<li class="idx-item entry e${t.n} ${s}">
    <a href="#${t.id}" class="entry-a">
      <span class="entry-img"><img src="${t.hero.img}" alt="" loading="lazy"><span class="entry-cap">${esc(t.hero.cap)}</span></span>
      <span class="entry-txt">
        <span class="entry-n" aria-hidden="true">0${t.n}</span>
        <span class="entry-bridge">Bài ${t.n} · ${BRIDGE[i]}</span>
        <span class="entry-t">${esc(t.title)}</span>
        ${t.sub?`<span class="entry-sub">${esc(t.sub)}</span>`:''}
        <span class="entry-q">${esc(t.q)}</span>
        ${t.card?`<span class="entry-intro">${esc(t.card)}</span>`:''}
        <span class="entry-go">Đọc bài ${t.n} →</span>
        <span class="entry-stats" data-entry-stats="${t.id}" aria-label="Thống kê bài ${t.n}">
          <span title="Lượt xem">${ICON.eye}<b data-es="views">–</b></span>
          <span title="Lượt thích">${ICON.heart}<b data-es="likes">–</b></span>
          <span title="Bình luận">${ICON.chat}<b data-es="comments">–</b></span>
        </span>
        <span class="entry-meta">${t.quick} phút đọc · <span class="st st-${s}">${STATUS_TXT[s]}</span></span>
      </span>
    </a></li>`; }).join('')}
  </ol>
  <p class="idx-after">Sau 5 bài: <a href="#ket-thuc">Kết thúc hành trình →</a> <span>nhìn lại cả năm bài và mang theo năm câu hỏi.</span></p>
</div></section>`;
}

function home(){
  const n=doneCount(), nx=nextUnread();
  const cta = nx ? `<a class="cta" href="#${nx.id}">${n?`Đọc tiếp bài ${nx.n}`:'Bắt đầu khám phá'} ${arrow}</a>` : `<a class="cta" href="#ket-thuc">Xem phần kết ${arrow}</a>`;
  const vfc='<span class="vfc" aria-hidden="true"><b></b><b></b><b></b><b></b></span>';
  return `
<section class="cover" data-sec="mo-dau"><div class="wrap">
  <div class="cover-mast"><span>Số 01</span><span>Quảng cáo gia đình Việt Nam · 2022–2026</span><span>5 bài đọc</span></div>
  <h1 class="cover-logo hero3-logo" aria-label="Ngoài Khung"><span class="o">Ngoài</span><span class="k">KHUNG</span></h1>
  <div class="cover-grid hero3-cta-wrap">
    <div class="cover-text">
      <p class="cover-h">Trong khung hình là một tổ ấm. <em>Ngoài khung hình</em> là ai đang giữ lửa?</p>
      <p class="cover-sub">Ai đứng bếp, ai lo cho cả nhà, ai được khen “đảm đang”? Năm bài đọc ngắn cùng bạn nhìn lại những khung hình quảng cáo quen thuộc.</p>
      <div class="hero3-cta">${cta}</div>
      <p class="hero3-meta">5 bài · khoảng ${TOPICS.reduce((a,t)=>a+t.quick,0)} phút nếu đọc nhanh</p>
    </div>
    <div class="cover-art" aria-hidden="true">
      <figure class="ca-main"><img src="img/cp/42.jpg" alt="">${vfc}</figure>
      <figure class="ca-2"><img src="img/cp/17.jpg" alt=""></figure>
      <figure class="ca-3"><img src="img/cp/44.jpg" alt=""></figure>
      <blockquote class="ca-q">“Chà có mà tới già”<cite>Sunlight, 2026</cite></blockquote>
    </div>
  </div>
</div></section>

${journeyMap()}

<section class="section opt-sec" data-sec="khoi-dong"><div class="wrap">
  <div class="opt-grid">
    <div class="opt-head"><span class="kick">Tùy chọn · không bắt buộc</span><h2>Muốn khởi động trước khi đọc?</h2><p>Những hoạt động nhỏ này giúp bạn nhìn quảng cáo kỹ hơn. Bạn có thể làm trước, sau, hoặc bỏ qua.</p>
    <div class="opt-links">
      <a href="#thu-suc" data-jump-act="act-swipe"><i>01</i><b>Trò chơi: Vẫn vậy hay đã khác?</b><span>Quẹt thẻ trong 45 giây. Vài cảnh sẽ đánh lừa bạn.</span></a>
      <a href="#thu-suc" data-jump-act="act-director"><i>02</i><b>Trò chơi: Phòng đạo diễn</b><span>Tự dựng một cảnh quảng cáo rồi so với quảng cáo thật.</span></a>
      <a href="#thu-suc" data-jump-act="act-det"><i>03</i><b>Thám tử ngôn từ</b><span>Một câu quảng cáo ngầm nói điều gì?</span></a>
      <a href="#thu-suc" data-jump-act="act-tot"><i>04</i><b>Cách nói nào?</b><span>So sánh hai cách diễn đạt cùng một ý.</span></a>
    </div></div>
    ${pollBlock('poll-truoc')}
  </div>
</div></section>

<section aria-label="Những câu quen tai" data-sec="cau-quen-tai" class="quotes-sec"><div class="wrap">
  <div class="qs-head"><span class="kick">Những câu quen tai</span><h2>Bạn đã nghe những câu này chưa?</h2><p>Lời thoại, lời hát có thật trong các quảng cáo của năm bài đọc.</p></div>
  <div class="quotes-wrap">
    <div class="quotes">${QUOTES.map(q=>`<figure><blockquote>${esc(q[0])}</blockquote><figcaption>${esc(q[1])}</figcaption><a class="qlink" href="#${q[2]}">Đọc bài ${TOPICS.find(t=>t.id===q[2]).n} →</a></figure>`).join('')}</div>
    <p class="quote-hint">Vuốt ngang để xem thêm →</p>
  </div>
</div></section>`;
}

function topic(t){
  const i=TOPICS.indexOf(t), prev=TOPICS[i-1], next=TOPICS[i+1];
  const body = t.sections.map((s,k)=>{
    const shown = new Set(s.show.map(f=>f[0]));
    const full = s.blocks.map(b=> b[0]==='fig' ? (b[1].filter(f=>!shown.has(f[0])).length ? blockHTML(['fig', b[1].filter(f=>!shown.has(f[0]))]) : '') : blockHTML(b)).join('');
    return `
    <section class="art-sec v${(k+t.n)%3}" id="muc-${k+1}" data-sec="muc-${k+1}">
      <h2 class="art-h"><span>0${k+1}</span>${esc(s.h)}</h2>
      <p class="key"><span class="key-l">Ý chính</span>${esc(s.key)}</p>
      ${s.show.length?figHTML(s.show):''}
      <details class="more" data-more="${t.id}-${k+1}"><summary><span class="more-open">Đọc phân tích đầy đủ</span><span class="more-close">Thu gọn phân tích</span><small>khoảng ${Math.max(1,Math.round(s.words/200))} phút</small></summary><div class="more-body">${full}</div></details>
    </section>
    ${k===t.act_after?activityHTML(t):''}`; }).join('');
  const toc = t.sections.map((s,k)=>`<li><button type="button" data-toc="muc-${k+1}">${esc(s.h)}</button></li>`).join('')
    + `<li><button type="button" data-toc="hoat-dong">Hoạt động: ${NOTICE_TITLE[t.notice]}</button></li>`
    + `<li><button type="button" data-toc="tom-lai">Tóm lại</button></li>`;
  const nextBlock = next
    ? `<a class="next-card" href="#${next.id}"><span class="label">Bài tiếp theo · ${next.n}/5</span><strong>${esc(next.short)}</strong><span class="next-q">${esc(next.q)}</span><span class="next-go">Đọc bài ${next.n} ${arrow}</span></a>`
    : `<a class="next-card fin" href="#ket-thuc"><span class="label">Bạn đã đến bài cuối</span><strong>Kết thúc hành trình</strong><span class="next-q">Nhìn lại cả năm bài, trả lời lại câu hỏi lúc đầu, và mang theo năm câu hỏi cho lần xem quảng cáo tới.</span><span class="next-go">Đi tới phần kết ${arrow}</span></a>`;
  const famTasks = ['Đứng bếp nấu cơm','Dọn dẹp, rửa bát','Bày mâm ngũ quả','Lo sắm sửa, nhắc lịch'];
  const introSide = t.id==='dan-ong-o-dau' ? `
    <aside class="intro-act" id="t4-family" aria-label="Hoạt động nhanh về phân công việc nhà">
      <div class="act-top"><span class="label act-l">Hoạt động nhanh · Gia đình</span><span class="act-players" data-act-count="act-t4-family" ${LIVE?'':'hidden'}><b data-act-n>–</b> người đã chơi</span></div>
      <h3>Ở nhà bạn, việc này thường do ai làm?</h3>
      <p class="intro-act-sub">Thử chọn nhanh trước khi đọc xem quảng cáo chia vai thế nào.</p>
      <div class="fam-rows">${famTasks.map((task,idx)=>`
        <div class="fam-row" data-fam-row="${idx}">
          <span>${esc(task)}</span>
          <div class="fam-btns">${['Mẹ','Bố','Cùng làm'].map((who,k)=>`<button type="button" data-who="${k}" aria-pressed="false">${who}</button>`).join('')}</div>
        </div>`).join('')}
      </div>
      <div class="intro-act-res" data-fam-res hidden></div>
    </aside>` : '';
  return `
<section class="t-hero t3 opening ${t.n%2?'img-r':'img-l'}"><div class="wrap">
  <div class="t3-top">
    <div class="crumbs"><a href="#trang-chu">Trang chủ</a><span class="label">/</span><a href="#trang-chu" data-jump="hanh-trinh">5 bài đọc</a></div>
    ${progressSteps(t.id)}
  </div>
  <div class="t-grid">
    <div class="t-title"><span class="op-n" aria-hidden="true">0${t.n}</span><span class="label t-kicker">Bài ${t.n} / 5</span><h1>${esc(t.title)}${t.sub?`<small>${esc(t.sub)}</small>`:''}</h1>
      <p class="t3-meta">${t.quick} phút đọc nhanh · ${t.mins} phút nếu đọc đầy đủ · 1 hoạt động</p></div>
    <div class="t-media"><figure class="op-fig"><img src="${t.hero.img}" alt="">${'<span class="vfc" aria-hidden="true"><b></b><b></b><b></b><b></b></span>'}</figure><p class="cap"><span>${esc(t.hero.cap)}</span></p></div>
  </div>
</div></section>

<section class="intro3"><div class="wrap ${introSide?'intro3-grid':''}">
  <div>
    <p class="lede3">${esc(t.lede)}</p>
    <div class="ask"><span class="label">Trước khi đọc, thử nghĩ</span><p>${esc(t.ask)}</p></div>
    ${postBar(t.id)}
  </div>
  ${introSide}
</div></section>

<section class="section art-wrap" style="padding-top:clamp(32px,5vw,56px)"><div class="wrap art-grid">
  <aside class="art-side">
    <nav class="toc" aria-label="Trong bài này"><button type="button" class="toc-btn" aria-expanded="false" data-toc-toggle><span class="label">Trong bài này</span><span class="toc-n">${t.sections.length} phần</span></button><ol>${toc}</ol></nav>
    <figure class="pull3"><blockquote>${esc(t.pull.q)}</blockquote><figcaption><b>${esc(t.pull.src)}</b>. ${esc(t.pull.note)}</figcaption></figure>
  </aside>
  <article class="art">
    ${body}
    <section class="tomlai" id="tom-lai" data-sec="tom-lai">
      <span class="label gold">Tóm lại</span>
      <p class="tl-main">${esc(t.tl)}</p>
      ${(t.conclusion.length||t.conclusion_q)?`<details class="more" data-more="${t.id}-ket"><summary><span class="more-open">Đọc phần kết đầy đủ</span><span class="more-close">Thu gọn</span></summary><div class="more-body">
        ${t.conclusion_h?`<h4 class="subh">${esc(t.conclusion_h)}</h4>`:''}
        ${t.conclusion_q?`<p class="tl-q">${esc(t.conclusion_q)}</p>`:''}
        ${t.conclusion.map(p=>`<p>${esc(p)}</p>`).join('')}</div></details>`:''}
    </section>
  </article>
</div></section>

<section class="section band-soft think-sec" data-sec="ban-nghi-sao"><div class="wrap">
  <p class="zone-h">Đến lượt bạn</p>
  <div class="think">
    <div><span class="label">Bạn nghĩ sao?</span><h2 style="margin-top:14px">${esc(t.think.q)}</h2><p class="think-sub">Chọn một ý để xem một cách nghĩ tiếp, và xem người khác đã chọn gì.</p></div>
    <div>
      <div class="opts" data-think="${t.id}">${t.think.opts.map((o,k)=>`<button class="opt" type="button" data-o="${k}" aria-pressed="false"><span class="k">${'abc'[k]}</span><span>${esc(o[0])}</span></button>`).join('')}</div>
      <div class="reply" data-think-reply="${t.id}" hidden></div><div class="results" data-think-res="${t.id}" hidden></div>
    </div>
  </div>
</div></section>

${discussHTML(t)}

<section class="section" style="padding-block:40px 24px"><div class="wrap">
  <details class="deep"><summary><span><span class="label gold">Dành cho ai muốn đi sâu</span><h3 style="margin-top:6px">Từ khoá, tài liệu tham khảo và quảng cáo</h3></span><span class="pm" aria-hidden="true">+</span></summary>
    <div class="deep-body">
      <div><span class="label" style="display:block;margin-bottom:12px">Giải thích từ khoá</span><dl class="concepts">${t.concepts.map(c=>`<div><dt>${esc(c[0])}</dt><dd>${esc(c[1])}</dd></div>`).join('')}</dl></div>
      <div><span class="label" style="display:block;margin-bottom:12px">Tài liệu tham khảo</span><ol class="refs">${t.refs.map(r=>`<li>${linkify(r)}</li>`).join('')}</ol>
      ${t.tvcs.length?`<span class="label" style="display:block;margin:22px 0 12px">Quảng cáo (TVC)</span><ol class="refs">${t.tvcs.map(v=>`<li>${esc(v[0].replace(/https?:\/\/\S+$/,'').trim())} <a href="${v[1]}" target="_blank" rel="noopener">Xem trên YouTube ↗</a></li>`).join('')}</ol>`:''}</div>
    </div>
  </details>
</div></section>

<section class="section next-sec" data-sec="buoc-tiep"><div class="wrap">
  <div class="endnav" id="end-${t.id}">
    <p class="endnav-done"><span class="tick" aria-hidden="true">✓</span> Bạn đã đọc xong bài ${t.n} · Đã đọc <b data-donecount>${doneCount()}</b>/5 bài</p>
    ${nextBlock}
    <nav class="pager3" aria-label="Bài trước và mục lục">
      ${prev?`<a href="#${prev.id}">← Bài ${prev.n}: ${esc(prev.short)}</a>`:`<a href="#trang-chu">← Trang chủ</a>`}
      <a href="#trang-chu" data-jump="hanh-trinh">Xem cả 5 bài</a>
    </nav>
  </div>
</div></section>`;
}

function finish(){
  const n=doneCount();
  return `
<section class="t-hero t3"><div class="wrap">
  <div class="crumbs"><a href="#trang-chu">Trang chủ</a><span class="label">/</span><span class="label gold">Kết thúc hành trình</span></div>
  <div class="fin-hero">
    <div><h1>${n===5?'Bạn đã đi hết năm bài.':'Phần kết của hành trình'}</h1>
    <p class="lede">${n===5?'Cảm ơn bạn đã đọc đến đây. ':`Bạn đã đọc ${n}/5 bài. Bạn vẫn có thể đọc phần kết, rồi quay lại những bài còn thiếu. `}Năm bài, năm cách nhìn lại cùng một câu chuyện quen thuộc: ai đang giữ tổ ấm trong quảng cáo, và vì sao.</p></div>
    ${progressSteps('')}
  </div>
</div></section>

<section class="section band" style="padding-top:clamp(40px,6vw,72px)" data-sec="nhin-lai"><div class="wrap">
  <div class="sec-head"><span class="label gold rule">Nhìn lại</span><h2>Năm điều nhóm đã thấy</h2></div>
  <ol class="recap">${TOPICS.map(t=>`<li class="${statusOf(t)}"><a href="#${t.id}"><span class="rn">${t.n}</span><span><b>${esc(t.short)}</b>${esc(t.recap)}</span><span class="st st-${statusOf(t)}">${STATUS_TXT[statusOf(t)]}</span></a></li>`).join('')}</ol>
  <blockquote class="fin-quote">“${esc(TOPICS[4].closing_quote)}”<cite>Bài 5, Bình mới, rượu cũ</cite></blockquote>
</div></section>

<section class="section" data-sec="binh-chon-cuoi"><div class="wrap two">
  ${pollBlock('poll-sau')}
  ${pollBlock('poll-nhin-khac')}
</div></section>

<section class="section band-soft" data-sec="mang-theo"><div class="wrap two" style="align-items:start">
  <div><span class="label gold rule">Mang theo</span><h2 class="h2b">Năm câu hỏi cho lần xem quảng cáo tới</h2>
  <p style="color:var(--ink-2);max-width:46ch;margin-top:12px">Lần tới, khi một quảng cáo gia đình hiện lên, thử hỏi một trong năm câu này. Đánh dấu câu bạn muốn nhớ.</p></div>
  <ul class="carry" id="carry">${[
    ['Ai đang làm việc nhà trong khung hình?',1],
    ['Ai là người lo, nhớ và chọn cho cả nhà?',2],
    ['Lời khen nào đang đi kèm một gánh nặng?',3],
    ['Người đàn ông đang làm gì, hay chỉ đứng nhìn?',4],
    ['Thói quen này được ai truyền lại, cho ai?',5]].map((c,k)=>`<li><button type="button" data-carry="${k}" aria-pressed="false"><span class="box" aria-hidden="true"></span><span>${c[0]}</span><small>Bài ${c[1]}</small></button></li>`).join('')}</ul>
</div></section>

<section class="section" data-sec="cau-hoi-mo"><div class="wrap">
  <div class="startband">
    <div><h2>Lần tới, bạn sẽ <em>nhìn thấy</em> điều gì?</h2>
    <p>Một quảng cáo vẫn là một quảng cáo. Nhưng giờ bạn biết nhìn ra ngoài khung hình. Kể cho nhóm nghe một cảnh bạn từng xem, hoặc góp ý để trang tốt hơn.</p></div>
    <div class="fin-links">
      <a class="cta" href="#goc-cua-ban">Chia sẻ và góp ý ${arrow}</a>
      <a class="ghost" href="#thu-suc" style="margin-left:0">Thử sức với 3 hoạt động</a>
      <a class="ghost" href="#ve-du-an" style="margin-left:0">Về dự án và tài liệu tham khảo</a>
    </div>
  </div>
</div></section>`;
}

function about(){
  const all = Array.from(new Set([].concat(...TOPICS.map(t=>t.refs)))).sort((a,b)=>a.localeCompare(b,'vi'));
  return `
<section class="t-hero"><div class="wrap">
  <div class="crumbs"><a href="#trang-chu">Trang chủ</a><span class="label">/</span><span class="label gold">Về dự án</span></div>
  <div class="t-grid"><div class="t-title" style="grid-column:1/-1"><h1>Vì sao lại nhìn ra <em style="color:var(--wine)">ngoài khung?</em></h1>
  <p class="lede">Mỗi quảng cáo là một khung hình được chọn kỹ: ai đứng giữa, ai đứng bên lề, ai nói, ai im lặng. Ngoài Khung mời bạn bước lùi một bước khỏi khung hình ấy để thấy những gì được đặt vào và những gì bị để ra ngoài.</p></div></div>
</div></section>

<section class="section band" style="padding-top:clamp(48px,6vw,80px)"><div class="wrap about-grid">
  <div>
    <span class="label gold rule">Dự án</span>
    <div class="prose" style="margin-top:18px">
      <p>Ngoài Khung là dự án sáng tạo của môn Media Linguistics (ENG3122), Trường Đại học Ngoại ngữ, ĐHQG Hà Nội. Nhóm xem 18 quảng cáo video cho sản phẩm gia đình phát hành từ 2022 đến 2026, gồm đồ ăn uống, chăm sóc nhà cửa, đồ gia dụng, sức khoẻ và chăm con, kể cả quảng cáo Tết.</p>
      <p>Trang web dành cho người xem bình thường, đặc biệt là người trẻ. Bạn không cần biết gì về ngôn ngữ học để đọc. Mục tiêu không phải chê một thương hiệu nào, mà là giúp mỗi người nhìn quảng cáo kỹ hơn một chút.</p>
    </div>
  </div>
  <div>
    <span class="label gold rule">Cách nhóm làm</span>
    <div class="steps3">
      <div><span class="label">Bước một</span><h4>Mô tả</h4><p>Ghi lại lời thoại, lời hát và những gì có trong khung hình.</p></div>
      <div><span class="label">Bước hai</span><h4>Diễn giải</h4><p>Hỏi cách nói và cách quay đó khiến ta hiểu nhân vật thế nào.</p></div>
      <div><span class="label">Bước ba</span><h4>Giải thích</h4><p>Nối cách hiểu ấy với những quan niệm về giới trong xã hội.</p></div>
    </div>
    <p class="cap"><span>Dựa trên mô hình ba chiều của Fairclough và ngữ pháp hình ảnh của Kress và van Leeuwen.</span></p>
  </div>
</div></section>

<section class="section"><div class="wrap">
  <div class="sec-head"><span class="label gold rule">Nhóm thực hiện</span><h2>Bốn người, một câu hỏi chung</h2><p>Giảng viên hướng dẫn: Nguyễn Thị Thùy Linh.</p></div>
  <div class="team">${[['Hiền','Bài 4 và 5'],['Ngân','Bài 2 và 3'],['My','Bài 1'],['Quỳnh','[Vai trò: nhóm điền]']].map(m=>`<div class="member"><strong>${m[0]}</strong><span>${m[1]}</span></div>`).join('')}</div>
</div></section>

<section class="section band" id="corpus"><div class="wrap">
  <div class="sec-head"><span class="label gold rule">Dữ liệu</span><h2>18 quảng cáo nhóm đã xem</h2></div>
  <div class="corpus-wrap"><table class="corpus"><thead><tr><th>#</th><th>Thương hiệu</th><th>Quảng cáo</th><th>Năm</th><th>Video</th></tr></thead><tbody>
  ${CORPUS.map((c,i)=>`<tr><td>${String(i+1).padStart(2,'0')}</td><td>${esc(c[0])}</td><td>${esc(c[1])}</td><td>${c[2]}</td><td>${c[3]?`<a href="${c[3]}" target="_blank" rel="noopener">YouTube ↗</a>`:'<span style="color:var(--ink-3)">Bổ sung</span>'}</td></tr>`).join('')}
  </tbody></table></div>
</div></section>

${privacySection()}
<section class="section" id="refs"><div class="wrap">
  <div class="sec-head"><span class="label gold rule">Tài liệu tham khảo</span><h2>Nguồn của năm bài đọc</h2></div>
  <ol class="refs" style="max-width:80ch;font-size:.95rem">${all.map(r=>`<li>${linkify(r)}</li>`).join('')}</ol>
</div></section>`;
}

/* ================= TRANG “THỬ SỨC” ================= */
function thuSuc(){
  return `
<section class="t-hero"><div class="wrap">
  <div class="crumbs"><a href="#trang-chu">Trang chủ</a><span class="label">/</span><span class="label gold">Hoạt động · Thử sức</span></div>
  <div class="t-grid"><div class="t-title" style="grid-column:1/-1"><h1>Thử đọc quảng cáo như một thám tử</h1>
  <p class="lede">Hai trò chơi và hai hoạt động ngắn, không bắt buộc, dùng được cả trước và sau khi đọc năm bài. Không có điểm, không ai chấm bạn. Mỗi hoạt động cho bạn xem cách nhóm đọc và cách những người khác đã trả lời.</p>
  <nav class="act-nav" aria-label="Các hoạt động"><a href="#thu-suc" data-jump-act="act-swipe" class="hot-link">🎮 Vẫn vậy hay đã khác?</a><a href="#thu-suc" data-jump-act="act-director" class="hot-link">🎬 Phòng đạo diễn</a><a href="#thu-suc" data-jump-act="act-det">Thám tử ngôn từ</a><a href="#thu-suc" data-jump-act="act-tot">Cách nói nào?</a></nav></div></div>
</div></section>
${gamesHTML()}
<section class="section band act" id="act-det" data-sec="tham-tu"><div class="wrap">
  <div class="act-head"><span class="pill">Hoạt động 1</span><h2>Thám tử ngôn từ</h2></div>
  <p class="act-why">Một câu quảng cáo có thể nói nhiều hơn những gì nó viết ra. Chọn những điều bạn thấy câu này ngầm nói, rồi xem cách nhóm đọc.</p>
  ${DET.map(d=>`<article class="det" data-det="${d.id}">
    <div><span class="label wine">Câu quảng cáo</span><blockquote style="margin-top:10px">“${esc(d.quote)}”</blockquote><p class="src">${esc(d.src)}</p></div>
    <div>
      <h3>Câu này có thể ngầm nói điều gì? <span style="font-weight:400;color:var(--ink-2)">(chọn một hoặc nhiều)</span></h3>
      <div class="chk" data-multi>${d.opts.map((o,k)=>`<button type="button" data-k="${k}" aria-pressed="false">${esc(o)}</button>`).join('')}</div>
      <h3>${esc(d.q2)}</h3>
      <div class="chk one" data-single>${d.opts2.map((o,k)=>`<button type="button" data-k="${k}" aria-pressed="false">${esc(o)}</button>`).join('')}</div>
      <button class="btn" type="button" data-det-submit disabled>Xem cách nhóm đọc</button>
      <div class="det-out" hidden></div>
    </div>
  </article>`).join('')}
</div></section>

<section class="section act" id="act-tot" data-sec="cach-noi-nao"><div class="wrap">
  <div class="act-head"><span class="pill">Hoạt động 2</span><h2>Cách nói nào?</h2></div>
  <p class="act-why">Cùng một chuyện, hai cách nói. Chọn câu bạn thấy đúng với câu hỏi, rồi xem người khác chọn gì.</p>
  ${TOT.map(t=>`<article class="tot" data-tot="${t.id}">
    <h3>${esc(t.q)}</h3>
    <div class="tot-pair">
      <button type="button" data-k="0" aria-pressed="false"><span class="k">A</span><span class="s">“${esc(t.a)}”</span><span class="o">${esc(t.ao)}</span></button>
      <button type="button" data-k="1" aria-pressed="false"><span class="k">B</span><span class="s">“${esc(t.b)}”</span><span class="o">${esc(t.bo)}</span></button>
    </div>
    <button type="button" class="same" data-k="2" aria-pressed="false">Mình thấy hai câu như nhau</button>
    <div class="tot-out" hidden><div class="reply"><span class="label wine">Cách nhóm nhìn</span><p>${esc(t.explain)} <a href="#${t.link[0]}" style="color:var(--wine);font-weight:700">${esc(t.link[1])}</a></p></div><div class="results"></div></div>
  </article>`).join('')}
</div></section>

<section class="section" style="padding-block:40px 64px"><div class="wrap">
  <nav class="pager" aria-label="Bước trước và sau">
    <a href="#trang-chu" data-jump="hanh-trinh"><span class="label">← 5 bài đọc</span><strong>Quay lại hành trình</strong></a>
    <a href="#ket-thuc"><span class="label">Tiếp theo →</span><strong>Kết thúc hành trình</strong></a>
  </nav>
</div></section>`;
}

/* ================= TRANG “GÓC CỦA BẠN” ================= */
function goc(){
  return `
<section class="t-hero"><div class="wrap">
  <div class="crumbs"><a href="#trang-chu">Trang chủ</a><span class="label">/</span><span class="label gold">Góc của bạn</span></div>
  <div class="t-grid"><div class="t-title" style="grid-column:1/-1"><h1>Góc của bạn</h1>
  <p class="lede">Kể cho nhóm nghe điều bạn từng gặp, và cho nhóm biết trang này có dễ hiểu không. Mọi câu trả lời đều ẩn danh. Câu hỏi bình chọn lúc đầu nằm ở <a href="#ket-thuc" style="color:var(--wine);font-weight:700">phần kết</a>.</p></div></div>
</div></section>

<section class="section" data-sec="chia-se"><div class="wrap two">
  <div><span class="label gold rule">Kể cho nhóm nghe</span><h2 style="font-size:clamp(1.9rem,3.6vw,2.8rem);margin:14px 0 12px">Bạn đã từng gặp những cách nói này chưa?</h2>
  <p style="color:var(--ink-2);max-width:48ch">Chia sẻ của bạn chỉ nhóm đọc được, không hiện công khai trên trang. Nếu bạn đồng ý, nhóm có thể trích ẩn danh trong báo cáo môn học.</p></div>
  <form class="form" id="refl-form" novalidate>
    <fieldset><legend>Chọn một câu hỏi</legend>
      <div class="chk one prompts" id="refl-prompts">${PROMPTS.map((p,k)=>`<button type="button" data-k="${k}" aria-pressed="${k===0}">${esc(p[1])}</button>`).join('')}</div>
    </fieldset>
    <div><label for="refl-text">Câu trả lời của bạn</label>
    <textarea id="refl-text" maxlength="500" placeholder="Ví dụ: Nhà mình hay nói “anh giúp em nấu cơm”…"></textarea><div class="count" id="refl-count">0/500</div></div>
    <label class="consent-line"><input type="checkbox" id="refl-quote"> Mình đồng ý để nhóm trích câu này ẩn danh trong báo cáo môn học.</label>
    <p style="font-size:.85rem;color:var(--ink-3)">Đừng ghi tên, số điện thoại hay thông tin để nhận ra bạn hoặc người khác.</p>
    <div><button class="btn" type="submit" id="refl-send">Gửi chia sẻ</button></div>
    <p class="form-status" id="refl-status" aria-live="polite"></p>
  </form>
</div></section>

<section class="section band" data-sec="gop-y"><div class="wrap two">
  <div><span class="label gold rule">Góp ý cho nhóm</span><h2 style="font-size:clamp(1.9rem,3.6vw,2.8rem);margin:14px 0 12px">Trang này có hữu ích với bạn không?</h2>
  <p style="color:var(--ink-2);max-width:48ch">Bốn câu, mất chưa tới một phút. Gửi lại lần nữa sẽ ghi đè góp ý trước của bạn.</p></div>
  <form class="form" id="fb-form" novalidate>
    <fieldset><legend>Nhìn chung, bạn chấm trải nghiệm bao nhiêu điểm?</legend>
      <div class="stars" id="fb-rating">${[1,2,3,4,5].map(n=>`<button type="button" data-k="${n}" aria-pressed="false" aria-label="${n} trên 5">${n}</button>`).join('')}</div></fieldset>
    <fieldset><legend>Nội dung có dễ hiểu không?</legend>
      <div class="pills" id="fb-clarity">${['Rất dễ hiểu','Khá dễ hiểu','Hơi khó','Khó hiểu'].map(o=>`<button type="button" data-v="${o}" aria-pressed="false">${o}</button>`).join('')}</div></fieldset>
    <div><label for="fb-fav">Phần bạn thích nhất</label>
      <select id="fb-fav"><option value="">Chọn một phần</option>${FAVS.map(f=>`<option>${esc(f)}</option>`).join('')}</select></div>
    <div><label for="fb-sug">Nhóm nên làm gì tốt hơn? <span style="font-weight:400;color:var(--ink-3)">(không bắt buộc)</span></label>
      <textarea id="fb-sug" maxlength="500" style="min-height:90px"></textarea></div>
    <div><button class="btn" type="submit" id="fb-send">Gửi góp ý</button></div>
    <p class="form-status" id="fb-status" aria-live="polite"></p>
  </form>
</div></section>

<section class="section" style="padding-block:40px 64px"><div class="wrap">
  <nav class="pager" aria-label="Bước trước và sau">
    <a href="#ket-thuc"><span class="label">← Phần kết</span><strong>Kết thúc hành trình</strong></a>
    <a href="#ve-du-an"><span class="label">Đọc thêm →</span><strong>Về dự án</strong></a>
  </nav>
</div></section>`;
}

function privacySection(){
  return `<section class="section band privacy" id="rieng-tu"><div class="wrap about-grid">
  <div><span class="label gold rule">Quyền riêng tư và dữ liệu</span><h2 style="font-size:clamp(1.9rem,3.6vw,2.8rem);margin-top:14px">Trang ghi nhận gì, và để làm gì</h2>
  <p style="color:var(--ink-2);margin-top:14px;max-width:48ch">Đây là dự án môn học. Nhóm cần biết người xem dùng trang thế nào để viết báo cáo, nên trang ghi nhận một số dữ liệu ẩn danh.</p>
  <p style="margin-top:18px"><button class="btn ghost-btn" type="button" data-open-consent>Đổi lựa chọn chia sẻ dữ liệu</button></p></div>
  <dl>
    <div><dt>Luôn được gửi khi bạn chủ động trả lời</dt><dd>Lựa chọn bình chọn, câu trả lời hoạt động, chia sẻ và góp ý của bạn, kèm một mã ngẫu nhiên của trình duyệt (để mỗi người chỉ tính một phiếu).</dd></div>
    <div><dt>Luôn được ghi, không kèm mã nào</dt><dd>Một lượt xem cho mỗi trang bạn mở (tên trang, thời gian, nguồn, loại thiết bị), để đếm số lượt xem từng bài.</dd></div>
    <div><dt>Khi bạn thích hoặc bình luận</dt><dd>Lượt thích kèm mã ngẫu nhiên của trình duyệt (mỗi người một lượt mỗi bài). Bình luận hiện công khai với tên bạn tự đặt hoặc “Ẩn danh”; nhóm có thể ẩn bình luận không phù hợp.</dd></div>
    <div><dt>Chỉ gửi khi bạn đồng ý</dt><dd>Lượt xem trang, phần bạn đã cuộn tới, nút bạn đã bấm, và Google Analytics (dùng cookie).</dd></div>
    <div><dt>Không bao giờ thu</dt><dd>Tên, email, số điện thoại, tài khoản Facebook. Chia sẻ không hiện công khai trên trang.</dd></div>
    <div><dt>Lưu ở đâu, bao lâu</dt><dd>Trong một Google Sheet chỉ nhóm truy cập, đến khi kết thúc môn học. Câu chia sẻ chỉ được trích ẩn danh nếu bạn đã đánh dấu đồng ý.</dd></div>
  </dl>
</div></section>`;
}