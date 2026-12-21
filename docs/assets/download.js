(function downloadClient(){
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
})();
