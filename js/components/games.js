/* ================= TRÒ CHƠI: QUẸT THẺ & PHÒNG ĐẠO DIỄN ================= */

function gamesHTML(){
  return `
<section class="section game-sec g-swipe" id="act-swipe" data-sec="quet-the"><div class="wrap">
  <div class="game-head">
    <div class="act-top"><span class="game-kick">Trò chơi 1 · 45 giây</span><span class="act-players" data-act-count="act-swipe" ${LIVE?'':'hidden'}>👥 <b data-act-n>–</b> người đã chơi</span></div>
    <h2>Vẫn vậy hay <em>đã khác?</em></h2>
    <p>Mỗi thẻ là một cảnh trong gia đình. Hãy tự hỏi: việc nhà, việc chăm sóc có còn đổ lên vai người phụ nữ không?</p>
    <ul class="sw-legend"><li><b>← Vẫn vậy</b>Người phụ nữ vẫn là người lo việc nhà, chăm sóc cả nhà.</li><li><b>Đã khác →</b>Việc nhà được chia sẻ, hoặc đàn ông trực tiếp làm.</li></ul>
    <p class="sw-tip">Nhanh tay nhé, có vài thẻ trông vui vẻ, hiện đại nhưng sẽ đánh lừa bạn.</p>
  </div>
  <div class="sw" id="sw">
    <div class="sw-hud"><span>⏱ <b data-swt>${SW_TIME}</b>s</span><span>Điểm <b data-sws>0</b></span><span>Thẻ <b data-swn>0</b>/${SWIPE.length}</span></div>
    <div class="sw-stage" data-swstage>
      <div class="sw-start">
        <div class="sw-demo" aria-hidden="true"><span class="l">← Vẫn vậy</span><span class="r">Đã khác →</span></div>
        <p>Kéo thẻ sang trái hoặc phải.<br>Trên máy tính có thể bấm phím ← →.</p>
        <button type="button" class="btn sw-go" data-swgo>Bắt đầu chơi</button>
      </div>
    </div>
    <div class="sw-btns"><button type="button" class="sw-b keep" data-sw="0" disabled>← Vẫn vậy</button><button type="button" class="sw-b break" data-sw="1" disabled>Đã khác →</button></div>
    <p class="sw-flash" data-swflash aria-live="polite"></p>
  </div>
  <div class="sw-end" data-swend hidden></div>
</div></section>

<section class="section game-sec g-dir" id="act-director" data-sec="phong-dao-dien"><div class="wrap">
  <div class="game-head">
    <div class="act-top"><span class="game-kick">Trò chơi 2 · Phòng đạo diễn</span><span class="act-players" data-act-count="act-director" ${LIVE?'':'hidden'}>👥 <b data-act-n>–</b> người đã chơi</span></div>
    <h2>Bạn là đạo diễn. <em>Khung hình này là của bạn.</em></h2>
    <p>Chọn sản phẩm, chọn ai đứng bếp, ai đeo tạp dề, viết câu slogan. Khung hình thay đổi ngay khi bạn chọn. Xong thì bấm máy để so với quảng cáo thật.</p>
  </div>
  <div class="dir">
    <div class="dir-screen">
      <div class="dir-frame"><svg viewBox="0 0 640 360" role="img" aria-label="Khung hình quảng cáo bạn đang dựng" data-dirsvg></svg></div>
      <p class="dir-slate"><span>Cảnh 1 · Cắt 1</span><span data-dirprod></span></p>
    </div>
    <div class="dir-panel" data-dirpanel></div>
  </div>
  <div class="dir-out" data-dirout hidden></div>
</div></section>`;
}

