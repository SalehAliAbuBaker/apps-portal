'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const published=JSON.parse($('#published').textContent);
const fallbackIcon='../assets/images/portal-icon.webp';
let wa='https://wa.me/'+published.wa;
let apps=published.apps.slice();
const categories={faith:'إسلامية',work:'إدارية',tools:'أدوات'};
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
function node(tag, cls, value) {
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(value)n.textContent=value;
 return n;
}
function normalize(s=''){
 return s.toLowerCase().normalize('NFKD').replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^a-z0-9\u0621-\u064a]/g,'');
}
const theme=$('#theme');
function updateTheme(){
 const night=document.documentElement.dataset.theme==='night';
 theme.innerHTML=icon(night?'sun':'moon');
 theme.title=night?'الوضع الفاتح':'الوضع الداكن';
 theme.setAttribute('aria-label',theme.title);
 $('meta[name="theme-color"]').content=night?'#0d2925':'#ffffff';
}
theme.onclick=()=>{
 const next=document.documentElement.dataset.theme==='night'?'day':'night';
 document.documentElement.dataset.theme=next;
 try{localStorage.setItem('appearance',next)}catch{}
 updateTheme();
};
updateTheme();
const menu=$('#main-menu'), burger=$('#hamburger');
function setMenu(open){
 menu.classList.toggle('open',open);
 burger.setAttribute('aria-expanded',String(open));
 burger.setAttribute('aria-label',open?'إغلاق القائمة':'عرض القائمة');
 burger.innerHTML=icon(open?'close':'menu');
}
burger.onclick=()=>setMenu(!menu.classList.contains('open'));
document.addEventListener('click',e=>{
 if(menu.classList.contains('open')&&!e.composedPath().includes(burger))setMenu(false);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);burger.focus()}
});
const navLinks=$$('nav a[href^="#"]');
function activeSection(){
 let active=navLinks[0];
 for(const a of navLinks)if(!a.hidden&&$(a.hash)?.getBoundingClientRect().top <= innerHeight*.32)active=a;
 if (document.documentElement.scrollHeight - innerHeight - scrollY < 5) active=navLinks[navLinks.length-1];
 navLinks.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
}
let scheduled=false;
addEventListener('scroll',()=>{
 if(scheduled)return;
 scheduled=true;requestAnimationFrame(()=>{activeSection();scheduled=false});
},{passive:true});
addEventListener('resize',activeSection);
function heading(app,detail=false){
 const h=node('div','app-head');
 const img=node('img');
 img.width=img.height=88;img.alt='';
 if(!detail)img.loading='lazy';
 img.onerror=()=>{img.onerror=null;img.src=fallbackIcon};
 img.src=app.icon;
 const ti=node('div','app-title'),name=node(detail?'h2':'h3','',app.name);
 if(detail)name.id='sheet-name';
 ti.append(name,node('p','',app.title));
 h.append(img,ti);
 return h;
}
let filter='all', expanded=false;
const query=$('#query'),searchBox=$('#search-area'),find=$('#find'),more=$('#more'),catalog=$('#catalog');
function render(){
 const words=query.value.split(/\s+/).map(normalize).filter(Boolean);
 const rows=apps.filter(a=>{
  if(filter!=='all'&&filter!==a.group)return false;
  const content=normalize([a.name,a.title,a.text,...(a.features||[]),...a.aliases].join(' '));
  return words.every(word=>content.includes(word));
 });
 const limit=filter==='all'&&!words.length&&!expanded?9:Infinity;
 const cards=rows.slice(0,limit).map(a=>{
  const card=node('article','app-card');
  card.style.setProperty('--tone',a.tone);
  const base=node('div','card-base');
  const link=node('a','details-link','عن التطبيق');
  link.insertAdjacentHTML('beforeend',icon('plus'));
  link.href='#app/'+a.id;
  link.setAttribute('aria-label','عن تطبيق '+a.name);
  base.append(link);
  if(a.release?.download){
   const get=node('a','get-app','تحميل');
   get.href=a.release.download;
   get.setAttribute('aria-label','تحميل '+a.name);
   get.insertAdjacentHTML('afterbegin',icon('download'));
   if(a.release.kind==='external')get.onclick=()=>count(a,'download');
   base.append(get);
  }else base.append(node('span','kind',a.ios?'متاح للآيفون':'للتعرّف عليه'));

  const head=heading(a);
  if(a.release?.version)head.querySelector('.app-title').append(node('span','kind','الإصدار '+a.release.version));
  card.append(head,base);return card;
 });
 catalog.replaceChildren(...cards);
 $('#empty').hidden=rows.length!==0;
 $('#empty p').textContent=apps.length?'لم أجد تطبيقًا يطابق بحثك.':'لا توجد تطبيقات متاحة حاليًا.';
 $('#reset').hidden=!apps.length;
 $('#summary').textContent='عدد التطبيقات المطابقة '+rows.length;
 more.hidden=rows.length<=limit;
 activeSection();
}
function setFilter(group){
 filter=group;
 $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===group)));
 expanded=false;render();
}
$$('.filters button').forEach(b=>b.onclick=()=>setFilter(b.dataset.filter));
more.onclick=()=>{
 const previous=catalog.children.length;
 expanded=true;render();
 const next=catalog.children[previous];
 if(next){
  next.querySelector('a').focus({preventScroll:true});
  next.scrollIntoView({block:'nearest'});
 }
};
function toggleSearch(open){
 searchBox.hidden=!open;
 find.setAttribute('aria-expanded',String(open));
 if(open)query.focus({preventScroll:true});
 else {query.value='';find.focus({preventScroll:true});render()}
}
find.onclick=()=>toggleSearch(searchBox.hidden);
$('#end-search').onclick=()=>toggleSearch(false);
query.oninput=render;
query.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();toggleSearch(false)}};
$('#reset').onclick=()=>{query.value='';setFilter('all');if(!searchBox.hidden)query.focus()};
const dialog=$('#sheet'),content=$('#content'),notify=$('#notify');
let previousFocus=null,selected=null;
function appLink(label,href,symbol,outline=false){
 const link=node('a','button'+(outline?' outline':''),label);
 link.insertAdjacentHTML('afterbegin',icon(symbol));
 link.href=href;link.target='_blank';link.rel='noopener noreferrer';
 return link;
}
function count(app,type){ /* GitHub records release downloads independently. */ }
function marsadWatchGuide(ar=true){
 const make=(tag,text='',cls='')=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
 const t=(a,b)=>ar?a:b;
 const ext=(url,label,cls)=>{const a=make('a',label,cls);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
 const detail=make('details','','mushaf-ios-guide marsad-watch-guide');detail.style.margin='12px 0';
 detail.append(make('summary',t('مرصد للساعة الذكية Galaxy Watch8 — اضغط هنا','Marsad for Galaxy Watch8 — installation and download')));
 const inner=make('div','','mushaf-ios-content');
 inner.append(make('p',t('تطبيق الساعة 1.0.7 ووجه الساعة 1.0.8 (Wear OS 6). حزمة مستقلة عن مرصد الهاتف، تشمل ثيمين، العقارب الغروبية والزوالية، أربع خانات معلومات والعداد والتاريخين.','Watch app 1.0.7 and watch face 1.0.8 (Wear OS 6). Separate from the phone app, with two themes, sunset/civil analog clocks, four complications, countdown and both calendars.')));
 inner.append(ext("https://github.com/SalehAliAbuBaker/apps-portal/releases/download/app-marsad-watch-1.0.7-face-1.0.8/Marsad-Watch-Update-1.0.7-Face-1.0.8.zip",t('تحميل حزمة الساعة (ZIP) · 3.27 MiB','Download watch bundle (ZIP) · 3.27 MiB'),'button green'));
 inner.append(make('h3',t('طريقة التثبيت من كمبيوتر Windows','Install using a Windows computer')));
 const steps=make('ol');
 for(const [a,b] of [
 ['حمّل الحزمة وفك الضغط عنها، وثبّت أدوات Android SDK Platform-Tools على الكمبيوتر.','Download and extract the bundle, and install Android SDK Platform-Tools on your PC.'],
 ['اربط الساعة والكمبيوتر بالشبكة نفسها، وفعّل خيارات المطوّر والتصحيح اللاسلكي في الساعة.','Connect the watch and PC to the same Wi-Fi, then enable developer options and wireless debugging on the watch.'],
 ['عند الاقتران الأول، افتح CMD في مجلد platform-tools، واستخدم adb pair IP:PORT مع المنفذ والرمز اللذين تعرضهما الساعة في «اقتران جهاز جديد». ثم استخدم adb connect IP:PORT بعنوان الاتصال الظاهر في شاشة التصحيح اللاسلكي (منفذ مختلف).','For first-time pairing, open CMD in platform-tools and use adb pair IP:PORT with the watch’s pairing address and code. Then use adb connect IP:PORT with the separate connection port shown in Wireless debugging.'],
 ['شغّل Update-Marsad-Watch-1.0.7.cmd من الحزمة، وأكّد بـ Y. بعد التثبيت خصّص وجه مرصد والخانات حسب اختيارك. أوقف التصحيح اللاسلكي عند الانتهاء.','Run Update-Marsad-Watch-1.0.7.cmd, confirm with Y, then customize the Marsad face and its complications. Disable wireless debugging when finished.']
 ])steps.append(make('li',t(a,b)));
 inner.append(steps);
 const refs=make('p');refs.append(ext('https://developer.android.com/tools/releases/platform-tools',t('تحميل أدوات ADB الرسمية','Official ADB tools'),''),document.createTextNode(' · '),ext('https://developer.android.com/training/wearables/get-started/debug-wifi',t('شرح الاقتران الرسمي','Official pairing guide'),''));inner.append(refs);
 inner.append(make('p',t('تنبيه: لا تحاول تثبيت ملفات الساعة على الهاتف. النسخة مخصصة للساعة المتوافقة، وتُثبّت كتحديث دون حذف السابق.','This bundle is for the compatible watch, not for the phone. Install updates over the existing watch app; do not uninstall it.'),'quiet'));
 const view=ext("https://github.com/SalehAliAbuBaker/apps-portal/releases/download/app-marsad-watch-1.0.7-face-1.0.8/Marsad-WatchFace-Themes-1.0.8.png",'','');view.style.display='block';const img=make('img');img.alt=t('معاينة ثيمي وجه مرصد','Preview of both Marsad watch-face themes');img.loading='lazy';img.decoding='async';img.width=930;img.height=450;img.style.cssText='display:block;width:100%;height:auto;border-radius:12px;margin-top:8px';img.src="https://github.com/SalehAliAbuBaker/apps-portal/releases/download/app-marsad-watch-1.0.7-face-1.0.8/Marsad-WatchFace-Themes-1.0.8.png";view.append(img);inner.append(view);
 detail.append(inner);return detail;
}
function showApp(app){
 notify.textContent='';
 if(selected?.id!==app.id)count(app,'visit');
 selected=app;
 content.replaceChildren(heading(app,true));

 if(app.features?.length){
  const list=node('ul');
  list.append(...app.features.map(f=>node('li','',f)));
  content.append(list);
 }
 const release=app.release;
 const notes=window.portalReleaseNotes?.[app.ref]?.[release?.version]?.ar;
 if(release?.version){
  const news=node('section','release-notes');
  news.append(node('h3','','ما الجديد؟'));
  if(notes?.length){const list=node('ul');list.append(...notes.map(n=>node('li','',n)));news.append(list);}
  else {const actual=String(app.text||'').match(/ما الجديد[؟?]\s*([^\n]+)/u)?.[1]?.trim();news.append(node('p','',actual||'لم تُضف ملاحظات لهذا الإصدار بعد.'));}
  content.append(news);
 }
 const actions=node('div','dialog-actions');
 const mushafDownloads=app.ref==='mushaf'?node('div','mushaf-downloads'):null;
 if(mushafDownloads){actions.classList.add('mushaf-dialog-actions');actions.append(mushafDownloads);}
 const downloadActions=mushafDownloads||actions;
 const fileVersion={'marsad-0.1.36-182f0ed1-c835-4be8-8186-b13ebd0b8205.apk':'0.1.63','sharafaldhrary-2.0.4-e429d321-7eb7-43f9-8228-c5ba14223240.apk':'2.0.4'}[release?.download?.split('/').pop()];
 if(fileVersion&&fileVersion!==release.version)content.append(node('p','','إصدار ملف أندرويد '+fileVersion+' يختلف عن رقم الإصدار في الفهرس.'));
 if(app.ref==='calculator'&&release?.version==='0.1.10')content.append(node('p','','قد يختلف توقيع هذه النسخة عن نسختك المثبتة. احتفظ ببياناتك ولا تحذف تطبيقك الحالي لتثبيت التحديث.'));
 if(release?.download){
  const download=appLink('تحميل التطبيق',release.download,'download');
  download.classList.add('download-link');if(release.kind==='external')download.addEventListener('click',()=>count(app,'download'));
  else download.removeAttribute('target');
  downloadActions.append(download);
  const info=[release.version?'الإصدار '+release.version:'',release.size].filter(Boolean);
  if(info.length)content.firstElementChild.after(node('p','release',info.join(' · ')));
 }
 const refPacks={"hadramiyyah":"https://github.com/SalehAliAbuBaker/fiqh-reading-originals/releases/download/originals-2026-12-29/Hadramiyyah-Originals-Private-Offline.zip","zubad":"https://github.com/SalehAliAbuBaker/fiqh-reading-originals/releases/download/originals-2026-12-29/Zubad-Originals-Private-Offline.zip"};
 const refPack=refPacks[app.ref];if(refPack)actions.append(appLink('تحميل حزمة الأصول',refPack,'download',true));
 if(app.ios&&app.ref!=='mushaf')actions.append(appLink('للآيفون والآيباد',app.ios,'download',true));
 const question='السلام عليكم، لدي استفسار عن تطبيق '+app.name+'.';
 actions.append(appLink(release?.download?'استفسار':'استفسر عن التطبيق',wa+'?text='+encodeURIComponent(question),'whatsapp',!!release?.download));
 const copy=node('button','round');
 copy.title='نسخ رابط التطبيق';copy.setAttribute('aria-label',copy.title);copy.innerHTML=icon('copy');
 copy.onclick=async()=>{
  const shareURL=app.ref==='hadramiyyah'?'https://salehaliabubaker.github.io/apps-portal/h/':app.ref==='zubad'?'https://salehaliabubaker.github.io/apps-portal/z/':'https://salehaliabubaker.github.io/apps-portal/ar/#app/'+encodeURIComponent(app.ref||app.id);
  try{await navigator.clipboard.writeText(shareURL);notify.textContent='نُسخ رابط التطبيق؛ يمكنك مشاركته.'}
  catch{notify.textContent=shareURL;notify.dir='auto'}
 };
 actions.append(copy);
 const top=content.querySelector('.release')||content.firstElementChild;
 top.after(actions);
 let last=actions;
 if(app.ref==='marsad'){const guide=marsadWatchGuide(true);actions.after(guide);last=guide;}

 if(app.ref==='mushaf'){
  const guide=node('details','mushaf-ios-guide');
  const summary=node('summary','','لتثبيت التطبيق على الآيفون، اضغط هنا');
  const inner=node('div','mushaf-ios-content');
  if(app.ios)inner.append(appLink('فتح التطبيق على الآيفون والآيباد',app.ios,'download'));else inner.append(appLink('معلومات نقل نسخة الآيفون','./mushaf/','download'));
  inner.append(node('p','','افتح الرابط في Safari، ثم اضغط «مشاركة» ← «إضافة إلى الشاشة الرئيسية» ← «إضافة».'));
  inner.append(node('p','','للقراءة دون إنترنت: من إعدادات المصحف اختر «حفظ المحتوى الكامل دون إنترنت».'));
  guide.append(summary,inner);actions.after(guide);last=guide;
 }
 if(release?.original&&release.original!==release.download){
  const backup=node('a','backup-link','رابط تحميل بديل');
  backup.href=release.original;
  backup.onclick=()=>count(app,'download');
  actions.after(backup);last=backup;
 }
 if(app.text&&app.text!==app.title)last.after(node('p','description',app.text));
 if(app.shots){
  const gallery=node('details'),summary=node('summary','','صور من داخل التطبيق ('+app.shots+')');
  gallery.append(summary);
  gallery.addEventListener('toggle',()=>{
   if(!gallery.open||gallery.children.length>1)return;
   const list=node('div','preview-list');
   for(let i=0;i<app.shots;i++){
    const a=node('a'),img=node('img');
    a.href=app.photos[i];
    a.target='_blank';a.rel='noopener noreferrer';img.alt='صورة '+(i+1)+' من '+app.name;
    img.loading='lazy';img.src=a.href;
    a.append(img);list.append(a);
   }
   gallery.append(list);
  });
  last.after(gallery);
 }
 if(app.id==='mushaf'){
  const links=node('div','extra-links');
  for(const [label,path] of [['صفحة المصحف',''],['الخصوصية','privacy/'],['بنود الاستخدام','terms/']]){
   const a=node('a','',label);a.href='./mushaf/'+path;links.append(a);
  }
  content.append(links);
 }
 if(!dialog.open){
  if(typeof dialog.showModal==='function')dialog.showModal();
  else dialog.setAttribute('open','');
 }
 document.title=app.name+' | تطبيقاتي';
 dialog.scrollTop=0;
}
function route(){
 const key=location.hash.slice(5);
 const app=location.hash.startsWith('#app/')?apps.find(x=>x.id===key||x.ref===key||x.aliases.includes(key)):apps.find(x=>x.id===location.hash.slice(1)||x.ref===location.hash.slice(1));
 if(app){
  if(!dialog.open)previousFocus=document.activeElement;
  const currentScroll=dialog.scrollTop;const keep=selected?.id===app.id;
  showApp(app);if(keep)dialog.scrollTop=currentScroll;
 }else if(dialog.open){
  if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');
  selected=null;document.title=$('#hero-name').textContent+' | تطبيقاتي';
  if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#app/"]');
 if(!a||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.button!==0)return;
 e.preventDefault();
 history.pushState({detail:true},'',a.hash);route();
});
function exitDialog(){
 if(history.state?.detail)history.back();
 else{
  history.replaceState(null,'','#apps');route();
  $('#apps').scrollIntoView();
 }
}
$('#dismiss').onclick=exitDialog;
dialog.addEventListener('cancel',e=>{e.preventDefault();exitDialog()});
dialog.addEventListener('click',e=>{if(e.target===dialog)exitDialog()});
addEventListener('popstate',route);
addEventListener('hashchange',()=>{if(!selected||location.hash!=='#app/'+selected.id)route()});
render();route();


let running=false,lastRefresh=0,lastProfile='';
function renderProfile(p){
 if(!p||lastProfile===JSON.stringify(p))return;
 const direction=/^[^a-zA-Z]*[\u0600-\u06ff]/.test(p.name)?'rtl':'ltr';
 for(const el of $$('#hero-name,#about-title')){el.textContent=p.name;el.dir=direction}
 if(!selected)document.title=p.name+' | تطبيقاتي';
 $('header .brand').setAttribute('aria-label',p.name+'، الرئيسية');
 $('footer .brand').setAttribute('aria-label',p.name+'، العودة للرئيسية');
 $('meta[name=description]').content=p.intro.replaceAll('\n',' ');
 $('.place bdi').textContent=p.location;
 const intro=$('.hero-text p');intro.replaceChildren();
 p.intro.split('\n').forEach((line,i)=>{
  if(i)intro.append(node('br','wide'),' ');
  intro.append(line);
 });
 $$('.bio p').forEach(el=>el.remove());
 for(const part of p.bio.split(/\n\s*\n/)){
  const el=node('p');
  for(const text of part.split(/(«[^»]+»)/)){
   const app=text[0]==='«'&&apps.find(a=>normalize(a.name)===normalize(text.slice(1,-1)));
   if(app){const link=node('a','',text);link.href='#app/'+app.id;el.append(link)}
   else el.append(text);
  }
  $('.bio').append(el);
 }
 $('#community').hidden=$('nav a[href="#community"]').hidden=!p.showCommunity;
 $('#community-title').textContent=p.communityTitle;
 $('.story p').textContent=p.community;
 $('#contact p').textContent=p.contact;
 $('.programs').replaceChildren(...p.programs.map((entry,index)=>{
  const row=node('details'),title=node('summary');
  row.setAttribute('name','program');row.open=index===0;
  const symbol=['heart','med','water','grid'].includes(entry.icon)?entry.icon:'heart';
  title.innerHTML=icon(symbol);
  title.append(entry.name);
  title.insertAdjacentHTML('beforeend',icon('plus'));
  title.lastElementChild.classList.add('plus');
  row.append(title,node('p','',entry.body));
  return row;
 }));
 wa='https://wa.me/'+p.whatsapp;
 $('.contact-links .button').href=wa;
 $('.contact-links .mail').href='mailto:'+p.email;
 $('.contact-links .mail bdi').textContent=p.email;
 $('.bottom small').replaceChildren('حقوق تطوير التطبيقات © ',node('bdi','',new Date().getFullYear()+' '+p.name),node('br'),p.rights);
 lastProfile=JSON.stringify(p);
}
async function read(url,ms){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),ms);
 try{
  const result=await fetch(url,{credentials:'omit',cache:'no-store',signal:controller.signal});
  if(!result.ok)throw Error('offline');
  return await result.json();
 }finally{clearTimeout(timer)}
}
catalog.dataset.source='github';
$('#refresh-warning').hidden=true;

read('./profile.json',5000).then(p=>{
 const fields=['name','intro','location','bio','communityTitle','community','contact','email','rights','whatsapp'];
 if(!fields.every(k=>typeof p[k]==='string')||!/^\d{7,15}$/.test(p.whatsapp)||
    !Array.isArray(p.programs)||!p.programs.every(x=>x&&typeof x.name==='string'&&typeof x.body==='string'))return;
 renderProfile(p);
}).catch(()=>{}); // The initial HTML also works offline.
