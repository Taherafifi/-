/* ===== الكتائب والمزامنة السحابية ===== */
const SB='https://rooooavlrrlveuznoxul.supabase.co',KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJvb29vYXZscnJsdmV1em5veHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM0Mzg3NjIsImV4cCI6MjEwOTAxNDc2Mn0.-5Bs8gOGcnAZXYHCzl7THEjUs28GKreBWkMuXTjORWI';

/* التحقق من الروبوت اتشال من الصفحة: Supabase مش بيفرض كابتشا، فمفيش أي سكربت من Cloudflare بيتحمّل */
let TS_WID = null, TS_TOKEN = '';
const tsNeed = () => {}, tsReset = () => {}, tsMount = () => {}, tsBody = (o) => o;
const LS=localStorage,ER={code_invalid:'الكود غلط أو مستخدم قبل كده أو منتهي',already_member:'الحساب ده مسجّل في كتيبة بالفعل','Invalid login credentials':'الإيميل أو كلمة السر غلط','User already registered':'الإيميل ده مسجّل قبل كده، سجّل دخول',not_authenticated:'سجّل دخول الأول',session_expired:'الجلسة انتهت. سجّل الدخول تاني.',forbidden:'مش مسموح لك بالعملية دي',bad_proof:'الصورة مش مقبولة، جرّب صورة تانية',bad_amount:'المبلغ غلط',too_many_pending:'عندك ٥ طلبات منتظرة. استنى التأكيد أو الغي واحد',already_decided:'الطلب ده اتقرر فيه قبل كده',balance_unknown:'الأرصدة لسه ما اتحدّثتش. افتح الميس واحفظ أي تعديل وانتظر المزامنة وبعدين حاول تاني',muted:'مسؤول الميس كتّمك مؤقتًا',rate_limited:'بتبعت بسرعة، استنى شوية',too_late:'عدّى ١٥ دقيقة على الرسالة ومينفعش تتحذف','Email not confirmed':'لازم تأكّد الإيميل الأول من الرسالة اللي وصلتك'};
function ermAttached(m){
 const p=String(m).split(':'),bn=p[1]||'كتيبة',mg=p[2]||'المسؤول',ph=(p[3]||'').trim();
 const num=/^[0-9]{6,}$/.test(ph)?ph:'';
 return 'انت لسه متسجل في كتيبة «'+bn+'». مش هينفع تدخل كتيبة تانية قبل ما المسؤول '+mg+' يعملك فصل. '
  +(num?('رقمه <a href="tel:'+num+'" style="font-weight:700">'+num+'</a> — كلّمه واطلب منه الفصل، وبعدها ادخل بالكود الجديد.'):'كلّم مسؤول الكتيبة واطلب منه الفصل، وبعدها ادخل بالكود الجديد.');
}
const NETRE=/^(timeout|offline)$|Load failed|Failed to fetch|NetworkError|Network request failed|ERR_NETWORK|The Internet connection appears to be offline/i;
const erm=m=>/^still_attached:/.test(String(m))?ermAttached(String(m)):/captcha/i.test(String(m))?'تأكيد «مش روبوت» انتهت مدته أو اتستخدم قبل كده. اضغط المربع اللي تحت تاني، وبعدها اضغط الزرار.':NETRE.test(String(m))?'مفيش اتصال بالإنترنت. تسجيل الدخول أول مرة محتاج نت، وبعد كده التطبيق بيفتح أوفلاين.':/^balance_not_zero:/.test(m)?('مينفعش تفصله، حسابه مش مصفّى ('+(+m.split(':')[1]>0?'عليه ':'له ')+Math.abs(+m.split(':')[1])+' جنيه). صفّي حسابه الأول.'):ER[m]||(/password/i.test(m)?pwMsg(String(m)):(/Expected 3 parts|JWT|jwt|invalid claim|token is expired|Invalid API key|PGRST30[0-9]/i.test(String(m))?'الجلسة انتهت. سجّل الدخول تاني.':(/[\u0600-\u06FF]/.test(String(m))?m:'حصلت مشكلة مؤقتة. جرّب تاني بعد شوية')));
const AU={get:()=>{try{return JSON.parse(LS.getItem('mess_auth'))}catch(e){return null}},set:v=>LS.setItem('mess_auth',JSON.stringify(v))};
function authOK(a){try{
 if(!a||typeof a!=='object')return false;
 const t=String(a.access||''),parts=t.split('.');
 if(parts.length!==3||!parts[0]||!parts[1]||!parts[2])return false;
 let exp=+a.exp||0;
 if(!exp){const b=parts[1].replace(/-/g,'+').replace(/_/g,'/');const pl=JSON.parse(decodeURIComponent(escape(atob(b))));exp=(+pl.exp||0)*1000}
 if(exp&&Date.now()>exp&&!a.refresh)return false;
 return true}catch(e){return false}}
