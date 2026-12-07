/* ================= GẮN TƯƠNG TÁC CHO PHẦN MỚI ================= */
function bindExtra(){
  // bình chọn chung (trang chủ, góc của bạn)
  $$('[data-poll]').forEach(box=>{
    const id=box.dataset.poll, p=POLLS[id], res=$('.results',box);
    const mark=k=>$$('.opt',box).forEach(x=>x.setAttribute('aria-pressed', +x.dataset.o===k?'true':'false'));
    const prev=savedVote(id); if(typeof prev==='number'){ mark(prev); showResults(res,id,p.opts,prev); }
    box.addEventListener('click',async e=>{ const b=e.target.closest('.opt'); if(!b) return; const k=+b.dataset.o; mark(k); await vote(id,k); showResults(res,id,p.opts,k); });
  });
  // thám tử ngôn từ
  $$('[data-det]').forEach(card=>{
    const d=DET.find(x=>x.id===card.dataset.det), multi=$('[data-multi]',card), single=$('[data-single]',card), btn=$('[data-det-submit]',card), out=$('.det-out',card);
    const ready=()=>{ btn.disabled = !$$('[aria-pressed="true"]',multi).length || !$$('[aria-pressed="true"]',single).length; };
    multi.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||b.disabled) return; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed')==='true'?'false':'true'); ready(); });
    single.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||b.disabled) return; $$('button',single).forEach(x=>x.setAttribute('aria-pressed', x===b?'true':'false')); ready(); });
    const reveal=async(picks,who)=>{
      $$('button',multi).concat($$('button',single)).forEach(b=>b.disabled=true);
      $$('button',multi).forEach(b=>{ if(d.ours.includes(+b.dataset.k)) b.classList.add('ours'); });
      btn.hidden=true; out.hidden=false;
      out.innerHTML=`<div class="reading"><span class="label wine">Cách nhóm đọc</span><p>Nhóm chọn ${d.ours.map(k=>'“'+esc(d.opts[k])+'”').join(', ')} (viền gạch đứt ở trên). ${esc(d.reading)}</p><p><a href="#${d.link[0]}">${esc(d.link[1])} →</a></p></div>
      <div><span class="label">Những người khác đã chọn</span><div class="results r1"></div></div><div><span class="label">${esc(d.q2)}</span><div class="results r2"></div></div>`;
      showResults($('.r1',out),'det-'+d.id,d.opts,picks); showResults($('.r2',out),'det-'+d.id+'-who',d.opts2,who);
    };
    const prev=savedVote('det-'+d.id), prevWho=savedVote('det-'+d.id+'-who');
    if(Array.isArray(prev) && typeof prevWho==='number'){ prev.forEach(k=>{ const b=$(`[data-k="${k}"]`,multi); if(b) b.setAttribute('aria-pressed','true'); }); const w=$(`[data-k="${prevWho}"]`,single); if(w) w.setAttribute('aria-pressed','true'); reveal(prev,prevWho); }
    btn.addEventListener('click',async()=>{
      const picks=$$('[aria-pressed="true"]',multi).map(b=>+b.dataset.k), who=+$('[aria-pressed="true"]',single).dataset.k;
      btn.disabled=true; T.track('detective_submit', d.id, picks.join('+')+'|'+who);
      await vote('det-'+d.id, picks); await vote('det-'+d.id+'-who', who); reveal(picks,who);
    });
  });
  // cách nói nào
  $$('[data-tot]').forEach(card=>{
    const t=TOT.find(x=>x.id===card.dataset.tot), out=$('.tot-out',card), res=$('.results',out), labels=['Câu A','Câu B','Như nhau'];
    const mark=k=>$$('[data-k]',card).forEach(x=>x.setAttribute('aria-pressed', +x.dataset.k===k?'true':'false'));
    const prev=savedVote(t.id); if(typeof prev==='number'){ mark(prev); out.hidden=false; showResults(res,t.id,labels,prev); }
    card.addEventListener('click',async e=>{ const b=e.target.closest('[data-k]'); if(!b) return; const k=+b.dataset.k; mark(k); out.hidden=false; T.track('thisorthat', t.id, k); await vote(t.id,k); showResults(res,t.id,labels,k); });
  });
  // kiểm tra nhanh
  const qz=$('#quiz'); if(qz){
    let i=0, score=0, started=false; const answers=[];
    const draw=()=>{
      if(i>=QUIZ.length){
        qz.innerHTML=`<div class="quiz-end"><span class="label gold">Kết quả của bạn</span><span class="score">${score}/${QUIZ.length}</span><p style="max-width:44ch;color:var(--ink-2)">${score===QUIZ.length?'Bạn đã nắm hết các ý chính của trang.':score>=3?'Bạn đã nắm phần lớn ý chính. Xem lại bài của những câu chưa đúng nhé.':'Không sao. Mỗi câu đều ghi bài nào để bạn đọc lại.'}</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn ghost-btn" type="button" id="quiz-again">Làm lại</button><a class="btn" href="#ket-thuc" style="text-decoration:none">Sang phần kết →</a></div></div>`;
        $('#quiz-again').addEventListener('click',()=>{ i=0; score=0; started=false; answers.length=0; draw(); });
        return;
      }
      const it=QUIZ[i];
      qz.innerHTML=`<div class="quiz-top"><span class="label">Câu ${i+1} trên ${QUIZ.length}</span><div class="quiz-progress" aria-hidden="true">${QUIZ.map((_,k)=>`<i class="${k<i?'done':k===i?'now':''}"></i>`).join('')}</div></div>
      <h3>${esc(it.q)}</h3><div class="chk one">${it.o.map((o,k)=>`<button type="button" data-k="${k}" aria-pressed="false">${esc(o)}</button>`).join('')}</div><div class="quiz-fb" hidden></div><button class="btn" type="button" id="quiz-next" hidden>${i===QUIZ.length-1?'Xem kết quả':'Câu tiếp theo'}</button>`;
      $('.chk',qz).addEventListener('click',e=>{
        const b=e.target.closest('button'); if(!b||b.disabled) return; const k=+b.dataset.k, ok=k===it.a;
        if(!started){ started=true; T.track('quiz_start','quiz',''); }
        $$('.chk button',qz).forEach(x=>{ x.disabled=true; if(+x.dataset.k===it.a) x.classList.add('right'); });
        b.setAttribute('aria-pressed','true'); if(!ok) b.classList.add('wrong'); if(ok) score++;
        answers.push(k); T.track('quiz_answer','q'+(i+1), k+':'+(ok?1:0));
        const fb=$('.quiz-fb',qz); fb.hidden=false; fb.classList.toggle('bad',!ok); fb.innerHTML=`<b>${ok?'Chính xác.':'Chưa đúng.'}</b>${esc(it.e)}`;
        const nx=$('#quiz-next'); nx.hidden=false; nx.focus();
        nx.addEventListener('click',()=>{ i++; if(i>=QUIZ.length) T.track('quiz_complete','quiz',score); draw(); });
      });
    };
    draw();
  }
  // chia sẻ suy nghĩ
  const rf=$('#refl-form'); if(rf){
    const pr=$('#refl-prompts'), tx=$('#refl-text'), st=$('#refl-status'), ct=$('#refl-count');
    pr.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; $$('button',pr).forEach(x=>x.setAttribute('aria-pressed', x===b?'true':'false')); });
    tx.addEventListener('input',()=>{ ct.textContent=tx.value.length+'/500'; });
    rf.addEventListener('submit',async e=>{
      e.preventDefault(); st.className='form-status';
      const text=tx.value.trim(); if(text.length<2){ st.textContent='Bạn hãy viết ít nhất vài chữ nhé.'; tx.focus(); return; }
      const k=+$('[aria-pressed="true"]',pr).dataset.k; const send=$('#refl-send'); send.disabled=true; st.textContent='Đang gửi…';
      const r=await T.post('reflection',{ prompt:PROMPTS[k][0], text, quote:$('#refl-quote').checked });
      send.disabled=false;
      if(r.ok){ T.track('reflection_submit', PROMPTS[k][0], ''); st.className='form-status ok'; st.textContent='Cảm ơn bạn, nhóm đã nhận được chia sẻ.'; tx.value=''; ct.textContent='0/500'; $('#refl-quote').checked=false; }
      else st.textContent = r.error==='preview' ? 'Đây là bản xem trước nên chia sẻ chưa được gửi đi.' : r.error==='limit' ? 'Bạn đã gửi đủ số chia sẻ cho phép. Cảm ơn bạn!' : r.error==='rate_limited' ? 'Bạn thao tác hơi nhanh, thử lại sau một phút nhé.' : 'Chưa gửi được. Kiểm tra mạng rồi thử lại nhé.';
    });
  }
  // góp ý
  const ff=$('#fb-form'); if(ff){
    let rating=0, clarity=''; const st=$('#fb-status');
    $('#fb-rating').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; rating=+b.dataset.k; $$('#fb-rating button').forEach(x=>x.setAttribute('aria-pressed', +x.dataset.k===rating?'true':'false')); });
    $('#fb-clarity').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; clarity=b.dataset.v; $$('#fb-clarity button').forEach(x=>x.setAttribute('aria-pressed', x===b?'true':'false')); });
    ff.addEventListener('submit',async e=>{
      e.preventDefault(); st.className='form-status';
      if(!rating){ st.textContent='Bạn chấm điểm trải nghiệm trước nhé.'; return; }
      const send=$('#fb-send'); send.disabled=true; st.textContent='Đang gửi…';
      const r=await T.post('feedback',{ rating, clarity, favorite:$('#fb-fav').value, suggestion:$('#fb-sug').value.trim() });
      send.disabled=false;
      if(r.ok){ T.track('feedback_submit','feedback',rating); st.className='form-status ok'; st.textContent= r.updated ? 'Đã cập nhật góp ý của bạn. Cảm ơn bạn!' : 'Cảm ơn bạn đã góp ý cho nhóm!'; }
      else st.textContent = r.error==='preview' ? 'Đây là bản xem trước nên góp ý chưa được gửi đi.' : 'Chưa gửi được. Kiểm tra mạng rồi thử lại nhé.';
    });
  }
  // cuộn tới hoạt động
  $$('[data-jump-act]').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); const el=document.getElementById(a.dataset.jumpAct); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); else { window.__jump=a.dataset.jumpAct; location.hash='thu-suc'; } }));
  $$('[data-open-consent]').forEach(b=>b.addEventListener('click',showConsent));
}

