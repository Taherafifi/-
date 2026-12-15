/* ===== تحديث نسخة التطبيق (أندرويد) =====
   بيشتغل جوه التطبيق بس. على الويب مبيعملش حاجة خالص.
   القاعدة: مفيش رد = مفيش شريط. النت قطع أو السيرفر سكت، التطبيق بيفضل شغال زي ما هو. */
(function(){
var SB='https://rooooavlrrlveuznoxul.supabase.co';
var KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJvb29vYXZscnJsdmV1em5veHVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM0Mzg3NjIsImV4cCI6MjEwOTAxNDc2Mn0.-5Bs8gOGcnAZXYHCzl7THEjUs28GKreBWkMuXTjORWI';
var CUR_V=String(window.APP_V||'').trim();
var CUR_VC=parseInt(window.APP_VC||'0',10)||0;

function isApp(){try{return !!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())}catch(e){return false}}
/* الشريط مبيظهرش على شاشة الدخول: لو مفيش جلسة، منسألش أصلاً */
function signedIn(){try{var a=JSON.parse(localStorage.getItem('mess_auth'));return !!(a&&a.access_token)}catch(e){return false}}
function skipped(v){try{return sessionStorage.getItem('updSkip')===String(v)}catch(e){return false}}

function parts(v){return String(v||'').split(/[^0-9]+/).filter(function(x){return x!==''}).map(Number)}
function isNewer(a,b){
 var x=parts(a),y=parts(b),n=Math.max(x.length,y.length);
 for(var i=0;i<n;i++){var p=x[i]||0,q=y[i]||0;if(p!==q)return p>q}
 return false;
}

function el(tag,style,text){var e=document.createElement(tag);if(style)e.setAttribute('style',style);if(text!=null)e.textContent=text;return e}

function oneLine(code){
 var c=String(code||'');
 if(/HASH_MISMATCH/.test(c))return 'الملف اللي نزل مش مطابق للنسخة اللي على السيرفر، اتمسح ومش هيتثبت. جرّب تاني.';
 if(/CERT_MISMATCH/.test(c))return 'الملف اللي نزل متوقّع من جهة تانية، اتمسح ومش هيتثبت.';
 if(/APK_UNREADABLE|TOO_SMALL|TOO_BIG/.test(c))return 'الملف اللي نزل بايظ، اتمسح ومش هيتثبت. جرّب تاني.';
 if(/NO_PLUGIN/.test(c))return 'التحديث التلقائي مش متاح في النسخة دي. نزّل النسخة الجديدة من اللينك اللي وصلك.';
 if(/HTTP_|NETWORK|IOException|UnknownHost|SocketTimeout/.test(c))return 'النت قطع أثناء التنزيل. جرّب تاني لما النت يرجع.';
 return 'التحديث ما كمّلش. التطبيق شغال عادي على النسخة الحالية.';
}

function start(btn,msg,info){
 var old=btn.textContent;
 btn.disabled=true;btn.textContent='بينزّل…';
 msg.style.display='';msg.textContent='بننزّل النسخة الجديدة ونتأكد إنها سليمة قبل التثبيت…';
 var P=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.ApkUpdater;
 if(!P){btn.disabled=false;btn.textContent=old;msg.textContent=oneLine('NO_PLUGIN');return}
 P.downloadAndInstall({url:info.url,sha256:info.sha256,fileName:'sufra-'+(info.version||'new')+'.apk'}).then(function(){
  btn.textContent='تم';
  msg.textContent='فتحنا شاشة التثبيت. اضغط «تثبيت» وهتشتغل النسخة الجديدة.';
 }).catch(function(e){
  btn.disabled=false;btn.textContent=old;
  msg.textContent=oneLine((e&&(e.code||e.message))||'');
 });
}

function show(info){
 var main=document.querySelector('main');if(!main)return;
 if(document.getElementById('updStrip'))return;
 var box=el('div','margin:10px 12px 2px;background:var(--card,#fff);border:.5px solid var(--sep,rgba(74,20,32,.16));border-radius:16px;padding:12px 14px;direction:rtl;text-align:right;box-sizing:border-box');
 box.id='updStrip';
 box.appendChild(el('div','font-size:14px;font-weight:600;color:var(--label,#1F1418)','في نسخة أحدث من سُفرة ('+info.version+')'));
 box.appendChild(el('div','font-size:12px;line-height:18px;color:var(--label2,rgba(74,20,32,.6));margin-top:4px','التنزيل بيحصل جوه التطبيق. أندرويد هيفتح شاشة تأكيد التثبيت، اضغط «تثبيت». أول مرة ممكن يسألك تسمح لسُفرة إنها تثبّت تطبيقات.'));
 var row=el('div','display:flex;gap:8px;margin-top:10px;flex-wrap:wrap');
 var go=el('button','flex:1;min-width:140px;background:var(--burg,#4A1420);color:#fff;border:0;border-radius:12px;padding:11px 14px;font-size:14px;font-weight:600;font-family:inherit','نزّل وثبّت');
 var later=el('button','background:transparent;color:var(--label2,rgba(74,20,32,.6));border:.5px solid var(--sep,rgba(74,20,32,.16));border-radius:12px;padding:11px 14px;font-size:13px;font-family:inherit','بعدين');
 row.appendChild(go);row.appendChild(later);
 var msg=el('div','font-size:12px;line-height:18px;margin-top:8px;color:var(--label2,rgba(74,20,32,.6));display:none');
 box.appendChild(row);box.appendChild(msg);
 var app=document.getElementById('app');
 main.insertBefore(box,app||null);
 later.onclick=function(){try{box.remove()}catch(e){};try{sessionStorage.setItem('updSkip',String(info.version))}catch(e){}};
 go.onclick=function(){start(go,msg,info)};
}

function check(){
 if(!isApp()||!CUR_V)return;
 try{console.log('APP_ORIGIN='+location.origin+' APP_V='+CUR_V+' APP_VC='+CUR_VC)}catch(e){}
 if(!signedIn())return;
 if(document.getElementById('updStrip'))return;
 var ac=null,to=null;
 try{ac=new AbortController();to=setTimeout(function(){try{ac.abort()}catch(e){}},6000)}catch(e){ac=null}
 var p;
 try{
  p=fetch(SB+'/rest/v1/rpc/app_latest',{method:'POST',cache:'no-store',signal:ac?ac.signal:undefined,
   headers:{apikey:KEY,'Content-Type':'application/json',Authorization:'Bearer '+KEY},
   body:JSON.stringify({p_platform:'android'})});
 }catch(e){return}
 p.then(function(r){return r.ok?r.json():null}).then(function(j){
  if(to)clearTimeout(to);
  if(!j||!j.version||!j.url||!j.sha256)return;
  if(!isNewer(j.version,CUR_V))return;
  if(skipped(j.version))return;
  if(CUR_VC&&j.version_code&&Number(j.version_code)<=CUR_VC)return;
  show(j);
 }).catch(function(){if(to)clearTimeout(to)});
}

/* مش بنستعجل الإقلاع: الفحص بعد ما الشاشة تظهر */
function init(){setTimeout(check,2500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