const pack=j=>({access:j.access_token,refresh:j.refresh_token,exp:Date.now()+j.expires_in*1000,uid:j.user.id,email:j.user.email});
async function raw(p,o,t){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),20000);
try{const r=await fetch(SB+p,Object.assign({cache:'no-store',signal:ac.signal,headers:{apikey:KEY,'Content-Type':'application/json',Authorization:'Bearer '+(t||KEY)}},o||{}));const x=await r.text();let j=null;try{j=x?JSON.parse(x):null}catch(e){}if(!r.ok)throw new Error((j&&(j.message||j.msg||j.error_description||j.error))||'HTTP '+r.status);return j}
catch(e){if(e.name=='AbortError')throw new TypeError('timeout');throw e}finally{clearTimeout(tm)}}
async function tok(){let a=AU.get();if(!a)throw new Error('not_authenticated');if(!authOK(a)){LS.removeItem('mess_auth');throw new Error('session_expired')}if(Date.now()>a.exp-60000){a=pack(await raw('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:a.refresh})}));AU.set(a)}return a.access}
async function rawRetry(p,o,t){try{return await raw(p,o,t)}catch(e){const m=String((e&&e.message)||e);if(!NETRE.test(m))throw e;try{console.info('sofra: retry after '+m)}catch(x){}await new Promise(r=>setTimeout(r,800));return await raw(p,o,t)}}
const rpc=async(n,b)=>raw('/rest/v1/rpc/'+n,{method:'POST',body:JSON.stringify(b||{})},await tok());
/* حذف الحساب من جوه التطبيق (شرط آب ستور 5.1.1(v)) */
async function delAccount(){
 const t=prompt('اكتب كلمة «حذف» عشان نأكد حذف حسابك نهائيًا. الحذف مش بيرجع.');
 if(String(t||'').trim()!=='حذف'){try{toast('ما اتحذفش')}catch(e){}return}
 try{
  await rpc('delete_my_account',{});
  try{AU.set(null)}catch(e){}
  try{LS.clear()}catch(e){}
  try{sessionStorage.clear()}catch(e){}
  location.reload();
 }catch(e){
  const m=String((e&&e.message)||e);
  if(/owner_has_members/.test(m)){alert('أنت مسؤول كتيبة فيها أعضاء. انقل المسؤولية لحد تاني أو افصل الأعضاء، وبعدها احذف حسابك.');return}
  alert(erm(m));
 }
}
window.delAccount=delAccount;

const sel=async q=>raw('/rest/v1/'+q,{},await tok());
const isNative=()=>!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
const normCode=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^A-Za-z0-9]/g,'').toUpperCase();
let OFFSTART=false,RECOV=false,HERR='',P=null,ver=0,tm=null,busy=false,applying=false,GM='in',GSTEP=1,GCODE='';
const WA_DEV='https://wa.me/201123017448?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85%20%D8%B9%D9%84%D9%8A%D9%83%D9%85%D8%8C%20%D8%A3%D9%86%D8%A7%20%D8%B9%D8%A7%D9%8A%D8%B2%20%D8%A3%D8%AF%D8%AE%D9%84%20%D8%B9%D9%84%D9%89%20%D8%B3%D9%81%D8%B1%D8%A9%20%D9%88%D9%85%D8%AD%D8%AA%D8%A7%D8%AC%20%D9%83%D9%88%D8%AF%20%D8%A7%D9%84%D9%83%D8%AA%D9%8A%D8%A8%D8%A9%20%D9%84%D9%88%20%D8%B3%D9%85%D8%AD%D8%AA';
function snWa(){try{return String((SN&&SN.data&&SN.data.wa)||'').replace(/\D/g,'')}catch(e){return ''}}
let WCS=null;
let WCLINES=null;
function mealTable(root){
 const t=root.querySelector('table[data-mtb]');
 if(t)return t;
 const tbs=root.querySelectorAll('table');
 for(const tb of tbs){const f=tb.rows[0];if(f&&f.querySelectorAll('th').length>=6)return tb}
 return null}
function stmtLines(root){const ml=(SN&&SN.data&&SN.data.ml)||[],out=[];
 if(!root)return out;
 const tbl=mealTable(root);
 if(tbl){const used={};
  for(const tr of tbl.rows){
   if(tr.querySelector('th'))continue;
   if(String(tr.className).indexOf('tot')>-1)continue;
   const c=tr.cells;if(!c||c.length<6)continue;
   const raw=(c[0].textContent||'').trim();
   /* خانة اليوم في الكشف فيها التاريخ وتحته الوقت — بنفصلهم، وإلا الاتنين يلزقوا في الرسالة */
   const dm=raw.match(/\d{1,2}\/\d{1,2}\/\d{4}/)||raw.match(/\d{4}-\d{1,2}-\d{1,2}/);
   const date=dm?dm[0]:raw;
   const restT=dm?raw.replace(dm[0],'').trim():'';
   const nameEl=c[1].querySelector('b');
   const name=((nameEl&&nameEl.textContent)||'').trim();
   const amount=(c[5].textContent||'').trim();
   let idx=-1;
   for(let i=0;i<ml.length;i++){if(used[i])continue;const m=ml[i];if(fmtD(m.d)!==date||String(m.n||'')!==name||f(m.a)!==amount)continue;idx=i;break}
   if(idx<0)for(let i=0;i<ml.length;i++){if(used[i])continue;const m=ml[i];if(fmtD(m.d)!==date||String(m.n||'')!==name)continue;idx=i;break}
   if(idx>=0)used[idx]=1;
   const mm=idx>=0?ml[idx]:null;
   const tm=(mm&&mm.at)?fmtT(mm.at):(/^\d{1,2}:\d{2}/.test(restT)?restT:'');
   out.push({k:'s'+out.length,desc:'وجبة '+name+(mm&&mm.t?' ('+mm.t+')':''),date:date,time:tm,id:(mm&&mm.id)||''});
  }}
 return out}
function stmtTag(root,lines){
 if(!root)return;
 if(!lines){lines=stmtLines(root);WCLINES=lines}
 if(!lines||!lines.length)return;
 const tbl=mealTable(root);
 let i=0;
 const mk=function(ln){const b=document.createElement('button');b.type='button';b.className='g wbtn';
  b.style.cssText='margin-top:4px;min-height:26px;padding:0 8px;font-size:10.5px;white-space:nowrap;display:inline-block;line-height:1.2';
  b.textContent='في حاجة غلط؟';
  b.onclick=function(ev){if(ev)ev.stopPropagation();wcOpen(ln.k)};
  return b};
 if(tbl){
  for(const tr of tbl.rows){
   if(tr.querySelector('th'))continue;
   if(String(tr.className).indexOf('tot')>-1)continue;
   const c=tr.cells;if(!c||c.length<6)continue;
   const ln=lines[i++];if(!ln)continue;
   if(c[1].querySelector('.wbtn'))continue;
   c[1].appendChild(mk(ln));
  }
  return}
 const blocks=root.querySelectorAll('.mblk');
 for(const bl of blocks){
  if(bl.className.indexOf('mblk-tot')>-1)continue;
  const ln=lines[i++];if(!ln)continue;
  if(bl.querySelector('.wbtn'))continue;
  const f2=bl.querySelector('.mblk-f');
  if(f2){const w=document.createElement('span');w.style.cssText='flex:0 0 auto';w.appendChild(mk(ln));f2.appendChild(w)}
 }}
function wcRows(){const d=(SN&&SN.data)||{},rows=[];const b=d.bal;
 if(typeof b==='number')rows.push({k:'bal',desc:(b>0?'الحساب — المتبقي عليك '+f(b)+' جنيه':b<0?'الحساب — ليك عند الميس '+f(-b)+' جنيه':'الحساب — حسابك خالص'),date:fmtD(new Date()),time:'',id:''});
 const st=WCLINES||[];
 if(st.length)rows.push.apply(rows,st);
 else (d.ml||[]).forEach(function(m,i){rows.push({k:'m'+i,desc:'وجبة '+m.n+' ('+m.t+')',date:fmtD(m.d),time:m.at?fmtT(m.at):'',id:m.id||''})});
 return rows}
function wcOpen(key){const rows=wcRows();if(!rows.length)return;
 if(!WCS){WCS=document.createElement('div');WCS.id='wcsheet';WCS.style.cssText='position:fixed;inset:0;z-index:100002;background:rgba(31,20,24,.45);display:none;align-items:flex-end;justify-content:center;direction:rtl';document.body.appendChild(WCS)}
 const sel=rows.some(r=>r.k==key)?key:rows[0].k;
 WCS.innerHTML='<div style="background:var(--bg);width:100%;max-width:560px;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 30px rgba(0,0,0,.18)"><h2 style="margin:0 0 6px;font-size:17px">في حاجة غلط في إيه؟</h2><p class="mu" style="margin:0 0 10px">اختار السطر الغلط، واكتب السبب، وبعدها ابعته للمسؤول.</p><label class="f">السطر الغلط</label><select id="wcLine" style="font-size:13px">'+rows.map(function(r){return '<option value="'+r.k+'"'+(r.k==sel?' selected':'')+'>'+esc(r.date)+' — '+esc(r.desc)+'</option>'}).join('')+'</select><label class="f">السبب</label><textarea id="wcWhy" rows="3" maxlength="400" placeholder="اكتب اللي شايفه غلط..."></textarea><div id="wcMsg" class="pay"></div><div style="display:flex;gap:8px;align-items:stretch;margin-top:8px">'+(snWa()?'<button class="b" id="wcGoWa" onclick="wcSend(\'wa\')" style="flex:1 1 0;min-width:0;font-size:13px;padding:0 8px">إرسال على واتساب</button>':'')+'<button class="b" id="wcGoChat" onclick="wcSend(\'chat\')" style="flex:1 1 0;min-width:0;font-size:13px;padding:0 8px">إرسال في شات البرنامج</button><button class="g" onclick="wcClose()" style="flex:0 0 auto;font-size:13px;padding:0 12px">إلغاء</button></div></div>';
 WCS.style.display='flex';setTimeout(function(){const t=document.getElementById('wcWhy');if(t)t.focus()},80)}
function wcClose(){if(WCS)WCS.style.display='none'}
function wcRef(){return 'WC-'+Date.now().toString(36).slice(-4).toUpperCase()+Math.random().toString(36).slice(2,4).toUpperCase()}
function wcWhen(r){return 'يوم '+(r.date||'')+(r.time?' الساعة '+r.time:' — الوقت مش مسجل')}
function wcMsg(r,why,cid){
 const nm=(P&&(P.display_name||P.name))||'';
 return 'السلام عليكم، أنا '+nm+'. في حاجة غلط في '+r.desc+' '+wcWhen(r)+'.'
  +(r.id?'\nمرجع الوجبة: '+r.id:'')
  +'\nمرجع الشكوى: '+cid
  +'\n\nكلامي:\n'+why;
}
function wcSend(via){const rows=wcRows(),el=document.getElementById('wcLine'),t=document.getElementById('wcWhy'),m=document.getElementById('wcMsg');
 const why=((t&&t.value)||'').trim(),key=(el&&el.value)||'',r=rows.find(function(x){return x.k==key})||rows[0];
 if(!why){if(m)m.textContent='اكتب السبب الأول.';return}
 if(!r){if(m)m.textContent='اختار السطر الأول.';return}
 const cid=wcRef();
 const msg=wcMsg(r,why,cid);
 const to=snWa();
 if((via||(to?'wa':'chat'))=='wa'){
  if(!to)return;
  try{window.open('https://wa.me/'+to+'?text='+encodeURIComponent(msg),'_blank')}catch(e){}
  if(m)m.textContent='';wcClose();return}
 const bt=document.getElementById('wcGoChat');if(bt)bt.disabled=true;
 rpc('send_message',{p_body:msg,p_kind:'complaint'}).then(function(id){try{pushNotifyEvent('chat',id)}catch(e){}
  try{if(P&&P.role=='officer'){OCMPMSGS=null;oCmpLoad(1)}}catch(e){}
  if(m)m.textContent='';wcClose()}).catch(function(e){if(bt)bt.disabled=false;if(m)m.textContent=erm(e.message)})}
function waWrongHref(desc,date){const to=snWa();if(!to)return '';const nm=(P&&(P.display_name||P.name))||'';const msg='السلام عليكم، أنا '+nm+'. في حاجة غلط في '+desc+' يوم '+(date||'')+':';return 'https://wa.me/'+to+'?text='+encodeURIComponent(msg)}
const gv=i=>(document.getElementById(i)||{}).value||'';
const gate=document.createElement('div');gate.id='gate';gate.style.cssText='position:fixed;inset:0;z-index:99999;background:var(--bg);overflow:auto;padding:0;display:none;direction:rtl;font-family:inherit';document.body.appendChild(gate);
const statusPills=document.createElement('div');statusPills.id='statusPills';statusPills.style.cssText='display:flex;align-items:center;flex-wrap:wrap;gap:6px;direction:rtl';(document.getElementById('hstat')||document.body).appendChild(statusPills);
const pl=document.createElement('div');pl.style.cssText='position:relative;z-index:9999;direction:rtl;pointer-events:auto;background:var(--card);color:var(--label2);border:.5px solid var(--sep);border-radius:16px;padding:5px 11px;font-size:12px;opacity:.95;display:none';pl.onclick=()=>acctMenu();statusPills.appendChild(pl);
function statRow(){const hs=document.getElementById('hstat');if(!hs)return;let any=false;for(const c of statusPills.children){if(c.style.display!='none'&&c.textContent.trim())any=true}hs.style.display=any?'':'none'}
/* آخر مرة السيرفر ردّ علينا فعلاً — الرقم اللي على الشيب لازم يكون حقيقي */
const ASYNC_V=(function(){
 /* نسخة السكربت هي نفس النسخة اللي في اللينك اللي حمّله (?v=...)، فمستحيل تختلف عن الصفحة اللي طالباه.
    لو اللينك جه من غير نسخة (كاش قديم أو استدعاء يدوي)، بنمشي على نسخة الصفحة. */
 try{var sc=document.currentScript&&document.currentScript.src||'';var m=/[?&]v=(\d+)/.exec(sc);if(m&&m[1])return m[1]}catch(e){}
 return String(window.PAGE_V||'');
})();
/* LASTOK = آخر مرة اتحفظت فيها البيانات فعلاً على السيرفر (مش مجرد قراءة) */
let LASTOK=0,SYNERR=null,OKNOW=false;
try{LASTOK=+LS.getItem('mess_lastsave')||+LS.getItem('mess_lastok')||0}catch(e){LASTOK=0}
function markOk(){LASTOK=Date.now();OKNOW=true;SYNERR=null;try{LS.setItem('mess_lastsave',String(LASTOK));LS.removeItem('mess_lastok');LS.removeItem('mess_lasterr')}catch(e){}}
function saveErr(m,d){try{LS.setItem('mess_lasterr',JSON.stringify({t:Date.now(),m:String(m||''),d:d?String(d):''}))}catch(e){}}
const lastErr=()=>{try{return JSON.parse(LS.getItem('mess_lasterr'))}catch(e){return null}}
/* أكواد السيرفر بتتحوّل لجُمل يفهمها، والاسم الخام ما يظهرش له */
const ERRS={
 gas_conservation:'حساب الغاز مش متوازن: تكلفة الأسطوانة لازم تساوي الباقي منها زائد اللي اتخصم على الوجبات.',
 gas_state_missing:'بيانات الغاز ناقصة في الحفظ ده. حدّث البيانات وجرّب تاني.',
 gas_closed_history_changed:'حاولت تعدّل في غاز شهر مقفول. الشهور المقفولة ما تتغيّرش.',
 gas_closed_month_changed:'حاولت تعدّل في شهر مقفول. الشهور المقفولة ما تتغيّرش.',
 gas_closed_period_allocation:'توزيع الغاز في فترة مقفولة مش بيتغيّر.',
 gas_settled_meal_changed:'الوجبة دي غازها اتوزّع خلاص، مش ينفع تتغيّر كده.',
 gas_invalid_archive_transfer:'نقل الغاز للأرشيف مش مظبوط.',
 gas_meal_unlinked:'في وجبة مربوطة بأسطوانة مش موجودة.',
 gas_period_mismatch:'الغاز مربوط بفترة غير الشهر اللي بتحفظه.',
 gas_duplicate_cylinder:'نفس الأسطوانة متسجلة مرتين.',
 gas_multiple_open:'فيه أكتر من أسطوانة مفتوحة في نفس الوقت.',
 gas_shares_sum:'مجموع أنصبة الغاز مش مساوي تكلفة الأسطوانة.',
 gas_share_not_eater:'في حد متحسب عليه غاز وهو مش من اللي أكلوا.',
 gas_share_guest:'حساب الغاز للضيوف مش مظبوط.',
 gas_unsettled_not_open:'أسطوانة لسه ما اتوزّعتش، مش ينفع تتقفل كده.',
 gas_reversal_not_latest:'مش ينفع ترجّع عملية غاز قديمة قبل اللي بعدها.',
 gas_purchase_cost:'تكلفة شراء الغاز مش مظبوطة.',
 gas_issued_cost:'تكلفة الغاز المصروف مش مظبوطة.',
 gas_source:'مصدر الغاز مش محدد صح.',
 gas_cylinder_id:'رقم الأسطوانة مش مظبوط.',
 gas_cylinder_shape:'بيانات الأسطوانة ناقصة.',
 gas_cylinders_type:'قيمة الغاز مش بالشكل المطلوب.',
 gas_cents_integer:'مبلغ الغاز لازم يكون رقم صحيح بالقروش.',
 gas_cost_integer:'تكلفة الغاز لازم تكون رقم صحيح بالقروش.',
 gas_remaining_integer:'باقي الأسطوانة لازم يكون رقم صحيح بالقروش.',
 gas_share_integer:'نصيب الغاز لازم يكون رقم صحيح بالقروش.',
 version_conflict:'حد تاني عدّل في نفس الوقت. حدّث البيانات وجرّب تاني.',
 not_found:'مفيش حاجة بالرقم ده على السيرفر.',
 too_large:'البيانات كبيرة أكتر من المسموح.',
 forbidden:'الحساب ده مش مسموح له يحفظ التعديل ده.'
};
/* الأرقام اللي كسرت حساب الغاز، من نفس اللي اتبعت للسيرفر */
function gasMismatchText(p){
 const cyls=(p&&p.gasCylinders)||[],meals=(p&&p.meals)||[],arch=(p&&p.arch)||[];
 const alloc={};
 meals.concat(arch).forEach(function(m){if(m&&m.gasCylinder&&typeof m.gasCents==='number')alloc[m.gasCylinder]=(alloc[m.gasCylinder]||0)+m.gasCents});
 const out=[];
 cyls.forEach(function(c){const cost=+c.costCents||0,rem=+c.remainingCents||0,al=alloc[c.id]||0,diff=cost-(rem+al);
  if(diff!==0)out.push('أسطوانة الغاز: التكلفة '+f(cost/100)+'، الباقي '+f(rem/100)+'، المتخصم '+f(al/100)+'، الفرق '+f(diff/100))});
 return out.join(' · ')}
function errSentence(m){
 const raw=String(m||'').trim();
 const key=raw.split(':')[0];
 if(ERRS[key])return ERRS[key];
 if(!raw||raw=='err')return 'التعديل ما اتحفظش. جرّب تاني.';
 return 'التعديل ما اتحفظش. جرّب تاني.'
}

/* السيرفر ردّ علينا (قراءة) — ده مش معناه إن الحفظ شغال */
function markHeard(){SYNERR=null}
function markErr(m){SYNERR=(m===undefined?'err':String(m||'err'));OKNOW=false}
function pillTarget(){let sp=document.getElementById('statusPills');const hs=document.getElementById('hstat');
 if(!sp){sp=statusPills;if(hs&&sp.parentElement!==hs)hs.appendChild(sp)}
 if(!hs){try{toast('مفيش مكان للشيب في الهيدر')}catch(e){}}
 return sp}
const hhmm=t=>{const d=new Date(t);return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)};
function pill(s){
 const tgt=pillTarget();if(!tgt){try{toast('الشيب مش قادر يظهر')}catch(e){}}
 if(!P){pl.style.display='none';statRow();return}
 pl.style.display='block';
 if(demoMode()){pl.textContent='وضع التجربة';statRow();return}
 if(window.PAGE_V&&String(window.PAGE_V)!==ASYNC_V){pl.textContent='⚠ تحديث ناقص';statRow();return}
 const dirty=!!LS.getItem('mess_dirty'),bad=!!SYNERR||s=='err';
 if(navigator.onLine===false){pl.textContent='مش متصل'+(dirty?'، تعديلاتك هتتزامن':'');statRow();return}
 if(dirty){pl.textContent=bad?'⚠ مش متزامن':'جاري المزامنة';statRow();return}
 if(bad){pl.textContent='⚠ آخر مزامنة '+(LASTOK?hhmm(LASTOK):'—');statRow();return}
 if(OKNOW&&LASTOK){pl.textContent='متزامن';statRow();return}
 pl.textContent=LASTOK?('آخر مزامنة '+hhmm(LASTOK)):'لسه ما اتزامنش';statRow();
}
const GTXT={in:['أهلاً بيك.','سجّل دخولك وكمّل شغل الميس من أي مكان.'],new:['يلا نبدأ.','اعمل كتيبتك بكود الدعوة، وابدأ حساب الميس.'],join:['انضم لكتيبتك.','اكتب كود الدعوة اللي وصلك من مسؤول الميس.']};
function gateDraw(msg){const a=AU.get(),inM=GM=='in';
gate.style.display='block';
const modes=a?[['new','كتيبة جديدة'],['join','انضمام بدعوة']]:[['in','دخول'],['new','كتيبة جديدة'],['join','انضمام بدعوة']];
const gt=GTXT[GM]||GTXT.in;
gate.innerHTML=`<div class="g2wrap m-${GM}">
<div class="g2hero">
 <div class="g2lock"><img class="mk" src="logo-icon.png" alt=""><picture><source media="(prefers-color-scheme:dark)" srcset="logo-wordmark-cream.png"><img class="wm" src="logo-wordmark-light.png" alt="سُفرة"></picture></div>
 <h1 class="g2title">${gt[0]}</h1><p class="g2sub">${gt[1]}</p>
</div>
<div class="g2sheet">
 <div class="g2seg">${modes.map(([k,l])=>`<span class="${GM==k?'on':''}" onclick="GM='${k}';GSTEP=1;GCODE='';gateDraw()">${l}</span>`).join('')}</div>
 ${a&&!inM?`<p class="g2signed">مسجّل بـ ${esc(a.email)}</p>`:''}
 ${inM?'':(GSTEP==1?`<div class="g2field"><svg viewBox="0 0 24 24"><use href="#i-key"/></svg><span class="lab">${GM=='new'?'كود الكتيبة':'كود الدعوة'}</span><input id="g_code" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" dir="ltr"></div>
 <p class="g2wa"><a class="g2link" style="font-size:12.5px;font-weight:600;opacity:.92" href="${WA_DEV}" target="_blank" rel="noopener">مش معاك كود؟ كلّم المطور</a></p>`
 :`<p class="g2signed">الكود <b dir="ltr" style="letter-spacing:.6px">${esc(GCODE)}</b> · <a class="g2link" href="#" onclick="GSTEP=1;GCODE='';gateDraw();return false">تغيير</a></p>`)}
 ${a||(!inM&&GSTEP==1)?'':`<div class="g2field"><svg viewBox="0 0 24 24"><use href="#i-mail"/></svg><span class="lab">الإيميل</span><input id="g_em" type="email" autocomplete="email" inputmode="email" dir="ltr" value="${esc(LS.getItem('mess_last_em')||'')}"></div>
 <div class="g2field"><svg viewBox="0 0 24 24"><use href="#i-lock"/></svg><span class="lab">كلمة السر</span><div class="g2pw"><input id="g_pw" type="password" autocomplete="${inM?'current-password':'new-password'}"><button type="button" id="g_pw_e" class="eye" onclick="eyeT('g_pw')" aria-label="إظهار كلمة السر">${EYE}</button></div></div>
 ${inM?`<a class="g2link" href="#" onclick="fpw();return false">نسيت كلمة السر؟</a>`:''}`}
 ${(!inM&&GSTEP==2&&GM=='new')?`<div class="g2field"><svg viewBox="0 0 24 24"><use href="#i-bank"/></svg><span class="lab">اسم الكتيبة</span><input id="g_bn"></div><div class="g2field"><svg viewBox="0 0 24 24"><use href="#i-person"/></svg><span class="lab">اسمك</span><input id="g_nm"></div>`:''}

 <p class="g2err${msg&&msg.indexOf('الجلسة انتهت')===0?' note':''}">${msg?`<span class="dot"></span><span>${esc(msg)}</span>`:''}</p>
 <button class="g2btn" id="g_go" onclick="gateGo()">${inM?'دخول':GSTEP==1?'التالي':(GM=='new'?'إنشاء الكتيبة':'انضمام')}</button>
 ${!a&&GM!='in'&&GSTEP==2?`<p class="g2note">هتوصلك رسالة تأكيد على الإيميل. لو ما ظهرتش بص في السبام (Junk).</p>`:''}
 ${a?`<button class="g2btn alt" onclick="doLogout(1)">تسجيل الخروج من الحساب</button>`:''}
</div></div>`;
 TS_WID=null;TS_TOKEN='';tsMount()}
async function gateGo(){const bt=document.getElementById('g_go');bt.disabled=true;let cd='';try{if(GM!='in'){
if(GSTEP==1){cd=normCode(gv('g_code'));if(cd.length!=12)throw new Error('الكود لازم يكون ١٢ حرف ورقم، والمكتوب '+cd.length+'. اتأكد منه (تقدر تلصقه بدل ما تكتبه)')
let ck;try{ck=await raw('/rest/v1/rpc/code_kind',{method:'POST',body:JSON.stringify({p_code:cd})})}catch(e){ck=undefined}
/* الردود اللي مش من التلاتة الحية ليها جملتها، ومفيش واحدة منهم بتقدّم الشاشة: كود اتستخدم
   قبل كده مش كود غلط، والراجل اللي بيعيد كود خلص بيتقال له يطلب واحد جديد مش يتأكد منه */
if(ck===undefined)throw new Error('مش عارفين نتأكد من الكود دلوقتي — النت قطع أو السيرفر ما ردّش. جرّب تاني.');
if(ck===null||ck===''||ck==='unknown')throw new Error('الكود ده مش موجود. اتأكد منه، أو اطلب كود جديد من المسؤول.');
if(ck==='used')throw new Error('الكود ده اتستخدم قبل كده — كل كود بيفتح حساب واحد بس. اطلب كود جديد من المسؤول.');
if(ck==='expired')throw new Error('الكود ده انتهت صلاحيته. اطلب كود جديد من المسؤول.');
if(ck==='empty')throw new Error('اكتب الكود الأول.');
if(ck!='battalion'&&ck!='deputy'&&ck!='officer')throw new Error('السيرفر رد برد مش مفهوم للتطبيق. جرّب تاني، ولو فضل كده كلّم المسؤول.');
if(GM=='new'&&ck!='battalion')throw new Error('الكود ده كود دعوة، استخدم «انضمام بدعوة»');
if(GM=='join'&&ck=='battalion')throw new Error('الكود ده كود كتيبة جديدة، استخدم «كتيبة جديدة»');
GCODE=cd;GSTEP=2;gateDraw();return}
cd=GCODE}
if(!AU.get()){const em=gv('g_em').trim(),pw=gv('g_pw');if(!em||!pw)throw new Error('اكتب الإيميل وكلمة السر');
tsNeed();
let j;if(GM=='in')j=await rawRetry('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify(tsBody({email:em,password:pw}))});
else{try{j=await rawRetry('/auth/v1/signup?redirect_to='+encodeURIComponent(isNative()?'taher.sofra://login':location.origin+location.pathname),{method:'POST',body:JSON.stringify(tsBody({email:em,password:pw,data:{batt_code:cd}}))})}catch(e){if(e.message!='User already registered'){if(/database error|battalion_code|unexpected_failure|Database error saving new user/i.test(e.message))throw new Error('الكود غلط');throw e}j=await raw('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify(tsBody({email:em,password:pw}))})}
if(!j.access_token){GM='in';gateDraw('تم إرسال رسالة تأكيد إلى '+em+'. افتحها واضغط الرابط (لو ما لقيتهاش بص في السبام/Junk)، وبعدها هتدخل التطبيق وتكتب الكود.');return}}
AU.set(pack(j));LS.setItem('mess_last_em',em)}
if(GM=='new'){const n=gv('g_bn').trim(),m=gv('g_nm').trim();if(!n||!m)throw new Error('اكتب اسم الكتيبة واسمك');await rpc('register_battalion',{p_code:cd,p_name:n,p_my_name:m})}
else if(GM=='join')await rpc('join_with_code',{p_code:cd});
await boot()}catch(e){try{LS.setItem('mess_gateerr',JSON.stringify({t:Date.now(),m:String((e&&e.message)||e).slice(0,200),step:GM+':'+GSTEP}))}catch(x){}tsReset();GM=AU.get()&&GM=='in'?'new':GM;gateDraw(erm(e.message))}}
async function boot(){if(LS.getItem('mess_locked')=='1'){if(AU.get()&&lockOn()){await bioGate();BIO_OK=true}LS.removeItem('mess_locked')}
await hashLogin();await permGate();await bioBoot();let a=AU.get();if(a&&!authOK(a)){LS.removeItem('mess_auth');a=null;GM='in';gateDraw('الجلسة انتهت. سجّل الدخول تاني عشان تكمّل.');return}if(!a){GM='in';gateDraw(HERR);return}
if(RECOV){recovDraw();return}
adminInit();
try{if(navigator.onLine===false&&LS.getItem('mess_prof'))throw new TypeError('offline');const m=await sel('members?select=role,display_name,officer_ref,battalion_id,battalions(name)&user_id=eq.'+a.uid);
if(!m.length){GM='new';gateDraw('الحساب ده مش مربوط بكتيبة. اكتب كود الكتيبة أو الدعوة.');return}
P=m[0];LS.setItem('mess_prof',JSON.stringify(P));
if(LS.getItem('mess_bid')&&LS.getItem('mess_bid')!=P.battalion_id){['mess1','mess_ver','mess_dirty'].forEach(k=>LS.removeItem(k));LS.setItem('mess_bid',P.battalion_id);location.reload();return}
LS.setItem('mess_bid',P.battalion_id);chatInit();bioOffer();
setTimeout(function(){try{openDeepLink()}catch(e){}},1200);
if(P.role=='officer'){showOfficer();return}
if(demoMode()){
 /* جلسة سليمة وعلم وضع تجربة قديم (بيفضل بعد تسجيل الخروج): نرجّع بيانات الميس من السيرفر */
 let healed=false;
 try{
  const r=await cloudRow();
  if(r&&r.version>0&&r.data){
   LS.removeItem('mess_demo');LS.removeItem('mess_real');
   applyCloud(r);healed=true;
   try{console.info('sofra: demo flag cleared, cloud row applied, version '+r.version)}catch(x){}
   try{toast('رجعت بيانات الميس من السيرفر')}catch(x){}
  }else{try{console.info('sofra: demo flag kept, no cloud row on server')}catch(x){}}
 }catch(e){try{console.info('sofra: demo flag kept, cloud read failed: '+((e&&e.message)||e))}catch(x){}}
 if(healed){gate.style.display='none';pill();(window.__chk=window.__chk||setInterval(chk,60000));return}
 gate.style.display='none';pill();draw();(window.__chk=window.__chk||setInterval(chk,60000));return
}
await initSync();publishSnaps();gate.style.display='none';pill();(window.__chk=window.__chk||setInterval(chk,60000))}
catch(e){const c=LS.getItem('mess_prof');if(c&&a&&(e instanceof TypeError)){P=JSON.parse(c);OFFSTART=true;ver=+LS.getItem('mess_ver')||0;if(P.role=='officer'){showOfficer();return}markErr((e&&e.message)||'boot');gate.style.display='none';pill('err')}else gateDraw(erm(e.message))}}
const hasLocal=()=>(S.officers||[]).length||(S.meals||[]).length||(S.buys||[]).length;
async function cloudRow(){return (await sel('battalion_data?select=data,version'))[0]}
async function cloudVer(){const r=await sel('battalion_data?select=version');return r&&r[0]?r[0].version:null}
function applyCloud(r){applying=true;delete S.cancelledRequestsLogged;S=Object.assign(S,r.data);save();applying=false;ver=r.version;LS.setItem('mess_ver',ver);LS.removeItem('mess_dirty');LS.setItem('mess_base',JSON.stringify(S));pill();draw()}
async function gasFlags(){try{const f=(await sel('battalions?select=gas_enrolled,gas_enabled'))[0];window.GASFLAGS={enrolled:!!(f&&f.gas_enrolled),enabled:!!(f&&f.gas_enabled)}}catch(e){window.GASFLAGS={enrolled:false,enabled:false}}if(window.applyGasFlags)applyGasFlags()}
async function initSync(){await gasFlags();const cv=await cloudVer();markHeard();ver=cv||0;const lv=+LS.getItem('mess_ver')||0;
if(!cv){if(hasLocal())await push();return}
if(lv==cv){if(LS.getItem('mess_dirty'))await push();return}
if(LS.getItem('mess_dirty')){
 /* unsaved work from an older base: keep it, keep its base, and let the user merge on purpose */
 const pend=JSON.parse(LS.getItem('mess1')||'{}');S=Object.assign(S,pend);ver=lv;
 if(window.draw)draw();
 window.CONFLICT&&CONFLICT.show();
 return}
const r=await cloudRow();if(!r)return;
if(!lv&&hasLocal()){if(confirm('فيه بيانات على الجهاز وبيانات تانية على السيرفر.\nموافق = استخدم بيانات السيرفر\nإلغاء = ارفع بيانات الجهاز للسيرفر'))applyCloud(r);else await push()}
else applyCloud(r)}
window.cloudDirty=()=>{if(demoMode()||applying||!P||P.role=='officer')return;LS.setItem('mess_dirty','1');clearTimeout(tm);tm=setTimeout(()=>push(),2500);pill()};
let again=false;
const confGet=()=>{try{return JSON.parse(LS.getItem('mess_conf'))||[]}catch(e){return[]}};
const confSet=a=>{try{LS.setItem('mess_conf',JSON.stringify(a))}catch(e){}};
function parkConf(why){const a=confGet();a.push({t:Date.now(),why,snap:bkStr()});while(a.length>3)a.shift();confSet(a)}
function confDl(i){const a=confGet(),x=a[i];if(!x)return;const b=new Blob([x.snap],{type:'application/json'}),u=URL.createObjectURL(b),el=document.createElement('a');el.href=u;el.download='sofra-device-'+new Date(x.t).toISOString().slice(0,10)+'.json';document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
function confDel(i){const a=confGet();a.splice(i,1);confSet(a);draw()}
function confCard(){const a=confGet();if(!a.length)return '';return `<div class="card" style="border-color:var(--bad)"><h2>نسخة من جهازك محفوظة</h2><p class="mu">آخر مرة الميس اتعدّل من جهاز تاني، نسخة جهازك اتحفظت هنا علشان ما تضيعش. نزّلها لو محتاج ترجع منها حاجة، أو امسحها.</p>${a.map((x,i)=>`<div class="li"><span>${new Date(x.t).toLocaleString('ar-EG')}<br><span class="mu">${esc(x.why||'')}</span></span><span style="display:flex;gap:6px"><button class="g" onclick="confDl(${i})">تنزيل</button><button class="g" onclick="confDel(${i})">مسح</button></span></div>`).join('')}</div>`}
async function push(force){if(demoMode())return;if(busy){again=true;return}busy=true;let lastPayload=null;
try{for(let n=0;n<4;n++){again=false;const snap=bkStr();const payload=JSON.parse(snap);lastPayload=payload;if(!(window.GASFLAGS&&window.GASFLAGS.enabled)&&Array.isArray(payload.gasCylinders)&&payload.gasCylinders.length===0)delete payload.gasCylinders;ver=await rpc('save_data_v2',{p_base:ver,p_data:payload});LS.setItem('mess_ver',ver);if(bkStr()===snap&&!again){LS.removeItem('mess_dirty');LS.setItem('mess_base',JSON.stringify(S));break}}markOk();pill();publishSnaps()}
catch(e){busy=false;let det='';try{if(lastPayload&&/^gas_/.test(String((e&&e.message)||'')))det=gasMismatchText(lastPayload)}catch(x){}
saveErr((e&&e.message)||'push',det);markErr((e&&e.message)||'push');if(det){try{toast(det)}catch(x){}}if(e.message=='version_conflict'){parkConf('الميس اتعدّل من جهاز تاني');window.CONFLICT&&CONFLICT.show();pill('err')}else if(e.message=='upgrade_required'){window.CONFLICT&&CONFLICT.show('النسخة دي مش هتقدر تحفظ على الميس ده. حدّث التطبيق.');pill('err')}else pill('err');return}
busy=false}
const midEntry=()=>!!(S.editM||window.EB||window.EI!=null||window.INV||window.WZC)||/^(INPUT|TEXTAREA|SELECT)$/.test(((document.activeElement||{}).tagName)||'');
async function chk(){if(!P||busy||demoMode()||LS.getItem('mess_dirty')||midEntry())return;
 try{const v=await cloudVer();if(v!=null&&v>ver){const r=await cloudRow();if(r&&r.version>ver)applyCloud(r)}markHeard()}
 catch(e){saveErr((e&&e.message)||'chk');markErr((e&&e.message)||'chk')}
 pill()}
async function doLogout(f){try{const pt=LS.getItem('mess_pt');if(pt)await rpc('unregister_device',{p_token:pt})}catch(e){}if(!f&&LS.getItem('mess_dirty')){try{await push()}catch(e){}}if(LS.getItem('mess_dirty')&&!confirm('فيه تعديلات لسه ما اتزامنتش وهتضيع. تكمل الخروج؟'))return;['mess_auth','mess_prof','mess_ver','mess_dirty','mess_bid','mess1','mess_bio','mess_bio_cid','mess_bio_asked','mess_snap','mess_pin','mess_demo','mess_real'].forEach(k=>LS.removeItem(k));location.reload()}
async function lockApp(){if(!lockOn()){const ok=await pinSetup();if(!ok){alert('لازم رقم سري أو بصمة الأول، عشان تقدر تدخل تاني بضغطة.');return}}
if(LS.getItem('mess_dirty')){try{await push()}catch(e){}}
if(LS.getItem('mess_dirty')&&!confirm('فيه تعديلات لسه ما اتزامنتش. لو قفلت هتفضل محفوظة على الجهاز وهتتزامن أول ما تفتح التطبيق وانت على النت. تقفل؟'))return
LS.setItem('mess_locked','1');location.reload()}
window.addEventListener('online',async()=>{if(OFFSTART){OFFSTART=false;try{await boot()}catch(e){}return}if(LS.getItem('mess_dirty'))push();else chk();pill()});window.addEventListener('offline',()=>pill());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden'&&!demoMode()&&LS.getItem('mess_dirty'))push()});
/* ===== لقطات الضباط + الدعوات ===== */
const sf=fn=>{try{return fn()}catch(e){return ''}};
function snapMonths(o){const out=[];(S.months||[]).slice(-12).forEach(function(e){let h='';try{h=sf(()=>repHtmlM(e,o.id))}catch(x){h=''}if(h&&!/^<p>كشف الضابط ده/.test(h))out.push({l:'الفترة '+(e.n+1)+' ('+fmtD(e.from||'؟')+' ← '+fmtD(e.to||'؟')+')',h:h})});return out}
function buildStmts(){return S.officers.map(function(o){const m=snapMonths(o);return {ref:o.id,months:m.map(function(x,i){return {i:i,l:x.l,h:x.h}})}}).filter(function(x){return x.months.length})}
function buildSnaps(){const AA=sf(()=>acc());const DAYTAG=(function(){try{return fmtD(new Date())}catch(e){return ''}})();return S.officers.map(o=>({ref:o.id,data:{wa:String(S.wa||'').replace(/\D/g,''),cmp:(function(){try{
 var me=String(o.name||'').trim();if(!me)return [];
 var map={};
 try{cmpParse().forEach(function(r){map[r.ref]={ref:r.ref,off:r.off,st:r.st||'open',note:r.note2||'',by:r.by||'',at:r.at||0,closedAt:r.closedAt||0}})}catch(e){}
 /* أي قرار متسجل عند المسؤول يدخل كمان، حتى لو الشات لسه ما اتحمّلش */
 try{var C=S.cmp||{};Object.keys(C).forEach(function(ref){var c=C[ref]||{},cur=map[ref];
  if(cur){cur.st=c.st||cur.st;cur.note=c.note||cur.note;cur.by=c.by||cur.by;cur.at=c.at||cur.at;cur.closedAt=c.closedAt||cur.closedAt}
  else if(c.off){map[ref]={ref:ref,off:c.off,st:c.st||'open',note:c.note||'',by:c.by||'',at:c.at||0,closedAt:c.closedAt||0}}
 })}catch(e){}
 return Object.keys(map).map(function(k){return map[k]}).filter(function(x){return String(x.off||'').trim()==me}).slice(-40).map(function(x){return {ref:x.ref,st:x.st,note:x.note,by:x.by,at:x.at,closedAt:x.closedAt}})
}catch(e){return []}})(),ml:(function(){const rows=[];S.meals.forEach(m=>{if((m.eaters||[]).includes(o.id))rows.push({id:m.id,d:m.date,t:TN[m.t]||'',n:m.name,at:m.at||null,a:Math.round(phOf(m)*100)/100,ing:(m.ings||[]).map(function(i){return {n:esc(i.n),q:i.q,p:Math.round((i.p||0)*100)/100,t:Math.round(i.q*i.p*100)/100,c:i.b=='c'?1:0,s:i.s=='i'?1:0}}),en:(m.eaters||[]).map(function(id){const x=S.officers.find(function(y){return y.id==id});return x?x.name:'ضابط'}),g:(m.g&&m.g.n)?m.g.n:0});if(m.g&&m.g.mode=='o'&&m.g.host==o.id&&!m.sub){const ga=Math.round(m.g.n*phOf(m)*100)/100;if(ga>0)rows.push({d:m.date,t:'ضيوف',n:'ضيوف على حسابك ('+m.g.n+')',at:m.at||null,a:ga})}});rows.sort((a,b)=>String(a.d).localeCompare(String(b.d)));return rows})(),gas:(function(){const ms=S.meals.filter(m=>m.eaters.includes(o.id)&&gasOfficer(m,o.id)>0).slice().sort((a,b)=>String(a.date).localeCompare(String(b.date)));const tot=ms.reduce((a,m)=>a+gasOfficer(m,o.id),0);if(!(tot>0.004))return null;const cyls=[...new Set(ms.map(m=>m.gasCylinder).filter(Boolean))].map(id=>{const c=gasFind(id);return c?{id:c.id,cost:Math.round(c.costCents)/100,rem:Math.round(c.remainingCents)/100}:{id:id}});return {n:ms.length,t:Math.round(tot*100)/100,rows:ms.map(m=>({d:m.date,t:TN[m.t]||'',n:m.name,a:Math.round(gasOfficer(m,o.id)*100)/100})),cyls:cyls}})(),name:o.name,sh:(function(){const rows=[];(S.cl||[]).forEach(function(x){if(!x.sg)return;if(String(x.who)!==o.name)return;if((x.p||0)!=S.per)return;rows.push({d:x.d||'',a:Math.round((+x.a||0)*100)/100,k:x.k=='adv'?'short':'sur',by:x.by||'',n:x.note||''})});rows.sort(function(a,b){return String(b.d).localeCompare(String(a.d))});return rows})(),lp:(function(){const ps=S.pays.filter(function(p){return p.o==o.id});if(!ps.length)return null;const l=ps[ps.length-1];return {a:Math.round((+l.a||0)*100)/100,d:l.d||'',at:l.at||null}})(),bal:AA&&AA.rows?(()=>{const r=AA.rows.find(x=>x.o.id==o.id);return r?Math.round(r.bal*100)/100:null})():null,bd:(function(){const r=AA&&AA.rows?AA.rows.find(x=>x.o.id==o.id):null;if(!r)return null;return {o:Math.round(r.own*100)/100,n:Math.round(r.nc*100)/100,op:Math.round(r.op*100)/100,pd:Math.round(r.paid*100)/100}})(),cur:sf(()=>repHtml(o.id,DAYTAG)),mlab:(function(){try{return snapMonths(o).map(function(x){return {l:x.l}})}catch(e){return []}})()}}))}
function snapSig(s){let h=5381;for(let i=0;i<s.length;i++)h=(((h<<5)+h)^s.charCodeAt(i))|0;return (h>>>0).toString(36)+':'+s.length}
async function publishStmts(){
 let all;try{all=buildStmts()}catch(e){return}
 if(!all.length)return;
 let prev={};try{prev=JSON.parse(LS.getItem('mess_stmth')||'{}')||{}}catch(e){prev={}}
 const next={},items=[];
 all.forEach(function(it){const sig=snapSig(JSON.stringify(it.months));next[it.ref]=sig;if(prev[it.ref]!==sig)items.push(it)});
 if(!items.length)return;
 try{await rpc('publish_statements_v2',{p_base:ver,p_items:items});LS.setItem('mess_stmth',JSON.stringify(next))}catch(e){}
}
async function publishSnaps(){if(!P||P.role=='officer')return;try{if(!window.CMPMSGS&&typeof cmpLoad=='function'){try{await cmpLoad()}catch(e){}}}catch(e){}
let all;try{all=buildSnaps()}catch(e){return}
let prev={};try{prev=JSON.parse(LS.getItem('mess_snaph')||'{}')||{}}catch(e){prev={}}
const next={},items=[];
const same=Object.keys(prev).length===all.length;
all.forEach(function(it){const sig=snapSig(JSON.stringify(it.data));next[it.ref]=sig;if(!same||prev[it.ref]!==sig)items.push(it)});
if(!items.length)return;
try{await rpc('publish_snapshots_v2',{p_base:ver,p_items:items});LS.setItem('mess_snaph',JSON.stringify(next))}catch(e){if(e.message!='version_conflict'){markErr((e&&e.message)||'publish');try{pill()}catch(x){}}if(e.message=='version_conflict'){window.CONFLICT&&CONFLICT.show('الكشوف اتعدّلت من جهاز تاني. جرّب تاني بعد المزامنة.')}}
try{await publishStmts()}catch(e){}}
let SN=null,SI=-1,SNCACHE=false;
async function showOfficer(poll){gate.style.display='block';{const ab=document.getElementById('admb');if(ab)ab.style.display='none'}try{const q='officer_ref=eq.'+encodeURIComponent(P.officer_ref||'');
 /* النسخة الأول: سؤال صغير مالوش حمل. لو هي هي اللي معانا، مبننزّلش الكشف تاني. */
 const t=await sel('officer_snapshots?select=updated_at&'+q);
 const cv=t[0]?t[0].updated_at:null;
 if(cv&&SN&&SN.updated_at===cv)return;
 if(cv&&!SN){try{const c=JSON.parse(LS.getItem('mess_snap'));if(c&&c.updated_at===cv&&c.data){SN=c;SNCACHE=true;snDraw();return}}catch(x){}}
 const r=t[0]?await sel('officer_snapshots?select=data,updated_at&'+q):[];
 SN=r[0]||null;SNCACHE=false;
 if(SN){LS.setItem('mess_snap',JSON.stringify(SN));LS.setItem('mess_snap_at',String(Date.now()))}
 }catch(e){if(!SN){try{SN=JSON.parse(LS.getItem('mess_snap'))}catch(x){}}SNCACHE=!!SN}snDraw()}
const snDoc=h=>'<!doctype html><html dir="rtl"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:sans-serif;margin:8px;font-size:14px;color:#1c2a20}table{width:100%;border-collapse:collapse;font-size:12px;margin:6px 0}td,th{border:1px solid #bcc7b8;padding:4px;text-align:right}.tot td{font-weight:700;background:#e7efe3}.red{color:#b3261e}.grn{color:#2e7d32}h1{font-size:17px}h2{font-size:15px;margin:12px 0 4px}.hd{display:flex;flex-direction:column;font-size:12px;color:#555}</style><body>'+h;
let OSHTML='';
/* ===== صفحة الضابط: هيرو + تاب بار + الأقسام (ترتيب مكان بس، الأرقام والكشف والسداد والشات زي ما هما) ===== */
let OTAB='acc',OMS=null;
function oMenuClose(){if(OMS)OMS.style.display='none'}
function oMenu(){
 if(!OMS){OMS=document.createElement('div');OMS.id='omenu';OMS.style.cssText='position:fixed;inset:0;z-index:100002;background:rgba(31,20,24,.45);display:none;align-items:flex-end;justify-content:center;direction:rtl';document.body.appendChild(OMS)}
 OMS.innerHTML='<div style="background:var(--bg);width:100%;max-width:560px;border-radius:18px 18px 0 0;padding:8px 0 calc(10px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 30px rgba(0,0,0,.18)">'
  +'<div class="li mrow-tap" onclick="oMenuClose();showOfficer()"><span>تحديث البيانات</span></div>'
  +'<div class="li mrow-tap" onclick="oMenuClose();acctMenu()"><span>الحساب</span></div>'
  +'<div class="li mrow-tap" onclick="oMenuClose();doLogout(1)"><span style="color:var(--red)">خروج</span></div>'
  +'<div style="padding:6px 16px 0"><button class="g" style="width:100%" onclick="oMenuClose()">إغلاق</button></div></div>';
 OMS.style.display='flex'}
function oTabSet(t){OTAB=t;
 var bs=document.querySelectorAll('.otabs .ot');
 for(var i=0;i<bs.length;i++){var b=bs[i],on=b.getAttribute('data-otab')==t;b.classList.toggle('on',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
 var ps=document.querySelectorAll('.opane');
 for(var j=0;j<ps.length;j++){var p=ps[j];p.style.display=(p.id=='opane-'+t)?'':'none'}
 if(t=='stm'){try{stmtTag(document.querySelector('.ostmt .rpt'))}catch(e){};try{oStmtList()}catch(e){}}
 if(t=='cmp'){try{if(!OCMPMSGS||Date.now()-(OCMPAT||0)>30000)oCmpLoad(1)}catch(e){}}}
function oHero(){
 const d=SN&&SN.data,b=d&&typeof d.bal=='number'?d.bal:null,bd=d&&d.bd;
 const bat=esc((P.battalions||{}).name||''),who=esc(P.display_name||P.name||'');
 const upd=SN?('آخر تحديث '+fmtDT(SN.updated_at)):'لسه مفيش كشف اتنشر لك';
 const lbl=b===null?'':(b>0?'المتبقي عليك':(b<0?'ليك عند الميس':'حسابك خالص'));
 const line=bd?('<span>أكلك <b>'+f(bd.o)+'</b></span><i>+</i><span>نثرياتك <b>'+f(bd.n)+'</b></span>'+(bd.op?'<i>+</i><span>مرحّل <b>'+f(bd.op)+'</b></span>':'')+'<i>−</i><span>اللي دفعته <b>'+f(bd.pd)+'</b></span><i>=</i><b>'+f(b)+'</b>'):'';
 return '<section class="ohero"><div class="ohtop"><div class="ohid">'+(bat?'<span class="ohb">'+bat+'</span>':'')+'<span class="ohn">أهلاً '+who+'</span></div>'
  +'<button type="button" class="ohmenu" onclick="oMenu()" aria-label="القائمة"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg></button></div>'
  +'<div class="ohbl">'+lbl+(SNCACHE?' <span class="ohc">نسخة محفوظة على الجهاز</span>':'')+'</div>'
  +'<div class="ohbal"><b>'+(b===null?'—':f(Math.abs(b)))+'</b><small>جنيه</small></div>'
  +(line?'<div class="ohbd">'+line+'</div>':'')
  +'<div class="ohfoot"><button type="button" class="ohpill" onclick="wcOpen(\'bal\')">في حاجة غلط؟</button><span class="ohup">'+esc(upd)+'</span></div>'
  +'</section>'}
function oTabs(){
 const ic={
  acc:'<path d="M12 12.2a4.1 4.1 0 1 0 0-8.2 4.1 4.1 0 0 0 0 8.2Z"/><path d="M4.6 20c1.2-3.5 4-5.3 7.4-5.3s6.2 1.8 7.4 5.3"/>',
  stm:'<path d="M5 5h14M5 10h14M5 15h9M5 20h6"/>',
  pay:'<rect x="3" y="6.6" width="18" height="10.8" rx="2.6"/><circle cx="12" cy="12" r="2.4"/>',
  chat:'<path d="M20 12.2c0 3.6-3.6 6.4-8 6.4-.9 0-1.8-.1-2.6-.4L5 20l1.1-3.1C4.8 15.7 4 14 4 12.2 4 8.6 7.6 5.8 12 5.8s8 2.8 8 6.4Z"/>'};
 return '<div class="otabs">'
  +'<button type="button" class="ot on" data-otab="acc" onclick="oTabSet(\'acc\')"><svg viewBox="0 0 24 24" aria-hidden="true">'+ic.acc+'</svg><span class="ol">الحساب</span></button>'
  +'<button type="button" class="ot" data-otab="stm" onclick="oTabSet(\'stm\')"><svg viewBox="0 0 24 24" aria-hidden="true">'+ic.stm+'</svg><span class="ol">كشفي</span></button>'
  +'<button type="button" class="ot" data-otab="pay" onclick="oTabSet(\'pay\')"><svg viewBox="0 0 24 24" aria-hidden="true">'+ic.pay+'</svg><span class="ol">سداد</span></button>'
  +'<button type="button" class="ot" data-otab="cmp" onclick="oTabSet(\'cmp\')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6 20 7.8v8.4L12 20.4 4 16.2V7.8Z"/><path d="M12 9v4.4M12 15.9v.1"/></svg><span class="ol">شكاوي</span></button>'
  +'<button type="button" class="ot" onclick="chatOpen()"><svg viewBox="0 0 24 24" aria-hidden="true">'+ic.chat+'</svg><span class="ol">الشات</span><span id="ocbd" class="otbd"></span></button>'
  +'</div>'}
function oLast(){
 const d=SN&&SN.data;if(!d)return '<p class="mu">لسه مفيش حاجة حصلت.</p>';
 const ev=[];
 (PR.list||[]).forEach(function(x){const st=x.status;
  ev.push({t:Date.parse(x.created_at)||0,
   h:'طلب سداد '+f(+x.amount)+' جنيه',
   s:(st=='confirmed'?(x.confirmed_amount!=null&&Math.abs((+x.confirmed_amount)-(+x.amount))>0.004?'اتأكد بـ'+f(+x.confirmed_amount)+' جنيه':'اتأكد'):st=='rejected'?'اترفض':st=='cancelled'?'اتلغى':'مستني رد المسؤول')+' · '+prDate(x.created_at),
   ok:st=='confirmed',bad:st=='rejected'})});
 (d.ml||[]).forEach(function(m){ev.push({t:Date.parse(m.d)||0,h:m.n,s:fmtD(m.d)+' · '+m.t+' · نصيبك '+f(m.a)+' · '+(m.at?fmtT(m.at):'وقت مش مسجل')})});
 /* الشكاوى: اتعملت، المسؤول رد عليها، أو حالتها اتغيّرت */
 try{
  var ST={open:'مفتوحة',done:'اتحلت',rej:'اترفضت',closed:'مقفولة'};
  oCmpRows().forEach(function(r){
   var w=String(r.what||'').replace(/^وجبة\s*/,'');
   ev.push({t:Date.parse(r.sent)||0,h:'شكوى اتعملت',s:(r.kind||'')+(w?' · '+w:'')+' · '+(r.day||''),go:'cmp:'+r.ref});
   if(r.replyAt)ev.push({t:Date.parse(r.replyAt)||0,h:'المسؤول رد على شكوى',s:String(r.reply||'').slice(0,70)+(r.replyBy?' · '+r.replyBy:''),go:'cmp:'+r.ref,ok:1});
   if(r.st&&r.st!='open')ev.push({t:Date.parse(r.closedAt||r.replyAt||r.sent)||0,h:'الشكوى '+(ST[r.st]||''),s:(w||'')+' · '+(r.day||''),go:'cmp:'+r.ref,ok:(r.st=='done'),bad:(r.st=='rej')});
  });
 }catch(e){}
 /* أي رد على رسالة من رسايلي */
 try{
  var me=(AU.get()||{}).uid||'';
  var all=(OCMPMSGS&&OCMPMSGS.length?OCMPMSGS:(CH.msgs||[]));
  var mine={};all.forEach(function(m){if(m.user_id==me&&!m.deleted_at)mine[m.id]=1});
  all.forEach(function(m){
   if(!m.reply_to||m.deleted_at||m.user_id==me||!mine[m.reply_to])return;
   if(/^الشكوى\s/.test(String(m.body||'')))return;
   ev.push({t:Date.parse(m.created_at)||0,h:'رد على رسالتك',s:(m.sender_name||'')+': '+String(m.body||'').slice(0,70),go:'msg:'+m.id,ok:1});
  });
 }catch(e){}
 ev.sort(function(a,b){return b.t-a.t});
 try{window.__olast=ev}catch(e){}
 const lim=OLASTALL?ev.length:6;
 const top=ev.slice(0,lim);
 if(!top.length)return '<p class="mu">لسه مفيش حاجة حصلت.</p>';
 const row=function(x){
  const ck=x.go?(' onclick="oEvGo(\''+x.go+'\')" style="cursor:pointer"'):'';
  return '<div class="oev"'+ck+'><span class="oest'+(x.ok?' ok':(x.bad?' bad':''))+'">'+(x.ok?'✓':(x.bad?'✕':'•'))+'</span><span class="oeb"><b>'+esc(x.h)+'</b><small>'+esc(x.s)+'</small></span></div>'};
 let h=top.map(row).join('');
 const rest=ev.length-top.length;
 if(rest>0){const un=ev.slice(lim).filter(function(x){return x.h==='رد على رسالتك'}).length;
  h+='<div class="oev" onclick="oLastAll(1)" style="cursor:pointer"><span class="oest">+</span><span class="oeb"><b>شوف الباقي ('+rest+')</b>'+(un?'<small>فيه رد عليك في الشات</small>':'')+'</span></div>'}
 else if(OLASTALL&&ev.length>6){
  h+='<div class="oev" onclick="oLastAll(0)" style="cursor:pointer"><span class="oest">−</span><span class="oeb"><b>اقلّ</b><small>أول 6 بس</small></span></div>'}
 return h}
let OLASTALL=false;
function oLastAll(v){OLASTALL=!!v;const b=document.getElementById('oLastBox');if(b)b.innerHTML=oLast()}
function oEvGo(v){
 if(!v)return;
 if(v.indexOf('cmp:')===0){
  const ref=v.slice(4);OCMPO=ref;
  try{oTabSet('cmp')}catch(e){}
  setTimeout(function(){try{oCmpPaint();const r=document.getElementById('ocmp-'+ref);if(r){try{r.scrollIntoView({block:'center'})}catch(e){}}}catch(e){}},80);
  return}
 if(v.indexOf('msg:')===0){
  const id=+v.slice(4);
  try{chatOpen()}catch(e){}
  setTimeout(function(){try{mentionOpen(id)}catch(e){}},450);
 }
}
function shBlock(){
 const d=SN&&SN.data;if(!d)return '';
 const rows=(d.sh||[]).filter(function(x){return x.a>0.005});if(!rows.length)return '';
 const short=rows.filter(function(x){return x.k=='short'}),sur=rows.filter(function(x){return x.k=='sur'});
 const tot=function(a){return Math.round(a.reduce(function(t,x){return t+x.a},0)*100)/100};
 let h='';
 if(short.length)h+='<section class="card"><h2>عليك من عجز الخزنة</h2><p class="mu" style="margin:0 0 8px">عهدة عليك من عدّ الخزنة — مبنية على نفس فلوس العدّ، مش داخلة في كشف حسابك، وبتفضل مفتوحة لحد ما تتسدد أو تتفسّر.</p>'
  +short.map(function(x){return '<div class="li"><span>'+esc(fmtD(x.d))+'<br><span class="mu">'+(x.by?'وزّعها '+esc(x.by):'اتسجلت في القفل')+'</span></span><b class="pay">'+f(x.a)+'</b></div>'}).join('')
  +'<div class="li"><span><b>الإجمالي عليك</b></span><b class="pay">'+f(tot(short))+'</b></div>'
  +'<button class="g" style="width:100%;margin-top:8px" onclick="wcOpen(\'bal\')">مش مقتنع — كلّم المسؤول</button></section>';
 if(sur.length)h+='<section class="card"><h2>لك عند الميس (زيادة عدّ)</h2><p class="mu" style="margin:0 0 8px">زيادة ظهرت في عدّ الخزنة واتحسبت على حسابك — بتتخصم من اللي عليك.</p>'
  +sur.map(function(x){return '<div class="li"><span>'+esc(fmtD(x.d))+'<br><span class="mu">'+(x.by?'وزّعها '+esc(x.by):'اتسجلت في القفل')+'</span></span><b class="ref">'+f(x.a)+'</b></div>'}).join('')
  +'<div class="li"><span><b>الإجمالي لك</b></span><b class="ref">'+f(tot(sur))+'</b></div>'
  +'<button class="g" style="width:100%;margin-top:8px" onclick="wcOpen(\'bal\')">مش مقتنع — كلّم المسؤول</button></section>';
 return h}
/* ===== شكاوى واعتراضات الضابط: بيقراها من الشات بنفسه، من غير ما يستنى المسؤول ينشر حاجة ===== */
let OCMPMSGS=null,OCMPERR='',OCMPLOADING=false,OCMPAT=0,OCMPO=null;
async function oCmpLoad(force){
 if(!P||P.role!='officer')return;
 if(OCMPLOADING)return;
 if(OCMPMSGS&&!force)return;
 OCMPLOADING=true;
 try{const r=await sel('messages?select=id,user_id,sender_name,body,created_at,deleted_at,reply_to&order=id.asc&limit=400');OCMPMSGS=r||[];OCMPERR=''}
 catch(e){OCMPERR=(e&&e.message)||'مش قادر أجيب الشات';if(!OCMPMSGS)OCMPMSGS=[]}
 OCMPLOADING=false;OCMPAT=Date.now();
 try{oCmpPaint()}catch(e){}
}
/* بنعيد رسم البانة لوحدها — مش الصفحة كلها، عشان السطر المفتوح ما يتقفلش والصفحة ما تنطش */
function oCmpPaint(){
 const p=document.getElementById('opane-cmp');if(!p)return;
 const y=(typeof window!=='undefined'?window.scrollY:0)||0,g=gate.scrollTop||0;
 try{p.innerHTML=oCmpPane()}catch(e){return}
 try{window.scrollTo(0,y)}catch(e){}
 try{gate.scrollTop=g}catch(e){}
}
function oCmpRows(){
 const all=OCMPMSGS||[],me=((AU.get()||{}).uid)||'';
 const myName=String((P&&(P.display_name||P.name))||'').trim();
 const snap=(SN&&SN.data&&SN.data.cmp)||[];
 const isMine=m=>{
  if(me&&m.user_id==me)return true;
  if(!myName)return false;
  const g=/أنا (.+?)\. في حاجة غلط/.exec(String(m.body||''));
  return !!(g&&g[1]&&g[1].trim()==myName);
 };
 const out=[];
 all.forEach(m=>{
  const b=String(m.body||'');
  if(m.deleted_at||!/في حاجة غلط/.test(b)||!isMine(m))return;
  const what=(/في حاجة غلط في (.+?)(?: يوم |\n|$)/.exec(b)||[])[1]||'';
  const day=(/يوم (\d{1,2}\/\d{1,2}\/\d{4})/.exec(b)||[])[1]||'';
  const tm=(/الساعة (\d{1,2}:\d{2}\s*[صم])/.exec(b)||[])[1]||'';
  const ref=(/مرجع الشكوى:\s*([A-Za-z0-9-]+)/.exec(b)||[])[1]||('M'+m.id);
  const meal=(/مرجع الوجبة:\s*([A-Za-z0-9_-]+)/.exec(b)||[])[1]||'';
  let note='';
  const km=/كلامي:\s*\n?([\s\S]*)$/.exec(b);
  if(km)note=km[1].trim();
  else{
   const ln=b.split('\n');
   if(ln.length>1)note=ln.slice(1).filter(x=>!/^مرجع (الوجبة|الشكوى):/.test(x.trim())).join('\n').trim();
   else{const c=b.indexOf(':');note=c>=0?b.slice(c+1).trim():''}
  }
  const rep=all.filter(x=>x.reply_to==m.id&&!x.deleted_at&&!((me&&x.user_id==me)||(myName&&String(x.sender_name||'').trim()==myName))).sort((a,c)=>a.id-c.id)[0];
  /* قرار المسؤول بيتكتب في الشات كرد «الشكوى …» — بنقراه على طول */
  const stR=all.filter(x=>x.reply_to==m.id&&!x.deleted_at&&/^الشكوى\s/.test(String(x.body||''))).sort((a,c)=>a.id-c.id);
  const lastS=stR.length?stR[stR.length-1]:null;
  let liveSt=null,liveAt=0,liveNote='';
  if(lastS){
   const body=String(lastS.body||''),word=(/^الشكوى\s+(مفتوحة|اتحلت|اترفضت|مقفولة)/.exec(body)||[])[1]||'';
   if(word=='اتحلت')liveSt='done';else if(word=='اترفضت')liveSt='rej';else if(word=='مقفولة')liveSt='closed';else if(word=='مفتوحة')liveSt='open';
   if(liveSt){liveAt=lastS.created_at||0;liveNote=body.replace(/^الشكوى\s+(مفتوحة|اتحلت|اترفضت|مقفولة)\s*—?\s*/,'').trim()}
  }
  const sn=snap.filter(x=>x.ref==ref)[0]||null;
  out.push({id:m.id,ref,what,day,tm,meal,note,
   kind:/^وجبة/.test(what)?'شكوى على وجبة':'اعتراض على الحساب',
   sent:m.created_at||'',
   st:liveSt||(sn&&sn.st)||'open',
   reply:liveNote||(sn&&(sn.reply||sn.note))||(rep?String(rep.body||'').trim():''),
   replyBy:liveSt?(lastS.sender_name||''):((sn&&(sn.replyBy||sn.by))||(rep?rep.sender_name:'')),
   replyAt:liveSt?liveAt:((sn&&(sn.replyAt||sn.at))||(rep?rep.created_at:'')),
   closedAt:liveSt?((liveSt=='open')?0:liveAt):((sn&&sn.closedAt)||0)});
 });
 return out.sort(function(a,b){return String(a.sent||'').localeCompare(String(b.sent||''))});
}
function oCmpOpen(ref){
 const row=document.getElementById('ocmp-'+ref);if(!row)return;
 const det=row.querySelector('.ocdet');if(!det)return;
 const open=det.style.display==='none';
 OCMPO=open?ref:null;
 const top=row.getBoundingClientRect().top;
 det.style.display=open?'':'none';
 const ch=row.querySelector('.occhev');if(ch)ch.style.transform=open?'rotate(90deg)':'';
 const dy=row.getBoundingClientRect().top-top;
 if(Math.abs(dy)>0.5)window.scrollBy(0,dy);
}
function oCmpPane(){
 if(!OCMPMSGS&&!OCMPLOADING&&!OCMPERR)setTimeout(function(){try{oCmpLoad()}catch(e){}},0);
 const rows=oCmpRows();
 const ST={open:'مفتوحة',done:'اتحلت',rej:'اترفضت',closed:'مقفولة'},CL={open:'pay',done:'ref',rej:'pay',closed:'mu'};
 const head='<h2>شكاوى واعتراضات</h2>';
 if(!rows.length){
  const msg=OCMPERR?('مش قادر أجيب الشات دلوقتي. <button class="g" style="min-height:28px;padding:0 8px;font-size:12px" onclick="OCMPMSGS=null;oCmpLoad(1)">جرّب تاني</button>'):(OCMPMSGS?'مفيش حاجة بعتها لسه. لو في حاجة غلط في وجبة أو في حسابك، ابعت من «في حاجة غلط؟» في أول الصفحة، وهتلاقيها هنا بحالتها ورد المسؤول.':'بجيب شكاويك…');
  return '<section class="card">'+head+'<p class="mu">'+msg+'</p></section>';
 }
 const nOpen=rows.filter(function(r){return r.st=='open'}).length;
 const brief=function(r){const w=String(r.what||'');const m=/^وجبة\s*(.*)$/.exec(w);if(m&&m[1])return m[1];if(/^الحساب/.test(w))return 'الحساب';return w};
 const tkind=function(r){return /^شكوى/.test(r.kind||'')?'شكوى':'اعتراض'};
 return '<section class="card">'+head
  +'<p class="mu" style="margin:0 0 8px">كل حاجة بعتها من «في حاجة غلط؟» ومعاها حالة الشكوى ورد المسؤول. دوس على السطر يفتح تفاصيله.</p>'
  +'<div class="sb" style="margin-bottom:6px"><b class="'+(nOpen?'pay':'ref')+'">'+rows.length+' شكوى · '+nOpen+' مفتوحة</b></div>'
  +rows.map(function(r){
    const isOpen=r.st=='open';
    const ref=esc(r.ref);
    return '<div class="cmpr" id="ocmp-'+ref+'" style="border-top:1px solid var(--ln);'+(isOpen?'':'opacity:.6')+'">'
     +'<div onclick="oCmpOpen(\''+ref+'\')" style="display:flex;align-items:center;gap:6px;padding:8px 0;cursor:pointer;min-height:36px">'
      +'<span class="'+(CL[r.st]||'mu')+'" style="font-size:11px;font-weight:600;flex:0 0 auto">'+(ST[r.st]||ST.open)+'</span>'
      +'<span class="mu" style="font-size:11px;flex:0 0 auto">'+tkind(r)+'</span>'
      +'<span style="font-size:13px;flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(brief(r))+'</span>'
      +'<span class="mu" style="font-size:11px;flex:0 0 auto">'+esc(r.day||'')+'</span>'
      +'<svg class="chev occhev" viewBox="0 0 24 24" style="flex:0 0 auto;width:16px;height:16px"><use href="#i-chev"/></svg>'
     +'</div>'
     +'<div class="ocdet" style="display:'+((window.OCMPO===r.ref)?'':'none')+';padding:0 0 10px">'
      +'<div class="mu">'+esc(r.kind||'')+(r.what?' · '+esc(r.what):'')+(r.tm?' · '+esc(r.tm):'')+'</div>'
      +(r.note?'<div style="margin-top:4px">«'+esc(r.note)+'»</div>':'')
      +'<div class="mu" style="margin-top:4px">مرجع الشكوى: <b>'+ref+'</b>'+(r.meal?' · مرجع الوجبة: <b>'+esc(r.meal)+'</b>':'')+'</div>'
      +'<div class="mu">اتبعتت: '+esc(r.sent?cmpWhen(r.sent):'')+'</div>'
      +((r.reply)?'<div class="sb" style="margin-top:6px"><b>رد المسؤول:</b> '+esc(r.reply)+(r.replyBy?' — '+esc(r.replyBy):'')+(r.replyAt?' · '+esc(cmpWhen(r.replyAt)):'')+'</div>':'<div class="mu" style="margin-top:6px">لسه مفيش رد من المسؤول.</div>')
      +(r.closedAt?'<div class="mu">اتقفلت: '+esc(cmpWhen(r.closedAt))+'</div>':'')
     +'</div>'
    +'</div>';
  }).join('')
 +'<div class="mu" style="margin-top:10px;font-size:11px;opacity:.7">نسخة '+ASYNC_V+'</div>'
 +'</section>'}
function oPanes(){
 const d=SN&&SN.data,meals=(d&&d.ml)||[];
 const acc='<section class="card"><h2>آخر حاجة حصلت</h2><div id="oLastBox">'+oLast()+'</div></section>'
  +shBlock()
  +'<div class="oqa">'
  +'<button type="button" onclick="oTabSet(\'pay\')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg><b>اطلب سداد</b></button>'
  +'<button type="button" onclick="oTabSet(\'stm\')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14M5 10h14M5 15h9M5 20h6"/></svg><b>الكشف</b></button>'
  +'<button type="button" onclick="chatOpen()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12.2c0 3.6-3.6 6.4-8 6.4-.9 0-1.8-.1-2.6-.4L5 20l1.1-3.1C4.8 15.7 4 14 4 12.2 4 8.6 7.6 5.8 12 5.8s8 2.8 8 6.4Z"/></svg><b>الشات</b></button>'
  +'</div>'
  +(meals.length?'<section class="card"><h2>وجباتك ('+meals.length+')</h2><p class="mu" style="margin:0 0 8px">اضغط على أي وجبة تشوف مكوناتها ومين أكل معاك.</p>'+meals.map(function(m,i){return '<div class="li mrow-tap" onclick="mdOpen('+i+')"><span style="min-width:0">'+esc(fmtD(m.d))+' · '+esc(m.t)+'<br><span class="mu">'+esc(m.n)+'</span></span><span style="display:flex;align-items:center;gap:8px;flex:0 0 auto"><b>'+f(m.a)+'</b><button type="button" class="g" style="min-height:32px;padding:0 10px;font-size:12px;white-space:nowrap;flex:0 0 auto" onclick="event.stopPropagation();wcOpen(\'m'+i+'\')">في حاجة غلط؟</button></span></div>'}).join('')+'</section>':'');
 const stm=d?('<section class="card"><h2>كشفي</h2><select style="margin:6px 0 10px" onchange="SI=+this.value;snDraw()"><option value="-1">الحساب الحالي</option>'+((d.mlab||[]).map(function(m,i){return '<option value="'+i+'"'+(SI==i?' selected':'')+'>'+esc(m.l)+'</option>'}).join(''))+'</select><div class="ostmt" id="oStmt" style="display:none"><div class="rpt">'+OSHTML+'</div></div><div id="oStmtList" class="olist"></div><button class="g" style="margin-top:8px" onclick="osOpen()">الكشف بالحجم الكامل</button>'+((SI<0&&d.gas)?'<button class="b" style="width:100%;margin-top:8px" onclick="gasPanel()">تفاصيل الغاز</button>':'')+'</section>'):'<section class="card"><p class="mu">لسه مفيش كشف اتنشر لك. اطلب من مسؤول الميس.</p></section>';
 return '<div class="opane" id="opane-acc">'+acc+'</div><div class="opane" id="opane-stm" style="display:none">'+stm+'</div><div class="opane" id="opane-pay" style="display:none">'+prCard()+'</div><div class="opane" id="opane-cmp" style="display:none">'+oCmpPane()+'</div>'}
/* ===== كشف الضابط في الكارت: تلات أعمدة بس — التاريخ / الأكلة / نصيبه ===== */
function oStmtRows(){const d=(SN&&SN.data)||{},ml=d.ml||[],out=[];
 const root=document.querySelector('.ostmt .rpt');if(!root)return out;
 const tbl=mealTable(root);if(!tbl)return out;
 const used={};
 for(const tr of tbl.rows){
  if(tr.querySelector('th'))continue;
  if(String(tr.className).indexOf('tot')>-1)continue;
  const c=tr.cells;if(!c||c.length<6)continue;
  const raw=(c[0].textContent||'').trim();
  const dm=raw.match(/\d{1,2}\/\d{1,2}\/\d{4}/)||raw.match(/\d{4}-\d{1,2}-\d{1,2}/);
  const date=dm?dm[0]:raw;
  const restT=dm?raw.replace(dm[0],'').trim():'';
  const nameEl=c[1].querySelector('b');
  const name=((nameEl&&nameEl.textContent)||'').trim();
  const amount=(c[5].textContent||'').trim();
  let idx=-1;
  for(let i=0;i<ml.length;i++){if(used[i])continue;const m=ml[i];if(fmtD(m.d)!==date||String(m.n||'')!==name||f(m.a)!==amount)continue;idx=i;break}
  if(idx<0)for(let i=0;i<ml.length;i++){if(used[i])continue;const m=ml[i];if(fmtD(m.d)!==date||String(m.n||'')!==name)continue;idx=i;break}
  if(idx>=0)used[idx]=1;
  const mm=idx>=0?ml[idx]:null;
  const tm=(mm&&mm.at)?fmtT(mm.at):(/^\d{1,2}:\d{2}/.test(restT)?restT:'');
  out.push({date:date,time:tm,name:name,amount:amount,idx:idx});
 }
 return out}
function oStmtList(){const box=document.getElementById('oStmtList');if(!box)return;
 const rows=oStmtRows();
 if(!rows.length){box.innerHTML='<p class="mu" style="padding:6px 0">مفيش وجبات في الكشف ده.</p>';return}
 box.innerHTML='<div class="othd"><span>التاريخ</span><span>الأكلة</span><span>نصيبه</span></div>'
  +rows.map(function(r){return '<div class="orow'+(r.idx>=0?' mrow-tap':'')+'"'+(r.idx>=0?' onclick="mdOpen('+r.idx+')"':'')+'><span class="od">'+esc(r.date)+(r.time?'<br><span class="mu" style="font-size:10.5px">'+esc(r.time)+'</span>':'')+'</span><span class="on">'+esc(r.name)+'</span><span class="oa">'+esc(r.amount)+'</span></div>'}).join('')
  +'<div class="onote">اضغط على أي وجبة تشوف مكوناتها وأسعارها كاملة. الكشف الكامل بالستة أعمدة من الزرار اللي تحت.</div>'}
let OSC={};
async function stmtLoad(i){
 if(OSC[i])return;
 try{
  const r=await sel('officer_statements?select=html&idx=eq.'+i+'&officer_ref=eq.'+encodeURIComponent(P.officer_ref||''));
  const h=(r&&r[0]&&r[0].html)||'';
  if(!h){OSC[i]='<p class="mu">الكشف ده مش متاح دلوقتي.</p>'}
  else OSC[i]=h;
 }catch(e){if(SI==i)setTimeout(function(){OSC[i]=''},2000);return}
 if(SI!=i)return;
 OSHTML=OSC[i]||'';
 const rpt=document.querySelector('.ostmt .rpt');
 if(rpt){rpt.innerHTML=OSHTML;try{stmtTag(rpt)}catch(e){}}
 const wrap=document.getElementById('oStmt');if(wrap)wrap.style.display='';
 try{oStmtList()}catch(e){}
}
function snDraw(){const __ab=document.getElementById('admb');if(__ab)__ab.style.display='none';const d=SN&&SN.data;
 const __ML=(d&&(d.mlab||[]))||[];
 OSHTML=d?((SI<0||!__ML[SI])?(d.cur||''):(((d.months&&d.months[SI]&&d.months[SI].h)||OSC[SI])||'')):'';
 if(d&&SI>=0&&__ML[SI]&&!(((d.months&&d.months[SI]&&d.months[SI].h)||OSC[SI])))stmtLoad(SI);
 const __t0=+LS.getItem('mess_snap_at')||0;
 const cacheBar=SNCACHE?('<div class="cachebar"><b>مفيش اتصال بالنت.</b> اللي تحت نسخة محفوظة على الجهاز من '+(__t0?esc(fmtDT(new Date(__t0))):'غير معروف')+'، مش أرقام حالية. <button type="button" class="g" style="min-height:28px;padding:0 8px;font-size:12px;margin-inline-start:6px" onclick="showOfficer()">جرّب تحديث</button></div>'):'';
 const keep=gate.scrollTop||0;
 gate.innerHTML='<div class="owrap">'+cacheBar+oHero()+oTabs()+oPanes()+'</div>';
 oTabSet(OTAB);
 WCLINES=null;try{stmtTag(document.querySelector('.ostmt .rpt'))}catch(e){};try{oStmtList()}catch(e){}
 gate.scrollTop=keep;
 try{chatUnread()}catch(e){}
 try{oCmpLoad()}catch(e){}
 setTimeout(function(){try{prLoad().then(prPaint)}catch(e){}},0)}

setInterval(()=>{if(P&&P.role=='officer'){showOfficer(1);try{if(OTAB=='cmp')oCmpLoad(1)}catch(e){}}},60000);
const fc=c=>c.replace(/(.{4})/g,'$1-').replace(/-$/,'');
/* نسخ الكود بالشكل اللي البوابة بتقبله بالظبط (من غير شرطات) + تأكيد قصير */
function copyCode(c,btn){
 const v=normCode(c),back=()=>{if(btn){const t=btn.textContent;btn.textContent='اتنسخ';btn.disabled=true;setTimeout(()=>{btn.textContent=t;btn.disabled=false},1300)}};
 const fb=()=>{try{const t=document.createElement('textarea');t.value=v;t.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(t);t.select();const ok=document.execCommand('copy');document.body.removeChild(t);if(ok)back();else prompt('انسخ الكود:',v)}catch(e){prompt('انسخ الكود:',v)}};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(v).then(back,fb);else fb();}
function invCard(){setTimeout(loadInv,0);return `<div class="card"><h2>دخول الضباط والنواب</h2><p class="mu">كل ضابط بيدخل بحسابه ويشوف كشفه بس. اعمل له كود دعوة وابعته له (الكود مرة واحدة وصالح ١٤ يوم).</p><div id="invbox" class="mu">جاري التحميل...</div></div>`}
async function loadInv(){const b=document.getElementById('invbox');if(!b||!P||P.role=='officer')return;try{
const [mm,iv]=await Promise.all([sel('members?select=user_id,role,display_name,officer_ref'),sel('invites?select=code,kind,officer_ref,display_name&used_at=is.null&expires_at=gt.'+new Date().toISOString())]);
const link=location.origin+location.pathname,wa=(c,n)=>'https://wa.me/?text='+encodeURIComponent('أهلاً '+n+'، سجّل في تطبيق الميس من الرابط: '+link+'\nاختار «انضمام بدعوة» واكتب الكود: '+fc(c)+'\n(الكود مرة واحدة وصالح ١٤ يوم)');
b.outerHTML=`<div id="invbox">${S.officers.map(o=>{const m=mm.find(x=>x.officer_ref==o.id),i=iv.find(x=>x.kind=='officer'&&x.officer_ref==o.id);
const g1='grid-row:1;grid-column:1',g2='grid-row:1;grid-column:2',g3='grid-row:2;grid-column:1',g4='grid-row:2;grid-column:2';
return `<div class="li" style="flex-direction:column;align-items:stretch;gap:6px"><span>${esc(o.name)}<br>${m?'<span class="ref mu">✓ مسجّل بالتطبيق</span>':i?`<span class="mu invcode" dir="ltr">${fc(i.code)}</span>`:'<span class="mu">لسه ما اتدعاش</span>'}</span><span class="invbtns">${i?`<button class="b" style="${g1}" onclick="copyCode('${i.code}',this)">نسخ</button><a class="b" style="${g2}" href="${wa(i.code,esc(o.name))}" target="_blank">واتساب</a>`:''}${m?'':`<button class="${i?'g':'b'}" style="${g3}" onclick="mkInv('${o.id}')">${i?'كود جديد':'إنشاء كود'}</button>`}${i?`<button class="g" style="${g4}" onclick="delInv('${i.code}')">إلغاء</button>`:''}${m?`<button class="g" style="${g3}" onclick="rmMem('${m.user_id}')">فصل</button>`:''}</span></div>`}).join('')||'<p class="mu">ضيف ضباط الأول.</p>'}
<h3 style="margin-top:12px">المسؤولون</h3>${mm.filter(x=>x.role!='officer').map(x=>`<div class="li"><span>${esc(x.display_name)} <span class="mu">(${x.role=='owner'?'مالك':'نائب'})</span></span>${x.role=='deputy'&&P.role=='owner'?`<button class="g" onclick="rmMem('${x.user_id}')">فصل</button>`:''}</div>`).join('')}
${iv.filter(x=>x.kind=='deputy').map(x=>`<div class="li" style="flex-direction:column;align-items:stretch;gap:6px"><span>دعوة نائب: ${esc(x.display_name||'')}<br><span class="mu invcode" dir="ltr">${fc(x.code)}</span></span><span class="invbtns"><button class="b" style="grid-row:1;grid-column:1" onclick="copyCode('${x.code}',this)">نسخ</button><a class="b" style="grid-row:1;grid-column:2" href="${wa(x.code,esc(x.display_name||''))}" target="_blank">واتساب</a><button class="g" style="grid-row:2;grid-column:2" onclick="delInv('${x.code}')">إلغاء</button></span></div>`).join('')}
${P.role=='owner'?`<button class="g" style="margin-top:8px" onclick="mkDep()">+ دعوة نائب مسؤول ميس</button>`:''}</div>`}catch(e){b.textContent='محتاج اتصال بالنت علشان تشوف الدعوات.'}}
async function mkInv(ref,n){n=n||((S.officers.find(x=>x.id==ref)||{}).name||'');try{await rpc('create_invite',{p_kind:'officer',p_officer_ref:ref,p_name:n});loadInv2()}catch(e){alert(erm(e.message))}}
async function mkDep(){const n=prompt('اسم النائب:');if(!n)return;try{await rpc('create_invite',{p_kind:'deputy',p_officer_ref:null,p_name:n});loadInv2()}catch(e){alert(erm(e.message))}}
async function delInv(c){try{await rpc('revoke_invite',{p_code:c});loadInv2()}catch(e){alert(erm(e.message))}}
async function rmMem(u){
 let mem=null;
 try{const r=await sel('members?select=user_id,officer_ref,display_name,role&user_id=eq.'+u);mem=r&&r[0]}catch(e){}
 if(!mem)return alert('مش لاقي العضو ده.');
 if(mem.role=='owner')return alert('صاحب الكتيبة مش بيتفصل.');
 const off=mem.officer_ref?S.officers.find(function(x){return x.id==mem.officer_ref}):null;
 if(off){window.__rmUser=u;window.__rmName=mem.display_name;offAsk(off.id);return}
 if(!confirm('فصل '+mem.display_name+' من الكتيبة؟'))return;
 try{await rpc('discharge_member',{p_user:u,p_name:mem.display_name,p_fee_full:0,p_prorated:0,p_paid:0,p_bal:0,p_cash:0,p_served:0,p_period:0});loadInv2()}catch(e){alert(erm(e.message))}
}
function loadInv2(){const o=document.getElementById('invbox');if(o)o.id='invbox_old',o.outerHTML='<div id="invbox"></div>';loadInv()}
/* ===== الشات الجماعي ===== */
let CH={open:false,msgs:[],mem:[],rc:[],lr:0,sig:''},cfab=null,cpan=null,ctm=null,fo=false;
/* زر الشات في الهيدر، مفيش زرار طاير فوق المحتوى */
const ob=()=>{try{return JSON.parse(LS.getItem('mess_outbox'))||[]}catch(e){return[]}},sob=o=>LS.setItem('mess_outbox',JSON.stringify(o));
function fabPos(){return;if(!cfab)return;let b=96;const f=document.querySelector('.foot');
 if(f){const r=f.getBoundingClientRect();if(r.height>0&&r.bottom>0&&r.top<innerHeight)b=Math.max(24,innerHeight-r.top+16)}
 cfab.style.bottom=b+'px'}
function chatInit(){if(cfab)return;cfab=document.getElementById('hc');if(cfab)cfab.onclick=chatOpen;window.fabPos=fabPos;
cpan=document.createElement('div');cpan.style.cssText='position:fixed;inset:0;z-index:100001;background:var(--bg);display:none;flex-direction:column;direction:rtl';document.body.appendChild(cpan);chatUnread();setInterval(()=>{if(!CH.open&&!WSOK)chatUnread()},30000);rtConnect();pushInit();deliverAll()}
let MENLAST=+LS.getItem('mess_menlast')||0;
function menBar(m){
 let b=document.getElementById('menbar');
 if(!b){b=document.createElement('div');b.id='menbar';b.style.cssText='position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:100004;background:#7A1220;color:#fff;border-radius:14px;padding:10px 12px;display:flex;gap:10px;align-items:center;box-shadow:0 6px 24px rgba(0,0,0,.28);direction:rtl;font-size:13px';document.body.appendChild(b)}
 b.innerHTML='<span style="flex:1;min-width:0">ذكرك <b>'+esc(m.sender_name||'')+'</b> في الشات</span><button type="button" class="b" style="min-height:32px;padding:0 12px;font-size:12.5px" onclick="mentionOpen('+m.id+')">افتح</button><span onclick="menBarClose()" style="padding:0 4px;opacity:.8">✕</span>';
 b.style.display='flex';setTimeout(function(){try{menBarClose()}catch(e){}},9000)}
function menBarClose(){const b=document.getElementById('menbar');if(b)b.style.display='none'}
function mentionOpen(id){menBarClose();try{CH.jump=+id;CH.q='';const fi=document.getElementById('cfin');if(fi)fi.value=''}catch(e){}if(!CH.open)chatOpen();else{CH.sig='';chatDraw(1)}
 setTimeout(function(){CH.jump=+id;CH.sig='';try{chatDraw(1)}catch(e){}},900)}
async function mentionScan(){try{
 const me=AU.get().uid;if(!me)return;
 const rows=await sel('messages?select=id,sender_name,mentions&mentions=cs.%7B'+encodeURIComponent(me)+'%7D&id=gt.'+MENLAST+'&order=id.asc&limit=5');
 if(!rows||!rows.length)return;
 const top=rows[rows.length-1];
 MENLAST=+top.id;LS.setItem('mess_menlast',String(MENLAST));
 if(CH.open)return;
 menBar(top)}catch(e){}}
async function chatUnread(){try{const r=await Promise.all([rpc('unread_count'),rpc('mentions_count').catch(function(){return 0})]);const n=r[0]||0,mn=r[1]||0;
 ['cbd','ocbd'].forEach(function(id){const b=document.getElementById(id);if(!b)return;
  if(mn>0){b.textContent='@'+(mn>9?'9+':mn);b.style.background='#E0B84C';b.style.color='#4a2b00'}
  else{b.textContent=n>99?'99+':n;b.style.background='';b.style.color=''}
  b.style.display=(mn>0||n>0)?(id=='ocbd'?'inline-block':'block'):'none'})}catch(e){}
 mentionScan()}
function chatOpen(){CH.open=true;CH.sig='';CH.reply=null;const mg=P.role!='officer';cpan.style.display='flex';vvFix();cpan.innerHTML=`<div class="chathead" style="background:var(--ac);color:#fff;padding:calc(env(safe-area-inset-top,0px) + 4px) 10px 8px;display:flex;align-items:center;gap:8px"><button type="button" onclick="chatClose()" aria-label="رجوع" style="display:inline-flex;align-items:center;gap:1px;background:none;border:0;color:#fff;font:inherit;font-size:15px;font-weight:600;padding:0 2px;min-height:44px;min-width:44px;cursor:pointer;-webkit-tap-highlight-color:transparent"><svg viewBox="0 0 24 24" aria-hidden="true" style="width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round"><path d="M9 6l6 6-6 6"/></svg>رجوع</button><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px">شات ${esc((P.battalions||{}).name||'الكتيبة')}</b><span onclick="chatFindToggle()" style="font-size:13px;flex:none">بحث</span><span id="snb" onclick="sndToggle()" style="font-size:13px;flex:none">${sndOn()?'الصوت':'مكتوم'}</span>${mg?'<span onclick="chatClear()" style="font-size:13px;flex:none">مسح الشات</span>':''}</div><div id="cfind" style="display:none;padding:6px 10px;background:var(--card2)"><input id="cfin" placeholder="دوّر في الشات أو بمعرّف وجبة" oninput="chatFind(this.value)" style="margin:0"></div><div id="cmem" style="display:flex;gap:6px;overflow-x:auto;-webkit-overflow-scrolling:touch;padding:7px 10px;background:var(--card2)"></div><div id="cnote" style="padding:4px 10px 5px;font-size:11px;line-height:1.6;text-align:center;color:var(--label2);background:var(--bg);border-bottom:1px solid var(--sep)">الشات جوه كتيبتك بس. ${mg?'تقدر تحذف أي رسالة وتكتم أي حد.':'المسؤول يقدر يحذف أي رسالة ويكتم أي حد.'}</div><div id="cl" style="flex:1;overflow-y:auto;padding:8px 10px"></div><div id="cty" style="min-height:24px;padding:2px 12px"></div><div id="cmpick" style="display:none;max-height:34vh;overflow:auto;padding:0 8px;background:var(--card2)"></div><div style="display:flex;gap:6px;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));background:var(--card2)"><textarea id="cin" rows="1" oninput="sndKey();chatTy();atPick()" maxlength="1000" placeholder="اكتب رسالة... اكتب @ لمنشن" style="flex:1;margin:0"></textarea><button class="b" onclick="chatSend()">إرسال</button></div>`;chatLoad(1);let tk=0;ctm=setInterval(()=>{if(!WSOK||++tk%7==0)chatLoad()},3000);CH.rcT=setInterval(chatRc,4000);CH.pg=setInterval(()=>rpc('chat_ping').catch(()=>{}),30000);chatRc()}
function chatClose(){CH.open=false;clearInterval(ctm);clearInterval(CH.rcT);clearInterval(CH.pg);cpan.style.display='none';chatUnread()}
async function chatLoad(first){if(!CH.open)return;try{const [r,m]=await Promise.all([sel('messages?select=id,user_id,sender_name,body,created_at,deleted_at,mentions,reply_to&order=id.desc&limit=150'),sel('members?select=user_id,role,muted,display_name')]);CH.msgs=r.reverse().concat(CH.msgs.filter(m=>m.tmp));{const me=AU.get().uid,real=CH.msgs.filter(m=>!m.tmp),mx=real.reduce((a,m)=>Math.max(a,m.id),0);if(seenId&&real.some(m=>m.id>seenId&&m.user_id!=me&&!m.deleted_at))sndRecv();seenId=Math.max(seenId,mx)}CH.mem=m;chatDraw(first);const mx=CH.msgs.length?CH.msgs[CH.msgs.length-1].id:0;if(mx>CH.lr){CH.lr=mx;rpc('mark_read').catch(()=>{})}}catch(e){}flushOut()}
const CHCSS=document.createElement('style');
CHCSS.textContent='@keyframes cIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}';
document.head.appendChild(CHCSS);
const chAnim=()=>!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const chClock=t=>new Date(t).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}).replace(/\s/g,'\u00A0');
const chDate=t=>new Date(t).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
const chBrk=(a,b)=>!a||new Date(a).toDateString()!=new Date(b).toDateString()||(b-a)>1800000;
function chDiv(t,now){const same=new Date(now).toDateString()==new Date(t).toDateString();
return `<div style="display:flex;justify-content:center;margin:16px 0 4px"><span style="background:var(--card2);color:var(--label2);font-size:11px;padding:3px 10px;border-radius:10px">${same?'اليوم':chDate(t)} · ${chClock(t)}</span></div>`}
const chNorm=t=>String(t||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,'').replace(/[\u0622\u0623\u0625\u0627]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').trim();
function chatBodyHtml(m){
 let h=esc(m.body||'');
 h=h.replace(/مرجع الوجبة:\s*([A-Za-z0-9_-]{6,})/g,function(_,id){return 'مرجع الوجبة: <button type="button" class="mref" data-mref="'+id+'">'+id+'</button>'});
 const __names=((CH.mem||[]).map(function(x){return String(x.display_name||'')}).filter(Boolean)).sort(function(a,b){return b.length-a.length});
 if(__names.length){
  const re=new RegExp('@('+__names.map(function(n){return esc(n).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')','g');
  h=h.replace(re,function(_,nm){return '<span class="mat" dir="auto">@'+nm+'</span>'})}
 h=h.replace(/(^|[\s])@([^\s@<]{1,40})/g,function(_,sp,n){return sp+'<span class="mat" dir="auto">@'+n+'</span>'});
 return h}
function chMatch(m,q){const n=chNorm(q);if(!n)return true;return chNorm(m.body).indexOf(n)>=0||chNorm(m.sender_name).indexOf(n)>=0}
function chatFind(v){CH.q=String(v||'');CH.sig='';chatDraw(1)}
function chatFindToggle(){const r=document.getElementById('cfind');if(!r)return;const on=r.style.display!='none';r.style.display=on?'none':'block';if(on){chatFind('');const i=document.getElementById('cfin');if(i)i.value=''}else{const i=document.getElementById('cfin');if(i)i.focus()}}
function mealById(id){id=String(id||'').trim();if(!id)return null;
 if(P&&P.role=='officer'){const ml=(SN&&SN.data&&SN.data.ml)||[];const i=ml.findIndex(function(m){return String(m.id)===id});return i>=0?{i:i,m:ml[i]}:null}
 const mm=((typeof S!=='undefined'&&S&&S.meals)||[]).find(function(x){return String(x.id)===id});return mm?{i:-1,m:mm}:null}
function mealRefOpen(id){const hit=mealById(id);
 if(!hit){alert('الوجبة دي مش موجودة في البيانات المتاحة هنا.');return}
 if(hit.i>=0){mdOpen(hit.i);return}
 const m=hit.m;
 if(!MDS){MDS=document.createElement('div');MDS.id='mdsheet';MDS.style.cssText='position:fixed;inset:0;z-index:100002;background:rgba(18,11,14,.66);display:none;align-items:flex-end;justify-content:center;direction:rtl';document.body.appendChild(MDS)}
 const eat=(m.eaters||[]).map(function(id){const o=((typeof S!=='undefined'&&S&&S.officers)||[]).find(function(x){return x.id==id});return o?o.name:'ضابط'});
 const ings=(m.ings||[]).map(function(i){return '<div class="li"><span>'+esc(i.n)+' '+i.q+(i.b=='c'?' قطعة':'')+(i.s=='i'?' <span class="mu">(صرف)</span>':' × '+f(i.p)+' = <b>'+f(i.q*i.p)+'</b>')+'</span></div>'}).join('');
 MDS.innerHTML='<div style="background:var(--bg);width:100%;max-width:560px;max-height:82vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 30px rgba(0,0,0,.18)">'
  +'<h2 style="margin:0 0 4px;font-size:17px">'+esc(m.name)+'</h2>'
  +'<p class="mu" style="margin:0 0 10px">'+esc(fmtD(m.date))+' · إجمالي الوجبة <b>'+f(m.total)+'</b> جنيه</p>'
  +'<h3 style="margin:10px 0 4px;font-size:14px">المكونات وأسعارها</h3>'
  +(ings?'<div class="mdlist">'+ings+'</div>':'<p class="mu">مفيش تفاصيل مكونات محفوظة.</p>')
  +'<h3 style="margin:12px 0 4px;font-size:14px">مين أكل فيها</h3>'
  +(eat.length?'<p style="margin:0">'+eat.map(esc).join('، ')+'</p>':'<p class="mu">مفيش حد.</p>')
  +'<button class="b" style="margin-top:12px" onclick="mdClose();chatClose();editMeal(\''+m.id+'\')">تعديل الوجبة</button>'
  +'<button class="g" onclick="mdClose()" style="margin-top:8px">إغلاق</button></div>';
 MDS.style.display='flex'}
function chatDraw(force){const el=document.getElementById('cl');if(!el)return;const o=ob(),sig=JSON.stringify([CH.msgs.map(m=>m.id+(m.deleted_at?'d':'')),CH.mem.map(x=>x.muted),o.length,CH.rc.map(r=>r.rid+':'+r.did)]);if(!force&&sig==CH.sig)return;CH.sig=sig;
const near=el.scrollHeight-el.scrollTop-el.clientHeight<90,me=AU.get().uid,mg=P.role!='officer',now=Date.now();
const prev=CH.drawn||[],blank=!prev.length,anim=chAnim(),out=[];let lu=null,lt=0,just=0;
const CHL=CH.q?CH.msgs.filter(function(m){return !m.deleted_at&&chMatch(m,CH.q)}):CH.msgs;
CHL.forEach((m,i)=>{
if(m.deleted_at){out.push('<div class="mu" style="text-align:center;font-size:12px;margin:6px">اتحذفت رسالة</div>');lu=null;lt=0;just=0;return}
const t=new Date(m.created_at).getTime(),nx=CHL[i+1],nt=nx?new Date(nx.created_at).getTime():0;
if(chBrk(lt,t)){out.push(chDiv(t,now));lu=null;just=1}
const own=m.user_id==me,mu=CH.mem.find(x=>x.user_id==m.user_id),canDel=mg||(own&&now-new Date(m.created_at)<900000);
const run=lu!=m.user_id,mt=run?(just?6:18):4;
const lastRun=!nx||nx.deleted_at||nx.user_id!=m.user_id||chBrk(t,nt);
const mute=mg&&!own&&mu&&mu.role=='officer';
const nm=`<div${mute?` onclick="chatMute('${m.user_id}',${!mu.muted})"`:''} style="font-size:12px;color:var(--ac);font-weight:700;margin:0 5px 2px;${mute?'cursor:pointer':''}">${esc(m.sender_name)}${mu&&mu.role!='officer'?' (مسؤول)':''}${mu&&mu.muted?' (مكتوم)':''}</div>`;
const meta=[lastRun?`<span>${m.tmp?'بيتبعت':chClock(m.created_at)}</span>`:'',own&&!m.tmp?tk(m):'',canDel&&!m.tmp?`<span onclick="chatDel(${m.id})" style="color:${own?'#F3C0B8':'#8A2B1F'}">حذف</span>`:''].filter(Boolean).join('');
const slide=(anim&&!blank&&!prev.includes(m.id))?';animation:cIn .24s ease-out both':'';
const men=(m.mentions||[]).indexOf(me)>=0;
const repMe=!!(m.reply_to&&!own&&CH.msgs.some(function(x){return x.id==m.reply_to&&x.user_id==me}));
let qz='';
if(m.reply_to){const pr=CH.msgs.find(x=>x.id==m.reply_to);const qn=pr?pr.sender_name:'رسالة';const qt=pr?(pr.deleted_at?'اتحذفت':String(pr.body||'').slice(0,70)):'افتح الرسالة الأصلية';qz=`<div data-rj="${m.reply_to}" style="display:block;border-inline-start:3px solid ${own?'#E0B84C':'#7A1220'};background:${own?'rgba(255,246,238,.14)':'rgba(122,18,32,.06)'};border-radius:8px;padding:4px 7px 4px 9px;margin-bottom:5px;cursor:pointer;-webkit-tap-highlight-color:transparent"><div style="font-size:10.5px;font-weight:800;opacity:.95">${esc(qn)}</div><div style="font-size:11.5px;opacity:.82;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(qt)}</div></div>`}
out.push(`<div id="msg-${m.id}" style="display:flex;justify-content:${own?'flex-start':'flex-end'};margin-top:${mt}px"><div style="max-width:82%;opacity:${m.tmp?.6:1}">${run?nm:''}${men?'<div style="font-size:10.5px;font-weight:700;color:#7A1220;background:#F3D9A6;border-radius:6px;padding:1px 5px;margin:0 5px 2px;display:inline-block">ذكرك</div>':''}${repMe?'<div style="font-size:10.5px;font-weight:700;color:#2A1A20;background:#C9A227;border-radius:6px;padding:1px 5px;margin:0 5px 2px;display:inline-block">رد عليك</div>':''}<div style="background:${own?'#7A1220':'#E9DAC2'};${own?'':'border:1px solid #D9C4A6;'}color:${own?'#FFF6EE':'#2A1F1B'};border-radius:14px;padding:7px 11px${men?';box-shadow:inset 3px 0 0 #E0B84C':''}${slide}">${qz}<div style="white-space:pre-wrap;word-break:break-word">${chatBodyHtml(m)}</div>${meta?`<div style="font-size:11px;color:${own?'#F2CDC4':'#6F5A45'};display:flex;gap:10px;justify-content:space-between;margin-top:2px">${meta}</div>`:''}</div></div></div>`);
lu=m.user_id;lt=t;just=0});
o.forEach(x=>{out.push(`<div style="display:flex;justify-content:flex-start;margin-top:4px;opacity:.55"><div style="max-width:82%;background:#7A1220;color:#FFF6EE;border-radius:14px;padding:7px 11px;white-space:pre-wrap">${esc(x)}</div></div>`)});
let mhit='';
if(CH.q){const q=chNorm(CH.q);const pool=(P&&P.role=='officer')?((SN&&SN.data&&SN.data.ml)||[]):(((typeof S!=='undefined'&&S&&S.meals)||[]));
 const hit=pool.find(function(x){return String(x.id)===String(CH.q).trim()||chNorm(x.n||x.name||'').indexOf(q)>=0});
 if(hit){mhit='<div class="card" style="margin:0 0 8px;padding:10px"><div style="font-size:11.5px;color:var(--label2)">وجبة في الكشف</div><div style="font-weight:700;margin:3px 0 8px;font-size:14px">'+esc(hit.n||hit.name||'')+' — '+esc(fmtD(hit.d||hit.date))+'</div><button type="button" class="b" data-mhit="'+esc(String(hit.id))+'" style="min-height:34px;padding:0 12px;font-size:13px">افتح الوجبة</button></div>'}}
el.innerHTML=mhit+(CH.msgs.length||o.length?'':'<p class="mu" style="text-align:center;margin-top:30px">'+(CH.q?'مفيش رسايل فيها «'+esc(CH.q)+'»':'مفيش رسايل لسه. ابدأ المحادثة')+'</p>')+out.join('');
el.querySelectorAll('[data-mref],[data-mhit]').forEach(function(b){if(b._mr)return;b._mr=1;var tm=null,lt=0;var open=function(){lt=Date.now();var id=b.getAttribute('data-mref')||b.getAttribute('data-mhit');if(id)mealRefOpen(id)};b.addEventListener('pointerdown',function(ev){ev.stopPropagation();var sx=ev.clientX,sy=ev.clientY;clearTimeout(tm);b.addEventListener('pointermove',function(e){if(Math.abs(e.clientX-sx)>9||Math.abs(e.clientY-sy)>9)clearTimeout(tm)});tm=setTimeout(open,320)});['pointerup','pointercancel','pointerleave'].forEach(function(e){b.addEventListener(e,function(){clearTimeout(tm)})});b.addEventListener('click',function(ev){ev.stopPropagation();if(Date.now()-lt<700)return;open()});b.addEventListener('contextmenu',function(ev){ev.preventDefault();ev.stopPropagation();if(Date.now()-lt>700)open()})});
el.querySelectorAll('[data-mhit]').forEach(function(b){b.onclick=function(ev){if(ev)ev.stopPropagation();mealRefOpen(b.getAttribute('data-mhit'))}});
el.querySelectorAll('[data-rj]').forEach(function(b){b.onclick=function(ev){if(ev)ev.stopPropagation();replyJump(+b.getAttribute('data-rj'))}});
el.querySelectorAll('[id^="msg-"]').forEach(function(w){if(w._lp)return;w._lp=1;var tm=null,sx=0,sy=0,lt=0;
 var fire=function(){clearTimeout(tm);lt=Date.now();msgMenu(+w.id.slice(4))};
 w.addEventListener('pointerdown',function(ev){try{if(ev.target&&ev.target.closest&&ev.target.closest('[data-mref],[data-mhit],[data-rj]'))return}catch(e){}
  sx=ev.clientX;sy=ev.clientY;clearTimeout(tm);tm=setTimeout(fire,430)});
 w.addEventListener('pointermove',function(ev){if(Math.abs(ev.clientX-sx)>9||Math.abs(ev.clientY-sy)>9)clearTimeout(tm)});
 ['pointerup','pointercancel','pointerleave'].forEach(function(e){w.addEventListener(e,function(){clearTimeout(tm)})});
 w.addEventListener('contextmenu',function(ev){ev.preventDefault();if(Date.now()-lt>700)fire()});});
CH.drawn=CH.msgs.map(m=>m.id);
if(CH.jump){const t=document.getElementById('msg-'+CH.jump);if(t){t.scrollIntoView({block:'center'});t.style.transition='background .4s';t.style.background='rgba(224,184,76,.28)';setTimeout(function(){t.style.background=''},1600);CH.jump=0}}
else if(near||force)el.scrollTop=el.scrollHeight}
async function flushOut(){const o=ob();if(!o.length||fo)return;fo=true;try{while(o.length){await rpc('send_message',{p_body:o[0]});o.shift();sob(o)}chatLoad(1)}catch(e){if(!(e instanceof TypeError)){o.shift();sob(o)}}fo=false}
async function chatMute(u,m){if(!confirm(m?'كتم الضابط ده؟ مش هيقدر يبعت رسايل.':'إلغاء الكتم؟'))return;try{await rpc('set_muted',{p_user:u,p_muted:m});chatLoad(1)}catch(e){alert(erm(e.message))}}
window.addEventListener('online',flushOut);
async function hashLogin(hs){const h=hs||location.hash;if(!/access_token=|error_description=/.test(h))return;const p=new URLSearchParams(h.slice(1));if(!hs)history.replaceState(null,'',location.pathname+location.search);if(p.get('error_description'))HERR=p.get('error_description').replace(/\+/g,' ');try{const t=p.get('access_token');if(!t)return;if(p.get('type')=='recovery')RECOV=true;const u=await raw('/auth/v1/user',{},t);AU.set({access:t,refresh:p.get('refresh_token'),exp:Date.now()+(+p.get('expires_in')||3600)*1000,uid:u.id,email:u.email})}catch(e){}}
/* ===== لوحة الأدمن ===== */
let ADM=null;
async function adminInit(){if(ADM)return;try{if(await rpc('is_admin')!==true)return}catch(e){return}
window.__adm=true;
const b=document.createElement('div');b.style.cssText='position:relative;z-index:100000;direction:rtl;pointer-events:auto;background:var(--fill);color:var(--label2);border:.5px solid var(--sep);border-radius:16px;padding:5px 11px;font-size:12px';b.textContent='أدمن';b.id='admb';b.onclick=admOpen;statusPills.prepend(b);try{statRow()}catch(e){}
ADM=document.createElement('div');ADM.style.cssText='position:fixed;inset:0;z-index:100001;background:var(--bg);display:none;direction:rtl;overflow:auto';document.body.appendChild(ADM)}
async function admOpen(){ADM.style.display='block';ADM.innerHTML='<p class="mu" style="padding:16px">جاري التحميل...</p>';await admLoad()}
const admWa=c=>'https://wa.me/?text='+encodeURIComponent('كود فتح كتيبة جديدة في تطبيق الميس: '+fc(c)+'\nالرابط: '+location.origin+location.pathname+'\nسجّل بإيميلك ثم اختار «كتيبة جديدة» واكتب الكود (مرة واحدة، صالح ٣٠ يوم).');
async function admLoad(){try{const [c,bt]=await Promise.all([rpc('admin_codes'),rpc('admin_battalions')]),now=Date.now();
ADM.innerHTML=`<div style="max-width:560px;margin:0 auto;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px calc(12px + env(safe-area-inset-bottom,0px))"><div class="card"><h2>لوحة الأدمن</h2><label class="f">ملاحظة للكود (مثلاً اسم الكتيبة)</label><input id="adn" maxlength="80"><button class="b" onclick="admNew()">إنشاء كود كتيبة جديد</button> <button class="g" onclick="ADM.style.display='none';go(18)">فحص الجهاز</button> <button class="g" onclick="ADM.style.display='none'">إغلاق</button></div>
<div class="card"><h2>الأكواد</h2>${c.map(x=>{const av=!x.used_at&&new Date(x.expires_at)>=now,st=x.used_at?'مستخدم'+(x.battalion_name?': '+esc(x.battalion_name):''):av?'متاح':'منتهي';return `<div class="li" style="flex-wrap:wrap"><span><b dir="ltr" style="letter-spacing:1px">${fc(x.code)}</b><br><span class="mu">${esc(x.note||'')}، ${st}</span></span>${av?`<span><button class="b" onclick="copyCode('${x.code}',this)">نسخ</button> <a class="b" style="text-decoration:none;padding:6px 10px" href="${admWa(x.code)}" target="_blank">واتساب</a> <button class="g" onclick="admDel('${x.code}')">إلغاء</button></span>`:''}</div>`}).join('')||'<p class="mu">لسه مفيش أكواد.</p>'}</div>
<div class="card"><h2>الكتائب (${bt.length})</h2>${bt.map(x=>`<div class="li"><span>${esc(x.name)}<br><span class="mu">${x.members} عضو، ${new Date(x.created_at).toLocaleDateString('ar-EG')}</span></span></div>`).join('')}<p class="mu">بتشوف الأسماء والأعداد بس، مش بيانات الكتائب.</p></div></div>`}catch(e){ADM.innerHTML='<p style="padding:16px" class="mu">تعذّر التحميل: '+esc(erm(e.message))+' <button class="g" onclick="ADM.style.display=\'none\'">إغلاق</button></p>'}}
async function admNew(){try{await rpc('admin_new_code',{p_note:document.getElementById('adn').value});admLoad()}catch(e){alert(erm(e.message))}}
function admCopy(c){copyCode(c,null)}
async function admDel(c){if(!confirm('إلغاء الكود ده؟'))return;try{await rpc('admin_revoke_code',{p_code:c});admLoad()}catch(e){alert(erm(e.message))}}
async function pushNotifyEvent(type,id){
  try{
    if(!(id>0))return;
    let self='';
    try{const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();self=(sub&&sub.endpoint)||''}catch(e){}
    await fetch(SB+'/functions/v1/push-alerts',{method:'POST',keepalive:true,
      headers:{'Content-Type':'application/json','apikey':KEY,'Authorization':'Bearer '+(await tok())},
      body:JSON.stringify({type:type,id:Number(id),selfEndpoint:self})});
  }catch(e){}
}
/* ===== شات لحظي: إرسال/حذف فوري + Realtime ===== */
let tseq=0,WS=null,WSOK=false,wsT=null,wsHB=null,wsRef=1,wsBack=1000,rtN=0;
const msort=()=>CH.msgs.sort((a,b)=>(a.tmp?1:0)-(b.tmp?1:0)||(a.tmp?0:a.id-b.id));
function atToken(){const i=document.getElementById('cin');if(!i)return null;const v=String(i.value||'').slice(0,i.selectionStart==null?String(i.value||'').length:i.selectionStart);const m=/(^|[\s])@([^\s@]{0,30})$/.exec(v);return m?{q:m[2],start:v.length-m[2].length-1,end:v.length}:null}
function atPick(){const box=document.getElementById('cmpick');if(!box)return;const t=atToken();
 if(!t){box.style.display='none';return}
 const me=AU.get().uid;const q=chNorm(t.q);
 const list=(CH.mem||[]).filter(function(x){return x.user_id!=me&&(!q||chNorm(x.display_name||'').indexOf(q)>=0)}).slice(0,8);
 if(!list.length){box.style.display='none';return}
 box.innerHTML=list.map(function(x){return '<div class="li" data-u="'+x.user_id+'" style="cursor:pointer"><span>'+esc(x.display_name||'')+(x.role!='officer'?' <span class="mu">(مسؤول)</span>':'')+'</span></div>'}).join('');
 box.querySelectorAll('[data-u]').forEach(function(el){el.onclick=function(){atChoose(el.getAttribute('data-u'),el.textContent.trim())}});
 box.style.display='block'}
function atChoose(uid,name){const i=document.getElementById('cin');const t=atToken();if(!i||!t)return;
 const v=String(i.value||'');i.value=v.slice(0,t.start)+'@'+name+' '+v.slice(t.end);
 CH.men=CH.men||[];if(CH.men.indexOf(uid)<0)CH.men.push(uid);
 const box=document.getElementById('cmpick');if(box)box.style.display='none';i.focus()}
function setReply(m){CH.reply={id:m.id,name:m.sender_name,body:m.body};
 var box=document.getElementById('creply');
 if(!box){box=document.createElement('div');box.id='creply';var i0=document.getElementById('cin');if(!i0)return;i0.parentNode.parentNode.insertBefore(box,i0.parentNode)}
 box.style.cssText='display:flex;gap:8px;align-items:center;padding:6px 10px;background:var(--card2);border-top:1px solid var(--sep)';
 box.innerHTML='<div style="flex:1;min-width:0;border-inline-start:3px solid var(--ac);padding-inline-start:7px"><div style="font-size:10.5px;font-weight:800;color:var(--ac)">رد على '+esc(m.sender_name)+'</div><div style="font-size:11.5px;color:var(--label2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(String(m.body||'').slice(0,80))+'</div></div><button type="button" onclick="clearReply()" aria-label="إلغاء الرد" style="background:none;border:0;font:inherit;font-size:18px;color:var(--label2);padding:0 8px;min-height:34px">✕</button>';
 var i2=document.getElementById('cin');if(i2)i2.focus()}
function clearReply(){CH.reply=null;var b=document.getElementById('creply');if(b)b.remove()}
function msgMenu(id){const m=CH.msgs.find(x=>x.id==id);if(!m||m.tmp||m.deleted_at)return;
 var old=document.getElementById('mmenu');if(old)old.remove();
 var d=document.createElement('div');d.id='mmenu';
 d.style.cssText='position:fixed;inset:0;z-index:100004;background:rgba(42,31,27,.3);display:flex;align-items:flex-end';
 d.innerHTML='<div style="width:100%;background:var(--card);border-radius:18px 18px 0 0;padding:8px 10px calc(10px + env(safe-area-inset-bottom,0px))"><div style="font-size:11.5px;color:var(--label2);padding:2px 8px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(m.sender_name)+': '+esc(String(m.body||'').slice(0,70))+'</div><button type="button" id="mmrep" style="width:100%;text-align:right;background:none;border:0;font:inherit;font-size:15px;font-weight:700;color:var(--ac);padding:13px 10px;border-top:1px solid var(--sep)">رد</button><button type="button" id="mmcopy" style="width:100%;text-align:right;background:none;border:0;font:inherit;font-size:15px;color:var(--label);padding:13px 10px;border-top:1px solid var(--sep)">نسخ النص</button><button type="button" id="mmx" style="width:100%;text-align:right;background:none;border:0;font:inherit;font-size:14px;color:var(--label2);padding:13px 10px;border-top:1px solid var(--sep)">إلغاء</button></div>';
 document.body.appendChild(d);
 d.onclick=function(ev){if(ev.target===d)d.remove()};
 document.getElementById('mmx').onclick=function(){d.remove()};
 document.getElementById('mmrep').onclick=function(){d.remove();setReply(m)};
 var mc=document.getElementById('mmcopy');if(mc)mc.onclick=function(){d.remove();try{navigator.clipboard.writeText(String(m.body||''))}catch(e){}};
 if(navigator.vibrate)try{navigator.vibrate(12)}catch(e){}}
function replyJump(id){if(!id)return;if(CH.msgs.some(m=>m.id==id)){CH.jump=id;CH.sig='';chatDraw(1);return}
 sel('messages?select=id,user_id,sender_name,body,created_at,deleted_at,mentions,reply_to&id=eq.'+id).then(function(r){if(r&&r[0]){CH.msgs.push(r[0]);msort();CH.jump=id;CH.sig='';chatDraw(1)}}).catch(function(){})}
async function chatSend(){const i=document.getElementById('cin'),t=i.value.trim();if(!t)return;i.value='';i.focus();
sndSend();const rp=CH.reply?CH.reply.id:null;const rpUid=CH.reply?CH.reply.user_id:null;
if(rpUid&&rpUid!==AU.get().uid){CH.men=CH.men||[];if(CH.men.indexOf(rpUid)<0)CH.men.push(rpUid)}const tmp={id:'t'+(++tseq),tmp:1,user_id:AU.get().uid,sender_name:P.display_name,body:t,created_at:new Date().toISOString(),reply_to:rp};CH.msgs.push(tmp);CH.sig='';try{chatDraw(1)}catch(e){}
let id;
try{id=await rpc('send_message',{p_body:t,p_mentions:(CH.men||[]),p_reply_to:rp})}catch(e){CH.msgs=CH.msgs.filter(m=>m.id!=tmp.id);if(e instanceof TypeError){const o=ob();o.push(t);sob(o)}else{i.value=t;alert(erm(e.message))}CH.sig='';try{chatDraw(1)}catch(x){}return}
pushNotifyEvent('chat',id);if((CH.men||[]).length)pushNotifyEvent('mention',id);CH.men=[];clearReply();
try{if(P&&P.role=='officer'&&/في حاجة غلط/.test(t)){OCMPMSGS=null;oCmpLoad(1)}}catch(e){}
try{const k=CH.msgs.findIndex(m=>m.id==tmp.id),real=Object.assign({},tmp,{id:id,tmp:0});
if(CH.msgs.some(m=>m.id==id)){if(k>=0)CH.msgs.splice(k,1)}else if(k>=0)CH.msgs[k]=real;else CH.msgs.push(real);
msort();CH.sig='';chatDraw()}catch(e){}}
async function chatDel(id){const m=CH.msgs.find(x=>x.id==id);if(!m||m.tmp)return;const old=Object.assign({},m);m.deleted_at=new Date().toISOString();m.body='';CH.sig='';chatDraw();
try{await rpc('delete_message',{p_id:id})}catch(e){Object.assign(m,old);CH.sig='';chatDraw();alert(erm(e.message))}}
async function chatClear(){if(!confirm('مسح الشات كله لكل الأعضاء؟'))return;if(!confirm('تأكيد أخير: المسح نهائي ومش بيرجع.'))return;CH.msgs=[];CH.sig='';chatDraw(1);try{await rpc('clear_chat')}catch(e){alert(erm(e.message));chatLoad(1)}}
let ubT=null;const ubSoon=()=>{clearTimeout(ubT);ubT=setTimeout(chatUnread,300)};
function rtMsg(d){const r=d.record||{},o=d.old_record||{};if(d.table=='chat_typing'){if(r.user_id&&r.user_id!=AU.get().uid){TY[r.user_id]={name:r.name,exp:Date.now()+4500};tyDraw()}return}
if(d.type=='DELETE'){if(o.id)CH.msgs=CH.msgs.filter(m=>m.id!=o.id);else{chatLoad(1);return}}
else if(r.id){const i=CH.msgs.findIndex(m=>m.id==r.id);if(i>=0)Object.assign(CH.msgs[i],r);else{CH.msgs=CH.msgs.filter(m=>!(m.tmp&&m.body==r.body&&m.user_id==r.user_id));CH.msgs.push(r);if(d.type=='INSERT'&&r.user_id!=AU.get().uid&&r.id>seenId){sndRecv();delivSoon(r.id)}seenId=Math.max(seenId,r.id)}msort()}
CH.sig='';chatDraw();
if(CH.open){const mx=CH.msgs.filter(m=>!m.tmp).reduce((a,m)=>Math.max(a,m.id),0);if(mx>CH.lr){CH.lr=mx;rpc('mark_read').catch(()=>{})}}else ubSoon()}
async function rtConnect(){if(!P||(WS&&WS.readyState<2))return;let tk;try{tk=await tok()}catch(e){return}
let w;try{w=new WebSocket(SB.replace('https','wss')+'/realtime/v1/websocket?apikey='+KEY+'&vsn=1.0.0')}catch(e){return}WS=w;
const send=o=>{try{w.send(JSON.stringify(o))}catch(e){}};
w.onopen=()=>{send({topic:'realtime:msgs',event:'phx_join',ref:String(wsRef++),payload:{config:{broadcast:{self:false},presence:{key:''},postgres_changes:[{event:'*',schema:'public',table:'messages',filter:'battalion_id=eq.'+P.battalion_id},{event:'*',schema:'public',table:'chat_typing',filter:'battalion_id=eq.'+P.battalion_id}]},access_token:tk}});clearInterval(wsHB);wsHB=setInterval(()=>send({topic:'phoenix',event:'heartbeat',payload:{},ref:String(wsRef++)}),25000)};
w.onmessage=ev=>{let m;try{m=JSON.parse(ev.data)}catch(e){return}
if(m.event=='phx_reply'&&m.topic=='realtime:msgs'){WSOK=!!(m.payload&&m.payload.status=='ok');if(WSOK){wsBack=1000;if(CH.open)chatLoad(1);else chatUnread()}}
else if(m.event=='postgres_changes'&&m.payload&&m.payload.data)rtMsg(m.payload.data)};
w.onclose=()=>{WSOK=false;clearInterval(wsHB);clearTimeout(wsT);wsT=setTimeout(rtConnect,wsBack=Math.min(wsBack*2,30000))};
w.onerror=()=>{try{w.close()}catch(e){}}}
setInterval(async()=>{if(WS&&WSOK)try{WS.send(JSON.stringify({topic:'realtime:msgs',event:'access_token',payload:{access_token:await tok()},ref:String(wsRef++)}))}catch(e){}},45*60000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&P){if(!WSOK)rtConnect();if(CH.open)chatLoad(1);else chatUnread();deliverAll()}});
/* ===== أصوات الشات + تسجيل الإشعارات (APK) ===== */
let AC=null,kt=0,seenId=0;const sndOn=()=>LS.getItem('mess_snd')!='0';
const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state=='suspended')AC.resume();return AC}
['touchstart','pointerdown','keydown'].forEach(e=>document.addEventListener(e,()=>{if(sndOn())ac()},{passive:true}));
function tone(f0,f1,t0,d,v,type){const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}
function noise(t0,d,f0,f1,v){const a=ac();if(!a)return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;const bp=a.createBiquadFilter();bp.type='bandpass';bp.Q.value=2;const t=a.currentTime+t0;bp.frequency.setValueAtTime(f0,t);bp.frequency.exponentialRampToValueAtTime(f1,t+d);const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.25);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(bp);bp.connect(g);g.connect(a.destination);s.start(t)}
function sndSend(){try{if(sndOn()){noise(0,.28,700,3600,.35);tone(520,880,0,.2,.06)}}catch(e){}}
function sndRecv(){try{if(sndOn()){tone(1318,0,0,.35,.12);tone(1760,0,.11,.45,.1)}}catch(e){}}
function sndKey(){try{const n=Date.now();if(!sndOn()||isIOS||n-kt<45)return;kt=n;tone(1900,1200,0,.03,.05,'square')}catch(e){}}
function sndToggle(){LS.setItem('mess_snd',sndOn()?'0':'1');const b=document.getElementById('snb');if(b)b.textContent=sndOn()?'الصوت':'مكتوم';if(sndOn())sndRecv()}
async function pushInit(){const C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;const PN=C.Plugins&&C.Plugins.PushNotifications;if(!PN)return;
try{let p=await PN.checkPermissions();if(p.receive!=='granted')p=await PN.requestPermissions();if(p.receive!=='granted')return;
PN.addListener('registration',t=>{LS.setItem('mess_pt',t.value);rpc('register_device',{p_token:t.value,p_platform:C.getPlatform()}).catch(()=>{})});
PN.addListener('pushNotificationActionPerformed',()=>chatOpen());
if(PN.createChannel){await PN.createChannel({id:'chat',name:'الشات',importance:5,sound:'default'});await PN.createChannel({id:'pay',name:'السداد',importance:5,sound:'default'})}await PN.register()}catch(e){}}
/* ===== إصلاحات: شات + نسيت كلمة السر ===== */
function vvFix(){if(!cpan||!window.visualViewport)return;const v=visualViewport;cpan.style.bottom='auto';cpan.style.height=v.height+'px';cpan.style.top=v.offsetTop+'px'}
if(window.visualViewport){visualViewport.addEventListener('resize',()=>{if(CH.open){vvFix();const el=document.getElementById('cl');if(el)el.scrollTop=el.scrollHeight}});visualViewport.addEventListener('scroll',()=>{if(CH.open)vvFix()})}
if(window.visualViewport){visualViewport.addEventListener('resize',()=>{if(document.getElementById('rcw'))rcFit()});visualViewport.addEventListener('scroll',()=>{if(document.getElementById('rcw'))rcFit()})}
async function fpw(){const em=gv('g_em').trim();if(!em){gateDraw('اكتب الإيميل الأول وبعدها اضغط «نسيت كلمة السر»');return}
try{tsNeed();await raw('/auth/v1/recover?redirect_to='+encodeURIComponent(isNative()?'taher.sofra://login':location.origin+location.pathname),{method:'POST',body:JSON.stringify(tsBody({email:em}))});gateDraw('لو الإيميل مسجّل هتوصلك رسالة فيها رابط تغيير كلمة السر (بص في السبام/Junk).')}catch(e){tsReset();gateDraw(erm(e.message))}}
/* ===== شاشة كلمة السر الجديدة: في نص الشاشة، قواعد بتتعلّم، وتأكيد ===== */
const PWMIN=8;
const arD=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function rcFit(){const w=document.getElementById('rcw');if(!w)return;const v=window.visualViewport;
 if(!v){w.style.top='0px';w.style.bottom='0px';w.style.height='';return}
 w.style.top=Math.round(v.offsetTop)+'px';w.style.bottom='auto';w.style.height=Math.round(v.height)+'px'}
/* كل سبب رفض لكلمة السر له جملته. الترتيب مهم: الطول الأول، وبعده التشابه، وبعده القوة */
function pwMsg(m){const s=String(m||'').trim();
 const n=/(?:at least|minimum(?: of)?|least)\s+(\d+)/i.exec(s);if(n)return 'كلمة السر لازم تكون '+arD(n[1])+' حروف على الأقل.';
 if(/same_password|different from the old|same as (?:the )?old|previously used|reuse|used before|already in use/i.test(s))return 'كلمة السر دي هي نفس كلمة سرك الحالية. لازم تكتب واحدة جديدة مختلفة عنها.';
 if(/weak|easy to guess|pwned|breach|leaked|too common|strength/i.test(s))return 'كلمة السر دي سهلة التخمين. اكتب واحدة أصعب.';
 if(/should contain|characters of each|character types|required characters|lowercase|uppercase|digits|symbols/i.test(s))return 'كلمة السر لازم تحتوي على حروف كبيرة وصغيرة وأرقام ورموز.';
 if(/rate limit|too many|for security purposes|only request this after/i.test(s))return 'محاولات كتير ورا بعض. استنى دقيقة وجرّب تاني.';
 if(/session|jwt|token|expired|not_authenticated/i.test(s))return 'الجلسة انتهت. اطلب رابط جديد من «نسيت كلمة السر» وافتحه تاني.';
 return 'الحفظ اترفض. رد السيرفر: '+s.slice(0,140)}
function rcErrShow(m){const e=document.getElementById('rcErr');if(e)e.textContent=m||''}
function rcMmShow(m){const e=document.getElementById('rcMm');if(e)e.textContent=m||''}
function rcRule1(){const p=document.getElementById('g_np'),t=document.getElementById('rcR1t'),r=document.getElementById('rcR1');
 if(!p||!t||!r)return;const ok=(p.value||'').length>=PWMIN;t.textContent=ok?'✓':'';r.style.color=ok?'var(--green)':'var(--label2)'}
function rcRule2(bad){const t=document.getElementById('rcR2t'),r=document.getElementById('rcR2');
 if(!t||!r)return;t.textContent=bad?'✕':'';r.style.color=bad?'var(--red)':'var(--label3)'}
function rcChk(){const p=document.getElementById('g_np'),c=document.getElementById('g_np2');if(!p)return;
 const v=p.value||'',v2=c?c.value:'',rl=document.getElementById('rcRules');
 if(rl)rl.style.display=(v||v2)?'block':'none';
 rcRule1();
 const bad=!!(v2&&v2!==v);rcMmShow(bad?'كلمتين السر مش زي بعض.':'');
 const b=document.getElementById('rcGo');if(b)b.disabled=bad}
function recovDraw(msg){
 gate.style.display='block';
 gate.innerHTML=`<div id="rcw" style="position:fixed;left:0;right:0;top:0;bottom:0;display:flex;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:24px 16px;box-sizing:border-box;background:var(--bg);z-index:1">
 <div class="card" style="margin:auto;width:100%;max-width:420px">
  <h2>كلمة سر جديدة</h2>
  <label class="f">كلمة السر الجديدة</label>
  ${pwBox('g_np','new-password')}
  <div id="rcRules" style="display:none;margin:10px 2px 2px;font-size:13px;line-height:2">
   <div id="rcR1" style="display:flex;align-items:center;gap:6px;color:var(--label2)"><span id="rcR1t" style="width:15px;display:inline-block;font-weight:700;text-align:center"></span><span>${arD(PWMIN)} حروف على الأقل</span></div>
   <div id="rcR2" style="display:flex;align-items:center;gap:6px;color:var(--label3)"><span id="rcR2t" style="width:15px;display:inline-block;font-weight:700;text-align:center"></span><span>مش زي كلمة السر الحالية</span></div>
  </div>
  <label class="f" style="margin-top:12px">أكّد كلمة السر</label>
  ${pwBox('g_np2','new-password')}
  <div id="rcMm" style="color:var(--red);font-size:13px;line-height:1.6;min-height:20px;margin:8px 2px 0"></div>
  <div id="rcErr" style="color:var(--red);font-size:13px;line-height:1.6;margin:0 2px 8px"></div>
  <button class="b" id="rcGo" style="width:100%" onclick="recovGo()">حفظ ودخول</button>
 </div></div>`;
 const a=document.getElementById('g_np'),b=document.getElementById('g_np2');
 if(a)a.addEventListener('input',()=>{rcErrShow('');rcChk()});
 if(b)b.addEventListener('input',rcChk);
 rcFit();rcChk();rcErrShow(msg);
}
async function recovGo(){
 const p=document.getElementById('g_np'),c=document.getElementById('g_np2');if(!p)return;
 const pw=p.value||'',pw2=c?c.value:'';
 rcErrShow('');rcRule2(false);
 if(pw.length<PWMIN){rcErrShow('كلمة السر لازم تكون '+arD(PWMIN)+' حروف على الأقل.');return}
 if(c&&pw2!==pw){rcMmShow('كلمتين السر مش زي بعض.');return}
 const bt=document.getElementById('rcGo');if(bt)bt.disabled=true;
 try{await raw('/auth/v1/user',{method:'PUT',body:JSON.stringify({password:pw})},await tok());RECOV=false;await boot()}
 catch(e){const m=pwMsg(e.message);rcRule2(/نفس كلمة سرك الحالية/.test(m));rcErrShow(m);const b2=document.getElementById('rcGo');if(b2)b2.disabled=false}}
/* ===== تنبيهات الضابط (Web Push) ===== */
const PUSH_PUB='BNI4zQr-N-DkHsOM2z4V7h_mdQVqPWciz0gw8tVGq1oQ7rPvQnwJCsBI1bBb9UsPNKvi_FLhrOb2wOlKeIq1f_A';
const pushU8=s=>{const p=(s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/');const raw=atob(p);const u=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);return u};
const pushOK=()=>('serviceWorker' in navigator)&&('PushManager' in window)&&('Notification' in window);
function pushOfficerState(){
 if(!pushOK())return 'unsupported';
 try{if(Notification.permission==='denied')return 'blocked'}catch(e){}
 try{if(Notification.permission==='granted')return 'on'}catch(e){}
 return 'off'}
async function pushOfficerEnable(){
 if(!pushOK()){alert('المتصفح ده مش بيدعم التنبيهات.');return}
 try{if(Notification.permission==='denied'){alert('التنبيهات مقفولة للبرنامج. من إعدادات الموبايل ← الإشعارات ← سُفرة، فعّلها.');return}}catch(e){}
 try{
  const perm=await Notification.requestPermission();
  if(perm!=='granted'){alert('من غير إذن الإشعارات مفيش حاجة هتوصلك.');return}
  const reg=await navigator.serviceWorker.ready;
  let sub=await reg.pushManager.getSubscription();
  /* اشتراك بمفتاح قديم: يتشال ويتعمل واحد بالمفتاح الحالي */
  if(sub){try{const want=pushU8(PUSH_PUB),cur=sub.options&&sub.options.applicationServerKey?new Uint8Array(sub.options.applicationServerKey):null;
    let same=!cur||cur.length===want.length;if(cur&&same)for(let i=0;i<cur.length;i++)if(cur[i]!==want[i]){same=false;break}
    let stale=false;try{stale=localStorage.getItem('mess_pushkey')!==PUSH_PUB}catch(e){}
    if(!same||stale){await sub.unsubscribe();sub=null}}catch(e){}}
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushU8(PUSH_PUB)});
  const j=sub.toJSON();
  await rpc('save_push_sub',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_ua:String(navigator.userAgent||'').slice(0,120)});
  LS.setItem('mess_pushon','1');
  try{snDraw()}catch(e){}
  alert('التنبيهات شغالة ✓ هتوصلك حتى لو البرنامج مقفول.')
 }catch(e){alert('مش قادر أشغّل التنبيهات: '+((e&&e.message)||e))}}
const pushKeySavedSync=()=>{try{localStorage.setItem('mess_pushkey',PUSH_PUB)}catch(e){}};
async function pushOfficerSync(){
 if(!P||P.role!='officer'||!pushOK())return;
 try{if(Notification.permission!=='granted')return;
  const reg=await navigator.serviceWorker.ready;
  let sub=await reg.pushManager.getSubscription();
  if(sub){try{const want=pushU8(PUSH_PUB),cur=sub.options&&sub.options.applicationServerKey?new Uint8Array(sub.options.applicationServerKey):null;
    let same=!!cur&&cur.length===want.length;if(same)for(let i=0;i<cur.length;i++)if(cur[i]!==want[i]){same=false;break}
    let stale=false;try{stale=localStorage.getItem('mess_pushkey')!==PUSH_PUB}catch(e){}
    if(!same||stale){await sub.unsubscribe();sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushU8(PUSH_PUB)})}}catch(e){}}
  if(!sub)return;
  const j=sub.toJSON();
  pushKeySavedSync();
  await rpc('save_push_sub',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth,p_ua:String(navigator.userAgent||'').slice(0,120)});
 }catch(e){}}