/* phần nào được xem: mỗi khối section ghi một lần cho mỗi lần mở trang */
let secObs=null;
function watchSections(){
  if(secObs) secObs.disconnect();
  if(!('IntersectionObserver' in window)) return;
  const seenNow=new Set();
  secObs=new IntersectionObserver(entries=>{ entries.forEach(en=>{ if(!en.isIntersecting) return; const s=en.target; const key=s.dataset.sec || s.id || (($('.label',s)||{}).textContent||'').trim().slice(0,40) || 'khoi'; if(seenNow.has(key)) return; seenNow.add(key); T.track('section_view', key); }); },{ threshold:.35 });
  $$('#app > section').forEach(s=>secObs.observe(s));
}
async function bindHomeStats(){
  const boxes=$$('[data-entry-stats]'); if(!boxes.length || !LIVE) return;
  try{
    const r=await (await fetch(NK.ENDPOINT+(NK.ENDPOINT.indexOf('?')>=0?'&':'?')+'action=stats')).json();
    if(!r || !r.ok || !r.stats) return;
    boxes.forEach(box=>{
      const st=r.stats[box.dataset.entryStats]; if(!st) return;
      const set=(k,v)=>{ const el=$(`[data-es="${k}"]`,box); if(el) el.textContent=String(v); };
      set('views', st.views||0); set('likes', st.likes||0); set('comments', st.comments||0);
    });
  }catch(e){}
}
function afterRoute(){
  T.track('page_view');
  const r=T.route(); T.hit(r); T.journey(r==='trang-chu'?1 : TOPICS.some(t=>t.id===r)?2 : r==='thu-suc'?3 : (r==='goc-cua-ban'||r==='ket-thuc')?4 : r==='ve-du-an'?5 : 1);
  bindExtra(); bindV3(); watchSections();
  if(TOPICS.some(t=>t.id===r)) bindPost(r);
  if(r==='ket-thuc') markActivityPlayed('act-ket-thuc');
  if($$('[data-entry-stats]').length) bindHomeStats();
  if($$('[data-act-count]').length) loadActivityCounts();
}
document.addEventListener('click',e=>{ const a=e.target.closest('a[href^="https://"]'); if(a) T.track('outbound_click', (a.textContent||'').trim().slice(0,40), a.href.slice(0,100)); });

