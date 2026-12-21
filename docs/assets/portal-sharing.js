(function sharing(){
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
})();