function pushOfficerRow(){
 const st=pushOfficerState();
 if(st=='unsupported')return '';
 if(st=='on')return '<div class="li" style="opacity:.85"><span>التنبيهات شغالة على الجهاز ده<br><span class="mu">هتوصلك حتى لو البرنامج مقفول</span></span><b style="color:var(--green)">✓</b></div>';
 return '<div class="li mrow-tap" onclick="pushOfficerEnable()"><span>وصّل التنبيهات<br><span class="mu">'+(st=='blocked'?'مقفولة من إعدادات الموبايل':'عشان تعرف رد المسؤول على طلبك ومنشنك في الشات')+'</span></span><button type="button" class="b" style="min-height:34px;padding:0 12px;font-size:13px">شغّلها</button></div>'}
function openDeepLink(){
 try{
  const q=new URLSearchParams(location.search);
  const m=+q.get('m'),meal=q.get('meal'),pr=q.get('pr');
  if(m>0){setTimeout(function(){mentionOpen(m)},1200);history.replaceState(null,'',location.pathname);return true}
  if(meal){setTimeout(function(){try{mealRefOpen(meal)}catch(e){}},1200);history.replaceState(null,'',location.pathname);return true}
  if(pr){setTimeout(function(){openPayRequests()},1200);history.replaceState(null,'',location.pathname);return true}
 }catch(e){}
 return false}
