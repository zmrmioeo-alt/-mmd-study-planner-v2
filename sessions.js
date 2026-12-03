/* UPLAND online sessions */
(()=>{
"use strict";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fa=n=>new Intl.NumberFormat("fa-IR").format(n);
const canHost=()=>!!currentUser&&(!!profile?.is_admin||profile?.account_type==="teacher"||(typeof isManagementAdmin==="function"&&isManagementAdmin()));
const fmtDate=value=>new Intl.DateTimeFormat("fa-IR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date(value));
const fmtTime=value=>new Intl.DateTimeFormat("fa-IR",{hour:"2-digit",minute:"2-digit"}).format(new Date(value));
function safeUrl(raw){try{const u=new URL(raw);return ["https:","http:"].includes(u.protocol)?u.href:null}catch(_){return null}}
function sessionCard(s){
 const start=new Date(s.starts_at),end=new Date(start.getTime()+Number(s.duration_minutes)*60000),now=new Date();
 const ready=now>=new Date(start.getTime()-15*60000)&&now<=end;
 const ended=now>end,soon=!ended&&!ready;
 const state=ended?"پایان‌یافته":ready?"در حال برگزاری / آماده ورود":"برنامه‌ریزی‌شده";
 const url=safeUrl(s.meeting_url);
 return '<article class="session-card '+(ready?'is-live':ended?'is-ended':'')+'"><div class="session-card-top"><span class="session-status '+(ready?'live':ended?'ended':'upcoming')+'">'+(ready?'● ':ended?'✓ ':'◷ ')+state+'</span><span class="session-duration">◷ '+fa(s.duration_minutes)+' دقیقه</span></div><h3>'+esc(s.title)+'</h3><p class="session-desc">'+esc(s.description||"توضیحی ثبت نشده است.")+'</p><div class="session-meta"><span>▣ '+esc(fmtDate(s.starts_at))+'</span><b>'+esc(fmtTime(s.starts_at))+'</b></div><div class="session-host">برگزارکننده: <strong>'+esc(s.host_name||"مدرس جلسه")+'</strong></div><div class="session-actions">'+(url?'<a class="session-join '+(!ready?'disabled':'')+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" '+(!ready?'aria-disabled="true" tabindex="-1"':'')+'>'+(ready?'ورود به جلسه ↗':ended?'جلسه تمام شده':'ورود از ۱۵ دقیقه قبل')+'</a>':'<span>لینک جلسه معتبر نیست</span>')+(s.host_id===currentUser.id||canHost()?'<button type="button" class="session-delete" data-session-delete="'+esc(s.id)+'">حذف</button>':'')+'</div></article>';
}
async function loadSessions(){
 const box=$("sessions-list");if(!box||!currentUser)return;
 box.innerHTML='<div class="sessions-empty">در حال بارگذاری جلسات...</div>';
 $("sessions-create-wrap")?.classList.toggle("hidden",!canHost());
 const {data,error}=await db.from("online_sessions").select("*").order("starts_at",{ascending:true}).limit(100);
 if(error){box.innerHTML='<div class="sessions-empty error">دریافت جلسات ناموفق بود: '+esc(error.message)+'</div>';return}
 const rows=data||[];
 if(!rows.length){box.innerHTML='<div class="sessions-empty"><span>◉</span><b>هنوز جلسه‌ای ثبت نشده</b><p>به‌محض انتشار جلسه جدید، اینجا نمایش داده می‌شود.</p></div>';return}
 const upcoming=rows.filter(s=>new Date(s.starts_at).getTime()+Number(s.duration_minutes)*60000>=Date.now());
 const past=rows.filter(s=>!upcoming.includes(s));
 box.innerHTML=(upcoming.length?'<div class="sessions-group-title">جلسات آینده و در حال برگزاری</div>'+upcoming.map(sessionCard).join(""):'')+(past.length?'<details class="sessions-past"><summary>جلسات برگزارشده ('+fa(past.length)+')</summary>'+past.reverse().map(sessionCard).join("")+'</details>':'');
}
document.addEventListener("click",e=>{
 if(e.target.closest('[data-page="sessions"]'))setTimeout(loadSessions,60);
 if(e.target.closest("#sessions-refresh"))loadSessions();
 const del=e.target.closest("[data-session-delete]");
 if(del){const id=del.dataset.sessionDelete;if(!confirm("این جلسه حذف شود؟"))return;db.from("online_sessions").delete().eq("id",id).then(({error})=>{if(error){toast("حذف جلسه ناموفق بود: "+error.message);return}toast("جلسه حذف شد.");loadSessions()})}
});
document.addEventListener("submit",async e=>{
 if(e.target.id!=="sessions-form")return;e.preventDefault();
 const form=e.target,btn=form.querySelector('button[type="submit"]'),msg=$("sessions-form-message");
 const title=$("session-title").value.trim(),description=$("session-description").value.trim(),url=safeUrl($("session-url").value.trim()),start=$("session-start").value,duration=Number($("session-duration").value);
 if(!title||!url||!start){msg.textContent="عنوان، لینک معتبر و زمان جلسه را کامل کنید.";return}
 const when=new Date(start);if(Number.isNaN(when.getTime())){msg.textContent="زمان جلسه معتبر نیست.";return}
 if(when.getTime()<Date.now()-60000){msg.textContent="زمان شروع نمی‌تواند در گذشته باشد.";return}
 btn.disabled=true;msg.textContent="در حال انتشار...";
 const {error}=await db.from("online_sessions").insert({title,description,meeting_url:url,starts_at:when.toISOString(),duration_minutes:duration,host_id:currentUser.id,host_name:profile?.display_name||currentUser.email||"مدرس جلسه",published:true});
 btn.disabled=false;
 if(error){msg.textContent="ثبت جلسه انجام نشد: "+error.message;return}
 form.reset();$("session-duration").value="60";msg.textContent="جلسه با موفقیت منتشر شد.";toast("جلسه آنلاین منتشر شد.");loadSessions();
});
window.loadOnlineSessions=loadSessions;
})();