/* ---------- Trò chơi 1 ---------- */
function bindSwipe(){
  const root=$('#sw'); if(!root) return;
  const stage=$('[data-swstage]',root), flash=$('[data-swflash]',root), endEl=$('[data-swend]');
  const btns=$$('[data-sw]',root);
  let deck=[], i=0, score=0, left=SW_TIME, tick=null, busy=false, answers=[], playing=false;
  const shuffle=a=>{ a=a.slice(); for(let k=a.length-1;k>0;k--){ const j=Math.floor(Math.random()*(k+1)); [a[k],a[j]]=[a[j],a[k]]; } return a; };
  const hud=()=>{ $('[data-swt]',root).textContent=left; $('[data-sws]',root).textContent=score; $('[data-swn]',root).textContent=Math.min(i+ (playing?1:0), deck.length||SWIPE.length); };
  const cardHTML=(c,top)=>`<div class="sw-card ${c.img?'':'sketch'} ${top?'top':''}">${c.img?`<div class="sw-img"><img src="${c.img}" alt="" draggable="false"></div>`:`<div class="sw-img sw-ill" aria-hidden="true"><svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice">${scriptScene(c.scene)}</svg><span class="sw-ill-tag">Minh họa</span></div>`}
      <div class="sw-body"><span class="sw-src">${c.img?'Quảng cáo thật · ':''}${esc(c.src)}</span><p>${esc(c.txt)}</p></div>
      <span class="sw-stamp keep">Vẫn vậy</span><span class="sw-stamp break">Đã khác</span></div>`;
  function draw(){
    if(i>=deck.length) return end();
    stage.innerHTML = (deck[i+1]?cardHTML(deck[i+1],false):'') + cardHTML(deck[i],true);
    hud(); drag($('.sw-card.top',stage));
  }
  function drag(card){
    let x0=null, dx=0, id=null;
    card.addEventListener('pointerdown',e=>{ if(busy) return; x0=e.clientX; id=e.pointerId; card.setPointerCapture(id); card.classList.add('drag'); });
    card.addEventListener('pointermove',e=>{ if(x0===null) return; dx=e.clientX-x0; card.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`; card.style.setProperty('--k', Math.max(-1,Math.min(1,dx/110))); });
    const up=()=>{ if(x0===null) return; card.classList.remove('drag'); x0=null; if(Math.abs(dx)>90) pick(dx>0?1:0); else { card.style.transform=''; card.style.setProperty('--k',0); } dx=0; };
    card.addEventListener('pointerup',up); card.addEventListener('pointercancel',up);
  }
  function pick(k){
    if(!playing || busy) return; busy=true;
    const c=deck[i], ok=k===c.a, card=$('.sw-card.top',stage);
    answers.push({c,k,ok}); if(ok) score++;
    card.style.setProperty('--k', k?1:-1);
    card.classList.add('out', k?'to-r':'to-l');
    flash.className='sw-flash '+(ok?'ok':'no'); flash.innerHTML=`<b>${ok?'Chuẩn!':'Bị lừa rồi!'}</b> ${esc(c.why)}`;
    T.track('interact','quet-the', (c.img?'that':'kichban')+':'+(ok?1:0));
    i++; hud();
    setTimeout(()=>{ busy=false; draw(); }, 380);
  }
  function start(){
    deck=shuffle(SWIPE); i=0; score=0; left=SW_TIME; answers=[]; playing=true; busy=false;
    endEl.hidden=true; endEl.innerHTML=''; flash.textContent=''; flash.className='sw-flash';
    btns.forEach(b=>b.disabled=false); root.classList.add('on');
    clearInterval(tick); tick=setInterval(()=>{ left--; hud(); if(left<=0) end(); },1000);
    T.track('interact','quet-the','bat-dau'); markActivityPlayed('act-swipe'); draw();
  }
  function end(){
    if(!playing) return; playing=false; clearInterval(tick); btns.forEach(b=>b.disabled=true); root.classList.remove('on');
    const real=SWIPE.filter(c=>c.img).length, fooled=answers.filter(a=>a.c.img&&a.k===1).length, done=answers.length;
    const title = score>=13?'Mắt thám tử!':score>=9?'Khá lắm!':score>=5?'Ổn rồi, thử lại nhé':'Khuôn mẫu khéo giấu thật';
    stage.innerHTML=`<div class="sw-start sw-over"><span class="sw-big">${score}<small>/${SWIPE.length}</small></span><p><b>${title}</b><br>Bạn quẹt ${done} thẻ trong ${SW_TIME-left} giây.</p><button type="button" class="btn sw-go" data-swgo>Chơi lại</button></div>`;
    flash.textContent='';
    endEl.innerHTML=`<div class="sw-twist">
        <span class="game-kick">Điều bất ngờ</span>
        <p class="sw-twist-h">Cả ${real} cảnh có ảnh đều lấy từ quảng cáo thật 2022–2026, và <em>trong cảnh nào, người lo việc nhà vẫn là phụ nữ.</em></p>
        <p>${fooled?`Bạn đã quẹt ${fooled} cảnh quảng cáo thật sang “Đã khác”. Đó chính là điều nhóm muốn chỉ ra: quảng cáo ngày nay trông hiện đại và vui vẻ hơn, nên khuôn mẫu cũ khó nhận ra hơn.`:'Bạn không bị cảnh nào đánh lừa. Rất tinh mắt!'} Bốn cảnh “Đã khác” đều do nhóm tự viết và tự vẽ minh họa, vì nhóm chưa tìm thấy chúng trong những quảng cáo đã khảo sát.</p>
      </div>
      <ol class="sw-review">${SWIPE.map(c=>{ const a=answers.find(x=>x.c===c); return `<li class="${a?(a.ok?'ok':'no'):'skip'}">${c.img?`<img src="${c.img}" alt="" loading="lazy">`:`<svg class="sw-mini" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scriptScene(c.scene)}</svg>`}<div><span class="sw-src">${esc(c.src)} · ${c.a?'Đã khác':'Vẫn vậy'}</span><b>${esc(c.txt)}</b><span>${esc(c.why)}</span></div><em>${a?(a.ok?'✓':'✗'):'–'}</em></li>`; }).join('')}</ol>`;
    endEl.hidden=false;
    T.track('interact','quet-the-diem', String(score));
  }
  root.addEventListener('click',e=>{ if(e.target.closest('[data-swgo]')) start(); const b=e.target.closest('[data-sw]'); if(b) pick(+b.dataset.sw); });
  const key=e=>{ if(!document.body.contains(root)){ document.removeEventListener('keydown',key); clearInterval(tick); return; } if(!playing) return; if(e.key==='ArrowLeft'){ e.preventDefault(); pick(0); } if(e.key==='ArrowRight'){ e.preventDefault(); pick(1); } };
  document.addEventListener('keydown',key);
  window.addEventListener('hashchange',()=>clearInterval(tick),{once:true});
}