/* التنبيه بيفتح اللي هو عنه بالظبط: رسالة، وجبة، أو طلبات السداد */
function openPayRequests(){try{
 if(P&&P.role=='officer'){if(typeof oTabSet=='function')oTabSet('pay');try{prLoad().then(prPaint)}catch(e){};return}
 try{go(11)}catch(e){}
 setTimeout(function(){try{prmLoad()}catch(e){}},350)
}catch(e){}}
try{navigator.serviceWorker&&navigator.serviceWorker.addEventListener('message',function(e){
 const d=e.data||{};
 if(d.type==='open'&&d.url){try{const u=new URL(d.url,location.origin);const m=+u.searchParams.get('m');const ml=u.searchParams.get('meal');if(m>0)mentionOpen(m);else if(ml)mealRefOpen(ml);else if(u.searchParams.get('pr'))openPayRequests()}catch(x){}}
})}catch(e){}
/* ===== سداد الضباط بإيصال تحويل ===== */
let PR={list:[],img:'',nonce:''};
const PS={pending:'منتظر التأكيد',confirmed:'✓ اتأكد',rejected:'✕ مرفوض',cancelled:'ملغي'};
const prMine=l=>{const me=(AU.get()||{}).uid;return (P&&P.role=='officer')?(l||[]).filter(x=>(me&&x.user_id===me)||x.officer_ref==P.officer_ref):(l||[]).filter(x=>(S.officers||[]).some(o=>o.id==x.officer_ref))};
async function prLoad(){try{const all=await sel('payment_requests?select=id,user_id,officer_ref,officer_name,amount,note,status,created_at,decided_at,decided_by,confirmed_amount,decision_note&order=id.desc&limit=40');PR.all=all;PR.list=prMine(all);const m={};PR.list.forEach(x=>m[x.id]=x.status);if(PR.st&&P&&P.role=='officer'&&PR.list.some(x=>PR.st[x.id]=='pending'&&(x.status=='confirmed'||x.status=='rejected')))sndRecv();PR.st=m;prTrack();reconcileCancelledPayments(PR.list)}catch(e){}return PR.list}
function reconcileCancelledPayments(rows){
 if(!P||P.role==='officer'||demoMode()||!Array.isArray(rows))return;
 const now=new Date(),monthStart=+new Date(now.getFullYear(),now.getMonth(),1);
 // A period can span calendar months. Use its most recent closing timestamp when available.
 const closeTimes=(Array.isArray(S.months)?S.months:[]).map(m=>+new Date(m?.at||'')).filter(t=>Number.isFinite(t)&&t<=+now);
 const since=closeTimes.length?Math.max(...closeTimes):monthStart;
 // This marker travels in the existing versioned battalion data and survives log rotation.
 const seen=new Set(Array.isArray(S.cancelledRequestsLogged)?S.cancelledRequestsLogged.map(String):[]),pending=[];
 for(const row of rows){
  if(row?.status!=='cancelled'||row.id==null||!row.decided_at)continue;
  const t=+new Date(row.decided_at),id=String(row.id);
  if(!Number.isFinite(t)||t<since||t>+now||seen.has(id))continue;
  const u=String(row.officer_name||nm(row.officer_ref)||'ضابط');
  pending.push({t,u,a:'إلغاء طلب سداد من '+u+' '+f(num(row.amount))+' جنيه (إيصال تحويل)'});seen.add(id);
 }
 if(!pending.length)return;
 S.cancelledRequestsLogged=[...seen];
 S.log=(Array.isArray(S.log)?S.log:[]).concat(pending).sort((a,b)=>(+new Date(a?.t)||0)-(+new Date(b?.t)||0)).slice(-600);
 save();if(view===23)draw();
}
function prImg(file){return new Promise((ok,no)=>{const r=new FileReader();r.onerror=no;r.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>{let w=im.width,h=im.height;const M=1280;if(Math.max(w,h)>M){const k=M/Math.max(w,h);w=Math.round(w*k);h=Math.round(h*k)}const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);let q=.72,d=c.toDataURL('image/jpeg',q);while(d.length>420000&&q>.3){q-=.1;d=c.toDataURL('image/jpeg',q)}ok(d)};im.src=r.result};r.readAsDataURL(file)})}
const prDate=x=>fmtD(x);
function prListHtml(){return PR.list.slice(0,10).map(x=>{
 const diff=x.status=='confirmed'&&x.confirmed_amount!=null&&Math.abs((+x.confirmed_amount)-(+x.amount))>0.004;
 const st=diff?'✓ اتأكد بـ'+f(x.confirmed_amount)+' جنيه':(PS[x.status]||'');
 return `<div class="li" style="flex-wrap:wrap"><span>${f(x.amount)} جنيه، ${st}<br><span class="mu">${prDate(x.created_at)}${x.decision_note?'، '+esc(x.decision_note):''}</span></span>${x.status=='pending'?`<button class="g" onclick="prCancel(${x.id})">إلغاء</button>`:''}</div>`}).join('')||'<p class="mu">مفيش طلبات سداد لسه.</p>'}