/* ================= ROUTER ================= */
const app = $('#app');
let current = null;
let endObs = null;
function route(){
  const h = (location.hash||'').replace('#','');
  const t = TOPICS.find(x=>x.id===h);
  if(t){ app.innerHTML = topic(t); current=t.id; markSeen(t.id); }
  else if(h==='ve-du-an'){ app.innerHTML = about(); current='about'; }
  else if(h==='thu-suc'){ app.innerHTML = thuSuc(); current='thu-suc'; }
  else if(h==='goc-cua-ban'){ app.innerHTML = goc(); current='goc-cua-ban'; }
  else if(h==='ket-thuc'){ app.innerHTML = finish(); current='ket-thuc'; }
  else { app.innerHTML = home(); current='home'; }
  bind(); afterRoute();
  paintTrail();
  $$('.nav a').forEach(a=>a.removeAttribute('aria-current'));
  const navKey = TOPICS.some(x=>x.id===current) ? 'topic' : current;
  const na=$(`.nav a[data-nav="${navKey}"]`); if(na) na.setAttribute('aria-current','page');
  const pending = window.__jump; window.__jump=null;
  if(pending){ const el=document.getElementById(pending); if(el){ setTimeout(()=>el.scrollIntoView({block:'start'}),30); return; } }
  window.scrollTo(0,0);
  onScroll();
}
function paintTrail(){
  const n=doneCount();
  $('#dots').innerHTML = TOPICS.map(t=>{ const s=statusOf(t); return `<a href="#${t.id}" class="${s==='done'?'seen':s==='open'?'open':''} ${current===t.id?'here':''}" title="Bài ${t.n}: ${esc(t.short)} (${STATUS_TXT[s]})" aria-label="Bài ${t.n}: ${esc(t.short)}, ${STATUS_TXT[s]}">${t.n}</a>`; }).join('');
  $('#trail-label').textContent = 'Đã đọc '+n+'/5';
  $$('[data-donecount]').forEach(e=>e.textContent=n);
  $('#drawer-list').innerHTML = `<a href="#trang-chu"><span>—</span>Trang chủ</a>` + TOPICS.map(t=>`<a href="#${t.id}"><span>0${t.n}</span>${esc(t.short)} <em class="st st-${statusOf(t)}">${STATUS_TXT[statusOf(t)]}</em></a>`).join('') + `<a href="#ket-thuc"><span>✓</span>Kết thúc hành trình</a><a href="#thu-suc"><span>+</span>Thử sức</a><a href="#goc-cua-ban"><span>+</span>Góc của bạn</a><a href="#ve-du-an"><span>i</span>Về dự án</a>`;
  $('#foot-topics').innerHTML = TOPICS.map(t=>`<li><a href="#${t.id}">${t.n}. ${esc(t.short)}</a></li>`).join('') + '<li><a href="#ket-thuc">Kết thúc hành trình</a></li>';
}

