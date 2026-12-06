/* ================= ĐO LƯỜNG & KẾT NỐI API =================
   NK_CONFIG.ENDPOINT: '/api' (Cloudflare Pages Functions) hoặc URL đầy đủ (để trống = bản xem trước).
   NK_CONFIG.GA4_ID: Measurement ID dạng G-XXXXXXX (để trống = không dùng Google Analytics). */
const NK = Object.assign({ GA4_ID:'', ENDPOINT:'' }, window.NK_CONFIG || {});
const LIVE = location.protocol !== 'file:' && /^(https?:\/\/|\/)/.test(NK.ENDPOINT || '');

function rid(){ const a=new Uint8Array(12); try{ crypto.getRandomValues(a); }catch(e){ for(let i=0;i<12;i++) a[i]=Math.random()*256|0; } return Array.from(a,b=>b.toString(16).padStart(2,'0')).join(''); }
const T = {
  vid:'', sid:'', src:{}, q:[], consent:null, step:0,
  passive:new Set(['page_view','section_view','interact','journey_step','outbound_click']),
  init(){
    this.vid = lsx.get('nk-vid') || ('v'+rid()); lsx.set('nk-vid', this.vid);
    this.consent = lsx.get('nk-consent');
    const now=Date.now(), last=+(ssx.get('nk-last')||0); let sid=ssx.get('nk-sid');
    if(!sid || now-last>30*60e3){ sid='s'+rid(); ssx.set('nk-sid',sid); ssx.set('nk-src', JSON.stringify(this.readSrc())); ssx.set('nk-step','0'); }
    this.sid=sid; ssx.set('nk-last', String(now)); this.step=+(ssx.get('nk-step')||0);
    try{ this.src=JSON.parse(ssx.get('nk-src')) || this.readSrc(); }catch(e){ this.src=this.readSrc(); }
    if(this.consent==='all') this.loadGA();
    setInterval(()=>this.flush(), 5000);
    document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') this.flush(); });
    addEventListener('pagehide',()=>this.flush());
  },
  readSrc(){
    let p; try{ p=new URLSearchParams(location.search); }catch(e){ p=new URLSearchParams(''); }
    let source=p.get('utm_source')||'', medium=p.get('utm_medium')||'', campaign=p.get('utm_campaign')||'', content=p.get('utm_content')||'';
    if(!source && p.get('fbclid')) source='facebook';
    if(!source && document.referrer){ try{ const h=new URL(document.referrer).hostname; if(h && h!==location.hostname){ source=/facebook|fb\.|messenger/.test(h)?'facebook':h; medium=medium||'referral'; } }catch(e){} }
    return { source:source||'(direct)', medium, campaign, content };
  },
  route(){ return (location.hash||'').replace('#','') || 'trang-chu'; },
  track(type,item,value){
    if(this.passive.has(type) && this.consent!=='all') return;
    ssx.set('nk-last', String(Date.now()));
    const ev={ type, route:this.route(), item:String(item==null?'':item).slice(0,60), value:String(value==null?'':value).slice(0,120) };
    if(LIVE){ this.q.push(ev); if(this.q.length>=20) this.flush(); }
    if(window.gtag && this.consent==='all'){
      if(type==='page_view') gtag('event','page_view',{ page_title:'Ngoài Khung · '+ev.route, page_location: location.origin+location.pathname+location.search+'#'+ev.route });
      else gtag('event', type, { item_id:ev.item, value_text:ev.value, page_route:ev.route });
    }
  },
  payload(kind,extra){ return JSON.stringify(Object.assign({ kind, visitor:this.vid, session:this.sid, src:this.src, device: innerWidth<700?'mobile':'desktop' }, extra)); },
  flush(){
    if(!LIVE || !this.q.length) return;
    const events=this.q.splice(0,25);
    try{ fetch(NK.ENDPOINT,{ method:'POST', mode:'no-cors', keepalive:true, headers:{'Content-Type':'text/plain;charset=utf-8'}, body:this.payload('events',{events}) }); }catch(e){}
  },
  async post(kind,extra){
    if(!LIVE) return { ok:false, error:'preview' };
    this.flush();
    try{ const r=await fetch(NK.ENDPOINT,{ method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:this.payload(kind,extra) }); return await r.json(); }
    catch(e){ return { ok:false, error:'network' }; }
  },
  async results(items){
    if(!LIVE) return null;
    try{ const r=await fetch(NK.ENDPOINT+(NK.ENDPOINT.indexOf('?')>=0?'&':'?')+'action=results&items='+encodeURIComponent(items.join(','))); const j=await r.json(); return j && j.ok ? j.results : null; }
    catch(e){ return null; }
  },
  setConsent(v){ this.consent=v; lsx.set('nk-consent', v); hideConsent(); if(v==='all'){ this.loadGA(); this.track('page_view'); } },
  loadGA(){
    if(!/^G-[A-Z0-9]{4,}$/.test(NK.GA4_ID||'') || window.gtag) return;
    const s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+NK.GA4_ID; document.head.appendChild(s);
    window.dataLayer=window.dataLayer||[]; window.gtag=function(){ dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', NK.GA4_ID, { send_page_view:false });
  },
  journey(n){ if(n>this.step){ this.step=n; ssx.set('nk-step', String(n)); this.track('journey_step','', n); } },
  hit(route){
    if(!LIVE) return;
    try{ fetch(NK.ENDPOINT,{ method:'POST', mode:'no-cors', keepalive:true, headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify({ kind:'hit', route, src:this.src, device: innerWidth<700?'mobile':'desktop' }) }); }catch(e){}
  }
};
function showConsent(){ const c=document.getElementById('consent'); if(c) c.hidden=false; }
function hideConsent(){ const c=document.getElementById('consent'); if(c) c.hidden=true; }

/* ================= READING PROGRESS STATE ================= */

let seen = store.get('seen') || [];
function markSeen(id){ if(!seen.includes(id)){ seen.push(id); store.set('seen', seen); } paintTrail(); }

let done = store.get('done') || [];
function markDone(id){ if(!done.includes(id)){ done.push(id); store.set('done', done); T.track('interact','doc-xong-'+id,''); paintTrail(); } }
const doneCount = () => TOPICS.filter(t=>done.includes(t.id)).length;
function statusOf(t){ return done.includes(t.id) ? 'done' : seen.includes(t.id) ? 'open' : 'new'; }
const STATUS_TXT = { done:'Đã đọc', open:'Đang đọc dở', new:'Chưa đọc' };
function nextUnread(){ return TOPICS.find(t=>!done.includes(t.id)); }
function fullTitle(t){ return t.sub ? `${t.title}: ${t.sub}` : t.title; }