function prPaint(){const l=document.getElementById('prl');if(l)l.innerHTML=prListHtml();
 const pd=document.getElementById('prpend');
 if(pd){const pend=((PR&&PR.list)||[]).filter(function(x){return x.status=='pending'});
  pd.innerHTML=pend.length?('مستني تأكيد المسؤول: <b>'+f(Math.round(pend.reduce(function(a,x){return a+(+x.amount||0)},0)*100)/100)+'</b> جنيه — مش محسوب في المدفوع ولا متشال من اللي عليك لحد ما يتأكد.'):''}const n=document.getElementById('prnote');if(n)n.innerHTML=prNoteHtml();const b=document.getElementById('oLastBox');if(b&&typeof oLast=='function')b.innerHTML=oLast()}
function prCard(){PR.nonce='';setTimeout(function(){try{pushOfficerSync()}catch(e){}},0);const d=SN&&SN.data,b=d&&typeof d.bal=='number'?d.bal:null;setTimeout(()=>prLoad().then(prPaint),0);
 return `<div class="card"><h2>سداد</h2><div id="prnote">${prNoteHtml()}</div>${pushOfficerRow()}<p class="mu">${b===null?'':(b>0?'المتبقي عليك: <b>'+f(b)+'</b> جنيه':b<0?'ليك عند الميس: <b>'+f(-b)+'</b> جنيه':'حسابك خالص ✓')}${d&&d.lp?'<br>آخر دفعة: <b>'+f(d.lp.a)+'</b> في '+esc(fmtD(d.lp.d))+(d.lp.at?' الساعة '+esc(fmtT(d.lp.at)):' (وقت مش مسجل)')+' — وهي محسوبة في المتبقي فوق. قبله كان عليك <b>'+f(Math.round(((b||0)+(d.lp.a||0))*100)/100)+'</b> جنيه، وبعده <b>'+f(Math.max(0,b||0))+'</b> جنيه':''}</p><div id="prpend" class="mu"></div><label class="f">المبلغ اللي حوّلته (كله أو جزء)</label><input id="pra" type="number" inputmode="decimal" placeholder="${b>0?f(b):''}" value="">${b>0?`<button type="button" class="g" style="margin:6px 0 0;min-height:34px;font-size:13px" onclick="document.getElementById('pra').value=${b}">المتبقي كله ${f(b)}</button>`:''}<label class="f">ملاحظة (اختياري)</label><input id="prn" maxlength="200"><label class="f">صورة إثبات التحويل (بتتمسح بعد ٧ أيام)</label><input id="prf" class="filein" type="file" accept="image/*" onchange="prPick(this)"><div class="filepick"><button type="button" class="g" onclick="document.getElementById('prf').click()">اختار صورة الإثبات</button><span id="prflbl" class="mu">مفيش صورة مختارة</span></div><img id="prv" style="display:none;max-width:100%;max-height:220px;border-radius:12px;margin-top:8px"><div id="prm2" class="pay" style="margin:6px 0"></div><button class="b" id="prb" onclick="prSend()">إرسال للمسؤول</button><div id="prl" style="margin-top:12px"></div></div>`}