function openZoom(src, cap){
  let z=$('#zoom'); if(!z){ z=document.createElement('div'); z.id='zoom'; z.className='zoom'; z.setAttribute('role','dialog'); z.setAttribute('aria-modal','true'); z.innerHTML='<figure><img alt=""><figcaption></figcaption></figure><button type="button" class="zoom-x" aria-label="Đóng ảnh">Đóng ✕</button>'; document.body.appendChild(z);
    z.addEventListener('click',e=>{ if(e.target===z || e.target.closest('.zoom-x')) closeZoom(); });
    document.addEventListener('keydown',e=>{ if(e.key==='Escape' && !z.hidden) closeZoom(); }); }
  $('img',z).src=src; $('img',z).alt=cap; $('figcaption',z).textContent=cap; z.hidden=false; document.body.style.overflow='hidden'; $('.zoom-x',z).focus();
}
function closeZoom(){ const z=$('#zoom'); if(z){ z.hidden=true; document.body.style.overflow=''; } }

function bindV3(){
  // mục lục trong bài
  $$('[data-toc-toggle]').forEach(b=>b.addEventListener('click',()=>{ const n=b.closest('.toc'); const o=!n.classList.contains('open'); n.classList.toggle('open',o); b.setAttribute('aria-expanded',o?'true':'false'); }));
  $$('[data-toc]').forEach(b=>b.addEventListener('click',()=>{ const el=document.getElementById(b.dataset.toc); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); }));
  // mở toàn văn
  $$('details.more').forEach(d=>d.addEventListener('toggle',()=>{ if(d.open) T.track('interact','doc-day-du', d.dataset.more); }));
  // phóng to ảnh
  $$('[data-zoom]').forEach(b=>b.addEventListener('click',()=>openZoom(b.dataset.zoom,b.dataset.cap)));
  // câu mở đầu cho bình luận
  $$('[data-starter]').forEach(b=>b.addEventListener('click',()=>{
    const tx=$('#c-text'); if(!tx) return;
    const s=b.dataset.starter, m=s.match(/_{3,}/);
    tx.value = m ? s : s.replace(/\.\.\.$/,'').trimEnd()+' ';
    tx.dispatchEvent(new Event('input')); T.track('interact','cau-mo-dau', s.slice(0,40));
    $$('[data-starter]').forEach(x=>x.setAttribute('aria-pressed', x===b?'true':'false'));
    tx.focus({preventScroll:true});
    try{ if(m) tx.setSelectionRange(m.index, m.index+m[0].length); else tx.setSelectionRange(tx.value.length, tx.value.length); }catch(e){}
    const r=tx.getBoundingClientRect(); if(r.bottom>innerHeight-20 || r.top<70) tx.scrollIntoView({behavior:'smooth',block:'center'});
  }));
  // mang theo: đánh dấu câu hỏi
  const carry=$('#carry'); if(carry){ let picked=store.get('carry')||[];
    $$('[data-carry]',carry).forEach(b=>{ const k=+b.dataset.carry; b.setAttribute('aria-pressed', picked.includes(k)?'true':'false');
      b.addEventListener('click',()=>{ picked = picked.includes(k) ? picked.filter(x=>x!==k) : picked.concat(k); store.set('carry',picked); b.setAttribute('aria-pressed', picked.includes(k)?'true':'false'); T.track('interact','mang-theo', k); }); }); }
  // đọc xong: khi tới khối "bước tiếp theo"
  if(endObs){ endObs.disconnect(); endObs=null; }
  const end=$('.endnav');
  if(end && TOPICS.some(t=>t.id===current)){
    const id=current;
    if('IntersectionObserver' in window){ endObs=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ markDone(id); refreshSteps(id); endObs.disconnect(); } },{threshold:.2}); endObs.observe(end); }
    else markDone(id);
  }
}
function refreshSteps(id){ $$('.steps5').forEach(s=>{ s.outerHTML = progressSteps(id); }); }

