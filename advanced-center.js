(()=>{"use strict";
const $=id=>document.getElementById(id),fa=n=>new Intl.NumberFormat("fa-IR").format(n);
const user=()=>window.__UPLAND_STATE?.currentUser||null,profile=()=>window.__UPLAND_STATE?.profile||null;
const prefKey=()=>"upland_advanced_prefs_"+(user()?.id||"guest");
const readPrefs=()=>{try{return JSON.parse(localStorage.getItem(prefKey())||"{}")}catch(_){return {}}};
const savePrefs=v=>{try{localStorage.setItem(prefKey(),JSON.stringify(v))}catch(_){toast("ذخیره تنظیمات ممکن نشد؛ فضای مرورگر را بررسی کن.")}};
function toast(t){const el=$("toast");if(el){el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2600)}}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function inject(){
 const shell=$("app-view");if(!shell||$("upland-command-bar"))return;
 const bar=document.createElement("div");bar.id="upland-command-bar";bar.className="upland-command-bar";
 bar.innerHTML='<button type="button" id="upland-search-open" class="uac-search" aria-label="جست‌وجوی سراسری"><span>⌕</span><span>جست‌وجو در UPLAND…</span><kbd>Ctrl K</kbd></button><button type="button" id="upland-notice-open" class="uac-bell" aria-label="مرکز اعلان‌ها">♧<i id="uac-unread-dot"></i></button>';
 shell.prepend(bar);
 const modal=document.createElement("section");modal.id="upland-search-modal";modal.className="uac-modal hidden";modal.innerHTML='<div class="uac-backdrop" data-uac-close></div><div class="uac-dialog" role="dialog" aria-modal="true" aria-label="جست‌وجوی سراسری"><div class="uac-dialog-head"><b>جست‌وجوی سراسری</b><button type="button" data-uac-close aria-label="بستن">×</button></div><input id="uac-search-input" type="search" placeholder="نام بخش، ابزار یا موضوع را بنویس…" autocomplete="off"><div id="uac-search-results" class="uac-results"><p>برای شروع، نام چیزی را بنویس.</p></div><small>برای بازکردن نتیجه، روی آن کلیک کن · Esc برای بستن</small></div>';
 shell.append(modal);
 const notice=document.createElement("section");notice.id="upland-notice-modal";notice.className="uac-modal hidden";notice.innerHTML='<div class="uac-backdrop" data-uac-close></div><div class="uac-dialog uac-notice-dialog" role="dialog" aria-modal="true" aria-label="مرکز اعلان‌ها"><div class="uac-dialog-head"><div><b>مرکز اعلان‌ها</b><small>اطلاعیه‌ها و رویدادهای مهم حساب</small></div><button type="button" data-uac-close aria-label="بستن">×</button></div><div id="uac-notice-list" class="uac-results"></div><button id="uac-mark-read" class="secondary" type="button">علامت‌گذاری همه به‌عنوان خوانده‌شده</button></div>';
 shell.append(notice);
 buildAdminDashboard();buildPersonalSettings();wireSearch();wireNotices();applyPrefs(); 
}
function buildAdminDashboard(){
 const page=$("page-admin");if(!page||$("upland-admin-dashboard"))return;
 const box=document.createElement("section");box.id="upland-admin-dashboard";box.className="uad-shell";
 box.innerHTML='<div class="uad-heading"><div><span>UPLAND CONTROL CENTER</span><h3>داشبورد مدیریتی</h3><p>نمای کلی وضعیت سامانه و ابزارهای مدیریتی</p></div><button id="uad-refresh" class="secondary" type="button">↻ به‌روزرسانی آمار</button></div><div class="uad-stats" id="uad-stats"></div><div class="uad-bottom"><div><b>وضعیت سرویس</b><p>رابط کاربری فعال است؛ اتصال پایگاه داده هنگام بارگذاری بخش‌ها بررسی می‌شود.</p></div><span class="uad-live"><i></i> پنل آماده</span></div>';
 page.insertBefore(box,page.firstChild);renderAdminStats();
 $("uad-refresh").addEventListener("click",renderAdminStats);
}
function renderAdminStats(){
 const el=$("uad-stats");if(!el)return;
 const users=window.__adminUsers||[],ann=window.__announcements||[];
 const active=users.filter(x=>x.is_active&&!x.is_banned).length,banned=users.filter(x=>x.is_banned).length;
 const cards=[["کاربران ثبت‌شده",users.length,"♙"],["حساب‌های فعال",active,"✓"],["حساب‌های مسدود",banned,"⊘"],["اطلاعیه‌های منتشرشده",ann.length,"▤"]];
 el.innerHTML=cards.map(x=>'<article class="uad-stat"><span>'+x[2]+'</span><small>'+x[0]+'</small><b>'+fa(x[1])+'</b></article>').join("");
}
function buildPersonalSettings(){
 const page=$("page-settings");if(!page||$("uac-personal-settings"))return;
 const box=document.createElement("section");box.id="uac-personal-settings";box.className="uac-personal form-panel";
 box.innerHTML='<div class="uad-heading"><div><span>PERSONAL EXPERIENCE</span><h3>شخصی‌سازی پیشرفته</h3><p>ظاهر و رفتار محیط را برای همین حساب تنظیم کن.</p></div></div><div class="uac-pref-grid"><label>اندازه نوشته<select id="uac-font"><option value="normal">معمولی</option><option value="large">درشت</option><option value="larger">خیلی درشت</option></select></label><label>فاصله اجزا<select id="uac-density"><option value="comfortable">استاندارد</option><option value="compact">فشرده</option></select></label><label>حرکت رابط<select id="uac-motion"><option value="full">انیمیشن عادی</option><option value="reduced">حرکت کمتر</option></select></label><label>رنگ تأکیدی<select id="uac-accent"><option value="default">رنگ فعلی برنامه</option><option value="teal">فیروزه‌ای</option><option value="blue">آبی</option><option value="purple">بنفش</option><option value="amber">کهربایی</option></select></label></div><div class="uac-pref-actions"><button id="uac-save-prefs" class="primary" type="button">ذخیره شخصی‌سازی</button><button id="uac-reset-prefs" class="secondary" type="button">بازنشانی</button><span id="uac-pref-status" role="status"></span></div><div class="uad-heading uac-backup-heading"><div><span>DATA PORTABILITY</span><h3>پشتیبان‌گیری و بازیابی</h3><p>نسخه‌ای از داده‌های محلی و تنظیمات این مرورگر تهیه کن.</p></div></div><div class="uac-backup-actions"><button id="uac-export-backup" class="primary" type="button">↓ دریافت فایل پشتیبان</button><label class="secondary uac-file-label">↑ بازیابی از فایل<input id="uac-import-backup" type="file" accept="application/json,.json"></label></div><p class="uac-backup-note">فایل پشتیبان شامل تنظیمات و داده‌های محلی قابل‌دسترسی این مرورگر است؛ سوابق حساب و اطلاعات پایگاه دادهٔ آنلاین را جایگزین نمی‌کند. فایل را در جای امن نگه دار و با دیگران به اشتراک نگذار.</p>';
 page.append(box);
 const p=readPrefs();for(const [id,k] of [["uac-font","font"],["uac-density","density"],["uac-motion","motion"],["uac-accent","accent"]])$(id).value=p[k]||({font:"normal",density:"comfortable",motion:"full",accent:"default"}[k]);
 $("uac-save-prefs").addEventListener("click",()=>{const v={font:$("uac-font").value,density:$("uac-density").value,motion:$("uac-motion").value,accent:$("uac-accent").value};savePrefs(v);applyPrefs();$("uac-pref-status").textContent="تنظیمات ذخیره شد."});
 $("uac-reset-prefs").addEventListener("click",()=>{localStorage.removeItem(prefKey());["uac-font","uac-density","uac-motion","uac-accent"].forEach((id,i)=>$(id).value=["normal","comfortable","full","default"][i]);applyPrefs();$("uac-pref-status").textContent="تنظیمات به حالت اولیه برگشت."});
 $("uac-export-backup").addEventListener("click",exportBackup);
 $("uac-import-backup").addEventListener("change",importBackup);
}
function applyPrefs(){
 const p=readPrefs(),root=document.documentElement;
 root.dataset.uacFont=p.font||"normal";root.dataset.uacDensity=p.density||"comfortable";root.dataset.uacMotion=p.motion||"full";root.dataset.uacAccent=p.accent||"default";
}
function exportBackup(){
 const state=window.__UPLAND_STATE||{},uid=user()?.id||"guest",local={};
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||/supabase|auth-token|access_token|refresh_token/i.test(k))continue;if(/^(upland_|mmd_|theme|appearance|planner)/i.test(k))local[k]=localStorage.getItem(k)}
 const payload={format:"UPLAND-LOCAL-BACKUP",schema:1,createdAt:new Date().toISOString(),accountId:uid,warning:"این فایل شامل داده‌های محلی این مرورگر است و نسخهٔ کامل پایگاه دادهٔ آنلاین نیست.",localStorage:local,personalPreferences:readPrefs(),snapshot:{tasks:state.tasks||[],routines:state.routines||[],settings:state.settings||{}}};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="upland-backup-"+new Date().toISOString().slice(0,10)+".json";document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);toast("فایل پشتیبان محلی آماده شد.");
}
function importBackup(e){
 const file=e.target.files?.[0];if(!file)return;
 if(file.size>8*1024*1024){toast("حجم فایل پشتیبان بیش از حد مجاز است.");e.target.value="";return}
 const reader=new FileReader();reader.onload=()=>{try{
  const data=JSON.parse(reader.result);if(data.format!=="UPLAND-LOCAL-BACKUP"||data.schema!==1||!data.localStorage)throw new Error("ساختار فایل پشتیبان معتبر نیست.");
  const uid=user()?.id||"guest";if(data.accountId&&data.accountId!==uid&&!confirm("این فایل برای حساب دیگری تهیه شده است. فقط داده‌های محلی قابل بازیابی وارد این مرورگر می‌شوند؛ ادامه می‌دهی؟"))return;
  if(!confirm("بازیابی، داده‌های محلی هم‌نام را جایگزین می‌کند. قبل از ادامه از اطلاعات فعلی پشتیبان بگیر. ادامه می‌دهی؟"))return;
  for(const [k,v] of Object.entries(data.localStorage)){if(/supabase|auth-token|access_token|refresh_token/i.test(k))continue;if(/^(upland_|mmd_|theme|appearance|planner)/i.test(k))localStorage.setItem(k,String(v))}
  if(data.personalPreferences&&typeof data.personalPreferences==="object")savePrefs(data.personalPreferences);
  toast("بازیابی داده‌های محلی انجام شد؛ صفحه دوباره بارگذاری می‌شود.");setTimeout(()=>location.reload(),900);
 }catch(err){toast(err.message||"خواندن فایل ناموفق بود.")}finally{e.target.value=""}};reader.readAsText(file);
}
function wireSearch(){
 const open=()=>{$("upland-search-modal").classList.remove("hidden");$("uac-search-input").value="";renderSearch("");$("uac-search-input").focus()};
 $("upland-search-open").addEventListener("click",open);
 $("uac-search-input").addEventListener("input",e=>renderSearch(e.target.value));
 $("upland-search-modal").addEventListener("click",e=>{if(e.target.closest("[data-uac-close]"))$("upland-search-modal").classList.add("hidden");const b=e.target.closest("[data-uac-result]");if(b){$("upland-search-modal").classList.add("hidden");document.querySelector('[data-page="'+CSS.escape(b.dataset.page)+'"]')?.click()}});
 document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();open()}if(e.key==="Escape")document.querySelectorAll(".uac-modal").forEach(x=>x.classList.add("hidden"))});
}
function renderSearch(q){
 const el=$("uac-search-results"),term=q.trim().toLocaleLowerCase("fa");if(!term){el.innerHTML="<p>برای شروع، نام چیزی را بنویس.</p>";return}
 const items=[...document.querySelectorAll("#main-nav [data-page]")].filter(b=>b.dataset.page).map(b=>({page:b.dataset.page,label:b.innerText.trim(),desc:"رفتن به بخش"}));
 const pages=[...document.querySelectorAll("#app-view .page")].map(p=>({page:p.id.replace(/^page-/,""),label:p.querySelector("h1,h2,h3")?.innerText||p.id,desc:(p.innerText||"").slice(0,110)}));
 const all=[...items,...pages].filter((x,i,a)=>a.findIndex(y=>y.page===x.page)===i).filter(x=>(x.label+" "+x.desc).toLocaleLowerCase("fa").includes(term)).slice(0,12);
 el.innerHTML=all.length?all.map(x=>'<button type="button" data-uac-result data-page="'+esc(x.page)+'"><b>'+esc(x.label)+'</b><small>'+esc(x.desc)+'</small></button>').join(""):"<p>نتیجه‌ای پیدا نشد.</p>";
}
function noticeKey(){return "upland_notice_read_"+(user()?.id||"guest")}
function getNotices(){return (window.__announcements||[]).map(x=>({id:String(x.id),title:x.title||"اطلاعیه",body:x.body||"",date:x.created_at||"",kind:"announcement"}))}
function wireNotices(){
 $("upland-notice-open").addEventListener("click",()=>{renderNotices();$("upland-notice-modal").classList.remove("hidden")});
 $("upland-notice-modal").addEventListener("click",e=>{if(e.target.closest("[data-uac-close]"))$("upland-notice-modal").classList.add("hidden")});
 $("uac-mark-read").addEventListener("click",()=>{localStorage.setItem(noticeKey(),JSON.stringify(getNotices().map(x=>x.id)));renderNotices();toast("همه اطلاعیه‌ها خوانده‌شده علامت خوردند.")});
 renderNotices();
}
function renderNotices(){
 const rows=getNotices();let read=[];try{read=JSON.parse(localStorage.getItem(noticeKey())||"[]")}catch(_){}
 const unread=rows.filter(x=>!read.includes(x.id)).length,dot=$("uac-unread-dot");if(dot)dot.classList.toggle("is-visible",unread>0);
 const el=$("uac-notice-list");if(!el)return;
 el.innerHTML=rows.length?rows.map(x=>'<article class="uac-notice '+(read.includes(x.id)?"is-read":"")+'"><span></span><div><b>'+esc(x.title)+'</b><p>'+esc(x.body)+'</p><small>'+esc(x.date?new Date(x.date).toLocaleString("fa-IR"):"")+'</small></div></article>').join(""):'<p class="uac-empty">فعلاً اطلاعیه‌ای برای نمایش وجود ندارد.</p>';
}
document.addEventListener("DOMContentLoaded",()=>{inject();const obs=new MutationObserver(()=>{if($("page-admin")&&!$("upland-admin-dashboard"))buildAdminDashboard();if($("page-settings")&&!$("uac-personal-settings"))buildPersonalSettings()});if($("app-view"))obs.observe($("app-view"),{childList:true,subtree:true});});
window.addEventListener("load",()=>{setTimeout(()=>{if($("upland-command-bar")){renderAdminStats();renderNotices()}},800)});
})();