/* ===== إشعار الضابط إن طلبه اتأكد (جوه البرنامج) ===== */
function prNoteHtml(){const n=PR.notice;if(!n)return '';
 return '<div class="prnot'+(n.st=='confirmed'?' ok':' no')+'"><span>'+(n.st=='confirmed'?'✓ اتأكد طلب سدادك: <b>'+f(n.a)+'</b> جنيه':'✕ اترفض طلب سدادك: <b>'+f(n.a)+'</b> جنيه')+'</span><button type="button" class="g" style="min-height:26px;padding:0 8px;font-size:12px" onclick="PR.notice=null;prPaint()">تمام</button></div>'}
function prTrack(){try{const prev=JSON.parse(LS.getItem('mess_prst')||'{}'),now={};let note=null;
 PR.list.forEach(function(x){now[x.id]=x.status;const was=prev[x.id];
  if(was&&was!=x.status&&(x.status=='confirmed'||x.status=='rejected'))note={id:x.id,st:x.status,a:x.amount};
  if(x.status=='pending'&&was&&(x.status!=was))note=null});
 LS.setItem('mess_prst',JSON.stringify(now));
 if(note){PR.notice=note;try{sndRecv()}catch(e){}}}catch(e){}}
/* ===== تفاصيل الوجبة ===== */
let MDS=null;
function mdOpen(i){const d=SN&&SN.data,rows=(d&&d.ml)||[],m=rows[i];if(!m)return;
 if(!MDS){MDS=document.createElement('div');MDS.id='mdsheet';MDS.style.cssText='position:fixed;inset:0;z-index:100002;background:rgba(18,11,14,.66);display:none;align-items:flex-end;justify-content:center;direction:rtl';document.body.appendChild(MDS)}
 
 MDS.innerHTML='<div style="background:var(--bg);width:100%;max-width:560px;max-height:82vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 30px rgba(0,0,0,.18)">'
  +'<h2 style="margin:0 0 4px;font-size:17px">'+esc(m.n)+'</h2>'
  +'<p class="mu" style="margin:0 0 10px">'+esc(fmtD(m.d))+' · '+esc(m.t)+' · نصيبك <b>'+f(m.a)+'</b> جنيه</p>'
  +'<h3 style="margin:10px 0 4px;font-size:14px">المكونات وأسعارها</h3>'
  +((m.ing&&m.ing.length)?'<div class="mdlist">'+m.ing.map(function(x){return '<div class="li"><span>'+x.n+' '+x.q+(x.c?' قطعة':'')+(x.p>0?' × '+f(x.p)+' = <b>'+f(x.t)+'</b>':'')+(x.s?' <span class="mu">(صرف)</span>':'')+'</span></div>'}).join('')+'</div>':'<p class="mu">مفيش تفاصيل مكونات محفوظة للوجبة دي.</p>')
  +'<h3 style="margin:12px 0 4px;font-size:14px">مين أكل معاك</h3>'
  +((m.en&&m.en.length)?'<p style="margin:0">'+m.en.map(esc).join('، ')+'</p>':'<p class="mu">مفيش حد تاني.</p>')
  +(m.g?'<p class="mu" style="margin:6px 0 0">و'+m.g+' ضيف على حسابك.</p>':'')
  +'<button class="b" style="margin-top:14px" onclick="mdClose();wcOpen(\'m'+i+'\')">في حاجة غلط في الوجبة دي</button>'
  +'<button class="g" onclick="mdClose()" style="margin-top:8px">إغلاق</button></div>';
 MDS.style.display='flex'}
function mdClose(){if(MDS)MDS.style.display='none'}
/* ===== تفاصيل الوجبة عند المسؤول (نفس محتوى شيت الضابط، وبيتصرّف منه) ===== */
let MGO=null;
function mgrMealClose(){if(MGO)MGO.style.display='none'}
function mgrMealOpen(id){
 const list=(typeof S!=='undefined'&&S&&S.meals)||[];
 const m=list.find(function(x){return String(x.id)===String(id)});
 if(!m)return;
 if(!MGO){MGO=document.createElement('div');MGO.id='mgo';MGO.style.cssText='position:fixed;inset:0;z-index:100002;background:rgba(31,20,24,.45);display:none;align-items:flex-end;justify-content:center;direction:rtl';document.body.appendChild(MGO)}
 const ing=m.ings||[];
 const share=(typeof phOf=='function')?phOf(m):0;
 const gas=(typeof gasCost=='function')?gasCost(m):0;
 const eaters=(m.eaters||[]).map(function(x){return (typeof nm=='function'&&nm(x))||'ضابط'});
 const line=function(a,b){return '<div class="li"><span>'+a+'</span><b>'+b+'</b></div>'};
 MGO.innerHTML='<div style="background:var(--bg);width:100%;max-width:560px;max-height:86vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -8px 30px rgba(0,0,0,.18)">'
  +'<h2 style="margin:0 0 4px;font-size:17px">'+esc(m.name)+'</h2>'
  +'<p class="mu" style="margin:0 0 10px">'+esc(fmtD(m.date))+' · '+esc(TN[m.t]||'')+(m.sub?' · مدعومة':'')+' · نصيب الفرد <b>'+f(share)+'</b> جنيه</p>'
  +'<h3 style="margin:10px 0 4px;font-size:14px">المكونات وأسعارها</h3>'
  +(ing.length?'<div class="mdlist">'+ing.map(function(x){const tot=(x.t!=null?x.t:(+x.q||0)*(+x.p||0));return '<div class="li"><span>'+esc(x.n)+' '+x.q+(x.b=='c'?' قطعة':'')+((+x.p)>0?' × '+f(x.p)+' = <b>'+f(tot)+'</b>':'')+(x.s=='i'?' <span class="mu">(صرف)</span>':'')+'</span></div>'}).join('')+'</div>':'<p class="mu">مفيش تفاصيل مكونات محفوظة للوجبة دي.</p>')
  +'<h3 style="margin:12px 0 4px;font-size:14px">الحساب</h3><div class="mdlist">'
  +line('تكلفة الوجبة',f(m.total))
  +(gas?line('غاز',f(gas)):'')
  +line('عدد اللي أكلوا',String(eaters.length))
  +line('نصيب الفرد',f(share))+'</div>'
  +'<h3 style="margin:12px 0 4px;font-size:14px">مين أكل</h3>'
  +(eaters.length?'<p style="margin:0">'+eaters.map(esc).join('، ')+'</p>':'<p class="mu">مفيش حد مسجل.</p>')
  +(m.g&&m.g.n?'<p class="mu" style="margin:6px 0 0">و'+m.g.n+' ضيف.</p>':'')
  +'<button class="b" style="margin-top:14px" onclick="mgrMealClose();chatClose();editMeal(\''+m.id+'\')">تعديل الوجبة</button>'
  +'<button class="g" onclick="mgrMealClose()" style="margin-top:8px">إغلاق</button></div>';
 MGO.style.display='flex'}
/* ===== الكشف بحجمه الكامل ===== */
let OSR=null,OSZ=1,OSSTK=null;
function osOpen(){if(!OSHTML)return;
 if(!OSR){OSR=document.createElement('div');OSR.id='osreader';OSR.style.cssText='position:fixed;inset:0;z-index:100003;background:var(--bg);display:none;flex-direction:column;direction:rtl';document.body.appendChild(OSR)}
 OSSTK=null;
 OSR.innerHTML='<div style="display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 6px) 10px 6px;border-bottom:1px solid var(--sep);background:var(--card2)"><b style="flex:1;font-size:15px">كشفك</b><button class="g" style="min-width:42px;min-height:34px" onclick="osSize(-1)">أ−</button><button class="g" style="min-width:42px;min-height:34px" onclick="osSize(1)">أ+</button><button class="g" style="min-height:34px" onclick="osClose()">إغلاق</button></div><div id="osbody" style="flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:10px 12px calc(16px + env(safe-area-inset-bottom,0px))"><div class="oreader" id="oswrap"><div class="rpt" id="osdoc" style="zoom:'+OSZ.toFixed(2)+'">'+OSHTML+'</div><div class="rpt" id="osstk" style="display:none;zoom:'+OSZ.toFixed(2)+'"></div></div></div>';
 OSR.style.display='flex';osRender()}
function osMealBlocks(t){
 let out='',n=0;
 for(let i=0;i<t.rows.length;i++){const tr=t.rows[i];
  if(tr.querySelector('th'))continue;
  const c=tr.cells;if(!c||!c.length)continue;
  if(String(tr.className).indexOf('tot')>-1){
   out+='<div class="mblk mblk-tot"><span>'+esc(c[0].textContent.trim())+'</span><b>'+esc(c[c.length-1].textContent.trim())+'</b></div>';
   continue}
  if(c.length<6)continue;
  const nm=(c[1].querySelector('b')||{textContent:''}).textContent.trim();
  const sub=(c[1].querySelector('.mt')||{textContent:''}).textContent.trim();
  const ils=String(c[2].innerHTML||'').split(/<br\s*\/?>/i).map(function(x){return x.trim()}).filter(Boolean);
  const il=ils.length?ils.map(function(x){return '<div class="mblk-il">'+x+'</div>'}).join(''):'<div class="mblk-il">-</div>';
  const tot=c[3].textContent.trim(),eat=c[4].textContent.trim(),sh=c[5].textContent.trim();
  out+='<div class="mblk"><div class="mblk-h"><b class="mblk-n">'+esc(nm)+'</b><span class="mblk-a">'+esc(sh)+'</span></div>'
   +'<div class="mblk-s">'+esc(c[0].textContent.trim())+(sub?' · '+esc(sub):'')+'</div>'
   +'<div class="mblk-i">'+il+'</div>'
   +'<div class="mblk-f"><span>إجمالي الوجبة '+esc(tot)+'</span><span>عدد الآكلين '+esc(eat)+'</span></div></div>';
  n++}
 return n?out:''}