/* ================= INTERACTIONS ================= */
function bind(){ try{ bindGames(); }catch(err){ console.error(err); }
  // jump links (scroll within home/about)
  $$('[data-scroll]').forEach(b=>b.addEventListener('click',()=>{ const el=document.getElementById(b.dataset.scroll); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); }));

  // home quiz
  const eo = $('#eye-opts');
  if(eo){
    const replies = {a:'Bạn để ý không gian trước. Chính sự ấm áp ấy khiến cách chia việc trong cảnh trông thật tự nhiên.',b:'Bạn nhìn thấy nhân vật trung tâm. Mẹ là người duy nhất đeo tạp dề, đứng ngay giữa khu bếp.',c:'Bạn để ý người ở bên lề. Bố ngồi, cười thoải mái, làm một việc mang tính nghi lễ.',d:'Bạn nhìn thấy thế hệ tiếp theo. Con gái đứng cạnh mẹ, trong cùng “khu vực” bếp.'};
    eo.addEventListener('click',e=>{
      const b=e.target.closest('.opt'); if(!b) return;
      $$('.opt',eo).forEach(x=>x.setAttribute('aria-pressed', x===b?'true':'false')); T.track('interact','thu-con-mat',b.dataset.k);
      const r=$('#eye-reply'); r.hidden=false;
      r.innerHTML=`<div class="reply"><span class="label wine">Bạn đã chọn</span><p>${replies[b.dataset.k]}</p><p>Giờ hãy bấm vào năm điểm vừa hiện trên ảnh để xem cả câu chuyện.</p><p style="margin-top:14px"><a class="ghost" style="margin-left:0" href="#dan-ong-o-dau">Đọc bài 4: “Đàn ông xây nhà, đàn bà giữ lửa” ${arrow.replace('<svg','<svg width="16" height="16"')}</a></p></div>`;
      $$('#eye-hot .pin').forEach(p=>p.hidden=false);
    });
  }
  // bài 4: hoạt động nhanh về phân công việc nhà
  const fam=$('#t4-family');
  if(fam){
    const res=$('[data-fam-res]',fam);
    fam.addEventListener('click',e=>{
      const b=e.target.closest('[data-who]'); if(!b) return;
      const row=b.closest('[data-fam-row]');
      $$('[data-who]',row).forEach(x=>x.setAttribute('aria-pressed', x===b?'true':'false'));
      markActivityPlayed('act-t4-family');
      const picks=$$('[data-fam-row]',fam).map(r=>{ const p=$('[aria-pressed="true"]',r); return p?+p.dataset.who:-1; }).filter(v=>v>=0);
      const cnt=[0,1,2].map(k=>picks.filter(v=>v===k).length);
      res.hidden=false;
      res.innerHTML=`<b>Bạn vừa chọn ${picks.length}/4 việc:</b> Mẹ ${cnt[0]} · Bố ${cnt[1]} · Cùng làm ${cnt[2]}.<span>Trong nhiều quảng cáo Việt Nam, việc bếp núc thường ngày dồn về mẹ, còn bố hay gắn với việc nghi lễ hoặc đứng ngoài cổ vũ.</span>`;
    });
  }
  // pins
  $$('.hot').forEach(h=>h.addEventListener('click',e=>{
    const p=e.target.closest('.pin'); if(!p) return;
    const i=+p.dataset.pin, g=p.dataset.group;
    p.setAttribute('aria-pressed','true');
    if(g==='t4'){
      markActivityPlayed('act-hotspot');
      const li=$(`#t4-notes li[data-note="${i}"]`); li.classList.add('on'); $('.nd',li).hidden=false; $('.nh',li).hidden=true;
      const n=$$('#t4-hot .pin[aria-pressed="true"]').length; $('#t4-count').textContent=n+'/5 chi tiết'; if(n===5 && !$('#t4-hot').dataset.done){ $('#t4-hot').dataset.done='1'; T.track('interact','nhin-ky-mot-canh','xong'); }
    } else {
      const r=$('#eye-reply'); let box=$('#eye-pin-note');
      if(!box){ box=document.createElement('div'); box.id='eye-pin-note'; box.className='reply'; box.style.marginTop='18px'; r.appendChild(box); }
      box.innerHTML=`<span class="label wine">Chi tiết ${i+1}: ${PINS[i].t}</span><p>${PINS[i].d}</p>`;
    }
  }));
  // aprons
  const ap=$$('.apron');
  if(ap.length){
    ap.forEach(b=>b.addEventListener('click',()=>{
      markActivityPlayed('act-aprons');
      b.setAttribute('aria-pressed','true'); $('.a',b).hidden=false;
      const n=$$('.apron[aria-pressed="true"]').length; $('#ap-w').textContent=n;
      if(n===ap.length && $('#ap-res').hidden){ $('#ap-res').hidden=false; T.track('interact','dem-tap-de','xong'); }
    }));
  }
  // lines
  const ln=$$('.line');
  if(ln.length){ ln.forEach(b=>b.addEventListener('click',()=>{ markActivityPlayed('act-subject'); b.classList.add('on'); b.setAttribute('aria-pressed','true'); if($$('.line.on').length===ln.length && $('#line-res').hidden){ $('#line-res').hidden=false; T.track('interact','ai-hanh-dong','xong'); } })); }
  // flips
  $$('.flip').forEach(b=>b.addEventListener('click',()=>{ const open=b.getAttribute('aria-pressed')!=='true'; b.setAttribute('aria-pressed', open?'true':'false'); if(open){ markActivityPlayed('act-words'); T.track('interact','lat-the', b.dataset.flip); } }));
  // slider
  const r=$('#sl-range'); if(r){ const s=$('#sl'); const set=()=>s.style.setProperty('--x', r.value+'%'); r.addEventListener('input',set); set(); let slid=false; r.addEventListener('change',()=>{ markActivityPlayed('act-slider'); if(!slid){ slid=true; T.track('interact','ngay-ay-bay-gio','keo'); } });
    let drag=false; const mv=e=>{ const rc=s.getBoundingClientRect(); const x=Math.max(0,Math.min(1,((e.touches?e.touches[0].clientX:e.clientX)-rc.left)/rc.width)); r.value=Math.round(x*100); set(); };
    s.addEventListener('pointerdown',e=>{drag=true;mv(e);}); window.addEventListener('pointerup',()=>drag=false); s.addEventListener('pointermove',e=>{ if(drag) mv(e); }); }
  // find the apron
  const f=$('#find'); if(f){
    const TG={x:.62,y:.50}; let tries=0, done=false;
    const reveal=(msg)=>{ done=true; markActivityPlayed('act-slider'); T.track('interact','tim-tap-de', tries); f.querySelectorAll('.miss').forEach(m=>m.remove()); const ring=document.createElement('span'); ring.className='ring'; ring.style.left=(TG.x*100)+'%'; ring.style.top=(TG.y*100)+'%'; f.appendChild(ring); $('#find-status').textContent=msg; $('#find-hint').hidden=true; };
    f.addEventListener('click',e=>{ if(done) return; markActivityPlayed('act-slider'); const rc=f.getBoundingClientRect(); const x=(e.clientX-rc.left)/rc.width, y=(e.clientY-rc.top)/rc.height;
      if(Math.abs(x-TG.x)<.055 && Math.abs(y-TG.y)<.2){ reveal('Đúng rồi. Cả nhà cùng dọn, nhưng chỉ cô gái trẻ đeo tạp dề. Chiếc tạp dề lặng lẽ cho biết ai vẫn là người “chính”.'); }
      else { tries++; const m=document.createElement('span'); m.className='miss'; m.style.left=(x*100)+'%'; m.style.top=(y*100)+'%'; f.appendChild(m); $('#find-status').textContent= tries<3?'Chưa phải. Nhìn kỹ phần áo của từng người.':'Gợi ý: người đứng giữa, phía sau bé gái mặc váy hồng.'; }
    });
    $('#find-hint').addEventListener('click',()=>reveal('Cô gái trẻ phía sau bé gái mặc váy hồng là người duy nhất đeo tạp dề, kể cả khi cả nhà cùng dọn.'));
  }
  // think
  $$('[data-think]').forEach(box=>{
    const id=box.dataset.think, t=TOPICS.find(x=>x.id===id), rep=$(`[data-think-reply="${id}"]`);
    const show=k=>{ $$('.opt',box).forEach(x=>x.setAttribute('aria-pressed', +x.dataset.o===k?'true':'false')); rep.hidden=false; rep.innerHTML=`<span class="label">Một cách nghĩ tiếp</span><p>${esc(t.think.opts[k][1])}</p>`; };
    const resEl=$(`[data-think-res="${id}"]`), item='think-'+id, labels=t.think.opts.map(o=>o[0]);
    const saved=savedVote(item); if(typeof saved==='number' && t.think.opts[saved]){ show(saved); showResults(resEl,item,labels,saved); }
    box.addEventListener('click',async e=>{ const b=e.target.closest('.opt'); if(!b) return; const k=+b.dataset.o; show(k); await vote(item,k); showResults(resEl,item,labels,k); });
  });
}