function dirPerson(kind, x, base, o){
  o=o||{}; const s=kind==='con'?.72:1; const seated=!!o.seated;
  const C={me:{shirt:'#F4A7B9',hair:'#4A332B'},bo:{shirt:'#8FB8DE',hair:'#33292A'},con:{shirt:'#F6D46B',hair:'#5A3A2B'},ba:{shirt:'#9CCFB8',hair:'#BDB7B0'}}[kind];
  const by = base;      // chân chạm sàn / ghế
  const body = `
    ${seated?'':`<rect x="-15" y="-52" width="12" height="52" rx="5" fill="#6F7C8F"/><rect x="3" y="-52" width="12" height="52" rx="5" fill="#6F7C8F"/>`}
    <rect x="-23" y="-116" width="46" height="70" rx="16" fill="${C.shirt}"/>
    ${o.apron?`<path d="M-16 -100 Q0 -112 16 -100 L18 -30 Q0 -24 -18 -30 Z" fill="#FFFFFF" stroke="#E8A3B0" stroke-width="2.5"/><path d="M-10 -100 Q0 -128 10 -100" fill="none" stroke="#E8A3B0" stroke-width="2.5"/><rect x="-8" y="-72" width="16" height="12" rx="3" fill="#FBE3E7"/>`:''}
    <path d="M-23 -104 Q-36 -80 ${o.armL||'-30 -66'}" stroke="${C.shirt}" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M23 -104 Q36 -80 ${o.armR||'30 -66'}" stroke="${C.shirt}" stroke-width="11" fill="none" stroke-linecap="round"/>
    ${kind==='me'?`<path d="M-21 -134 Q-24 -102 -14 -96 L14 -96 Q24 -102 21 -134 Z" fill="${C.hair}"/>`:''}
    <circle cx="0" cy="-136" r="19" fill="#F3CDB0"/>
    ${kind==='me'?`<path d="M-20 -138 Q-18 -160 0 -158 Q18 -160 20 -138 Q10 -150 -20 -138 Z" fill="${C.hair}"/>`:''}
    ${kind==='bo'?`<path d="M-19 -140 Q-17 -160 0 -158 Q17 -160 19 -140 Q8 -150 -19 -140 Z" fill="${C.hair}"/>`:''}
    ${kind==='con'?`<path d="M-19 -138 Q-17 -159 0 -157 Q17 -159 19 -138 Q8 -149 -19 -138 Z" fill="${C.hair}"/><circle cx="-23" cy="-140" r="8" fill="${C.hair}"/><circle cx="23" cy="-140" r="8" fill="${C.hair}"/>`:''}
    ${kind==='ba'?`<circle cx="0" cy="-160" r="9" fill="${C.hair}"/><path d="M-20 -136 Q-18 -159 0 -157 Q18 -159 20 -136 Q8 -148 -20 -136 Z" fill="${C.hair}"/>`:''}
    <circle cx="-6" cy="-136" r="2" fill="#3A2F29"/><circle cx="6" cy="-136" r="2" fill="#3A2F29"/>
    <path d="M-6 -127 Q0 -122 6 -127" stroke="#C0606F" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const bw = o.bubble?Math.max(96, o.bubble.length*7.4+26):0;
  const bub = o.bubble?`<g transform="translate(0 ${-178})"><rect x="${-bw/2}" y="-26" width="${bw}" height="30" rx="15" fill="#fff" stroke="#E8A3B0" stroke-width="2"/><path d="M-6 3 L0 14 L6 3 Z" fill="#fff" stroke="#E8A3B0" stroke-width="2"/><rect x="-7" y="0" width="14" height="5" fill="#fff"/><text x="0" y="-6" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="13" fill="#4F5560">${esc(o.bubble)}</text></g>`:'';
  return `<g transform="translate(${x} ${by}) scale(${s})"><g ${o.bob?'class="bob"':''}>${body}</g>${bub}</g>`;
}
function dirScene(st){
  const sp=st.sp, bep=st.bep, tap=st.tapde, kh=st.khac;
  const name=['me','bo'];
  // vị trí
  const P=[]; // {kind,x,base,o}
  const workX = 150, help=250, tableY=262;
  const lab=['Mẹ','Bố','Con gái'];
  if(bep===2){
    P.push({kind:'me',x:110,base:300,o:{bob:1,armR:'48 -92'}},{kind:'bo',x:205,base:300,o:{bob:1,armL:'-46 -92'}},{kind:'con',x:285,base:300,o:{bob:1,armL:'-40 -92'}});
  } else {
    const main=name[bep], other=name[1-bep];
    P.push({kind:main,x:workX,base:300,o:{bob:1,armR:'46 -94'}});
    const praise = other==='bo' ? 'Vợ giỏi quá!' : 'Chồng giỏi quá!';
    if(kh===0) P.push({kind:other,x:450,base:tableY+56,o:{seated:1,bubble:praise,armL:'-34 -112',armR:'34 -112'}});
    if(kh===1) P.push({kind:other,x:help+5,base:300,o:{bob:1,armL:'-44 -90'}});
    P.push({kind:'con',x:540,base:tableY+40,o:{seated:1}});
  }
  const apronKind = tap===3?null:['me','bo','con'][tap];
  P.forEach(p=>{ if(p.kind===apronKind) p.o.apron=1; });
  const missing = apronKind && !P.some(p=>p.kind===apronKind);
  const prodCol=['#F2B544','#7CC4A8','#8FB8DE'][sp], prodTxt=['HẠT NÊM','RỬA BÁT','NƯỚC GIẶT'][sp];
  const station = sp===2
    ? `<rect x="52" y="186" width="96" height="114" rx="8" fill="#F7F9FB" stroke="#C7D3DE" stroke-width="3"/><circle cx="100" cy="246" r="32" fill="#DCEBF5" stroke="#9FB7CC" stroke-width="5"/><circle cx="100" cy="246" r="18" fill="#BFD7EA"/><rect x="62" y="196" width="40" height="8" rx="3" fill="#C7D3DE"/>`
    : `<rect x="40" y="212" width="270" height="88" fill="#EAD7BF"/><rect x="34" y="202" width="282" height="14" rx="4" fill="#D9BD9A"/>
       ${sp===0?`<rect x="70" y="182" width="58" height="22" rx="6" fill="#9AA5B1"/><rect x="64" y="178" width="70" height="8" rx="4" fill="#7E8995"/><path d="M84 170 q4 -10 0 -20 M100 170 q4 -10 0 -20 M116 170 q4 -10 0 -20" stroke="#C7D3DE" stroke-width="3" fill="none" stroke-linecap="round"/>`
               :`<rect x="62" y="196" width="80" height="10" rx="4" fill="#B9C8D6"/><path d="M110 196 v-26 h14" stroke="#9AA5B1" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="200" cy="196" rx="20" ry="5" fill="#fff" stroke="#C7D3DE" stroke-width="2"/><ellipse cx="200" cy="190" rx="20" ry="5" fill="#fff" stroke="#C7D3DE" stroke-width="2"/><ellipse cx="200" cy="184" rx="20" ry="5" fill="#fff" stroke="#C7D3DE" stroke-width="2"/>`}`;
  const prod = `<g transform="translate(${sp===2?172:290} ${sp===2?300:202})"><rect x="-21" y="-46" width="42" height="46" rx="${sp===0?4:10}" fill="${prodCol}"/>${sp?'<rect x="-6" y="-56" width="12" height="12" rx="3" fill="'+prodCol+'"/>':''}<text x="0" y="-18" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="6.5" fill="#fff">${prodTxt}</text></g>`;
  const people = P.filter(p=>!p.o.seated).map(p=>dirPerson(p.kind,p.x,p.base,p.o)).join('');
  const seated = P.filter(p=>p.o.seated).map(p=>dirPerson(p.kind,p.x,p.base,p.o)).join('');
  const sub = DIR_SLOGAN[sp](['Mẹ','Bố','Cả nhà'][st.cn]);
  return `
  <rect width="640" height="360" fill="#FFF8EE"/><rect y="300" width="640" height="60" fill="#F3E3CF"/>
  <rect x="40" y="58" width="200" height="70" rx="6" fill="#F1E2CE"/><line x1="140" y1="58" x2="140" y2="128" stroke="#E2CDB2" stroke-width="3"/>
  <rect x="440" y="60" width="130" height="90" rx="6" fill="#DCEBF5"/><line x1="505" y1="60" x2="505" y2="150" stroke="#fff" stroke-width="5"/><line x1="440" y1="105" x2="570" y2="105" stroke="#fff" stroke-width="5"/>
  ${station}${prod}${people}
  ${P.filter(p=>p.o.seated).map(p=>`<rect x="${p.x-26}" y="${tableY-58}" width="52" height="64" rx="10" fill="#E7CFAE"/>`).join('')}
  ${seated}
  <rect x="380" y="262" width="220" height="14" rx="5" fill="#D9BD9A"/><rect x="396" y="276" width="10" height="26" fill="#C9AA84"/><rect x="574" y="276" width="10" height="26" fill="#C9AA84"/>
  <ellipse cx="455" cy="258" rx="22" ry="6" fill="#fff"/><ellipse cx="530" cy="258" rx="18" ry="5" fill="#fff"/>
  <g stroke="#E8A3B0" stroke-width="5" fill="none"><path d="M14 40 V14 H40"/><path d="M600 14 H626 V40"/><path d="M14 320 V346 H40"/><path d="M600 346 H626 V320"/></g>
  <circle cx="602" cy="30" r="6" fill="#E26D7E"><animate attributeName="opacity" values="1;.2;1" dur="1.4s" repeatCount="indefinite"/></circle><text x="590" y="35" text-anchor="end" font-family="Nunito, sans-serif" font-weight="800" font-size="13" fill="#C86B7E">REC</text>
  <rect x="70" y="312" width="500" height="34" rx="6" fill="rgba(255,255,255,.92)"/><text x="320" y="335" text-anchor="middle" font-family="Baloo 2, Nunito, sans-serif" font-weight="700" font-size="17" fill="#4F5560">“${esc(sub)}”</text>
  ${missing?`<text x="320" y="44" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="700" font-size="13" fill="#C86B7E">Người đeo tạp dề không có trong cảnh, nên tạp dề bị bỏ trống</text>`:''}`;
}
function bindDirector(){
  const panel=$('[data-dirpanel]'); if(!panel) return;
  const svg=$('[data-dirsvg]'), out=$('[data-dirout]');
  const st={sp:0,bep:0,tapde:0,khac:0,cn:0}, touched=new Set();
  const paint=()=>{
    panel.innerHTML = DIR_STEPS.map((s,k)=>{ const off = s.id==='khac' && st.bep===2;
      return `<fieldset class="dir-step ${off?'off':''}"><legend><i>${k+1}</i>${esc(s.q)}</legend><div class="dir-chips">${s.o.map((o,j)=>`<button type="button" data-ds="${s.id}" data-dv="${j}" aria-pressed="${st[s.id]===j}" ${off?'disabled':''}>${esc(o)}</button>`).join('')}</div>${off?'<small>Cả nhà cùng làm, không còn “người còn lại”.</small>':''}</fieldset>`; }).join('')
      + `<button type="button" class="btn dir-go" data-dirgo>🎬 Bấm máy!</button>`;
    svg.innerHTML = dirScene(st);
    $('[data-dirprod]').textContent = 'Quảng cáo ' + DIR_STEPS[0].o[st.sp].toLowerCase();
  };
  panel.addEventListener('click',e=>{
    const b=e.target.closest('[data-ds]');
    if(b){ st[b.dataset.ds]=+b.dataset.dv; touched.add(b.dataset.ds); paint(); if(!out.hidden) reveal(false); return; }
    if(e.target.closest('[data-dirgo]')) reveal(true);
  });
  async function reveal(first){
    const rows=['bep','tapde','khac','cn'].filter(id=>!(id==='khac'&&st.bep===2));
    const match=rows.filter(id=>DIR_REAL[id].ok.includes(st[id])).length;
    const pct=Math.round(match/rows.length*100);
    const verdict = match===rows.length ? ['Khung hình quen thuộc','Khung hình của bạn giống hệt những quảng cáo thật mà nhóm phân tích. Nó “đúng chuẩn” đến mức người xem chẳng thấy gì lạ.']
      : match===0 ? ['Bạn đang phá khuôn!','Khung hình này hiếm gặp trong những quảng cáo nhóm khảo sát. Thử hình dung người xem sẽ thấy lạ ở đâu, và vì sao nó lạ?']
      : ['Nửa quen, nửa lạ','Một vài lựa chọn của bạn đã khác quảng cáo thật. Chỗ nào bạn thấy ngập ngừng nhất khi chọn?'];
    out.innerHTML = `<div class="dir-res">
      <div class="dir-meter"><span class="game-kick">Độ giống quảng cáo thật</span><b>${pct}%</b><div class="dir-bar"><i style="width:${pct}%"></i></div><p class="dir-v"><strong>${verdict[0]}</strong>${verdict[1]}</p></div>
      <ul class="dir-cmp">${rows.map(id=>{ const S=DIR_STEPS.find(s=>s.id===id), R=DIR_REAL[id], ok=R.ok.includes(st[id]); return `<li class="${ok?'same':'diff'}"><img src="${R.img}" alt="" loading="lazy"><div><span class="dir-q">${esc(S.q)}</span><span>Bạn chọn: <b>${esc(S.o[st[id]])}</b></span><span>Quảng cáo thật: <b>${esc(R.txt)}</b></span><small>${esc(R.ads)}</small></div><em>${ok?'Giống':'Khác'}</em></li>`; }).join('')}</ul>
      <div class="dir-crowd"><span class="game-kick">Mọi người chọn ai đeo tạp dề?</span><div class="results" data-dircrowd></div></div>
    </div>`;
    out.hidden=false;
    if(first){
      out.scrollIntoView({behavior:'smooth',block:'start'});
      T.track('interact','phong-dao-dien', rows.map(id=>id+':'+st[id]).join('|'));
      markActivityPlayed('act-director');
      vote('dd-tapde', st.tapde); vote('dd-bep', st.bep);
    }
    showResults($('[data-dircrowd]'),'dd-tapde',DIR_STEPS[2].o,st.tapde);
  }
  paint();
}

function scriptScene(n){
  const wall=n===1?'#E7EEF6':'#FFF8EE', floor=n===1?'#DCE3EC':'#F3E3CF';
  const bg=`<rect width="640" height="360" fill="${wall}"/><rect y="300" width="640" height="60" fill="${floor}"/>`;
  const counter=(sink)=>`<rect x="40" y="212" width="270" height="88" fill="#EAD7BF"/><rect x="34" y="202" width="282" height="14" rx="4" fill="#D9BD9A"/><rect x="40" y="58" width="200" height="70" rx="6" fill="#F1E2CE"/><line x1="140" y1="58" x2="140" y2="128" stroke="#E2CDB2" stroke-width="3"/>`+
    (sink?`<rect x="62" y="196" width="80" height="10" rx="4" fill="#B9C8D6"/><path d="M110 196 v-26 h14" stroke="#9AA5B1" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="225" cy="196" rx="20" ry="5" fill="#fff" stroke="#C7D3DE" stroke-width="2"/><ellipse cx="225" cy="190" rx="20" ry="5" fill="#fff" stroke="#C7D3DE" stroke-width="2"/>`
         :`<rect x="70" y="182" width="58" height="22" rx="6" fill="#9AA5B1"/><rect x="64" y="178" width="70" height="8" rx="4" fill="#7E8995"/><path d="M84 170 q4 -10 0 -20 M100 170 q4 -10 0 -20 M116 170 q4 -10 0 -20" stroke="#C7D3DE" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  const chair=x=>`<rect x="${x-26}" y="204" width="52" height="64" rx="10" fill="#E7CFAE"/>`;
  const table=`<rect x="380" y="262" width="220" height="14" rx="5" fill="#D9BD9A"/><rect x="396" y="276" width="10" height="26" fill="#C9AA84"/><rect x="574" y="276" width="10" height="26" fill="#C9AA84"/>`;
  if(n===0) return bg+counter(false)+`<rect x="440" y="60" width="130" height="90" rx="6" fill="#DCEBF5"/>`
    + dirPerson('bo',160,300,{apron:1,armR:'46 -94'}) + chair(460)+chair(545)
    + dirPerson('me',460,318,{seated:1,armL:'-14 -84',armR:'14 -84'}) + dirPerson('con',545,302,{seated:1})
    + table + `<g transform="translate(460 240)"><path d="M-30 -6 L0 0 L30 -6 L30 14 L0 20 L-30 14 Z" fill="#F7C9D2" stroke="#C86B7E" stroke-width="2"/><line x1="0" y1="0" x2="0" y2="20" stroke="#C86B7E" stroke-width="2"/></g>`
    + `<ellipse cx="545" cy="258" rx="18" ry="5" fill="#fff"/>`;
  if(n===1) return bg+`<rect x="70" y="60" width="130" height="100" rx="6" fill="#C9D7E8"/><circle cx="135" cy="105" r="22" fill="#FFF3D6"/><circle cx="146" cy="98" r="20" fill="#C9D7E8"/><circle cx="96" cy="80" r="2.5" fill="#fff"/><circle cx="178" cy="132" r="2" fill="#fff"/>`
    + `<circle cx="590" cy="188" r="46" fill="#FFF3D6" opacity=".8"/><rect x="570" y="230" width="44" height="70" rx="4" fill="#D9BD9A"/><path d="M576 200 h32 l-6 -26 h-20 Z" fill="#F6D46B"/><rect x="590" y="200" width="4" height="30" fill="#9AA5B1"/>`
    + `<rect x="300" y="262" width="260" height="38" rx="8" fill="#D9BD9A"/><rect x="300" y="226" width="22" height="74" rx="6" fill="#C9AA84"/><rect x="326" y="232" width="62" height="30" rx="12" fill="#fff"/>`
    + `<g><circle cx="352" cy="234" r="17" fill="#F3CDB0"/><path d="M336 232 Q338 214 352 216 Q366 214 368 232 Q358 222 336 232 Z" fill="#5A3A2B"/><circle cx="333" cy="226" r="7" fill="#5A3A2B"/><circle cx="371" cy="226" r="7" fill="#5A3A2B"/><rect x="341" y="219" width="22" height="8" rx="3" fill="#fff" stroke="#9FB7CC" stroke-width="1.5"/><path d="M345 240 q7 3 14 0" stroke="#C0606F" stroke-width="2" fill="none" stroke-linecap="round"/></g>`
    + `<rect x="362" y="238" width="190" height="30" rx="14" fill="#F6D46B"/>`
    + dirPerson('bo',270,300,{armR:'66 -80',armL:'-30 -92',bubble:'38 độ rồi, bố đây'})
    + `<rect x="226" y="196" width="6" height="20" rx="3" fill="#E26D7E"/>`
    + `<text x="460" y="80" text-anchor="middle" font-family="Baloo 2, Nunito, sans-serif" font-weight="800" font-size="26" fill="#9FB7CC">2:00</text>`;
  if(n===2) return bg+counter(true)+`<rect x="440" y="60" width="130" height="90" rx="6" fill="#DCEBF5"/>`
    + dirPerson('bo',165,300,{armR:'48 -100'}) + dirPerson('ba',300,300,{bubble:'Con rửa bát nhé!',armL:'-44 -96'})
    + `<rect x="500" y="120" width="70" height="180" rx="4" fill="#E9D6BD"/><circle cx="560" cy="210" r="4" fill="#C9AA84"/>`
    + dirPerson('me',470,300,{armR:'34 -60'}) + `<rect x="494" y="236" width="26" height="22" rx="5" fill="#E8A3B0"/>`;
  return bg+`<rect x="215" y="40" width="210" height="140" rx="10" fill="#fff" stroke="#C7D3DE" stroke-width="3"/>
    <text x="320" y="72" text-anchor="middle" font-family="Baloo 2, Nunito, sans-serif" font-weight="800" font-size="18" fill="#C86B7E">BẢNG VIỆC NHÀ</text>
    <g font-family="Nunito, sans-serif" font-weight="800" font-size="15" fill="#4F5560"><text x="240" y="104">Nấu cơm</text><text x="400" y="104" text-anchor="end">Bố</text><text x="240" y="132">Rửa bát</text><text x="400" y="132" text-anchor="end">Mẹ</text><text x="240" y="160">Đi chợ</text><text x="400" y="160" text-anchor="end">Con</text></g>
    <g stroke="#E8A3B0" stroke-width="2"><line x1="240" y1="112" x2="400" y2="112"/><line x1="240" y1="140" x2="400" y2="140"/></g>`
    + dirPerson('me',150,300,{armR:'40 -110'}) + dirPerson('bo',490,300,{armL:'-48 -150'}) + dirPerson('con',320,300,{armL:'-36 -100',armR:'36 -100'});
}

function bindGames(){ bindSwipe(); bindDirector(); }