function osStackHtml(){
 if(OSSTK!==null)return OSSTK;
 const d=document.getElementById('osdoc');if(!d){OSSTK='';return ''}
 const t=d.querySelector('table[data-mtb]');if(!t){OSSTK='';return ''}
 const blocks=osMealBlocks(t);if(!blocks){OSSTK='';return ''}
 const cp=d.cloneNode(true);
 const ct=cp.querySelector('table[data-mtb]');
 const wrap=document.createElement('div');
 wrap.className='mblks';wrap.innerHTML=blocks;
 ct.parentNode.replaceChild(wrap,ct);
 OSSTK=cp.innerHTML;
 return OSSTK}
function osRender(){
 const doc=document.getElementById('osdoc'),stk=document.getElementById('osstk'),wr=document.getElementById('oswrap');
 if(!doc||!stk)return;
 const z=OSZ>1.001;
 if(wr)wr.className='oreader'+(z?' z':'');
 if(z&&OSSTK===null){const h=osStackHtml();if(h)stk.innerHTML=h}
 const use=z&&!!OSSTK;
 doc.style.display=use?'none':'block';
 stk.style.display=use?'block':'none';
 doc.style.zoom=OSZ.toFixed(2);
 stk.style.zoom=OSZ.toFixed(2);
 const b=document.getElementById('osbody');if(b)b.scrollTop=0;
 stmtTag(doc,WCLINES);stmtTag(stk,WCLINES)}
function osSize(d){OSZ=Math.min(2,Math.max(0.8,Math.round((OSZ+d*0.15)*100)/100));osRender()}
function osClose(){if(OSR)OSR.style.display='none'}
async function prPick(i){const fl=i.files&&i.files[0];if(!fl)return;const m=document.getElementById('prm2'),L=document.getElementById('prflbl');try{PR.img=await prImg(fl);const v=document.getElementById('prv');v.src=PR.img;v.style.display='block';m.textContent='';if(L)L.textContent='صورة مختارة ✓'}catch(e){PR.img='';m.textContent='مقدرتش أقرأ الصورة';if(L)L.textContent='مفيش صورة مختارة'}}
function prKey(a,note){if(!PR.nonce)PR.nonce='n'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 const src=(PR.img||'');let h=5381;for(let i=0;i<src.length;i+=97){h=((h*33)^src.charCodeAt(i))>>>0}
 return 'k'+PR.nonce+'-'+String(a)+'-'+src.length.toString(36)+h.toString(36)+'-'+String((note||'').length).toString(36)}
