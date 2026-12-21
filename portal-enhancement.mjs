import fs from 'node:fs';
import path from 'node:path';
function patchPage(html,kind,releaseUrl){
 const base="https://salehaliabubaker.github.io/apps-portal/download/?id=";
 if(kind==="home"){
  const old="link.href=safe(a.download);link.addEventListener('click',()=>event(a,'download'));";
  if(!html.includes(old))throw Error("Home pattern not found");
  html=html.replace(old,"card.dataset.category=a.category||'';card.dataset.date=a.date||'';link.href='"+base+"'+encodeURIComponent(a.id)+'&src=site';");
 }else if(kind==="app"){
  const old="l.href=safe(url);if(url===a.download)l.onclick=()=>event(a,'download');";
  if(!html.includes(old))throw Error("Detail pattern not found");
  html=html.replace(old,"l.href=cls==='button green'?'"+base+"'+encodeURIComponent(a.id)+'&src=site':safe(url);");
 }else{
  const old='href="'+releaseUrl+'"';
  if(!html.includes(old))throw Error("Mushaf URL not found");
  html=html.replaceAll(old,'href="'+base+'mushaf&src=site"');
  html=html.replace(/document\.querySelectorAll\('a\.direct-download'\)\.forEach\(a=>\{a\.addEventListener\('click',\(\)=>send\('download'\)\);a\.addEventListener\('auxclick',e=>\{if\(e\.button===1\)send\('download'\);\}\);\}\);/g,"");
  if(/send\('download'\)/.test(html))throw Error("Duplicate event remains");
 }
 const prefix=kind==="home"?"../":"../../";
 return html.replace('</head>','<link rel="stylesheet" href="'+prefix+'assets/store.css"></head>').replace("</body>",'<script defer src="'+prefix+'assets/portal-sharing.js"></script><script defer src="'+prefix+'assets/store.js"></script></body>');
}
function downloadPage(releaseUrl,version){
 const esc=s=>String(s).replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;");
 return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><meta name="referrer" content="strict-origin-when-cross-origin"><title>تحميل التطبيق | تطبيقاتي</title><link rel="stylesheet" href="../assets/style.css"><link rel="icon" href="../assets/images/portal-icon.webp" type="image/webp"></head><body data-fallback-url="${esc(releaseUrl)}" data-fallback-version="${esc(version)}"><main class="wrap section" style="max-width:40rem;text-align:center"><img src="../assets/images/portal-logo.webp" alt="تطبيقاتي" width="160" style="height:auto;margin:auto"><h1 id="app-name">تحميل التطبيق</h1><p id="download-status" role="status">جارٍ تجهيز رابط التحميل…</p><button type="button" class="button green" id="download-now" hidden>تحميل الآن</button><p><a id="download-fallback" hidden class="button outline"></a></p><noscript>يرجى تفعيل JavaScript لتحميل التطبيق. Enable JavaScript to download.</noscript><p><a id="back" href="../ar/">جميع التطبيقات</a></p></main><script src="../assets/download.js" defer></script></body></html>`;
}
function sharing(){
 const ar=document.documentElement.lang==="ar", base="https://salehaliabubaker.github.io/apps-portal/download/";
 const label=(a,b)=>ar?a:b;
 const enhance=()=>{
  document.querySelectorAll("a[href]").forEach(a=>{
   let u;try{u=new URL(a.href)}catch{return}
   if(u.origin+u.pathname!==base||!u.searchParams.get("id")||a.dataset.shareReady)return;
   a.dataset.shareReady="1";
   const group=document.createElement("span");group.className="actions";group.style.cssText="display:inline-flex;flex-wrap:wrap;gap:6px;align-items:center";
   const copy=document.createElement("button");copy.type="button";copy.className="button outline";copy.textContent=label("نسخ رابط التحميل","Copy download link");
   const status=document.createElement("span");status.setAttribute("role","status");status.className="quiet";
   copy.onclick=async()=>{try{const share=new URL(u);share.searchParams.set('src','copy');await navigator.clipboard.writeText(share.href);status.textContent=label("تم النسخ","Copied")}catch{window.prompt(label("انسخ رابط التحميل","Copy download link"),u.href)}};
   const wa=document.createElement("a");wa.className="button outline";wa.textContent=label("واتساب","WhatsApp");const waUrl=new URL(u);waUrl.searchParams.set('src','whatsapp');wa.href="https://wa.me/?text="+encodeURIComponent(waUrl.href);wa.target="_blank";wa.rel="noopener noreferrer";
   group.append(copy,wa,status);a.after(group);
  });
  const grid=document.querySelector(".apps-grid");
  if(!grid)return;
  let input=document.getElementById("portal-app-search");
  if(!input){
   const row=document.createElement("div");row.style.cssText="margin:0 0 1rem;display:flex;gap:.75rem;flex-wrap:wrap;align-items:center";
   input=document.createElement("input");input.id="portal-app-search";input.type="search";input.placeholder=label("ابحث عن تطبيق…","Search apps…");input.setAttribute("aria-label",input.placeholder);input.style.cssText="font:inherit;padding:12px 16px;border:1px solid #9ab5a8;border-radius:12px;width:min(100%,26rem);background:#fff;color:#073f32";
   row.append(input);grid.before(row);input.addEventListener("input",filter);
  }
  function filter(){const norm=s=>s.normalize("NFKD").replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").toLowerCase().trim();const q=norm(input.value);grid.querySelectorAll(".app-card").forEach(card=>{const hide=!norm(card.textContent).includes(q);card.style.display=hide?"none":"";});}
  filter();
 };
 let pending=false;
 const observer=new MutationObserver(()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;enhance()})});
 enhance();observer.observe(document.body,{childList:true,subtree:true});
}
function downloadClient(){
 const api="https://apps-portal-api.saleh0129.workers.dev", id=new URLSearchParams(location.search).get("id");
 const status=document.getElementById("download-status"), button=document.getElementById("download-now"), title=document.getElementById("app-name");
 const ar=new URLSearchParams(location.search).get("lang")!=="en";const t=(a,b)=>ar?a:b;
 if(!ar){document.documentElement.lang="en";document.documentElement.dir="ltr";document.getElementById("back").textContent="All apps";document.getElementById("back").href="../en/";title.textContent="App download";button.textContent="Download now";}
 const safe=value=>{try{const u=new URL(value);if(u.protocol!=="https:"||u.username||u.password||u.origin+u.pathname===location.origin+location.pathname)return "";return u.href;}catch{return ""}};
 const fail=()=>{status.textContent=t("تعذر العثور على رابط تحميل متاح. ارجع إلى التطبيقات أو أعد المحاولة.","No available download link. Return to apps or try again.");};
 if(!id||!/^[a-z0-9][a-z0-9_-]{0,39}$/.test(id)){fail();return}
 let app,started=false,server=false;const source=new URLSearchParams(location.search).get('src')||'direct';
 const go=async()=>{
  if(started||!app)return;started=true;button.disabled=true;
  status.textContent=t("جارٍ تحويلك إلى ملف التطبيق…","Redirecting to the app file…");
  if(server){location.replace(api+'/go?'+new URLSearchParams({id,src:source}));return;}
  try{await Promise.race([fetch(api+"/event",{method:"POST",headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify({app:id,version:app.version||"unknown",event:"download",source}),keepalive:true,credentials:"omit"}),new Promise(resolve=>setTimeout(resolve,1800))])}catch{}
  const fallback=document.getElementById("download-fallback");fallback.href=app.download;fallback.hidden=false;fallback.textContent=t("إذا لم يبدأ التحميل، اضغط هنا","If the download does not start, click here");
  location.replace(app.download);
 };
 const resolve=async()=>{
  let registry;
  try{const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),7000);try{const r=await fetch(api+"/apps",{cache:"no-store",credentials:"omit",signal:controller.signal});if(!r.ok)throw Error();registry=await r.json();if(!Array.isArray(registry.apps))throw Error();}finally{clearTimeout(timeout)}}catch{
   if(id==="mushaf"&&safe(document.body.dataset.fallbackUrl))app={name:"مصحف أبي عمرو",nameEn:"Mushaf Abi Amr",version:document.body.dataset.fallbackVersion,download:safe(document.body.dataset.fallbackUrl)};
   else{fail();return}
  }
  if(registry){server=registry.trackedDownload===true;const found=registry.apps.find(x=>x&&x.id===id&&x.visible!==false);if(found&&safe(found.download))app={...found,download:safe(found.download)};}
  if(!app){fail();return}
  title.textContent=(ar?app.name:app.nameEn||app.name)||t("تحميل التطبيق","App download");status.textContent=t("رابط التحميل جاهز.","Your download is ready.");button.hidden=false;button.onclick=go;
  const auto=()=>{if(document.visibilityState!=="visible"||document.prerendering||/bot|crawler|spider|preview|facebookexternalhit|whatsapp/i.test(navigator.userAgent))return;go()};
  if(document.visibilityState==="visible"&&!document.prerendering)auto();
  else {document.addEventListener("visibilitychange",auto);document.addEventListener("prerenderingchange",auto);}
 };
 resolve();
}

function enhanceStore(){
 const ar=document.documentElement.lang==='ar',t=(a,b)=>ar?a:b,grid=document.querySelector('.apps-grid');
 if(grid){
 const categoryNames={all:t('الكل','All'),religious:t('إسلامية','Islamic'),business:t('إدارية','Business'),tools:t('أدوات','Tools'),other:t('أخرى','Other')};
 const infer=id=>/mushaf|hadey|hadiya|sharaf|addur|diwan|dalil|mawlid|marsad|mar[s]?ad|mawaqit/.test(id)?'religious':/ratib|rifd|dawami|mutabi|masar|dawam/.test(id)?'business':/calculator|ansab/.test(id)?'tools':'other';
 const toolbar=document.createElement('div');toolbar.className='store-toolbar';
 const cats=document.createElement('select');cats.setAttribute('aria-label',t('تصنيف التطبيقات','App category'));for(const [v,n] of Object.entries(categoryNames)){const o=document.createElement('option');o.value=v;o.textContent=n;cats.append(o)}
 const sort=document.createElement('select');sort.setAttribute('aria-label',t('ترتيب التطبيقات','Sort apps'));for(const [v,n] of [['default',t('الترتيب المعتمد','Default order')],['latest',t('الأحدث تحديثًا','Recently updated')],['name',t('حسب الاسم','By name')]]){const o=document.createElement('option');o.value=v;o.textContent=n;sort.append(o)}
 const status=document.createElement('span');status.className='quiet';status.setAttribute('role','status');toolbar.append(cats,sort,status);grid.before(toolbar);
 const apply=()=>{const cards=[...grid.querySelectorAll('.app-card')];for(const [i,c] of cards.entries()){if(!c.dataset.originalOrder)c.dataset.originalOrder=String(i+1);const cat=c.dataset.category||infer(c.id);c.classList.toggle('store-filtered',cats.value!=='all'&&cat!==cats.value);let tag=c.querySelector('.store-category');if(!tag){tag=document.createElement('span');tag.className='store-category';c.querySelector('h3')?.after(tag)}tag.textContent=categoryNames[cat]||categoryNames.other}
 const sorted=[...cards].sort((a,b)=>sort.value==='latest'?String(b.dataset.date||'').localeCompare(String(a.dataset.date||''))||Number(a.dataset.originalOrder)-Number(b.dataset.originalOrder):sort.value==='name'?String(a.querySelector('h3')?.textContent||'').localeCompare(String(b.querySelector('h3')?.textContent||''),ar?'ar':'en'):Number(a.dataset.originalOrder)-Number(b.dataset.originalOrder));
 if(sorted.some((c,i)=>c!==cards[i]))grid.append(...sorted);
 const count=cards.filter(c=>!c.classList.contains('store-filtered')&&c.style.display!=='none').length;const msg=t('التطبيقات المعروضة: ','Apps shown: ')+count;if(status.textContent!==msg)status.textContent=msg;
 };
 let pending=false;const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;apply()})}};
 cats.onchange=apply;sort.onchange=apply;document.addEventListener('input',e=>{if(e.target.id==='portal-app-search')schedule()});new MutationObserver(schedule).observe(grid,{childList:true});apply();
 }
 const root=document.getElementById('detail');const id=new URLSearchParams(location.search).get('id')||(/\/mushaf\//.test(location.pathname)?'mushaf':'');if(!id)return;
 const api='https://apps-portal-api.saleh0129.workers.dev';fetch(api+'/releases?id='+encodeURIComponent(id),{cache:'no-store',credentials:'omit'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(({releases})=>{if(!Array.isArray(releases)||!releases.length)return;const section=document.createElement('section');section.className='wrap section store-history';const heading=document.createElement('h2');heading.textContent=t('سجل الإصدارات','Release history');section.append(heading);for(const a of releases){const d=document.createElement('details'),s=document.createElement('summary'),p=document.createElement('p');s.textContent=[a.version,a.date,a.size].filter(Boolean).join(' · ');p.textContent=(ar?a.changelog:a.changelogEn||a.changelog)||t('لا توجد ملاحظات لهذا الإصدار.','No release notes provided.');d.append(s,p);section.append(d)}(root||document.querySelector('main'))?.after(section)}).catch(()=>{});
}

export function enhancePortal(out,release){for(const lang of ['ar','en'])for(const [kind,folder] of [['home',''],['app','app'],['mushaf','mushaf']]){const file=path.join(out,lang,folder,'index.html');fs.writeFileSync(file,patchPage(fs.readFileSync(file,'utf8'),kind,release.url))}fs.mkdirSync(path.join(out,'download'),{recursive:true});fs.writeFileSync(path.join(out,'download/index.html'),downloadPage(release.url,release.version));fs.writeFileSync(path.join(out,'assets/portal-sharing.js'),'('+sharing.toString()+')();\n');fs.writeFileSync(path.join(out,'assets/download.js'),'('+downloadClient.toString()+')();\n');fs.writeFileSync(path.join(out,'assets/store.js'),'('+enhanceStore.toString()+')();\n');fs.copyFileSync(new URL('./store.css',import.meta.url),path.join(out,'assets/store.css'));}
