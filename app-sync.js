/* ===== الكتائب والمزامنة السحابية ===== */
const SB='https://rooooavlrrlveuznoxul.supabase.co',KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJvb29vYXZscnJsdmV1em5veHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM0Mzg3NjIsImV4cCI6MjEwOTAxNDc2Mn0.-5Bs8gOGcnAZXYHCzl7THEjUs28GKreBWkMuXTjORWI';

/* ===== التحقق من إن اللي بيسجّل مش روبوت (Cloudflare Turnstile) ===== */
/* حط المفتاح هنا وبس. لو فاضي، التحقق مش شغال والتسجيل بيكمل عادي. */
const TURNSTILE_KEY = '0x4AAAAAAGto3E2owLjbp49J';
let TS_WID = null, TS_TOKEN = '', TS_LOADING = null;
function tsLoad() {
 if (window.turnstile) return Promise.resolve();
 if (TS_LOADING) return TS_LOADING;
 TS_LOADING = new Promise((ok, no) => {
  window.__tsReady = () => { try { window.turnstile.ready(() => {}); } catch (e) {} ok(); };
  const sc = document.createElement('script');
  sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__tsReady';
  sc.async = true; sc.defer = true;
  sc.onerror = () => { TS_LOADING = null; no(new Error('turnstile')); };
  document.head.appendChild(sc);
 });
 return TS_LOADING;
}
function tsMount() {
 const box = document.getElementById('tsbox');
 if (!box || !TURNSTILE_KEY) return;
 tsLoad().then(() => {
  if (!window.turnstile || !box.isConnected || box.dataset.on == '1') return;
  box.dataset.on = '1';
  box.style.minHeight = '70px';
  try {
   TS_WID = window.turnstile.render(box, {
    sitekey: TURNSTILE_KEY, language: 'ar', theme: 'auto',
    callback: t => { TS_TOKEN = t; const b = document.getElementById('g_go'); if (b) b.disabled = false; },
    'expired-callback': () => { TS_TOKEN = ''; },
    'error-callback': () => { TS_TOKEN = ''; }
   });
  } catch (e) {}
 }).catch(() => {});
}
function tsReset() { TS_TOKEN = ''; try { if (window.turnstile && TS_WID != null) window.turnstile.reset(TS_WID); } catch (e) {} }
function tsNeed() { if (TURNSTILE_KEY && !TS_TOKEN) throw new Error('لازم تأكيد إنك مش روبوت الأول (المربع اللي تحت)، وبعدها اضغط الزرار تاني.'); }
function tsBody(o) { if (TURNSTILE_KEY && TS_TOKEN) o.gotrue_meta_security = { captcha_token: TS_TOKEN }; return o; }
const LS=localStorage,ER={code_invalid:'الكود غلط أو مستخدم قبل كده أو منتهي',already_member:'الحساب ده مسجّل في كتيبة بالفعل','Invalid login credentials':'الإيميل أو كلمة السر غلط','User already registered':'الإيميل ده مسجّل قبل كده، سجّل دخول',not_authenticated:'سجّل دخول الأول',session_expired:'الجلسة انتهت. سجّل الدخول تاني.',forbidden:'مش مسموح لك بالعملية دي',bad_proof:'الصورة مش مقبولة، جرّب صورة تانية',bad_amount:'المبلغ غلط',too_many_pending:'عندك ٥ طلبات منتظرة. استنى التأكيد أو الغي واحد',already_decided:'الطلب ده اتقرر فيه قبل كده',balance_unknown:'الأرصدة لسه ما اتحدّثتش. افتح الميس واحفظ أي تعديل وانتظر المزامنة وبعدين حاول تاني',muted:'مسؤول الميس كتّمك مؤقتًا',rate_limited:'بتبعت بسرعة، استنى شوية',too_late:'عدّى ١٥ دقيقة على الرسالة ومينفعش تتحذف','Email not confirmed':'لازم تأكّد الإيميل الأول من الرسالة اللي وصلتلك'};
const erm=m=>/Load failed|Failed to fetch|NetworkError|network|timeout|offline/i.test(m)?'مفيش اتصال بالإنترنت. تسجيل الدخول أول مرة محتاج نت، وبعد كده التطبيق بيفتح أوفلاين.':/^balance_not_zero:/.test(m)?('مينفعش تفصله، حسابه مش مصفّى ('+(+m.split(':')[1]>0?'عليه ':'له ')+Math.abs(+m.split(':')[1])+' جنيه). صفّي حسابه الأول.'):ER[m]||(/password/i.test(m)?'كلمة السر لازم تكون ٨ حروف على الأقل':(/Expected 3 parts|JWT|jwt|invalid claim|token is expired|Invalid API key|PGRST30[0-9]/i.test(String(m))?'الجلسة انتهت. سجّل الدخول تاني.':(/[\u0600-\u06FF]/.test(String(m))?m:'حصلت مشكلة مؤقتة. جرّب تاني بعد شوية')));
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
const rpc=async(n,b)=>raw('/rest/v1/rpc/'+n,{method:'POST',body:JSON.stringify(b||{})},await tok());
const sel=async q=>raw('/rest/v1/'+q,{},await tok());
const isNative=()=>!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
const normCode=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^A-Za-z0-9]/g,'').toUpperCase();
let OFFSTART=false,RECOV=false,HERR='',P=null,ver=0,tm=null,busy=false,applying=false,GM='in';
const gv=i=>(document.getElementById(i)||{}).value||'';
const gate=document.createElement('div');gate.id='gate';gate.style.cssText='position:fixed;inset:0;z-index:99999;background:var(--bg);overflow:auto;padding:0;display:none;direction:rtl;font-family:inherit';document.body.appendChild(gate);
const statusPills=document.createElement('div');statusPills.id='statusPills';statusPills.style.cssText='position:fixed;left:max(12px,env(safe-area-inset-left,0px));bottom:var(--status-bottom,calc(58px + env(safe-area-inset-bottom,0px)));display:flex;flex-direction:column;align-items:flex-start;gap:6px;z-index:9999;direction:ltr;pointer-events:none';document.body.appendChild(statusPills);
const pl=document.createElement('div');pl.style.cssText='position:relative;z-index:9999;direction:rtl;pointer-events:auto;background:var(--card);color:var(--label2);border:.5px solid var(--sep);border-radius:16px;padding:5px 11px;font-size:12px;opacity:.95;display:none';pl.onclick=()=>acctMenu();statusPills.appendChild(pl);
function pill(s){if(!P){pl.style.display='none';return}pl.style.display='block';if(demoMode()){pl.textContent='وضع التجربة';return}pl.textContent=navigator.onLine===false?('مش متصل'+(LS.getItem('mess_dirty')?'، تعديلاتك هتتزامن':'')):LS.getItem('mess_dirty')?(s=='err'?'⚠ مش متزامن':'جاري المزامنة'):'متزامن'}
const GTXT={in:['أهلاً بيك.','سجّل دخولك وكمّل شغل الميس من أي مكان.'],new:['يلا نبدأ.','اعمل كتيبتك بكود الدعوة، وابدأ حساب الميس.'],join:['انضم لكتيبتك.','اكتب كود الدعوة اللي وصلك من مسؤول الميس.']};
function gateDraw(msg){const a=AU.get(),inM=GM=='in';
gate.style.display='block';
const modes=a?[['new','كتيبة جديدة'],['join','انضمام بدعوة']]:[['in','دخول'],['new','كتيبة جديدة'],['join','انضمام بدعوة']];
const gt=GTXT[GM]||GTXT.in;
gate.innerHTML=`<div class="g2wrap m-${GM}">
<div class="g2hero">
 <div class="g2lock"><img class="mk" src="logo-icon.png" alt=""><picture><source media="(prefers-color-scheme:dark)" srcset="logo-wordmark-dark.png"><img class="wm" src="logo-wordmark-light.png" alt="سُفرة"></picture></div>
 <h1 class="g2title">${gt[0]}</h1><p class="g2sub">${gt[1]}</p>
</div>
<div class="g2sheet">
 <div class="g2seg">${modes.map(([k,l])=>`<span class="${GM==k?'on':''}" onclick="GM='${k}';gateDraw()">${l}</span>`).join('')}</div>
 ${a&&!inM?`<p class="g2signed">مسجّل بـ ${esc(a.email)}</p>`:''}
 ${a?'':`<div class="g2field"><svg viewBox="0 0 24 24"><use href="#i-mail"/></svg><span class="lab">الإيميل</span><input id="g_em" type="email" autocomplete="email" inputmode="email" dir="ltr" value="${esc(LS.getItem('mess_last_em')||'')}"></div>
 <div class="g2field"><svg viewBox="0 0 24 24"><use href="#i-lock"/></svg><span class="lab">كلمة السر</span><div class="g2pw"><input id="g_pw" type="password" autocomplete="${inM?'current-password':'new-password'}"><button type="button" id="g_pw_e" class="eye" onclick="eyeT('g_pw')" aria-label="إظهار كلمة السر">${EYE}</button></div></div>
 ${inM?`<a class="g2link" href="#" onclick="fpw();return false">نسيت كلمة السر؟</a>`:''}`}
 ${inM?'':`<div class="g2field"><svg viewBox="0 0 24 24"><use href="#i-key"/></svg><span class="lab">${GM=='new'?'كود الكتيبة':'كود الدعوة'}</span><input id="g_code" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" dir="ltr"></div>
 ${GM=='new'?`<div class="g2field"><svg viewBox="0 0 24 24"><use href="#i-bank"/></svg><span class="lab">اسم الكتيبة</span><input id="g_bn"></div><div class="g2field"><svg viewBox="0 0 24 24"><use href="#i-person"/></svg><span class="lab">اسمك</span><input id="g_nm"></div>`:''}`}
 ${a?'':'<div id="tsbox" style="margin:10px 0 2px;min-height:0;display:flex;justify-content:center;align-items:center"></div>'}
 <p class="g2err${msg&&msg.indexOf('الجلسة انتهت')===0?' note':''}">${msg?`<span class="dot"></span><span>${esc(msg)}</span>`:''}</p>
 <button class="g2btn" id="g_go" onclick="gateGo()">${inM?'دخول':GM=='new'?'إنشاء الكتيبة':'انضمام'}</button>
 ${!a&&GM!='in'?`<p class="g2note">هتوصلك رسالة تأكيد على الإيميل. لو ما ظهرتش بص في السبام (Junk).</p>`:''}
 ${a?`<button class="g2btn alt" onclick="doLogout(1)">تسجيل الخروج من الحساب</button>`:''}
</div></div>`;
 TS_WID=null;TS_TOKEN='';tsMount()}