async function prSend(){const a=num(document.getElementById('pra').value),m=document.getElementById('prm2'),bt=document.getElementById('prb');if(!a){m.textContent='اكتب المبلغ';return}if(!PR.img){m.textContent='ارفع صورة إثبات التحويل';return}bt.disabled=true;
const nEl=document.getElementById('prn');try{const id=await rpc('submit_payment',{p_amount:a,p_note:nEl.value,p_proof:PR.img,p_key:prKey(a,nEl.value)});pushNotifyEvent('request',id);PR.img='';snDraw();alert('اتبعت للمسؤول، وهتشوف حالته هنا.')}catch(e){m.textContent=erm(e.message);bt.disabled=false}}
async function prCancel(id){if(!confirm('إلغاء الطلب ده؟'))return;try{await rpc('cancel_payment',{p_id:id});prLoad().then(()=>{prPaint();prmPaint()})}catch(e){alert(erm(e.message))}}
function prAlertSlot(){return '<div id="prAlert"></div>'}
function prAlertPaint(){
 const box=document.getElementById('prAlert');if(!box)return;
 const pend=((PR&&PR.list)||[]).filter(x=>x.status=='pending');
 if(!P||P.role=='officer'||!pend.length){box.innerHTML='';return}
 const tot=pend.reduce((a,x)=>a+(+x.amount||0),0);
 box.innerHTML='<div class="pral" role="button" onclick="prAlertGo()"><span class="praln">'+pend.length+'</span>'
 +'<span class="pralt"><b>'+(pend.length==1?'طلب سداد مستني تأكيدك':'طلبات سداد مستنية تأكيدك')+'</b>'
 +'<small>بإجمالي '+f(tot)+' جنيه، اضغط للمراجعة</small></span>'
 +'<svg class="chev" viewBox="0 0 24 24"><use href="#i-chev"/></svg></div>';
}
function prAlertGo(){
 const c=document.getElementById('prmb');if(!c)return;
 const card=c.closest('.card')||c;
 let sc=null,el=card.parentElement;
 while(el&&el!==document.body){const st=getComputedStyle(el);if(/(auto|scroll)/.test(st.overflowY)&&el.scrollHeight>el.clientHeight+4){sc=el;break}el=el.parentElement}
 const cr=card.getBoundingClientRect(),ch=card.offsetHeight;
 const d=cr.top-((sc?sc.clientHeight:window.innerHeight)/2)+ch/2;
 if(sc)sc.scrollTop+=d;else{(document.scrollingElement||document.documentElement).scrollTop+=d}
 card.classList.add('prflash');setTimeout(function(){card.classList.remove('prflash')},1800);
}
function payReqCard(){setTimeout(prmLoad,0);return `<div class="card"><h2>طلبات السداد</h2><div id="prmb" class="mu">جاري التحميل...</div></div>`}
async function prmLoad(){const b=document.getElementById('prmb');if(!b||!P||P.role=='officer')return;try{await prLoad();prRecon();{const pd=PR.list.filter(x=>x.status=='pending').map(x=>x.id);if(PR.seen&&pd.some(i=>!PR.seen.includes(i)))sndRecv();PR.seen=pd}prmPaint();prAlertPaint()}catch(e){b.textContent='محتاج اتصال بالنت.'}}
function prmPaint(){const b=document.getElementById('prmb');if(!b)return;const pend=PR.list.filter(x=>x.status=='pending'),rest=PR.list.filter(x=>x.status!='pending').slice(0,5);if(!pend.length&&!rest.length){const c=b.closest('.card');if(c)c.style.display='none';}
b.outerHTML=`<div id="prmb">${pend.map(x=>`<div class="li" style="flex-wrap:wrap"><span><b>${esc(nm(x.officer_ref)||x.officer_name)}</b>، ${f(x.amount)} جنيه<br><span class="mu">${prDate(x.created_at)}${x.note?'، '+esc(x.note):''}</span></span><span><button class="g" onclick="prProof(${x.id})">الإيصال</button> <button class="b" onclick="prConfirm(${x.id})">تأكيد</button> <button class="g" onclick="prReject(${x.id})">رفض</button></span></div>`).join('')||'<p class="mu">مفيش طلبات منتظرة.</p>'}${rest.length?'<h3 style="margin-top:10px">آخر القرارات</h3>'+rest.map(x=>`<div class="li"><span>${esc(nm(x.officer_ref)||x.officer_name)}، ${f(x.status=='confirmed'?x.confirmed_amount:x.amount)} جنيه<br><span class="mu">${PS[x.status]}${x.decision_note?'، '+esc(x.decision_note):''}</span></span></div>`).join(''):''}</div>`}
function addReqPay(x,a){S.reqDone=S.reqDone||[];if(S.reqDone.includes(x.id))return;S.reqDone.push(x.id);if(S.reqDone.length>300)S.reqDone=S.reqDone.slice(-300);S.pays.push({id:uid(),o:x.officer_ref,a:a,d:todayStr(),req:x.id});logIt('سداد مؤكد من '+nm(x.officer_ref)+' '+f(a)+' (إيصال تحويل)');save();draw()}
function prRecon(){const me=AU.get().uid;PR.list.filter(x=>x.status=='confirmed'&&x.decided_by==me&&!(S.reqDone||[]).includes(x.id)&&S.officers.some(o=>o.id==x.officer_ref)&&Date.now()-new Date(x.decided_at)<60*864e5).forEach(x=>addReqPay(x,x.confirmed_amount||x.amount))}
async function prConfirm(id){const x=PR.list.find(r=>r.id==id);if(!x)return;if(!S.officers.some(o=>o.id==x.officer_ref)){alert('الضابط ده مش موجود في الميس حاليا');return}
const v=prompt('المبلغ المؤكد (جنيه):',x.amount);if(v===null)return;const a=num(v);if(!a){alert('مبلغ غلط');return}
try{await rpc('decide_payment',{p_id:id,p_confirm:true,p_amount:a,p_note:''});x.status='confirmed';x.confirmed_amount=a;x.decided_by=AU.get().uid;addReqPay(x,a);prmPaint();pushNotifyEvent('decision',id)}catch(e){alert(erm(e.message));prmLoad()}}
async function prReject(id){const x=PR.list.find(r=>r.id==id);if(!x||x.status!=='pending'||!P||P.role==='officer')return;const r=prompt('سبب الرفض (اختياري):');if(r===null)return;try{await rpc('decide_payment',{p_id:id,p_confirm:false,p_amount:null,p_note:r});try{pushNotifyEvent('decision',id)}catch(e){}x.status='rejected';x.decision_note=r;logIt('رفض طلب سداد من '+(nm(x.officer_ref)||x.officer_name||'ضابط')+' '+f(x.amount)+' جنيه (إيصال تحويل)');save();prmLoad()}catch(e){alert(erm(e.message));prmLoad()}}
async function prProof(id){try{const d=await rpc('get_payment_proof',{p_id:id});if(!d||!/^data:image\//.test(d)){alert('الصورة اتمسحت (بتتمسح بعد ٧ أيام من رفعها)');return}const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:100003;background:#000d;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px';const im=document.createElement('img');im.src=d;im.style.cssText='max-width:100%;max-height:85%;border-radius:10px';const bt=document.createElement('button');bt.className='b';bt.textContent='إغلاق';bt.style.marginTop='10px';bt.onclick=()=>o.remove();o.append(im,bt);document.body.append(o)}catch(e){alert(erm(e.message))}}
setInterval(()=>{if(!P)return;if(P.role=='officer'){if(document.getElementById('prl'))prLoad().then(prPaint)}else if(view===23)prLoad();else prmLoad()},30000);
/* ===== أذونات أول تشغيل (APK) ===== */
const NPl=()=>(window.Capacitor&&Capacitor.Plugins)||{};
async function permState(){const pl=NPl();let n='n/a',c='n/a';try{if(pl.PushNotifications)n=(await pl.PushNotifications.checkPermissions()).receive}catch(e){}try{if(pl.Camera)c=(await pl.Camera.checkPermissions()).camera}catch(e){}let m='n/a';try{if(pl.SpeechRecognition)m=(await pl.SpeechRecognition.checkPermissions()).speechRecognition}catch(e){}return{n,c,m}}
const permIc=s=>s=='granted'?'✓':s=='n/a'?'-':'!';
const permMiss=s=>[s.n,s.c,s.m].some(x=>x!='granted'&&x!='n/a');
function permHtml(s,done){return `<div class="card" style="max-width:420px;margin:30px auto"><h2>الأذونات</h2><p class="mu">علشان التطبيق يشتغل صح محتاج:</p><div class="li"><span>${permIc(s.n)} الإشعارات<br><span class="mu">رسايل الشات وطلبات السداد وقراراتها</span></span></div>${s.m&&s.m!='n/a'?`<div class="li"><span>${permIc(s.m)} الميكروفون<br><span class="mu">التسجيل بالصوت</span></span></div>`:''}${s.c=='n/a'?'':`<div class="li"><span>${permIc(s.c)} الكاميرا<br><span class="mu">تصوير إيصال التحويل</span></span></div>`}${done?'<p class="pay" style="margin:10px 0">لو الإذن اتقفل، افتحه من: إعدادات الموبايل ← التطبيقات ← سُفرة ← الأذونات.</p>':''}<div style="display:flex;gap:8px;margin-top:12px"><button class="b" id="pg1">${done?'متابعة':'السماح'}</button>${done?'':'<button class="g" id="pg2">لاحقًا</button>'}</div></div>`}
async function permGate(){if(!isNative())return;let s=await permState();if(!permMiss(s))return;if(Date.now()-(+LS.getItem('mess_perm_ts')||0)<864e5)return;LS.setItem('mess_perm_ts',Date.now());
const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:100005;background:var(--bg);overflow:auto;padding:16px;direction:rtl';document.body.appendChild(o);
await new Promise(res=>{const paint=done=>{o.innerHTML=permHtml(s,done);document.getElementById('pg1').onclick=async()=>{if(done){res();return}const pl=NPl();try{if(pl.PushNotifications)await pl.PushNotifications.requestPermissions()}catch(e){}try{if(pl.Camera)await pl.Camera.requestPermissions({permissions:['camera']})}catch(e){}try{if(pl.SpeechRecognition)await pl.SpeechRecognition.requestPermissions()}catch(e){}s=await permState();if(!permMiss(s))res();else paint(true)};const l=document.getElementById('pg2');if(l)l.onclick=()=>res()};paint(false)});
o.remove()}
/* ===== شات: أعضاء + كتابة + وصلت/اتشافت ===== */
let TY={},tyT=0,dvT=null;
const memOn=x=>x.user_id==AU.get().uid||(x.last_seen&&Date.now()-new Date(x.last_seen)<75000);
function memDraw(){const el=document.getElementById('cmem');if(!el)return;el.innerHTML=CH.rc.map(x=>`<span style="flex:0 0 auto;white-space:nowrap;background:#4A403A;border-radius:12px;padding:3px 9px;font-size:12px"><span style="color:${memOn(x)?'#5fd6a4':'#9A8578'}">●</span> ${esc(x.display_name)}${x.role!='officer'?' (مسؤول)':''}</span>`).join('')}
function tyDraw(){const el=document.getElementById('cty');if(!el)return;const n=Date.now(),nm2=Object.values(TY).filter(x=>x.exp>n).map(x=>x.name);el.innerHTML=nm2.length?`<span class="typ"><i></i><i></i><i></i></span> <span class="mu" style="font-size:12px">${esc(nm2.join('، '))} ${nm2.length>1?'بيكتبوا':'بيكتب'}...</span>`:''}
async function chatRc(){if(!CH.open)return;try{const [r,t]=await Promise.all([rpc('chat_receipts'),rpc('chat_typing_now')]);CH.rc=Array.isArray(r)?r:[];const n=Date.now();TY={};t.forEach(x=>{TY[x.user_id]={name:x.name,exp:n+4500}});memDraw();tyDraw();chatDraw()}catch(e){}}
function chatTy(){const i=document.getElementById('cin');if(!i||!i.value.trim())return;const n=Date.now();if(n-tyT<2500)return;tyT=n;rpc('chat_set_typing').catch(()=>{})}
function delivSoon(id){clearTimeout(dvT);dvT=setTimeout(()=>rpc('mark_delivered',{p_id:id}).catch(()=>{}),400)}
async function deliverAll(){try{const r=await sel('messages?select=id&order=id.desc&limit=1');if(r[0])rpc('mark_delivered',{p_id:r[0].id}).catch(()=>{})}catch(e){}}
function tk(m){const me=AU.get().uid,o=CH.rc.filter(x=>x.user_id!=me),n=o.length;if(!n)return '';const s=o.filter(x=>x.rid>=m.id).length,d=o.filter(x=>x.did>=m.id).length;let t,c;if(s==n){t='\u2713\u2713';c='#6ee7b7'}else if(d==n){t='\u2713\u2713';c='#F0DFD5'}else if(d>0){t='\u2713 '+d+'/'+n;c='#F0DFD5'}else{t='\u2713';c='#F0DFD5'}return `<span onclick="chatRcp(${m.id})" style="color:${c};font-weight:700">${t}</span>`}
function chatRcp(id){const me=AU.get().uid,o=CH.rc.filter(x=>x.user_id!=me),seen=o.filter(x=>x.rid>=id).map(x=>x.display_name),dl=o.filter(x=>x.rid<id&&x.did>=id).map(x=>x.display_name),no=o.filter(x=>x.did<id).map(x=>x.display_name);
alert('شافها: '+(seen.join('، ')||'-')+'\n\nوصلت ومااتشافتش: '+(dl.join('، ')||'-')+'\n\nلسه ماوصلتش: '+(no.join('، ')||'-'))}
setInterval(tyDraw,1000);
/* ===== فتح بالبصمة / Face ID + رقم سري ===== */
let BIO_OK=false,BIO_BUSY=false,BIO_T=0,BIO_KIND='';
const bioOn=()=>LS.getItem('mess_bio')=='1',pinOn=()=>!!LS.getItem('mess_pin'),lockOn=()=>bioOn()||pinOn();
const bioB64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),bioUb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const pinNorm=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'');
/* البلجن مسجّل على البريدج باسم BiometricAuthNative، مش BiometricAuth */
const BIO=()=>{const pl=NPl();return pl.BiometricAuthNative||pl.BiometricAuth||null};
const bioName=()=>BIO_KIND=='face'?'Face ID':BIO_KIND=='touch'?'بصمة الإيد':'البصمة';
async function bioAvail(){BIO_KIND='';
try{const B=BIO();if(isNative()&&B){const r=await B.checkBiometry();if(r&&r.isAvailable){BIO_KIND=r.biometryType==2?'face':r.biometryType==1?'touch':'bio';return'native'}}}catch(e){}
try{if(window.PublicKeyCredential&&PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())return'web'}catch(e){}return''}
async function webauthnEnroll(){const id=crypto.getRandomValues(new Uint8Array(16)),em=(AU.get()||{}).email||'user';const c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'Sofra'},user:{id,name:em,displayName:em},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000}});LS.setItem('mess_bio_cid',bioB64(c.rawId))}
async function webauthnGet(){try{const cid=LS.getItem('mess_bio_cid');if(!cid)return true;await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:bioUb64(cid),transports:['internal']}],userVerification:'required',timeout:60000}});return true}catch(e){return false}}
async function bioVerify(){const how=await bioAvail();
if(how=='native'){try{await BIO().authenticate({reason:'افتح سُفرة بـ '+bioName(),cancelTitle:'إلغاء',allowDeviceCredential:false,androidTitle:'سُفرة',androidSubtitle:'أكّد هويتك لفتح التطبيق'});return true}catch(e){return false}}
if(how=='web')return webauthnGet();return true}
async function pinHash(pin,saltB64){const salt=saltB64?bioUb64(saltB64):crypto.getRandomValues(new Uint8Array(16)),k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']),bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:60000,hash:'SHA-256'},k,256);return{s:bioB64(salt),h:bioB64(bits)}}
async function pinCheck(pin){try{const o=JSON.parse(LS.getItem('mess_pin'));return(await pinHash(pin,o.s)).h==o.h}catch(e){return false}}
function pinSetup(){return new Promise(res=>{const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:100011;background:#000b;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl';
o.innerHTML='<div class="card" style="width:100%;max-width:380px"><h2>رقم سري للتطبيق</h2><p class="mu">من ٤ لـ ٨ أرقام. هيتطلب كل ما تفتح التطبيق.</p><input id="pn1" type="password" inputmode="numeric" maxlength="8" placeholder="الرقم السري"><input id="pn2" type="password" inputmode="numeric" maxlength="8" placeholder="أكّد الرقم السري" style="margin-top:8px"><div id="pne" class="pay" style="margin:6px 0"></div><button class="b" id="pnb">حفظ</button> <button class="g" id="pnc">إلغاء</button></div>';document.body.appendChild(o);
document.getElementById('pnc').onclick=()=>{o.remove();res(false)};
document.getElementById('pnb').onclick=async()=>{const a=pinNorm(document.getElementById('pn1').value),b=pinNorm(document.getElementById('pn2').value),e=document.getElementById('pne');if(!/^\d{4,8}$/.test(a)){e.textContent='الرقم السري لازم يكون ٤ لـ ٨ أرقام';return}if(a!==b){e.textContent='الرقمين مش متطابقين';return}LS.setItem('mess_pin',JSON.stringify(await pinHash(a)));BIO_OK=true;o.remove();res(true)}})}
async function bioEnable(){const how=await bioAvail();
if(!how){const ios=/iPad|iPhone|iPod/.test(navigator.userAgent),sa=navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
if(confirm((ios&&sa?'الآيفون مش بيسمح لتطبيقات الشاشة الرئيسية تستخدم Face ID أو البصمة.':'البصمة / Face ID مش متاحة للتطبيق ده على الجهاز.')+'\nتحب تقفل التطبيق برقم سري بدلها؟'))return pinSetup();return false}
BIO_BUSY=true;try{if(how=='native')await BIO().authenticate({reason:'تفعيل الدخول بـ '+bioName(),cancelTitle:'إلغاء',allowDeviceCredential:false});else await webauthnEnroll()}catch(e){BIO_BUSY=false;return false}
BIO_BUSY=false;LS.setItem('mess_bio','1');LS.setItem('mess_bio_asked','1');BIO_OK=true;return true}
function bioOffer(){if(lockOn()||LS.getItem('mess_bio_asked')||!AU.get()||document.getElementById('bioof'))return;
bioAvail().then(how=>{if(!how){return}
const o=document.createElement('div');o.className='sheet-wrap';o.id='bioof';
o.innerHTML=`<div class="sheet"><div class="sheet-h" style="border-bottom:0;border-radius:14px 14px 0 0">تفتح سُفرة بـ ${bioName()}؟</div>
<div style="background:var(--card);padding:0 14px 14px;border-radius:0 0 14px 14px;color:var(--label2);font-size:14px;line-height:1.8">من المرة الجاية تدخل بلمسة واحدة، من غير ما تكتب كلمة السر كل مرة. تقدر تقفلها في أي وقت من حسابك.</div>
<div class="sheet-list" style="border-radius:14px;margin:8px 0"><button id="bo1" class="on">فعّل ${bioName()}</button></div>
<button class="sheet-cancel" id="bo2">مش دلوقتي</button></div>`;
document.body.appendChild(o);
const close=()=>{LS.setItem('mess_bio_asked','1');o.remove()};
document.getElementById('bo2').onclick=close;
document.getElementById('bo1').onclick=async()=>{o.remove();LS.setItem('mess_bio_asked','1');if(!(await bioEnable()))alert('ما اتفعّلش. جرّب تاني من حسابك.')};
o.onclick=e=>{if(e.target==o)close()}})}
function bioGate(){return new Promise(res=>{if(document.getElementById('biolk'))return;const pin=!bioOn()&&pinOn(),mark='logo-mark-cream.png';
const o=document.createElement('div');o.id='biolk';
o.style.cssText='position:fixed;inset:0;z-index:100010;background:#4A1420;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;direction:rtl;padding:28px;text-align:center';
o.innerHTML='<img src="'+mark+'" alt="" style="width:92px;height:92px;display:block">'
+'<div style="color:#F7F3EC;font-size:27px;font-weight:800;letter-spacing:.5px;margin-bottom:2px">سُفرة</div>'
+'<p id="bim" style="margin:0 0 6px;color:#F7F3EC;opacity:.88;font-size:15px;line-height:1.7">'+(pin?'اكتب الرقم السري':'افتح بـ '+bioName())+'</p>'
+(pin?'<input id="pnl" type="password" inputmode="numeric" maxlength="8" autocomplete="off" style="width:190px;text-align:center;font-size:22px;letter-spacing:8px;padding:12px;border-radius:14px;border:0;background:#F7F3EC;color:#4A1420">':'')
+'<button id="bib" style="margin-top:6px;font:inherit;font-weight:700;font-size:16px;color:#4A1420;background:#F7F3EC;border:0;border-radius:14px;padding:13px 30px;min-width:200px">'+(pin?'افتح':'افتح بـ '+bioName())+'</button>'
+'<button id="bio2" style="background:none;border:0;color:#F7F3EC;opacity:.72;font:inherit;font-size:14px;padding:10px">دخول بكلمة السر</button>';
document.body.appendChild(o);
let fails=0,until=0;const done=()=>{o.remove();res(true)},msg2=t=>{const e=document.getElementById('bim');if(e)e.textContent=t};
const run=async()=>{if(pin){const n=Date.now();if(n<until){msg2('استنى '+Math.ceil((until-n)/1000)+' ثانية');return}const inp=document.getElementById('pnl');if(await pinCheck(pinNorm(inp.value)))return done();fails++;inp.value='';if(fails>=5){until=Date.now()+30000;fails=0;msg2('محاولات كتير. استنى ٣٠ ثانية')}else msg2('الرقم غلط ('+fails+'/5)');return}
if(BIO_BUSY)return;BIO_BUSY=true;const ok=await bioVerify();BIO_BUSY=false;if(ok)done();else msg2('ما اتأكدتش. جرّب تاني.')};
document.getElementById('bib').onclick=run;
document.getElementById('bio2').onclick=()=>{if(confirm('ده هيخرجك من الحساب بالكامل، وهتحتاج تكتب الإيميل وكلمة السر تاني. تكمل؟'))doLogout(1)};
if(pin){const i=document.getElementById('pnl');i.onkeydown=e=>{if(e.key=='Enter')run()};i.focus()}else setTimeout(run,350)})}
async function bioBoot(){if(!lockOn()||BIO_OK||!AU.get())return;await bioAvail();await bioGate();BIO_OK=true}
/* سحب من حرف الشاشة الشمال = رجوع، زي التطبيقات الأصلية (في التطبيق بس) */
(function(){
 if(typeof isNative!=='function'||!isNative())return;
 const EDGE=26,MIN=70,MAXY=60,MAXT=800;let sx=0,sy=0,st=0,on=false;
 const horiz=el=>{while(el&&el!==document.body){let ox='';try{ox=getComputedStyle(el).overflowX}catch(e){}if((ox==='auto'||ox==='scroll')&&el.scrollWidth>el.clientWidth+4)return true;el=el.parentElement}return false};
 document.addEventListener('touchstart',e=>{
  if(e.touches.length!==1){on=false;return}
  const t=e.touches[0];on=false;
  if(t.clientX>EDGE||horiz(e.target))return;
  sx=t.clientX;sy=t.clientY;st=Date.now();on=true;
 },{passive:true});
 document.addEventListener('touchend',e=>{
  if(!on)return;on=false;
  const t=e.changedTouches&&e.changedTouches[0];if(!t)return;
  const dx=t.clientX-sx,dy=Math.abs(t.clientY-sy),dt=Date.now()-st;
  if(dx>=MIN&&dy<=MAXY&&dt<=MAXT){try{back()}catch(x){}}
 },{passive:true});
})();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')BIO_T=Date.now();else if(lockOn()&&BIO_OK&&!BIO_BUSY&&BIO_T&&Date.now()-BIO_T>60000&&!document.getElementById('biolk')){BIO_OK=false;bioGate().then(()=>{BIO_OK=true})}});
function acctMenu(){const a=AU.get()||{},o=document.createElement('div');o.className='sheet-wrap';
o.innerHTML=`<div class="sheet"><div class="sheet-h">الحساب<br><b style="color:var(--label);font-size:15px">${esc(a.email||'')}</b>${(P&&P.battalions&&P.battalions.name)?'<br>'+esc(P.battalions.name):''}</div>
<div class="sheet-list" style="border-radius:14px;margin-bottom:8px"><button id="am1">فتح بالبصمة / Face ID<span class="rv">${bioOn()?'مفعّل':'مقفول'}</span></button><button id="am4">قفل برقم سري<span class="rv">${pinOn()?'مفعّل':'مقفول'}</span></button></div>
<div class="sheet-list" style="border-radius:14px;margin-bottom:8px"><button id="am5" class="on">قفل سُفرة</button></div>
<div class="sheet-list" style="border-radius:14px;margin-bottom:8px"><button disabled style="opacity:1;color:var(--label2);font-size:13px">نسخة الصفحة ${esc(String(window.PAGE_V||'؟'))} · نسخة السكربت ${ASYNC_V}</button><button disabled style="opacity:1;color:${lastErr()?'var(--red)':'var(--label2)'};font-size:12px;text-align:right;white-space:normal;line-height:17px">${(()=>{const e=lastErr();return e?('آخر مرة التعديل ما اتحفظش · '+esc(new Date(e.t).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'}))+': '+esc(errSentence(e.m))+(e.d?' — '+esc(e.d):'')):'آخر حفظ: تمام'})()}</button></div>
<div class="sheet-list" style="border-radius:14px;margin-bottom:8px"><button id="am2" style="font-size:15px;color:var(--red)">تسجيل الخروج من الحساب</button></div>
<button class="sheet-cancel" id="am3">إغلاق</button></div>`;document.body.appendChild(o);
document.getElementById('am1').onclick=async()=>{o.remove();if(bioOn()){LS.removeItem('mess_bio');LS.removeItem('mess_bio_cid')}else await bioEnable()};
document.getElementById('am4').onclick=async()=>{o.remove();if(pinOn())LS.removeItem('mess_pin');else await pinSetup()};
document.getElementById('am5').onclick=async()=>{o.remove();await lockApp()};
document.getElementById('am2').onclick=()=>{o.remove();if(confirm('تسجيل الخروج بيمسح بياناتك من الجهاز، وهتحتاج تكتب الإيميل وكلمة السر تاني. تكمل؟'))doLogout()};document.getElementById('am3').onclick=()=>o.remove();o.onclick=e=>{if(e.target==o)o.remove()}}


const EYE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',EYEX='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.9 17.9A10.9 10.9 0 0 1 12 19C5 19 1 12 1 12a18.5 18.5 0 0 1 5.1-5.9M9.9 5.1A10.4 10.4 0 0 1 12 5c7 0 11 7 11 7a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22"/></svg>';
function pwBox(id,ac){return `<div style="position:relative;flex:1;min-width:0"><input id="${id}" class="field" type="password" autocomplete="${ac}" style="padding-left:46px"><button type="button" id="${id}_e" onclick="eyeT('${id}')" aria-label="إظهار كلمة السر" style="position:absolute;left:6px;top:50%;transform:translateY(-50%);background:none;border:0;color:var(--label3);padding:6px;box-shadow:none;display:flex">${EYE}</button></div>`}
function eyeT(id){const i=document.getElementById(id),b=document.getElementById(id+'_e');if(!i)return;const show=i.type=='password';i.type=show?'text':'password';b.innerHTML=show?EYEX:EYE}
/* ===== بيانات تجريبية (٣ شهور) + تصفير ===== */
function demoGen(seed,o){
 o=o||{};const OFF=o.off||{};const ch=o.chaos!==undefined?o.chaos:.5;let s0=seed>>>0;
 const rnd=()=>{s0=(s0+0x6D2B79F5)|0;let t=Math.imul(s0^(s0>>>15),1|s0);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
 const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pk=A=>A[Math.floor(rnd()*A.length)],r2=x=>Math.round(x*100)/100,chaos=p=>rnd()<p*ch;
 const ds=(Y,M,d)=>Y+'-'+String(M+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
 S=freshS();S.fee=pk([500,750,1000]);S.inchg=pk(['العسكري محمود','العسكري أحمد','العسكري سيد']);S.tourDone=true;
 const NM=['أحمد','محمد','محمود','علي','حسن','حسين','عمر','يوسف','خالد','إبراهيم','مصطفى','طارق','هشام','كريم','عادل','سامح','ياسر','وائل','ماجد','رامي','أيمن','شريف','هاني','نبيل','عصام'];
 const N0=ri(10,24);for(let i=0;i<N0;i++)S.officers.push({id:uid(),name:'ملازم '+NM[i%NM.length]+(i>=NM.length?' '+(i+1):''),ph:'01'+ri(0,2)+ri(1e7,9e7),dep:chaos(.2)?pk([0,S.fee/2,S.fee*2]):S.fee});
 S.cash0=S.officers.reduce((a,o)=>a+dep(o),0);
 const CAT=[['أرز','كيلو',22,35],['سكر','كيلو',28,45],['زيت','لتر',45,70],['مكرونة','كيلو',18,30],['شاي','علبة',40,90],['عدس','كيلو',40,60],['فراخ','كيلو',55,80],['لحمة','كيلو',250,380],['طماطم','كيلو',8,25],['بطاطس','كيلو',10,25],['بصل','كيلو',8,20],['جبنة','كيلو',70,130],['بيض','طبق',110,150],['فول','كيلو',40,60]];
 const SUP=['الطيب','تاجر الخضار','الجزار','بقالة النور','مخبز الأمل'];
 const COOK=['العسكري محمود','العسكري أحمد','العسكري سيد','العسكري ياسر'];
 const buy=(d,it,qty,mode,who,cu)=>{const price=OFF.price?Math.round((it[2]+it[3])/2):ri(it[2],it[3]),total=r2(qty*price*(chaos(.1)?ri(1,40):1)),p=mode=='c'?total:mode=='d'?0:r2(total*(.2+rnd()*.6));S.buys.push({id:uid(),p:S.per,d,item:it[0],unit:it[1],qty,cnt:0,total,who:p<total||mode=='c'&&chaos(.3)?who:'',paid:p,k:'f',cu:mode=='c'?cu:''})};
 const stockQ=n=>(stock()[n]||{q:0}).q,leaveOf=(oid,d)=>S.leaves.some(l=>l.o==oid&&l.from<=d&&d<=l.to);
 for(let mi=0;mi<4;mi++){
  const base=new Date(new Date().getFullYear(),new Date().getMonth()-3+mi,1),Y=base.getFullYear(),M=base.getMonth(),dim=new Date(Y,M+1,0).getDate(),days=mi<3?dim:Math.min(dim,ri(6,12));
  const cu=pk(COOK),held={};const adv=OFF.custody?0:ri(2000,6000);if(adv)S.cl.push({id:uid(),k:'adv',who:cu,a:adv,d:ds(Y,M,1),note:'',p:S.per});held[cu]=adv;
  for(let i=0;i<ri(2,5);i++){const o=pk(S.officers),a=ri(1,Math.max(1,days-3)),b=Math.min(days,a+ri(2,9));S.leaves.push({id:uid(),o:o.id,from:chaos(.15)?ds(Y,M,b):ds(Y,M,a),to:chaos(.15)?ds(Y,M,a):ds(Y,M,b),note:''})}
  if(mi==1&&chaos(.6)){const o=pk(S.officers);S.cash0-=dep(o);S.officers=S.officers.filter(x=>x.id!=o.id)}
  if(mi==2){S.officers.push({id:uid(),name:'ملازم جديد '+ri(1,99),ph:'',dep:0})}
  for(let d=1;d<=days;d++){
   const date=ds(Y,M,d);
   if(d==1||d%3==0){const n=ri(2,4);for(let i=0;i<n;i++){const it=pk(CAT),mode=pk(['c','c','d','p']),qty=chaos(.05)?pk([1e-6,0.001,99999]):ri(3,25);let c2=mode=='c'&&held[cu]>0&&rnd()<.3?cu:'';if(c2){const est=qty*it[3];if(est<held[cu])held[cu]-=est;else c2=''}buy(date,it,qty,mode,pk(SUP),c2)}}
   for(const mt of ['b','l','d']){
    if(rnd()<(mt=='l'?.98:.8)){
     const av=Object.keys(stock()).filter(n=>stockQ(n)>.5&&!/\u0645\u0646\u0638\u0641/.test(n));if(!av.length)continue;
     const ings=[];const k=ri(2,Math.min(4,av.length));const used={};
     for(let i=0;i<k;i++){const n=pk(av);if(used[n])continue;used[n]=1;const q=stockQ(n),qty=r2(Math.max(.1,Math.min(q,q*(.05+rnd()*.25)))*(chaos(.04)?5:1)),ppu=stock()[n].ppu||10;fifoSegs(n,qty,0).forEach(g=>ings.push({n,q:g.q,p:Math.round(g.c*100)/100,b:'u',s:'b',use:g.q}))}
     const eat=S.officers.filter(x=>!leaveOf(x.id,date)&&rnd()<.88).map(x=>x.id);if(chaos(.05))eat.push('ghost'+ri(1,9));if(!eat.length)eat.push(S.officers[0].id);
     const gn=!OFF.guests&&rnd()<.12?ri(1,4):0,t=ings.reduce((a,x)=>a+x.q*x.p,0);
     S.meals.push({id:uid(),date,t:mt,name:pk(DISHES)[0],total:r2(t),ings,sub:false,eaters:eat,en:eat.map(nm),g:gn?(rnd()<.5?{n:gn,mode:'c',host:''}:{n:gn,mode:'o',host:eat.find(x=>S.officers.some(o=>o.id==x))||S.officers[0].id}):null});
    }}
   if(!OFF.waste&&d%7==0&&rnd()<.5){const av=Object.keys(stock()).filter(n=>stockQ(n)>1);if(av.length){const n=pk(av),st=stock()[n],qty=r2(Math.min(st.q,Math.max(.1,st.q*.08))),v=r2(fifoCost(n,qty));S.waste.push({id:uid(),d:date,src:'b',item:n,unit:st.unit,qty,note:'',mode:pk(['d','l']),v,p:S.per})}}
   if(d%9==0){const A=acc();A.rows.forEach(r=>{if(rnd()<.35){const a=r2(Math.max(1,r.bal*(.2+rnd()*.5)));if(a>0)S.pays.push({id:uid(),o:r.o.id,a,d:date})}})}
  }
  for(const it of ['صابون','مناديل','كلور']){if(!OFF.petty&&rnd()<.8){const q=ri(3,20),total=r2(q*ri(10,40));S.buys.push({id:uid(),p:S.per,d:ds(Y,M,2),item:it,unit:'علبة',qty:q,cnt:0,total,who:'',paid:total,k:'m',cu:''})}}
  const MI=mInv();Object.keys(MI).forEach(k=>{const r=MI[k];S.mrem[k]=r2((r.open+r.bq)*(.3+rnd()*.5))});
  if(!OFF.short&&mi>=1&&mi<=2){const keys=Object.keys(stock()).filter(n=>stockQ(n)>2);const items=[];keys.slice(0,ri(1,3)).forEach(n=>{const st=stock()[n],d=r2(Math.max(.1,st.q*(.04+rnd()*.12))),v=r2(fifoCost(n,d));S.adj[n]=(S.adj[n]||0)-d;items.push({n,u:st.unit,e:r2(st.q),a:r2(st.q-d),p:st.ppu,v})});
   if(items.length){const from=S.inchg,to=pk(COOK.filter(x=>x!=from)),tot=r2(items.reduce((a,x)=>a+x.v,0)),id=uid();S.short.push({id,d:ds(Y,M,Math.min(days,20)),per:S.per,from,to,items,total:tot,pays:[]});S.hand.push({d:ds(Y,M,Math.min(days,20)),from,to,note:'جرد عند التسليم',s:snap(),sh:id});S.inchg=to;
    if(mi==2&&rnd()<.6)S.short[S.short.length-1].pays.push({id:uid(),a:r2(tot*.5),d:ds(Y,M,Math.min(days,25)),p:S.per})}}
  const D=debts();Object.keys(D).forEach(k=>{if(!OFF.sp&&D[k]>1&&rnd()<.7)S.sp.push({id:uid(),who:k,a:r2(D[k]*(chaos(.15)?1.5:.3+rnd()*.7)),p:S.per,d:ds(Y,M,Math.min(days,26))})});
  S.gas=ri(300,900);
  const A2=acc();A2.rows.forEach(r=>{if(r.bal>1&&rnd()<.85)S.pays.push({id:uid(),o:r.o.id,a:r2(chaos(.1)?r.bal*1.3:r.bal*(.6+rnd()*.4)),d:ds(Y,M,Math.min(days,28))});if(chaos(.05))S.pays.push({id:uid(),o:r.o.id,a:.0001,d:ds(Y,M,28)})});
  if(mi<3){S.count=chaos(.3)?r2(cash()-ri(0,400)):'';closeMonth()}
 }
 S.inchg=S.inchg||'العسكري محمود';
}
function demoMode(){return LS.getItem('mess_demo')=='1'}
const realStash=()=>{try{return JSON.parse(LS.getItem('mess_real'))}catch(e){return null}};
function stashReal(why){if(realStash())return false;try{const snap=bkStr();JSON.parse(snap);LS.setItem('mess_real',JSON.stringify({t:Date.now(),why,snap:snap}));const back=realStash();return !!(back&&typeof back.snap==='string'&&back.snap.length===snap.length)}catch(e){return false}}
function stashDl(){const x=realStash();if(!x)return;const b=new Blob([x.snap],{type:'application/json'}),u=URL.createObjectURL(b),el=document.createElement('a');el.href=u;el.download='sofra-backup-'+new Date(x.t).toISOString().slice(0,10)+'.json';document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
function stashDrop(){if(!confirm('تمسح النسخة المحفوظة دي؟'))return;LS.removeItem('mess_real');draw()}
async function restoreReal(){
 const x=realStash();
 if(!confirm('ترجّع بيانات الميس اللي كانت قبل التجربة؟ اللي على الشاشة دلوقتي هيتشال.'))return;
 let o=null,from='',why='';
 if(x&&typeof x.snap==='string'&&x.snap){
  try{o=checkState(JSON.parse(x.snap));from='local'}
  catch(e){why='النسخة المحلية مش مقروءة';try{console.warn('restoreReal: local stash rejected',e&&e.message)}catch(x){}}
 }else why=x?'النسخة المحلية ناقصة':'مفيش نسخة محلية محفوظة';
 if(!o){
  /* النسخة المحلية مش نافعة: هات نسخة السيرفر بدلها، ومتلمسش حاجة لو فشلت */
  try{
   if(!AU.get())throw new Error('مش مسجّل دخول على الجهاز ده');
   const r=await cloudRow();
   if(!r||!r.data)throw new Error('مفيش بيانات محفوظة على السيرفر');
   o=checkState(r.data);from='cloud';ver=r.version;
  }catch(e){
   alert('مش قادر أرجّع بيانات الميس.\n'+(why?why+'، ':'')+'والسيرفر مردّش: '+((e&&e.message)||e)+'.\nمفيش حاجة اتغيرت، ووضع التجربة زي ما هو.');
   return;
  }
 }
 S=Object.assign(freshS(),o);
 logRestore();
 if(from=='cloud'){
  applying=true;save();applying=false;
  try{LS.setItem('mess_ver',ver);LS.removeItem('mess_dirty');LS.setItem('mess_base',JSON.stringify(S))}catch(e){}
 }else save();
 /* بنشيل النسخة ووضع التجربة بعد ما الرجوع نجح بس */
 LS.removeItem('mess_real');LS.removeItem('mess_demo');
 draw();
 toast(from=='cloud'?('رجعت بيانات الميس من السيرفر'+(why?' — '+why:'')):'رجعت بيانات الميس');
}
function demoBanner(){const inD=demoMode(),st=realStash();if(!inD&&!st)return '';
 if(inD)return `<div class="card" style="border-color:var(--ac)"><b>وضع التجربة</b><p class="mu">اللي بتعمله هنا على الجهاز ده بس. مش بيتزامن ومش بيوصل حد تاني. البيانات التجريبية فيها أغلاط مقصودة، فمراجعة الأرقام والتنبيهات هتطلع ملاحظات.</p><button class="b" onclick="restoreReal()">رجوع لبيانات الميس</button></div>`;
 return `<div class="card" style="border-color:var(--bad)"><b>فيه نسخة من بياناتك محفوظة</b><p class="mu">اتحفظت ${new Date(st.t).toLocaleString('ar-EG')}${st.why?'، '+esc(st.why):''}.</p><button class="b" onclick="restoreReal()">رجوع للنسخة دي</button> <button class="g" onclick="stashDl()">تنزيل</button> <button class="g" onclick="stashDrop()">مسح</button></div>`}
function demoCard(){if(!(window.__adm||(P&&P.role=='owner')))return '';const hp=!!LS.getItem('mess_prebak');return `<div class="card"><h2>بيانات تجريبية وتصفير</h2><p class="mu">«تحميل ٣ شهور تجريبية» بيفتح بيانات تجريبية على الجهاز ده بس، وبيحفظ بياناتك الحقيقية عشان ترجعها. «تصفير البرنامج» بيمسح كل بيانات الميس.</p><button class="g" onclick="demoLoad()">تحميل ٣ شهور تجريبية</button> <button class="g" style="color:var(--red)" onclick="resetAll()">تصفير البرنامج</button>${hp?` <button class="g" onclick="restorePre()">استرجاع اللي قبل كده</button>`:''}</div>`}
function preSave(){try{LS.setItem('mess_prebak',bkStr())}catch(e){return false}return true}
async function syncAfter(){save();try{if(typeof push=='function'&&P&&P.role!='officer')await push()}catch(e){}}
async function demoLoad(){if(demoMode()){alert('انت في وضع التجربة. ارجع لبيانات الميس الأول.');return}
if(!confirm('التجربة بتفتح على الجهاز ده بس، وبيانات الميس الحقيقية بتتحفظ وتقدر ترجعها في أي وقت.\nتكمّل؟'))return;
if(!stashReal('قبل التجربة')){alert('مش قادر أحفظ نسخة من بياناتك الحالية (مساحة التخزين قليلة). نزّل نسخة احتياطية الأول أو امسح صور الفواتير.');return}
try{demoGen(Date.now()%100000,{chaos:.5})}catch(e){alert('حصل خطأ في توليد البيانات: '+e.message);return}
LS.setItem('mess_demo','1');save();go(11);alert('اتحمّلت ٣ شهور تجريبية على الجهاز ده بس. بياناتك الحقيقية محفوظة، وترجعها من الشريط اللي فوق.')}
async function resetAll(){if(demoMode()){alert('انت في وضع التجربة. ارجع لبيانات الميس الأول.');return}
if(!confirm('تصفير البرنامج هيمسح كل بيانات الميس على كل الأجهزة:\nالضباط، الوجبات، المشتريات، المخزون، الخزنة، التسليمات، الأرشيف، الترتيب، وكمان سجل التعديلات والتراجع وسلة المحذوفات والتنبيهات.\nحسابك والكتيبة والدعوات مش هيتمسحوا.\nطلبات السداد اللي بعتها الضباط مش هتظهر هنا بعد التصفير لأنها بتاعة ضباط مش موجودين.\nتكمّل؟'))return;
const w=prompt('علشان تأكّد، اكتب كلمة: تصفير');if(w===null||w.trim()!='تصفير'){alert('اتلغى.');return}
if(!stashReal('قبل التصفير')){alert('مش قادر أحفظ نسخة من بياناتك الحالية (مساحة التخزين قليلة). نزّل نسخة احتياطية الأول.');return}
S=freshS();window.INV=null;window.INVH=null;window.EB=null;window.EI=null;window.OBERR=null;
try{PR.list=[];PR.all=[];PR.st={};PR.seen=[]}catch(e){}
try{LS.removeItem('mess_outbox')}catch(e){}
try{CH={open:false,msgs:[],mem:[],rc:[],lr:0,sig:''}}catch(e){}
save();try{if(P&&P.role!='officer')await push()}catch(e){}
try{if(P&&P.role!='officer'&&confirm('تمسح كمان الشات كله؟'))await rpc('clear_chat')}catch(e){}
go(11);alert('اتصفّر البرنامج: الدفاتر وسجل التعديلات والتراجع والسلة والتنبيهات.\nنسخة من اللي قبل التصفير محفوظة وتقدر ترجعها من الشريط اللي فوق.')}
async function restorePre(){const b=LS.getItem('mess_prebak');if(!b)return;if(!confirm('ترجّع البيانات اللي كانت قبل آخر تجربة أو تصفير؟ الحالية هتتمسح.'))return;try{S=Object.assign(freshS(),JSON.parse(b))}catch(e){alert('النسخة تالفة');return}logRestore();await syncAfter();go(11)}
{const AP=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;if(AP&&AP.addListener)AP.addListener('appUrlOpen',e=>{const u=e.url||'',i=u.indexOf('#');if(i>=0)hashLogin(u.slice(i)).then(boot)})}
boot();

/* ---- conflict bar (v42): a refused save never replaces what the user typed ---- */
(function(){
 function merge3(base,pend,latest){
  const out=JSON.parse(JSON.stringify(latest)),notes=[],eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const keys=new Set([...Object.keys(pend||{}),...Object.keys(base||{})]);
  for(const k of keys){const b=(base||{})[k],p=(pend||{})[k],l=out[k];
   if(eq(b,p))continue;
   if(eq(b,l)){out[k]=p;continue}
   if(Array.isArray(p)&&Array.isArray(l)&&Array.isArray(b)){
    const idOf=x=>(x&&(x.id||x.n||x.ref))||null,lById=new Map(l.map(x=>[idOf(x),x])),bById=new Map(b.map(x=>[idOf(x),x]));
    const merged=l.slice();
    for(const item of p){const id=idOf(item),old=bById.get(id),cur=lById.get(id);
     if(id===null){if(!merged.some(x=>eq(x,item)))merged.push(item);continue}
     if(!cur)merged.push(item);
     else if(eq(old,cur)){const i=merged.findIndex(x=>idOf(x)===id);merged[i]=item}
     else if(!eq(cur,item))notes.push(k+'#'+id)}
    for(const item of b){const id=idOf(item);
     if(id!==null&&!p.some(x=>idOf(x)===id)&&eq(item,lById.get(id))){const i=merged.findIndex(x=>idOf(x)===id);if(i>=0)merged.splice(i,1)}}
    out[k]=merged;continue}
   if(!eq(l,p))notes.push(k)}
  return {doc:out,notes};
 }
 let el=null;
 function make(){if(el)return el;el=document.createElement('div');el.id='cfbar';el.setAttribute('dir','rtl');
  el.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99999;font:13px/1.5 system-ui,sans-serif;padding:10px 12px;display:flex;flex-direction:column;gap:6px;color:#fff;background:#a12b2b';
  document.body.appendChild(el);return el}
 function paint(msg){
  const b=make();
  b.innerHTML='<span>'+(msg||'السيرفر عليه نسخة أحدث. تعديلك محفوظ على الجهاز.')+'</span>'+
   '<span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">'+
   '<button id="cfmerge" style="padding:4px 10px;border:0;border-radius:6px;background:#fff;color:#222;font:inherit">دمج على الأحدث</button>'+
   '<button id="cffile" style="padding:4px 10px;border:0;border-radius:6px;background:#fff;color:#222;font:inherit">احفظ نسختي كملف</button></span>';
  document.getElementById('cfmerge').onclick=()=>merge();
  document.getElementById('cffile').onclick=()=>saveFile();
 }
 function saveFile(){
  const blob=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='sofra-copy-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.json';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 }
 async function merge(){
  try{
   const latest=await cloudRow();
   ver=latest.version;                     /* merge pushes at the version it just read */
   const base=JSON.parse(LS.getItem('mess_base')||'{}');
   const r=merge3(base,S,latest.data||{});
   S=Object.assign(S,r.doc);
   if(window.draw)draw();
   LS.setItem('mess_dirty','1');
   await push();
   if(r.notes.length){paint('تم الدمج، لكن الحقول دي اتعدلت من جهاز تاني: '+r.notes.join('، ')+'. راجعها، ونسختك محفوظة كملف لو محتاجها.');}
   else if(!LS.getItem('mess_dirty')&&el){el.remove();el=null}
  }catch(e){}
 }
 window.CONFLICT={show:paint,merge,saveFile,merge3};
})();


/* ===== لو الصفحة شغالة بنسخة قديمة من الكاش، بنشيل الكاش ونحمّل تاني مرة واحدة ===== */
(function(){
 try{
  function hardReload(){
   try{if(sessionStorage.getItem('hardR')===ASYNC_V)return;sessionStorage.setItem('hardR',ASYNC_V)}catch(e){}
   try{navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){try{r.unregister()}catch(e){}})}).catch(function(){})}catch(e){}
   try{if(window.caches)caches.keys().then(function(ks){ks.forEach(function(k){try{caches.delete(k)}catch(e){}})}).catch(function(){})}catch(e){}
   setTimeout(function(){try{location.replace(location.pathname+'?b='+Date.now())}catch(e){try{location.reload()}catch(x){}}},250);
  }
  function stuck(){
   try{
    if(document.getElementById('vmix'))return;
    var d=document.createElement('div');d.id='vmix';
    d.style.cssText='position:fixed;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);z-index:100006;background:#7A1220;color:#fff;border-radius:14px;padding:11px 13px;direction:rtl;font-size:13px;box-shadow:0 6px 24px rgba(0,0,0,.3)';
    d.innerHTML='<b>النسخة على الجهاز مش مطابقة للصفحة</b><br>الصفحة '+String(window.PAGE_V||'؟')+' والسكربت '+ASYNC_V+'. الحساب شغال، بس المزامنة محتاجة النسختين يتساووا.'
     +'<div style="margin-top:8px"><button id="vmixb" style="font:inherit;font-weight:700;background:#FFF6EE;color:#4A1420;border:0;border-radius:11px;padding:9px 14px">نظّف النسخة وحدّث</button></div>';
    document.body.appendChild(d);
    var b=document.getElementById('vmixb');
    if(b)b.onclick=function(){try{b.disabled=true;b.textContent='بيحدّث…'}catch(e){}purge()};
   }catch(e){}
  }
  function purge(){
   try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){try{r.unregister()}catch(e){}})}).catch(function(){})}catch(e){}
   try{if(window.caches)caches.keys().then(function(ks){ks.forEach(function(k){try{caches.delete(k)}catch(e){}})}).catch(function(){})}catch(e){}
   try{sessionStorage.removeItem('hardR')}catch(e){}
   setTimeout(function(){try{location.replace(location.pathname+'?b='+Date.now())}catch(e){try{location.reload()}catch(x){}}},300);
  }
  if(window.PAGE_V&&window.PAGE_V!==ASYNC_V){hardReload();setTimeout(function(){if(window.PAGE_V&&window.PAGE_V!==ASYNC_V)stuck()},1500);return}
  setTimeout(function(){
   try{
    fetch('./sw.js?x='+Date.now(),{cache:'no-store'}).then(function(r){return r.text()}).then(function(t){
     var m=/const C='([^']+)'/.exec(String(t||''));
     if(m&&m[1]&&m[1]!=='sofra-v'+ASYNC_V)hardReload();
    }).catch(function(){});
   }catch(e){}
  },2000);
 }catch(e){}
})();
