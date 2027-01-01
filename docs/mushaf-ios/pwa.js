/* Browser-only shell; no changes to supplied Qur'an data or reading engine. */
(()=>{
 const CACHE='mushaf-abi-amr-2.29.10-pwa-v1';const scope=new URL('./',location.href);
 let state='';let busy=false;
 const note='نسخة ويب للآيفون والآيباد: القراءة والبحث والنصوص المرفقة تعمل عبر المتصفح. بعض وظائف أندرويد، ومنها حزمة مصحف المدينة والتلاوة المحمّلة والتذكيرات والإملاء الصوتي، غير متاحة في هذه النسخة.';
 const ensure=async()=>{if(!('serviceWorker'in navigator))throw Error('المتصفح لا يدعم الحفظ دون اتصال');await navigator.serviceWorker.ready;return caches.open(CACHE)};
 if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{state='تعذر تهيئة القراءة دون اتصال';});
 const setText=t=>{state=t;let el=document.getElementById('pwaOfflineStatus');if(el)el.textContent=t};
 async function saveAll(){
  if(busy)return;busy=true;setText('جارٍ تهيئة التنزيل…');
  try{
   const cache=await ensure(),r=await fetch(new URL('pwa-assets.json',scope));if(!r.ok)throw Error('تعذر قراءة قائمة الملفات');
   const f=await r.json(),keys=Object.keys(f);let done=0;
   for(let i=0;i<keys.length;i+=3) {
    await Promise.all(keys.slice(i,i+3).map(async k=>{const url=new URL(k,scope).href;if(!await cache.match(url)){const res=await fetch(url);if(!res.ok)throw Error('تعذر تنزيل '+k);await cache.put(url,res);}done++;setText('جارٍ الحفظ: '+Math.round(done/keys.length*100)+'٪ ('+done+' / '+keys.length+')');}));
   }
   setText('اكتمل حفظ المحتوى دون إنترنت. قد يحذف النظام الملفات عند نقص المساحة.');
  }catch(e){setText('توقف الحفظ. تأكد من الاتصال والمساحة ثم أعد المحاولة؛ المحفوظ سابقًا يبقى محفوظًا. '+e.message);}finally{busy=false;}
 }
 function addControls(){
  const body=document.getElementById('sheetBody');if(!body||body.querySelector('#pwaOfflineControls'))return;
  const box=document.createElement('section');box.id='pwaOfflineControls';box.className='aboutCard';
  const title=document.createElement('h3');title.textContent='الآيفون والقراءة دون اتصال';box.append(title);
  const about=document.createElement('p');about.textContent=note;box.append(about);
  const help=document.createElement('p');help.textContent='في سفاري: مشاركة ← إضافة إلى الشاشة الرئيسية. يحفظ المتصفح الصفحات التي فُتحت تلقائيًا عند اتصال الإنترنت. ولحفظ جميع الملفات (نحو 325 ميغابايت قبل الضغط)، اضغط الزر التالي واترك الشاشة مفتوحة حتى يكتمل.';box.append(help);
  const btn=document.createElement('button');btn.className='action';btn.textContent='حفظ المحتوى الكامل دون إنترنت';btn.onclick=saveAll;box.append(btn);
  const status=document.createElement('p');status.id='pwaOfflineStatus';status.setAttribute('role','status');status.textContent=state;box.append(status);body.append(box);
 }
 const old=window.renderSheet;if(typeof old==='function'){window.renderSheet=function(){old.apply(this,arguments);if(typeof sheet!=='undefined'&&['settings','aboutMushaf'].includes(sheet))addControls();};}
 if(typeof window.exitApp==='function'){window.exitApp=function(){safePut('last',page);hideExitDialog();toastMsg('للخروج، استخدم الشاشة الرئيسية أو أغلق نافذة المتصفح.');};}
})();
