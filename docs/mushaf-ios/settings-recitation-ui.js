/* Short settings hub and a landscape recitation sidebar. Existing controls stay intact. */
(()=>{
 'use strict';
 const groups=[
  ['reader','القراءة والشاشة','عرض القراءة وإبقاء الشاشة مضاءة'],
  ['navigation','التقليب والتمرير','اتجاه الصفحات والدوران والتمرير الذكي'],
  ['zoom','التكبير','التكبير التقليدي والذكي'],
  ['appearance','الورق والمظهر','لون الورقة والسطوع والعلامات'],
  ['edition','طبعة المصحف','اختيار الطبعة ومعاينتها'],
  ['toolbar','الأشرطة والأيقونات','إظهار الأدوات وترتيبها'],
  ['info','المراجع والمعلومات','التفسير ونبذة المصحف والتواصل']
 ];
 let selected=null;
 let recitationCollapsed=false;
 const sheetHistory=[];
 const existingOpen=openSheet;
 openSheet=function(name){
  if(!document.getElementById('overlay').classList.contains('hidden')&&sheet&&name!==sheet){
   sheetHistory.push({name:sheet,group:selected});
  }
  if(name==='settings')selected=null;
  if(name==='smartRecitation')recitationCollapsed=false;
  return existingOpen(name)
 };
 const existingClose=closeSheet;
 closeSheet=function(){sheetHistory.length=0;selected=null;return existingClose()};
 function returnToPreviousSheet(){
  if(document.getElementById('overlay').classList.contains('hidden'))return false;
  if(sheet==='smartRecitation'&&recitationCollapsed){recitationCollapsed=false;syncRecitationPanel();return true}
  if(sheet==='settings'&&selected){showAllSettings();return true}
  const previous=sheetHistory.pop();
  if(!previous)return false;
  selected=previous.group;
  existingOpen(previous.name);
  return true;
 }
 const existingNativeBack=duriHandleNativeBack;
 duriHandleNativeBack=function(){
  if(!document.getElementById('exitDialog').classList.contains('hidden')||!document.getElementById('verseOverlay').classList.contains('hidden'))return existingNativeBack();
  if(returnToPreviousSheet())return true;
  return existingNativeBack();
 };
 window.duriHandleNativeBack=duriHandleNativeBack;
 document.addEventListener('keydown',event=>{
  if(!document.getElementById('exitDialog').classList.contains('hidden')||!document.getElementById('verseOverlay').classList.contains('hidden'))return;
  if(event.key==='Escape'&&returnToPreviousSheet()){
   event.preventDefault();event.stopImmediatePropagation();
  }
 },true);
 window.toggleRecitationPanel=()=>{recitationCollapsed=!recitationCollapsed;syncRecitationPanel()};
 function syncRecitationPanel(){
  const overlay=document.getElementById('overlay');
  overlay.classList.toggle('recitationPanelCollapsed',sheet==='smartRecitation'&&recitationCollapsed);
  let collapse=overlay.querySelector('#recitationCollapse'),reveal=overlay.querySelector('#recitationReveal');
  if(sheet!=='smartRecitation'){collapse?.remove();reveal?.remove();return}
  if(!collapse){collapse=document.createElement('button');collapse.id='recitationCollapse';collapse.type='button';collapse.textContent='طيّ اللوحة ‹';collapse.setAttribute('aria-label','إخفاء لوحة التلاوة مع استمرار الصوت');collapse.onclick=toggleRecitationPanel;overlay.querySelector('.sheetHeader').insertBefore(collapse,overlay.querySelector('.closeBtn'))}
  if(!reveal){reveal=document.createElement('button');reveal.id='recitationReveal';reveal.type='button';reveal.textContent='التلاوة ›';reveal.setAttribute('aria-label','إظهار لوحة التلاوة');reveal.onclick=toggleRecitationPanel;overlay.appendChild(reveal)}
 }
 window.showSettingsGroup=name=>{if(!groups.some(g=>g[0]===name))return;selected=name;renderSheet();document.getElementById('sheetBody').scrollTop=0};
 window.showAllSettings=()=>{selected=null;renderSheet();document.getElementById('sheetBody').scrollTop=0};
 const categoryForTitle=title=>{
  if(title==='عرض القراءة'||title==='الشاشة أثناء القراءة')return 'reader';
  if(title==='اتجاه تقليب الصفحات'||title==='دوران الشاشة'||title==='ملاءمة الصفحة في الوضع الأفقي'||title==='التمرير الذكي')return 'navigation';
  if(title==='تكبير الصفحة')return 'zoom';
  if(title==='سطوع الصفحة'||title==='المظهر'||title==='لون ورق المصحف')return 'appearance';
  if(title==='تفسير الجلالين'||title==='عن المصحف وروايته'||title==='التواصل لتطوير التطبيق')return 'info';
  return 'reader';
 };
 function categoryFor(node,current){
  if(node.id==='toolbarCustomization')return 'toolbar';
  if(node.id==='reflowChoice')return 'zoom';
  if(node.id==='paperAppearance'||node.querySelector?.('#pageRibbonColor'))return 'appearance';
  if(node.querySelector?.('#editionSelect'))return 'edition';
  if(node.classList.contains('smallTitle'))return categoryForTitle(node.textContent.trim());
  return current;
 }
 const oldRender=renderSheet;
 renderSheet=function(){oldRender();syncRecitationPanel();if(sheet!=='settings')return;
  const body=document.getElementById('sheetBody'),items=[...body.children],mapped=new Map(groups.map(g=>[g[0],[]]));
  let category='reader';
  for(const node of items){category=categoryFor(node,category);mapped.get(category).push(node)}
  if(!selected){
   document.getElementById('sheetTitle').textContent='إعدادات القراءة والعرض';
   const hub=document.createElement('div');hub.className='settingsHub';hub.innerHTML=groups.map(([id,title,description])=>'<button class="settingsHubCard" onclick="showSettingsGroup(\''+id+'\')"><strong>'+title+'</strong><small>'+description+'</small><span aria-hidden="true">‹</span></button>').join('');
   body.replaceChildren(hub);return;
  }
  const title=groups.find(g=>g[0]===selected)?.[1]||'الإعدادات';
  document.getElementById('sheetTitle').textContent=title;
  const back=document.createElement('button');back.className='settingsBack';back.textContent='‹ جميع الإعدادات';back.onclick=showAllSettings;
  body.replaceChildren(back,...mapped.get(selected));
 };
 const style=document.createElement('style');style.textContent=`
 .settingsHub{display:grid;grid-template-columns:1fr;gap:7px;padding:2px 0 7px}
 .settingsHubCard{min-height:62px;display:flex;align-items:center;gap:8px;text-align:right;direction:rtl;border:1px solid #dce5d7;border-radius:12px;background:#f8faf3;color:#264c3d;padding:9px 12px;font-family:inherit;cursor:pointer}
 .settingsHubCard strong{font-size:15px;white-space:nowrap}.settingsHubCard small{font-size:11px;color:#687865;min-width:0;flex:1;text-align:center;line-height:1.35}.settingsHubCard span{font-size:22px;color:#60734c}
 .settingsBack{display:block;min-height:37px;margin:0 0 8px;padding:6px 10px;border:1px solid #dce5d7;border-radius:9px;background:#fffdf8;color:#31573d;font-family:inherit;font-size:13px;font-weight:700}
 .app.dark .settingsHubCard,.app.dark .settingsBack{background:#293e31;color:#f0f3e8;border-color:#49634e}.app.dark .settingsHubCard small{color:#c2d0be}
 #recitationCollapse,#recitationReveal{display:none}
 @media(min-width:600px) and (orientation:portrait){.settingsHub{grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media(orientation:landscape){
  .recitationControlsSheet{align-items:stretch!important;justify-content:flex-end!important;direction:ltr!important;padding:0!important;background:#0d1f1b55!important}
  .recitationControlsSheet .sheet{flex:0 0 min(390px,46vw)!important;width:min(390px,46vw)!important;max-width:none!important;height:100%!important;max-height:100%!important;margin:0!important;direction:rtl!important;border-radius:13px 0 0 13px!important;box-shadow:-5px 0 24px #0d1f1b4a!important}
  .recitationControlsSheet .sheetBody{overflow-y:auto!important;overscroll-behavior:contain}
  .recitationControlsSheet .recitationReader{display:none}
  .recitationControlsSheet .recitationReaderChoice{margin-bottom:4px}
  .recitationControlsSheet .recitationReaderChoice small{display:none}
  .recitationControlsSheet .recitationRateControl{padding:3px 6px}
  .recitationControlsSheet .recitationRateControl label{font-size:12px}
  .recitationControlsSheet .recitationRateRow .action{min-height:32px!important;min-width:32px;flex-basis:32px;font-size:18px!important}
  .recitationControlsSheet .recitationRateLimits{display:none}
  .recitationControlsSheet .recitationLibrary{margin:6px 0}
  .recitationControlsSheet .recitationLibraryRows{max-height:30vh}
  .recitationControlsSheet .recitationPrimaryActions{margin:5px 0}
  .recitationControlsSheet .recitationPrimaryActions button{min-height:35px!important}
  .recitationControlsSheet #recitationCollapse{display:block;min-height:31px;padding:4px 7px;border:1px solid #d8e1d6;border-radius:8px;background:#eef3e8;color:#29523a;font-family:inherit;font-size:11px;white-space:nowrap}
  .recitationControlsSheet.recitationPanelCollapsed{pointer-events:none!important;background:transparent!important}
  .recitationControlsSheet.recitationPanelCollapsed .sheet{visibility:hidden!important;pointer-events:none!important;transform:translateX(100%)}
  .recitationControlsSheet.recitationPanelCollapsed #recitationReveal{display:block;position:absolute;right:0;top:42%;z-index:31;min-width:38px;min-height:74px;padding:7px 4px;border:1px solid #8fa481;border-radius:9px 0 0 9px;background:#f5f8ed;color:#315638;font-family:inherit;font-size:12px;font-weight:700;writing-mode:vertical-rl;pointer-events:auto!important;box-shadow:-2px 2px 9px #0002}
 }
 @media(orientation:landscape) and (max-height:400px){.recitationControlsSheet .sheetHeader{min-height:37px!important;padding:5px 9px!important}.recitationControlsSheet .sheetBody{padding:5px 8px!important}}
 `;document.head.appendChild(style);
})();