async function gateGo(){const bt=document.getElementById('g_go');bt.disabled=true;let cd='';try{if(GM!='in'){cd=normCode(gv('g_code'));if(cd.length!=12)throw new Error('الكود لازم يكون ١٢ حرف ورقم، والمكتوب '+cd.length+'. اتأكد منه (تقدر تلصقه بدل ما تكتبه)')}
if(!AU.get()){const em=gv('g_em').trim(),pw=gv('g_pw');if(!em||!pw)throw new Error('اكتب الإيميل وكلمة السر');
tsNeed();
let j;if(GM=='in')j=await raw('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify(tsBody({email:em,password:pw}))});
else{try{j=await raw('/auth/v1/signup?redirect_to='+encodeURIComponent(isNative()?'taher.sofra://login':location.origin+location.pathname),{method:'POST',body:JSON.stringify(tsBody({email:em,password:pw}))})}catch(e){if(e.message!='User already registered')throw e;j=await raw('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify(tsBody({email:em,password:pw}))})}
if(!j.access_token){GM='in';gateDraw('تم إرسال رسالة تأكيد إلى '+em+'. افتحها واضغط الرابط (لو ما لقيتهاش بص في السبام/Junk)، وبعدها هتدخل التطبيق وتكتب الكود.');return}}
AU.set(pack(j));LS.setItem('mess_last_em',em)}
if(GM=='new'){const n=gv('g_bn').trim(),m=gv('g_nm').trim();if(!n||!m)throw new Error('اكتب اسم الكتيبة واسمك');await rpc('register_battalion',{p_code:cd,p_name:n,p_my_name:m})}
else if(GM=='join')await rpc('join_with_code',{p_code:cd});
await boot()}catch(e){tsReset();GM=AU.get()&&GM=='in'?'new':GM;gateDraw(erm(e.message))}}
async function boot(){if(LS.getItem('mess_locked')=='1'){if(AU.get()&&lockOn()){await bioGate();BIO_OK=true}LS.removeItem('mess_locked')}
await hashLogin();await permGate();await bioBoot();let a=AU.get();if(a&&!authOK(a)){LS.removeItem('mess_auth');a=null;GM='in';gateDraw('الجلسة انتهت. سجّل الدخول تاني عشان تكمّل.');return}if(!a){GM='in';gateDraw(HERR);return}
if(RECOV){recovDraw();return}
adminInit();
try{if(navigator.onLine===false&&LS.getItem('mess_prof'))throw new TypeError('offline');const m=await sel('members?select=role,display_name,officer_ref,battalion_id,battalions(name)&user_id=eq.'+a.uid);
if(!m.length){GM='new';gateDraw('الحساب ده مش مربوط بكتيبة. اكتب كود الكتيبة أو الدعوة.');return}
P=m[0];LS.setItem('mess_prof',JSON.stringify(P));
if(LS.getItem('mess_bid')&&LS.getItem('mess_bid')!=P.battalion_id){['mess1','mess_ver','mess_dirty'].forEach(k=>LS.removeItem(k));LS.setItem('mess_bid',P.battalion_id);location.reload();return}
LS.setItem('mess_bid',P.battalion_id);chatInit();bioOffer();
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
catch(e){const c=LS.getItem('mess_prof');if(c&&a&&(e instanceof TypeError)){P=JSON.parse(c);OFFSTART=true;ver=+LS.getItem('mess_ver')||0;if(P.role=='officer'){showOfficer();return}gate.style.display='none';pill('err')}else gateDraw(erm(e.message))}}
const hasLocal=()=>(S.officers||[]).length||(S.meals||[]).length||(S.buys||[]).length;
async function cloudRow(){return (await sel('battalion_data?select=data,version'))[0]}
async function cloudVer(){const r=await sel('battalion_data?select=version');return r&&r[0]?r[0].version:null}
function applyCloud(r){applying=true;delete S.cancelledRequestsLogged;S=Object.assign(S,r.data);save();applying=false;ver=r.version;LS.setItem('mess_ver',ver);LS.removeItem('mess_dirty');LS.setItem('mess_base',JSON.stringify(S));pill();draw()}
async function gasFlags(){try{const f=(await sel('battalions?select=gas_enrolled,gas_enabled'))[0];window.GASFLAGS={enrolled:!!(f&&f.gas_enrolled),enabled:!!(f&&f.gas_enabled)}}catch(e){window.GASFLAGS={enrolled:false,enabled:false}}if(window.applyGasFlags)applyGasFlags()}
async function initSync(){await gasFlags();const cv=await cloudVer();ver=cv||0;const lv=+LS.getItem('mess_ver')||0;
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
async function push(force){if(demoMode())return;if(busy){again=true;return}busy=true;
try{for(let n=0;n<4;n++){again=false;const snap=bkStr();const payload=JSON.parse(snap);if(!(window.GASFLAGS&&window.GASFLAGS.enabled)&&Array.isArray(payload.gasCylinders)&&payload.gasCylinders.length===0)delete payload.gasCylinders;ver=await rpc('save_data_v2',{p_base:ver,p_data:payload});LS.setItem('mess_ver',ver);if(bkStr()===snap&&!again){LS.removeItem('mess_dirty');LS.setItem('mess_base',JSON.stringify(S));break}}pill();publishSnaps()}
catch(e){busy=false;if(e.message=='version_conflict'){parkConf('الميس اتعدّل من جهاز تاني');window.CONFLICT&&CONFLICT.show();pill('err')}else if(e.message=='upgrade_required'){window.CONFLICT&&CONFLICT.show('النسخة دي مش هتقدر تحفظ على الميس ده. حدّث التطبيق.');pill('err')}else pill('err');return}
busy=false}
const midEntry=()=>!!(S.editM||window.EB||window.EI!=null||window.INV||window.WZC)||/^(INPUT|TEXTAREA|SELECT)$/.test(((document.activeElement||{}).tagName)||'');
async function chk(){if(!P||busy||demoMode()||LS.getItem('mess_dirty')||midEntry())return;try{const v=await cloudVer();if(v!=null&&v>ver){const r=await cloudRow();if(r&&r.version>ver)applyCloud(r)}}catch(e){}}
async function doLogout(f){try{const pt=LS.getItem('mess_pt');if(pt)await rpc('unregister_device',{p_token:pt})}catch(e){}if(!f&&LS.getItem('mess_dirty')){try{await push()}catch(e){}}if(LS.getItem('mess_dirty')&&!confirm('فيه تعديلات لسه ما اتزامنتش وهتضيع. تكمل الخروج؟'))return;['mess_auth','mess_prof','mess_ver','mess_dirty','mess_bid','mess1','mess_bio','mess_bio_cid','mess_bio_asked','mess_snap','mess_pin','mess_demo','mess_real'].forEach(k=>LS.removeItem(k));location.reload()}
async function lockApp(){if(!lockOn()){const ok=await pinSetup();if(!ok){alert('لازم رقم سري أو بصمة الأول، عشان تقدر تدخل تاني بضغطة.');return}}
if(LS.getItem('mess_dirty')){try{await push()}catch(e){}}
if(LS.getItem('mess_dirty')&&!confirm('فيه تعديلات لسه ما اتزامنتش. لو قفلت هتفضل محفوظة على الجهاز وهتتزامن أول ما تفتح التطبيق وانت على النت. تقفل؟'))return
LS.setItem('mess_locked','1');location.reload()}
window.addEventListener('online',async()=>{if(OFFSTART){OFFSTART=false;try{await boot()}catch(e){}return}if(LS.getItem('mess_dirty'))push();pill()});window.addEventListener('offline',()=>pill());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden'&&!demoMode()&&LS.getItem('mess_dirty'))push()});
/* ===== لقطات الضباط + الدعوات ===== */
const sf=fn=>{try{return fn()}catch(e){return ''}};
function buildSnaps(){const AA=sf(()=>acc());return S.officers.map(o=>({ref:o.id,data:{name:o.name,at:Date.now(),bal:AA&&AA.rows?(()=>{const r=AA.rows.find(x=>x.o.id==o.id);return r?Math.round(r.bal*100)/100:null})():null,cur:sf(()=>repHtml(o.id)),months:(S.months||[]).slice(-12).map(e=>({l:'الفترة '+(e.n+1)+' ('+(e.from||'؟')+' ← '+(e.to||'؟')+')',h:sf(()=>repHtmlM(e,o.id))})).filter(x=>x.h&&!/^<p>كشف الضابط ده/.test(x.h))}}))}
async function publishSnaps(){if(!P||P.role=='officer')return;try{await rpc('publish_snapshots_v2',{p_base:ver,p_items:buildSnaps()})}catch(e){if(e.message=='version_conflict'){window.CONFLICT&&CONFLICT.show('الكشوف اتعدّلت من جهاز تاني. جرّب تاني بعد المزامنة.')}}}
let SN=null,SI=-1;
async function showOfficer(poll){gate.style.display='block';try{const q='officer_ref=eq.'+encodeURIComponent(P.officer_ref||'');
 const t=await sel('officer_snapshots?select=updated_at&'+q);
 if(poll&&SN&&t[0]&&t[0].updated_at===SN.updated_at)return;
 const r=t[0]?await sel('officer_snapshots?select=data,updated_at&'+q):[];
 SN=r[0]||null;if(SN)LS.setItem('mess_snap',JSON.stringify(SN))}catch(e){if(!SN){try{SN=JSON.parse(LS.getItem('mess_snap'))}catch(x){}}}snDraw()}
const snDoc=h=>'<!doctype html><html dir="rtl"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:sans-serif;margin:8px;font-size:14px;color:#1c2a20}table{width:100%;border-collapse:collapse;font-size:12px;margin:6px 0}td,th{border:1px solid #bcc7b8;padding:4px;text-align:right}.tot td{font-weight:700;background:#e7efe3}.red{color:#b3261e}.grn{color:#2e7d32}h1{font-size:17px}h2{font-size:15px;margin:12px 0 4px}.hd{display:flex;flex-direction:column;font-size:12px;color:#555}</style><body>'+h;
function snDraw(){const d=SN&&SN.data;gate.innerHTML=`<div style="max-width:560px;margin:0 auto"><div class="card"><h2>أهلاً ${esc(P.display_name)}</h2><p class="mu">${esc((P.battalions||{}).name||'')}، ${SN?'آخر تحديث: '+new Date(SN.updated_at).toLocaleString('ar-EG'):'لسه مفيش كشف اتنشر لك. اطلب من مسؤول الميس.'}</p><select onchange="SI=+this.value;snDraw()"><option value="-1">الحساب الحالي</option>${((d||{}).months||[]).map((m,i)=>`<option value="${i}" ${SI==i?'selected':''}>${esc(m.l)}</option>`).join('')}</select> <button class="g" onclick="showOfficer()">تحديث</button> <button class="g" onclick="doLogout(1)">خروج</button></div>${prCard()}${d?`<iframe id="snf" sandbox="allow-same-origin" style="width:100%;border:0;background:#fff;border-radius:8px;min-height:300px" onload="this.style.height=(this.contentDocument.body.scrollHeight+24)+'px'"></iframe>`:''}</div>`;
if(d){const fr=document.getElementById('snf');fr.srcdoc=snDoc(SI<0||!d.months[SI]?d.cur:d.months[SI].h)}}
setInterval(()=>{if(P&&P.role=='officer')showOfficer(1)},60000);
const fc=c=>c.replace(/(.{4})/g,'$1-').replace(/-$/,'');
function invCard(){setTimeout(loadInv,0);return `<div class="card"><h2>دخول الضباط والنواب</h2><p class="mu">كل ضابط بيدخل بحسابه ويشوف كشفه بس. اعمل له كود دعوة وابعته له (الكود مرة واحدة وصالح ١٤ يوم).</p><div id="invbox" class="mu">جاري التحميل...</div></div>`}
async function loadInv(){const b=document.getElementById('invbox');if(!b||!P||P.role=='officer')return;try{
const [mm,iv]=await Promise.all([sel('members?select=user_id,role,display_name,officer_ref'),sel('invites?select=code,kind,officer_ref,display_name&used_at=is.null&expires_at=gt.'+new Date().toISOString())]);
const link=location.origin+location.pathname,wa=(c,n)=>'https://wa.me/?text='+encodeURIComponent('أهلاً '+n+'، سجّل في تطبيق الميس من الرابط: '+link+'\nاختار «انضمام بدعوة» واكتب الكود: '+fc(c)+'\n(الكود مرة واحدة وصالح ١٤ يوم)');
b.outerHTML=`<div id="invbox">${S.officers.map(o=>{const m=mm.find(x=>x.officer_ref==o.id),i=iv.find(x=>x.kind=='officer'&&x.officer_ref==o.id);return `<div class="li" style="flex-wrap:wrap"><span>${esc(o.name)}<br>${m?'<span class="ref mu">✓ مسجّل بالتطبيق</span>':i?`<span class="mu" dir="ltr" style="font-size:15px;letter-spacing:1px">${fc(i.code)}</span>`:'<span class="mu">لسه ما اتدعاش</span>'}</span><span>${m?`<button class="g" onclick="rmMem('${m.user_id}')">فصل</button>`:i?`<a class="b" style="text-decoration:none;padding:6px 10px" href="${wa(i.code,esc(o.name))}" target="_blank">واتساب</a> <button class="g" onclick="delInv('${i.code}')">إلغاء</button>`:''}${m?'':`<button class="${i?'g':'b'}" onclick="mkInv('${o.id}')">${i?'كود جديد':'إنشاء كود'}</button>`}</span></div>`}).join('')||'<p class="mu">ضيف ضباط الأول.</p>'}
<h3 style="margin-top:12px">المسؤولون</h3>${mm.filter(x=>x.role!='officer').map(x=>`<div class="li"><span>${esc(x.display_name)} <span class="mu">(${x.role=='owner'?'مالك':'نائب'})</span></span>${x.role=='deputy'&&P.role=='owner'?`<button class="g" onclick="rmMem('${x.user_id}')">فصل</button>`:''}</div>`).join('')}
${iv.filter(x=>x.kind=='deputy').map(x=>`<div class="li"><span>دعوة نائب: ${esc(x.display_name||'')}<br><span dir="ltr">${fc(x.code)}</span></span><span><a class="b" style="text-decoration:none;padding:6px 10px" href="${wa(x.code,esc(x.display_name||''))}" target="_blank">واتساب</a> <button class="g" onclick="delInv('${x.code}')">إلغاء</button></span></div>`).join('')}
${P.role=='owner'?`<button class="g" style="margin-top:8px" onclick="mkDep()">+ دعوة نائب مسؤول ميس</button>`:''}</div>`}catch(e){b.textContent='محتاج اتصال بالنت علشان تشوف الدعوات.'}}
async function mkInv(ref,n){n=n||((S.officers.find(x=>x.id==ref)||{}).name||'');try{await rpc('create_invite',{p_kind:'officer',p_officer_ref:ref,p_name:n});loadInv2()}catch(e){alert(erm(e.message))}}
async function mkDep(){const n=prompt('اسم النائب:');if(!n)return;try{await rpc('create_invite',{p_kind:'deputy',p_officer_ref:null,p_name:n});loadInv2()}catch(e){alert(erm(e.message))}}
async function delInv(c){try{await rpc('revoke_invite',{p_code:c});loadInv2()}catch(e){alert(erm(e.message))}}
async function rmMem(u){if(!confirm('فصل الحساب ده من الكتيبة؟'))return;try{await rpc('remove_member',{p_user:u});loadInv2()}catch(e){alert(erm(e.message))}}
function loadInv2(){const o=document.getElementById('invbox');if(o)o.id='invbox_old',o.outerHTML='<div id="invbox"></div>';loadInv()}
/* ===== الشات الجماعي ===== */
let CH={open:false,msgs:[],mem:[],rc:[],lr:0,sig:''},cfab=null,cpan=null,ctm=null,fo=false;
const ob=()=>{try{return JSON.parse(LS.getItem('mess_outbox'))||[]}catch(e){return[]}},sob=o=>LS.setItem('mess_outbox',JSON.stringify(o));
function fabPos(){if(!cfab)return;let b=96;const f=document.querySelector('.foot');
 if(f){const r=f.getBoundingClientRect();if(r.height>0&&r.bottom>0&&r.top<innerHeight)b=Math.max(24,innerHeight-r.top+16)}
 cfab.style.bottom=b+'px'}
function chatInit(){if(cfab)return;cfab=document.createElement('div');cfab.id='cfab';cfab.style.cssText='position:fixed;right:12px;bottom:96px;z-index:100000;background:var(--ac);color:#fff;border-radius:50%;width:48px;height:48px;display:flex;align-items:center;justify-content:center;font-size:22px;box-shadow:0 2px 8px #0004';cfab.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 8.6 8.6 0 0 1-3.8-.9L3 21l1.9-5.7a8.5 8.5 0 1 1 16.1-3.8z"/></svg><span id="cbd" style="position:absolute;top:-4px;left:-4px;background:var(--red);border-radius:10px;font-size:11px;padding:1px 6px;display:none"></span>';cfab.onclick=chatOpen;document.body.appendChild(cfab);window.fabPos=fabPos;fabPos();addEventListener('resize',fabPos);addEventListener('orientationchange',function(){setTimeout(fabPos,250)});
cpan=document.createElement('div');cpan.style.cssText='position:fixed;inset:0;z-index:100001;background:var(--bg);display:none;flex-direction:column;direction:rtl';document.body.appendChild(cpan);chatUnread();setInterval(()=>{if(!CH.open&&!WSOK)chatUnread()},30000);rtConnect();pushInit();deliverAll()}
async function chatUnread(){try{const n=await rpc('unread_count'),b=document.getElementById('cbd');b.textContent=n>99?'99+':n;b.style.display=n>0?'block':'none'}catch(e){}}
function chatOpen(){CH.open=true;CH.sig='';const mg=P.role!='officer';cpan.style.display='flex';vvFix();cpan.innerHTML=`<div style="background:var(--ac);color:#fff;padding:10px 12px;display:flex;align-items:center;gap:8px"><b style="flex:1">شات ${esc((P.battalions||{}).name||'الكتيبة')}</b><span id="snb" onclick="sndToggle()" style="font-size:13px">${sndOn()?'الصوت':'مكتوم'}</span>${mg?'<span onclick="chatClear()" style="font-size:13px">مسح الشات</span>':''}<span onclick="chatClose()" style="font-size:22px;padding:0 6px">✕</span></div><div id="cmem" style="display:flex;gap:6px;overflow-x:auto;padding:6px 10px;background:var(--card2)"></div><div id="cl" style="flex:1;overflow-y:auto;padding:8px 10px"></div><div id="cty" style="min-height:24px;padding:2px 12px"></div><div style="display:flex;gap:6px;padding:8px;background:var(--card2)"><textarea id="cin" rows="1" oninput="sndKey();chatTy()" maxlength="1000" placeholder="اكتب رسالة..." style="flex:1;margin:0"></textarea><button class="b" onclick="chatSend()">إرسال</button></div>`;chatLoad(1);let tk=0;ctm=setInterval(()=>{if(!WSOK||++tk%7==0)chatLoad()},3000);CH.rcT=setInterval(chatRc,4000);CH.pg=setInterval(()=>rpc('chat_ping').catch(()=>{}),30000);chatRc()}
function chatClose(){CH.open=false;clearInterval(ctm);clearInterval(CH.rcT);clearInterval(CH.pg);cpan.style.display='none';chatUnread()}
async function chatLoad(first){if(!CH.open)return;try{const [r,m]=await Promise.all([sel('messages?select=id,user_id,sender_name,body,created_at,deleted_at&order=id.desc&limit=150'),sel('members?select=user_id,role,muted')]);CH.msgs=r.reverse().concat(CH.msgs.filter(m=>m.tmp));{const me=AU.get().uid,real=CH.msgs.filter(m=>!m.tmp),mx=real.reduce((a,m)=>Math.max(a,m.id),0);if(seenId&&real.some(m=>m.id>seenId&&m.user_id!=me&&!m.deleted_at))sndRecv();seenId=Math.max(seenId,mx)}CH.mem=m;chatDraw(first);const mx=CH.msgs.length?CH.msgs[CH.msgs.length-1].id:0;if(mx>CH.lr){CH.lr=mx;rpc('mark_read').catch(()=>{})}}catch(e){}flushOut()}
const CHCSS=document.createElement('style');
CHCSS.textContent='@keyframes cIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}';
document.head.appendChild(CHCSS);
const chAnim=()=>!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const chClock=t=>new Date(t).toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'});
const chDate=t=>new Date(t).toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'});
const chBrk=(a,b)=>!a||new Date(a).toDateString()!=new Date(b).toDateString()||(b-a)>1800000;
function chDiv(t,now){const same=new Date(now).toDateString()==new Date(t).toDateString();
return `<div style="display:flex;justify-content:center;margin:16px 0 4px"><span style="background:var(--card2);color:var(--label2);font-size:11px;padding:3px 10px;border-radius:10px">${same?'اليوم':chDate(t)} · ${chClock(t)}</span></div>`}
function chatDraw(force){const el=document.getElementById('cl');if(!el)return;const o=ob(),sig=JSON.stringify([CH.msgs.map(m=>m.id+(m.deleted_at?'d':'')),CH.mem.map(x=>x.muted),o.length,CH.rc.map(r=>r.rid+':'+r.did)]);if(!force&&sig==CH.sig)return;CH.sig=sig;
const near=el.scrollHeight-el.scrollTop-el.clientHeight<90,me=AU.get().uid,mg=P.role!='officer',now=Date.now();
const prev=CH.drawn||[],blank=!prev.length,anim=chAnim(),out=[];let lu=null,lt=0,just=0;
CH.msgs.forEach((m,i)=>{
if(m.deleted_at){out.push('<div class="mu" style="text-align:center;font-size:12px;margin:6px">اتحذفت رسالة</div>');lu=null;lt=0;just=0;return}
const t=new Date(m.created_at).getTime(),nx=CH.msgs[i+1],nt=nx?new Date(nx.created_at).getTime():0;
if(chBrk(lt,t)){out.push(chDiv(t,now));lu=null;just=1}
const own=m.user_id==me,mu=CH.mem.find(x=>x.user_id==m.user_id),canDel=mg||(own&&now-new Date(m.created_at)<900000);
const run=lu!=m.user_id,mt=run?(just?6:18):4;
const lastRun=!nx||nx.deleted_at||nx.user_id!=m.user_id||chBrk(t,nt);
const mute=mg&&!own&&mu&&mu.role=='officer';
const nm=`<div${mute?` onclick="chatMute('${m.user_id}',${!mu.muted})"`:''} style="font-size:12px;color:var(--ac);font-weight:700;margin:0 5px 2px;${mute?'cursor:pointer':''}">${esc(m.sender_name)}${mu&&mu.role!='officer'?' (مسؤول)':''}${mu&&mu.muted?' (مكتوم)':''}</div>`;
const meta=[lastRun?`<span>${m.tmp?'بيتبعت':chClock(m.created_at)}</span>`:'',own&&!m.tmp?tk(m):'',canDel&&!m.tmp?`<span onclick="chatDel(${m.id})" style="color:#ffc4bc">حذف</span>`:''].filter(Boolean).join('');
const slide=(anim&&!blank&&!prev.includes(m.id))?';animation:cIn .24s ease-out both':'';
out.push(`<div style="display:flex;justify-content:${own?'flex-start':'flex-end'};margin-top:${mt}px"><div style="max-width:82%;opacity:${m.tmp?.6:1}">${run?nm:''}<div style="background:${own?'#A8462F':'#4A403A'};border-radius:12px;padding:6px 10px${slide}"><div style="white-space:pre-wrap;word-break:break-word">${esc(m.body)}</div>${meta?`<div style="font-size:11px;color:#EBDCD2;display:flex;gap:10px;justify-content:space-between;margin-top:2px">${meta}</div>`:''}</div></div></div>`);
lu=m.user_id;lt=t;just=0});
o.forEach(x=>{out.push(`<div style="display:flex;justify-content:flex-start;margin-top:4px;opacity:.55"><div style="max-width:82%;background:#4A403A;border-radius:12px;padding:6px 10px;white-space:pre-wrap">${esc(x)}</div></div>`)});
el.innerHTML=(CH.msgs.length||o.length?'':'<p class="mu" style="text-align:center;margin-top:30px">مفيش رسايل لسه. ابدأ المحادثة</p>')+out.join('');
CH.drawn=CH.msgs.map(m=>m.id);
if(near||force)el.scrollTop=el.scrollHeight}
async function flushOut(){const o=ob();if(!o.length||fo)return;fo=true;try{while(o.length){await rpc('send_message',{p_body:o[0]});o.shift();sob(o)}chatLoad(1)}catch(e){if(!(e instanceof TypeError)){o.shift();sob(o)}}fo=false}
async function chatMute(u,m){if(!confirm(m?'كتم الضابط ده؟ مش هيقدر يبعت رسايل.':'إلغاء الكتم؟'))return;try{await rpc('set_muted',{p_user:u,p_muted:m});chatLoad(1)}catch(e){alert(erm(e.message))}}
window.addEventListener('online',flushOut);
async function hashLogin(hs){const h=hs||location.hash;if(!/access_token=|error_description=/.test(h))return;const p=new URLSearchParams(h.slice(1));if(!hs)history.replaceState(null,'',location.pathname+location.search);if(p.get('error_description'))HERR=p.get('error_description').replace(/\+/g,' ');try{const t=p.get('access_token');if(!t)return;if(p.get('type')=='recovery')RECOV=true;const u=await raw('/auth/v1/user',{},t);AU.set({access:t,refresh:p.get('refresh_token'),exp:Date.now()+(+p.get('expires_in')||3600)*1000,uid:u.id,email:u.email})}catch(e){}}
/* ===== لوحة الأدمن ===== */
let ADM=null;
async function adminInit(){if(ADM)return;try{if(await rpc('is_admin')!==true)return}catch(e){return}
window.__adm=true;
const b=document.createElement('div');b.style.cssText='position:relative;z-index:100000;direction:rtl;pointer-events:auto;background:#4A403A;color:#fff;border-radius:16px;padding:5px 11px;font-size:12px';b.textContent='أدمن';b.onclick=admOpen;statusPills.prepend(b);
ADM=document.createElement('div');ADM.style.cssText='position:fixed;inset:0;z-index:100001;background:var(--bg);display:none;direction:rtl;overflow:auto';document.body.appendChild(ADM)}
async function admOpen(){ADM.style.display='block';ADM.innerHTML='<p class="mu" style="padding:16px">جاري التحميل...</p>';await admLoad()}
const admWa=c=>'https://wa.me/?text='+encodeURIComponent('كود فتح كتيبة جديدة في تطبيق الميس: '+fc(c)+'\nالرابط: '+location.origin+location.pathname+'\nسجّل بإيميلك ثم اختار «كتيبة جديدة» واكتب الكود (مرة واحدة، صالح ٣٠ يوم).');
async function admLoad(){try{const [c,bt]=await Promise.all([rpc('admin_codes'),rpc('admin_battalions')]),now=Date.now();
ADM.innerHTML=`<div style="max-width:560px;margin:0 auto;padding:12px"><div class="card"><h2>لوحة الأدمن</h2><label class="f">ملاحظة للكود (مثلاً اسم الكتيبة)</label><input id="adn" maxlength="80"><button class="b" onclick="admNew()">إنشاء كود كتيبة جديد</button> <button class="g" onclick="ADM.style.display='none';go(18)">فحص الجهاز</button> <button class="g" onclick="ADM.style.display='none'">إغلاق</button></div>
<div class="card"><h2>الأكواد</h2>${c.map(x=>{const av=!x.used_at&&new Date(x.expires_at)>=now,st=x.used_at?'مستخدم'+(x.battalion_name?': '+esc(x.battalion_name):''):av?'متاح':'منتهي';return `<div class="li" style="flex-wrap:wrap"><span><b dir="ltr" style="letter-spacing:1px">${fc(x.code)}</b><br><span class="mu">${esc(x.note||'')}، ${st}</span></span>${av?`<span><button class="b" onclick="admCopy('${x.code}')">نسخ</button> <a class="b" style="text-decoration:none;padding:6px 10px" href="${admWa(x.code)}" target="_blank">واتساب</a> <button class="g" onclick="admDel('${x.code}')">إلغاء</button></span>`:''}</div>`}).join('')||'<p class="mu">لسه مفيش أكواد.</p>'}</div>
<div class="card"><h2>الكتائب (${bt.length})</h2>${bt.map(x=>`<div class="li"><span>${esc(x.name)}<br><span class="mu">${x.members} عضو، ${new Date(x.created_at).toLocaleDateString('ar-EG')}</span></span></div>`).join('')}<p class="mu">بتشوف الأسماء والأعداد بس، مش بيانات الكتائب.</p></div></div>`}catch(e){ADM.innerHTML='<p style="padding:16px" class="mu">تعذّر التحميل: '+esc(erm(e.message))+' <button class="g" onclick="ADM.style.display=\'none\'">إغلاق</button></p>'}}
async function admNew(){try{await rpc('admin_new_code',{p_note:document.getElementById('adn').value});admLoad()}catch(e){alert(erm(e.message))}}
function admCopy(c){navigator.clipboard.writeText(fc(c)).then(()=>alert('اتنسخ'),()=>prompt('انسخ الكود:',fc(c)))}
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
async function chatSend(){const i=document.getElementById('cin'),t=i.value.trim();if(!t)return;i.value='';i.focus();
sndSend();const tmp={id:'t'+(++tseq),tmp:1,user_id:AU.get().uid,sender_name:P.display_name,body:t,created_at:new Date().toISOString()};CH.msgs.push(tmp);CH.sig='';try{chatDraw(1)}catch(e){}
let id;
try{id=await rpc('send_message',{p_body:t})}catch(e){CH.msgs=CH.msgs.filter(m=>m.id!=tmp.id);if(e instanceof TypeError){const o=ob();o.push(t);sob(o)}else{i.value=t;alert(erm(e.message))}CH.sig='';try{chatDraw(1)}catch(x){}return}
pushNotifyEvent('chat',id);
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
async function fpw(){const em=gv('g_em').trim();if(!em){gateDraw('اكتب الإيميل الأول وبعدها اضغط «نسيت كلمة السر»');return}
try{tsNeed();await raw('/auth/v1/recover?redirect_to='+encodeURIComponent(isNative()?'taher.sofra://login':location.origin+location.pathname),{method:'POST',body:JSON.stringify(tsBody({email:em}))});gateDraw('لو الإيميل مسجّل هتوصلك رسالة فيها رابط تغيير كلمة السر (بص في السبام/Junk).')}catch(e){tsReset();gateDraw(erm(e.message))}}
function recovDraw(msg){gate.style.display='block';gate.innerHTML=`<div class="card" style="max-width:420px;margin:20px auto"><h2>كلمة سر جديدة</h2><label class="f">اكتب كلمة السر الجديدة (٨ حروف على الأقل)</label>${pwBox('g_np','new-password')}<div class="pay" style="color:var(--red);margin:8px 0">${esc(msg||'')}</div><button class="b" onclick="recovGo()">حفظ ودخول</button></div>`}
async function recovGo(){const pw=gv('g_np');if(pw.length<8){recovDraw('كلمة السر لازم تكون ٨ حروف على الأقل');return}
try{await raw('/auth/v1/user',{method:'PUT',body:JSON.stringify({password:pw})},await tok());RECOV=false;await boot()}catch(e){recovDraw(erm(e.message))}}
/* ===== سداد الضباط بإيصال تحويل ===== */
let PR={list:[],img:''};
const PS={pending:'منتظر التأكيد',confirmed:'✓ اتأكد',rejected:'✕ مرفوض',cancelled:'ملغي'};
const prMine=l=>(l||[]).filter(x=>S.officers.some(o=>o.id==x.officer_ref));
async function prLoad(){try{const all=await sel('payment_requests?select=id,officer_ref,officer_name,amount,note,status,created_at,decided_at,decided_by,confirmed_amount,decision_note&order=id.desc&limit=40');PR.all=all;PR.list=prMine(all);const m={};PR.list.forEach(x=>m[x.id]=x.status);if(PR.st&&P&&P.role=='officer'&&PR.list.some(x=>PR.st[x.id]=='pending'&&(x.status=='confirmed'||x.status=='rejected')))sndRecv();PR.st=m;reconcileCancelledPayments(PR.list)}catch(e){}return PR.list}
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
const prDate=x=>new Date(x).toLocaleDateString('ar-EG');
function prListHtml(){return PR.list.slice(0,10).map(x=>`<div class="li" style="flex-wrap:wrap"><span>${f(x.amount)} جنيه، ${PS[x.status]||''}${x.status=='confirmed'&&x.confirmed_amount!=x.amount?' ('+f(x.confirmed_amount)+')':''}<br><span class="mu">${prDate(x.created_at)}${x.decision_note?'، '+esc(x.decision_note):''}</span></span>${x.status=='pending'?`<button class="g" onclick="prCancel(${x.id})">إلغاء</button>`:''}</div>`).join('')||'<p class="mu">مفيش طلبات سداد لسه.</p>'}
function prPaint(){const l=document.getElementById('prl');if(l)l.innerHTML=prListHtml()}
function prCard(){const d=SN&&SN.data,b=d&&typeof d.bal=='number'?d.bal:null;setTimeout(()=>prLoad().then(prPaint),0);
return `<div class="card"><h2>سداد</h2><p class="mu">${b===null?'':b>0?'المتبقي عليك: <b>'+f(b)+'</b> جنيه':b<0?'ليك عند الميس: <b>'+f(-b)+'</b> جنيه':'حسابك خالص ✓'}</p><label class="f">المبلغ اللي حوّلته (كله أو جزء)</label><input id="pra" type="number" inputmode="decimal" value="${b>0?b:''}"><label class="f">ملاحظة (اختياري)</label><input id="prn" maxlength="200"><label class="f">صورة إثبات التحويل (بتتمسح بعد ٧ أيام)</label><input id="prf" class="filein" type="file" accept="image/*" onchange="prPick(this)"><div class="filepick"><button type="button" class="g" onclick="document.getElementById('prf').click()">اختار صورة الإثبات</button><span id="prflbl" class="mu">مفيش صورة مختارة</span></div><img id="prv" style="display:none;max-width:100%;max-height:220px;border-radius:12px;margin-top:8px"><div id="prm2" class="pay" style="margin:6px 0"></div><button class="b" id="prb" onclick="prSend()">إرسال للمسؤول</button><div id="prl" style="margin-top:12px"></div></div>`}
async function prPick(i){const fl=i.files&&i.files[0];if(!fl)return;const m=document.getElementById('prm2'),L=document.getElementById('prflbl');try{PR.img=await prImg(fl);const v=document.getElementById('prv');v.src=PR.img;v.style.display='block';m.textContent='';if(L)L.textContent='صورة مختارة ✓'}catch(e){PR.img='';m.textContent='مقدرتش أقرأ الصورة';if(L)L.textContent='مفيش صورة مختارة'}}
async function prSend(){const a=num(document.getElementById('pra').value),m=document.getElementById('prm2'),bt=document.getElementById('prb');if(!a){m.textContent='اكتب المبلغ';return}if(!PR.img){m.textContent='ارفع صورة إثبات التحويل';return}bt.disabled=true;
try{const id=await rpc('submit_payment',{p_amount:a,p_note:document.getElementById('prn').value,p_proof:PR.img});pushNotifyEvent('request',id);PR.img='';snDraw();alert('اتبعت للمسؤول، وهتشوف حالته هنا.')}catch(e){m.textContent=erm(e.message);bt.disabled=false}}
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
function prmPaint(){const b=document.getElementById('prmb');if(!b)return;const pend=PR.list.filter(x=>x.status=='pending'),rest=PR.list.filter(x=>x.status!='pending').slice(0,5);
b.outerHTML=`<div id="prmb">${pend.map(x=>`<div class="li" style="flex-wrap:wrap"><span><b>${esc(nm(x.officer_ref)||x.officer_name)}</b>، ${f(x.amount)} جنيه<br><span class="mu">${prDate(x.created_at)}${x.note?'، '+esc(x.note):''}</span></span><span><button class="g" onclick="prProof(${x.id})">الإيصال</button> <button class="b" onclick="prConfirm(${x.id})">تأكيد</button> <button class="g" onclick="prReject(${x.id})">رفض</button></span></div>`).join('')||'<p class="mu">مفيش طلبات منتظرة.</p>'}${rest.length?'<h3 style="margin-top:10px">آخر القرارات</h3>'+rest.map(x=>`<div class="li"><span>${esc(nm(x.officer_ref)||x.officer_name)}، ${f(x.status=='confirmed'?x.confirmed_amount:x.amount)} جنيه<br><span class="mu">${PS[x.status]}${x.decision_note?'، '+esc(x.decision_note):''}</span></span></div>`).join(''):''}</div>`}
function addReqPay(x,a){S.reqDone=S.reqDone||[];if(S.reqDone.includes(x.id))return;S.reqDone.push(x.id);if(S.reqDone.length>300)S.reqDone=S.reqDone.slice(-300);S.pays.push({id:uid(),o:x.officer_ref,a:a,d:todayStr(),req:x.id});logIt('سداد مؤكد من '+nm(x.officer_ref)+' '+f(a)+' (إيصال تحويل)');save();draw()}
function prRecon(){const me=AU.get().uid;PR.list.filter(x=>x.status=='confirmed'&&x.decided_by==me&&!(S.reqDone||[]).includes(x.id)&&S.officers.some(o=>o.id==x.officer_ref)&&Date.now()-new Date(x.decided_at)<60*864e5).forEach(x=>addReqPay(x,x.confirmed_amount||x.amount))}
async function prConfirm(id){const x=PR.list.find(r=>r.id==id);if(!x)return;if(!S.officers.some(o=>o.id==x.officer_ref)){alert('الضابط ده مش موجود في الميس حاليا');return}
const v=prompt('المبلغ المؤكد (جنيه):',x.amount);if(v===null)return;const a=num(v);if(!a){alert('مبلغ غلط');return}
try{await rpc('decide_payment',{p_id:id,p_confirm:true,p_amount:a,p_note:''});x.status='confirmed';x.confirmed_amount=a;x.decided_by=AU.get().uid;addReqPay(x,a);prmPaint()}catch(e){alert(erm(e.message));prmLoad()}}
async function prReject(id){const x=PR.list.find(r=>r.id==id);if(!x||x.status!=='pending'||!P||P.role==='officer')return;const r=prompt('سبب الرفض (اختياري):');if(r===null)return;try{await rpc('decide_payment',{p_id:id,p_confirm:false,p_amount:null,p_note:r});x.status='rejected';x.decision_note=r;logIt('رفض طلب سداد من '+(nm(x.officer_ref)||x.officer_name||'ضابط')+' '+f(x.amount)+' جنيه (إيصال تحويل)');save();prmLoad()}catch(e){alert(erm(e.message));prmLoad()}}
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
function memDraw(){const el=document.getElementById('cmem');if(!el)return;el.innerHTML=CH.rc.map(x=>`<span style="white-space:nowrap;background:#4A403A;border-radius:12px;padding:3px 9px;font-size:12px"><span style="color:${memOn(x)?'#5fd6a4':'#9A8578'}">●</span> ${esc(x.display_name)}${x.role!='officer'?' (مسؤول)':''}</span>`).join('')}
function tyDraw(){const el=document.getElementById('cty');if(!el)return;const n=Date.now(),nm2=Object.values(TY).filter(x=>x.exp>n).map(x=>x.name);el.innerHTML=nm2.length?`<span class="typ"><i></i><i></i><i></i></span> <span class="mu" style="font-size:12px">${esc(nm2.join('، '))} ${nm2.length>1?'بيكتبوا':'بيكتب'}...</span>`:''}
async function chatRc(){if(!CH.open)return;try{const [r,t]=await Promise.all([rpc('chat_receipts'),rpc('chat_typing_now')]);CH.rc=r;const n=Date.now();TY={};t.forEach(x=>{TY[x.user_id]={name:x.name,exp:n+4500}});memDraw();tyDraw();chatDraw()}catch(e){}}
function chatTy(){const i=document.getElementById('cin');if(!i||!i.value.trim())return;const n=Date.now();if(n-tyT<2500)return;tyT=n;rpc('chat_set_typing').catch(()=>{})}
function delivSoon(id){clearTimeout(dvT);dvT=setTimeout(()=>rpc('mark_delivered',{p_id:id}).catch(()=>{}),400)}
async function deliverAll(){try{const r=await sel('messages?select=id&order=id.desc&limit=1');if(r[0])rpc('mark_delivered',{p_id:r[0].id}).catch(()=>{})}catch(e){}}
function tk(m){const me=AU.get().uid,o=CH.rc.filter(x=>x.user_id!=me),n=o.length;if(!n)return '';const s=o.filter(x=>x.rid>=m.id).length,d=o.filter(x=>x.did>=m.id).length;let t,c;if(s==n){t='\u2713\u2713';c='#6ee7b7'}else if(d==n){t='\u2713\u2713';c='#F0DFD5'}else if(d>0){t='\u2713 '+d+'/'+n;c='#F0DFD5'}else{t='\u2713';c='#F0DFD5'}return `<span onclick="chatRcp(${m.id})" style="color:${c};font-weight:700">${t}</span>`}
function chatRcp(id){const me=AU.get().uid,o=CH.rc.filter(x=>x.user_id!=me),seen=o.filter(x=>x.rid>=id).map(x=>x.display_name),dl=o.filter(x=>x.rid<id&&x.did>=id).map(x=>x.display_name),no=o.filter(x=>x.did<id).map(x=>x.display_name);
alert('شافها: '+(seen.join('، ')||'-')+'\n\nوصلت ومااتشافتش: '+(dl.join('، ')||'-')+'\n\nلسه ماوصلتش: '+(no.join('، ')||'-'))}
setInterval(tyDraw,1000);
/* ===== فتح بالبصمة / Face ID + رقم سري ===== */
let BIO_OK=false,BIO_BUSY=false,BIO_T=0;
const bioOn=()=>LS.getItem('mess_bio')=='1',pinOn=()=>!!LS.getItem('mess_pin'),lockOn=()=>bioOn()||pinOn();
const bioB64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),bioUb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const pinNorm=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'');
async function bioAvail(){try{const B=NPl().BiometricAuth;if(isNative()&&B){const r=await B.checkBiometry();return(r.isAvailable||r.deviceIsSecure)?'native':''}}catch(e){}
try{if(window.PublicKeyCredential&&PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())return'web'}catch(e){}return''}
async function webauthnEnroll(){const id=crypto.getRandomValues(new Uint8Array(16)),em=(AU.get()||{}).email||'user';const c=await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:'Sofra'},user:{id,name:em,displayName:em},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000}});LS.setItem('mess_bio_cid',bioB64(c.rawId))}
async function webauthnGet(){try{const cid=LS.getItem('mess_bio_cid');if(!cid)return true;await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:bioUb64(cid),transports:['internal']}],userVerification:'required',timeout:60000}});return true}catch(e){return false}}
async function bioVerify(){const how=await bioAvail();if(how=='native'){try{await NPl().BiometricAuth.authenticate({reason:'افتح سُفرة',cancelTitle:'إلغاء',allowDeviceCredential:true,androidTitle:'سُفرة',androidSubtitle:'أكّد هويتك لفتح التطبيق'});return true}catch(e){return false}}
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
BIO_BUSY=true;try{if(how=='native')await NPl().BiometricAuth.authenticate({reason:'تفعيل الدخول بالبصمة',cancelTitle:'إلغاء',allowDeviceCredential:true});else await webauthnEnroll()}catch(e){BIO_BUSY=false;alert('ما اتفعّلش. جرّب تاني.');return false}
BIO_BUSY=false;LS.setItem('mess_bio','1');BIO_OK=true;return true}
async function bioOffer(){if(lockOn()||LS.getItem('mess_bio_asked'))return;LS.setItem('mess_bio_asked','1');const how=await bioAvail();
if(how){if(confirm('تفتح سُفرة بالبصمة / Face ID من المرة الجاية؟'))bioEnable()}else if(confirm('تحب تقفل سُفرة برقم سري؟ (البصمة مش متاحة على الجهاز ده)'))pinSetup()}
function bioGate(){return new Promise(res=>{if(document.getElementById('biolk'))return;const pin=!bioOn()&&pinOn(),o=document.createElement('div');o.id='biolk';o.style.cssText='position:fixed;inset:0;z-index:100010;background:var(--bg);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;direction:rtl;padding:24px;text-align:center';
o.innerHTML='<div class="appicon"><svg viewBox="0 0 24 24"><use href="#i-lock"/></svg></div><h1>سُفرة</h1><p class="lgsub" id="bim">'+(pin?'اكتب الرقم السري':'افتح بالبصمة أو Face ID')+'</p>'+(pin?'<input id="pnl" class="pin" type="password" inputmode="numeric" maxlength="8" autocomplete="off">':'')+'<button class="btn" id="bib">افتح</button><button class="btn plain" id="bio2">دخول بكلمة السر</button>';document.body.appendChild(o);
let fails=0,until=0;const done=()=>{o.remove();res(true)},msg2=t=>{document.getElementById('bim').textContent=t};
const run=async()=>{if(pin){const n=Date.now();if(n<until){msg2('استنى '+Math.ceil((until-n)/1000)+' ثانية');return}const inp=document.getElementById('pnl');if(await pinCheck(pinNorm(inp.value)))return done();fails++;inp.value='';if(fails>=5){until=Date.now()+30000;fails=0;msg2('محاولات كتير. استنى ٣٠ ثانية')}else msg2('الرقم غلط ('+fails+'/5)');return}
BIO_BUSY=true;const ok=await bioVerify();BIO_BUSY=false;if(ok)done();else msg2('ما اتأكدتش. جرّب تاني.')};
document.getElementById('bib').onclick=run;document.getElementById('bio2').onclick=()=>{if(confirm('ده هيخرجك من الحساب بالكامل، وهتحتاج تكتب الإيميل وكلمة السر تاني. تكمل؟'))doLogout(1)};
if(pin){const i=document.getElementById('pnl');i.onkeydown=e=>{if(e.key=='Enter')run()};i.focus()}else setTimeout(run,300)})}
async function bioBoot(){if(!lockOn()||BIO_OK||!AU.get())return;await bioGate();BIO_OK=true}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')BIO_T=Date.now();else if(lockOn()&&BIO_OK&&!BIO_BUSY&&BIO_T&&Date.now()-BIO_T>60000&&!document.getElementById('biolk')){BIO_OK=false;bioGate().then(()=>{BIO_OK=true})}});
function acctMenu(){const a=AU.get()||{},o=document.createElement('div');o.className='sheet-wrap';
o.innerHTML=`<div class="sheet"><div class="sheet-h">الحساب<br><b style="color:var(--label);font-size:15px">${esc(a.email||'')}</b>${(P&&P.battalions&&P.battalions.name)?'<br>'+esc(P.battalions.name):''}</div>
<div class="sheet-list" style="border-radius:14px;margin-bottom:8px"><button id="am1">فتح بالبصمة / Face ID<span class="rv">${bioOn()?'مفعّل':'مقفول'}</span></button><button id="am4">قفل برقم سري<span class="rv">${pinOn()?'مفعّل':'مقفول'}</span></button></div>
<div class="sheet-list" style="border-radius:14px;margin-bottom:8px"><button id="am5" class="on">قفل سُفرة</button></div>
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
  S.gas=ri(300,900);S.misc=ri(0,300);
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

