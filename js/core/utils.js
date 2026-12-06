/* ================= HELPERS & STORAGE ================= */

const YT = id => 'https://www.youtube.com/watch?v=' + id;

const lsx = { get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} } };
const ssx = { get(k){ try{ return sessionStorage.getItem(k); }catch(e){ return null; } }, set(k,v){ try{ sessionStorage.setItem(k,v); }catch(e){} } };

const store = {
  get(k){ try{ return JSON.parse(localStorage.getItem('nk-'+k)); }catch(e){ return null; } },
  set(k,v){ try{ localStorage.setItem('nk-'+k, JSON.stringify(v)); }catch(e){} }
};

const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
function shot(img, tag, ratioClass){ return `<div class="shot duo ${ratioClass||''}">${tag?`<span class="tag">${esc(tag)}</span>`:''}<img src="${img}" alt="" loading="lazy"></div>`; }
function placeholder(a){ return `<div class="ph" role="img" aria-label="Chỗ đặt ảnh chụp màn hình"><div><strong>${esc(a.brand)} · ${esc(a.year)}</strong>Chỗ đặt ảnh chụp màn hình<br>“${esc(a.title)}”<br><span style="opacity:.75">nhóm thay ảnh sau</span></div></div>`; }

function linkify(s){ return esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,)])/g,'<a href="$1" target="_blank" rel="noopener">$1</a>'); }