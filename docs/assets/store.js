(function enhanceStore(){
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
})();
