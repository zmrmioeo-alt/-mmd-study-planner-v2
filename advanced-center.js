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
 bar.innerHTML='<button type="button" id="upland-search-open" class="uac-search" aria-label="جست‌وجوی سراسری"><span>⌕</span><span>جست‌وجو در UPLAND…</span><kbd>Ctrl K</kbd></button><button type="button" id="upland-notice-open" class="uac-bell" aria-label="باز کردن اعلان‌های برنامه">♧ <small>اعلان‌ها</small></button>';
 const main=shell.querySelector("main.main")||shell;main.prepend(bar);
 const modal=document.createElement("section");modal.id="upland-search-modal";modal.className="uac-modal hidden";modal.innerHTML='<div class="uac-backdrop" data-uac-close></div><div class="uac-dialog" role="dialog" aria-modal="true" aria-label="جست‌وجوی سراسری"><div class="uac-dialog-head"><b>جست‌وجوی سراسری</b><button type="button" data-uac-close aria-label="بستن">×</button></div><input id="uac-search-input" type="search" placeholder="نام بخش، ابزار یا موضوع را بنویس…" autocomplete="off"><div id="uac-search-results" class="uac-results"><p>برای شروع، نام چیزی را بنویس.</p></div><small>برای بازکردن نتیجه، روی آن کلیک کن · Esc برای بستن</small></div>';
 shell.append(modal);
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
 box.innerHTML='<div class="uad-heading"><div><span>PERSONAL EXPERIENCE</span><h3>شخصی‌سازی پیشرفته</h3><p>ظاهر و رفتار محیط را برای همین حساب تنظیم کن.</p></div></div><div class="uac-pref-grid"><label>اندازه نوشته<select id="uac-font"><option value="normal">معمولی</option><option value="large">درشت</option><option value="larger">خیلی درشت</option></select></label><label>فاصله اجزا<select id="uac-density"><option value="comfortable">استاندارد</option><option value="compact">فشرده</option></select></label><label>حرکت رابط<select id="uac-motion"><option value="full">انیمیشن عادی</option><option value="reduced">حرکت کمتر</option></select></label><label>رنگ تأکیدی<select id="uac-accent"><option value="default">رنگ فعلی برنامه</option><option value="teal">فیروزه‌ای</option><option value="blue">آبی</option><option value="purple">بنفش</option><option value="amber">کهربایی</option></select></label></div><div class="uac-pref-actions"><button id="uac-save-prefs" class="primary" type="button">ذخیره شخصی‌سازی</button><button id="uac-reset-prefs" class="secondary" type="button">بازنشانی</button><span id="uac-pref-status" role="status"></span></div><div class="uad-heading uac-backup-heading"><div><span>DATA PORTABILITY</span><h3>پشتیبان‌گیری و بازیابی</h3><p>نسخه‌ای از داده‌های محلی و تنظیمات این مرورگر تهیه کن.</p></div></div><div class="uac-backup-actions"><button id="uac-export-backup" class="primary" type="button">↓ دریافت فایل پشتیبان</button><label class="secondary uac-file-label">↑ بازیابی از فایل<input id="uac-import-backup" type="file" accept="application/json,.json"></label></div><p class="uac-backup-note">فایل پشتیبان شامل وظایف، برنامه‌های ثابت، تنظیمات برنامه‌ریز و داده‌های محلی این مرورگر است. بازیابی، داده‌های آنلاین را با شناسه رکورد ادغام می‌کند و چیزی را حذف نمی‌کند؛ اطلاعات حساب و پیام‌ها در فایل نیستند. فایل را در جای امن نگه دار و با دیگران به اشتراک نگذار.</p>';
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
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||/supabase|auth-token|access_token|refresh_token|session_v1|personal-session/i.test(k))continue;const value=localStorage.getItem(k);try{const parsed=JSON.parse(value);if(parsed?.access_token||parsed?.refresh_token||parsed?.session?.access_token)continue}catch(_){}if(/^(upland_|mmd_|theme|appearance|planner)/i.test(k))local[k]=value}
 const payload={format:"UPLAND-LOCAL-BACKUP",schema:1,createdAt:new Date().toISOString(),accountId:uid,warning:"این فایل شامل داده‌های محلی این مرورگر است و نسخهٔ کامل پایگاه دادهٔ آنلاین نیست.",localStorage:local,personalPreferences:readPrefs(),snapshot:{tasks:state.tasks||[],routines:state.routines||[],settings:state.settings||{}}};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="upland-backup-"+new Date().toISOString().slice(0,10)+".json";document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);toast("فایل پشتیبان محلی آماده شد.");
}
async function importBackup(e){
 const file=e.target.files?.[0];if(!file)return;
 if(file.size>8*1024*1024){toast("حجم فایل پشتیبان بیش از حد مجاز است.");e.target.value="";return}
 const reader=new FileReader();reader.onload=async()=>{try{
  const data=JSON.parse(reader.result);if(data.format!=="UPLAND-LOCAL-BACKUP"||data.schema!==1||!data.localStorage)throw new Error("ساختار فایل پشتیبان معتبر نیست.");
  const uid=user()?.id||"guest";if(data.accountId&&data.accountId!==uid&&!confirm("این فایل برای حساب دیگری تهیه شده است. وظایف، برنامه‌ها و تنظیمات آن به حساب فعلی منتقل می‌شوند؛ ادامه می‌دهی؟"))return;
  if(!confirm("بازیابی، داده‌های محلی را جایگزین و وظایف، برنامه‌های ثابت و تنظیمات پشتیبان را با داده‌های حساب فعلی ادغام/به‌روزرسانی می‌کند؛ رکوردهای فعلی حذف نمی‌شوند. ادامه می‌دهی؟"))return;
  const state=window.__UPLAND_STATE,db=state?.db,accountId=state?.currentUser?.id;
  if(!db||!accountId)throw new Error("برای بازیابی اطلاعات آنلاین ابتدا وارد حساب شو.");
  const remap=rows=>(Array.isArray(rows)?rows:[]).map(row=>({...row,user_id:accountId}));
  if(data.snapshot?.tasks?.length){const rows=remap(data.snapshot.tasks);if(rows.some(x=>!x.id))throw new Error("یکی از وظایف فایل پشتیبان شناسه معتبر ندارد.");const result=await db.from("study_tasks").upsert(rows,{onConflict:"id"});if(result.error)throw result.error}
  if(data.snapshot?.routines?.length){const rows=remap(data.snapshot.routines);if(rows.some(x=>!x.id))throw new Error("یکی از برنامه‌های ثابت فایل پشتیبان شناسه معتبر ندارد.");const result=await db.from("routines").upsert(rows,{onConflict:"id"});if(result.error)throw result.error}
  if(data.snapshot?.settings&&Object.keys(data.snapshot.settings).length){const row={...data.snapshot.settings,user_id:accountId};const result=await db.from("planner_settings").upsert(row,{onConflict:"user_id"});if(result.error)throw result.error}
  for(const [k,v] of Object.entries(data.localStorage)){if(/supabase|auth-token|access_token|refresh_token|session_v1|personal-session/i.test(k))continue;try{const parsed=JSON.parse(String(v));if(parsed?.access_token||parsed?.refresh_token||parsed?.session?.access_token)continue}catch(_){}if(/^(upland_|mmd_|theme|appearance|planner)/i.test(k))localStorage.setItem(k,String(v))}
  if(data.personalPreferences&&typeof data.personalPreferences==="object")savePrefs(data.personalPreferences);
  toast("بازیابی و ادغام اطلاعات پشتیبان انجام شد؛ صفحه دوباره بارگذاری می‌شود.");setTimeout(()=>location.reload(),900);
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
 const pages=[...document.querySelectorAll("#app-view .page")].map(p=>{const content=p.innerText||"";const at=content.toLocaleLowerCase("fa").indexOf(term);return {page:p.id.replace(/^page-/,""),label:p.querySelector("h1,h2,h3")?.innerText||p.id,content,desc:at>=0?content.slice(Math.max(0,at-45),at+100):content.slice(0,110)}});
 const all=[...items,...pages].filter((x,i,a)=>a.findIndex(y=>y.page===x.page)===i).filter(x=>(x.label+" "+(x.content||x.desc)).toLocaleLowerCase("fa").includes(term)).slice(0,12);
 el.innerHTML=all.length?all.map(x=>'<button type="button" data-uac-result data-page="'+esc(x.page)+'"><b>'+esc(x.label)+'</b><small>'+esc(x.desc)+'</small></button>').join(""):"<p>نتیجه‌ای پیدا نشد.</p>";
}
function noticeKey(){return "upland_notice_read_"+(user()?.id||"guest")}
function getNotices(){return (window.__announcements||[]).map(x=>({id:String(x.id),title:x.title||"اطلاعیه",body:x.body||"",date:x.created_at||"",kind:"announcement"}))}
function wireNotices(){
 $("upland-notice-open").addEventListener("click",()=>{$("notification-toggle")?.click()});
}
document.addEventListener("DOMContentLoaded",()=>{inject();const obs=new MutationObserver(records=>{if($("page-admin")&&!$("upland-admin-dashboard"))buildAdminDashboard();if($("page-settings")&&!$("uac-personal-settings"))buildPersonalSettings();if(records.some(r=>r.target.id==="admin-users"||r.target.id==="admin-users"||r.target.id==="announcement-list"))renderAdminStats()});if($("app-view"))obs.observe($("app-view"),{childList:true,subtree:true});});
window.addEventListener("load",()=>{setTimeout(()=>{if($("upland-command-bar"))renderAdminStats()},800)});
})();