/* nav jump links that target sections on home/about */
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-jump],[data-jump-about]'); if(!a) return;
  const id=a.dataset.jump||a.dataset.jumpAbout; const wantAbout=!!a.dataset.jumpAbout;
  const onPage = wantAbout ? current==='about' : current==='home';
  e.preventDefault(); closeDrawer();
  if(onPage){ const el=document.getElementById(id); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); }
  else { window.__jump=id; location.hash = wantAbout?'ve-du-an':'trang-chu'; }
});

/* drawer */
const mb=$('#menu-btn'), dr=$('#drawer');
function closeDrawer(){ dr.hidden=true; mb.setAttribute('aria-expanded','false'); }
mb.addEventListener('click',()=>{ const open=dr.hidden; dr.hidden=!open; mb.setAttribute('aria-expanded', String(open)); });
dr.addEventListener('click',e=>{ if(e.target.closest('a')) closeDrawer(); });

/* reading progress */
function onScroll(){ const p=$('#progress'); if(current==='home'){ p.style.width='0'; return; } const d=document.documentElement; const max=d.scrollHeight-innerHeight; p.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%'; }
addEventListener('scroll',onScroll,{passive:true});
addEventListener('hashchange',()=>{ closeDrawer(); route(); });
T.init();
$$('[data-consent]').forEach(b=>b.addEventListener('click',()=>T.setConsent(b.dataset.consent)));
$$('footer [data-open-consent]').forEach(b=>b.addEventListener('click',showConsent));
if(LIVE && !T.consent) showConsent();
route();