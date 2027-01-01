/* Reader toolbar placement. The menu icon stays visible so settings remain reachable. */
(()=>{
 'use strict';
 const KEY='readerToolbarLayoutV1';
 const topRight=document.querySelector('.headerRight');
 const topLeft=document.querySelector('.headerLeft');
 const bottom=document.querySelector('.readerFooter .navBar');
 if(!topRight||!topLeft||!bottom)return;
 const depot=document.createElement('div');depot.id='toolbarHiddenDepot';depot.hidden=true;document.body.appendChild(depot);
 const entries=[
  {id:'night',label:'المظهر',glyph:'☾',defaultZone:'top',node:document.getElementById('nightToggle')},
  {id:'bookmark',label:'علامة الصفحة',glyph:'♧',defaultZone:'top',node:topLeft.children[0]},
  {id:'khatma',label:'ختمتي',glyph:'◧',defaultZone:'top',node:topLeft.children[1]},
  {id:'smart',label:'التمرير الذكي',glyph:'↕',defaultZone:'bottom',node:document.getElementById('smartOptionsTab')},
  {id:'recitation',label:'التلاوة',glyph:'▶',defaultZone:'bottom',node:document.getElementById('mainRecitationShortcut')},
  {id:'search',label:'البحث',glyph:'⌕',defaultZone:'bottom',node:[...bottom.children].find(e=>e.getAttribute('onclick')==="openSheet('search')")},
  {id:'index',label:'الفهرس',glyph:'⚙',defaultZone:'bottom',node:[...bottom.children].find(e=>e.getAttribute('onclick')==="openSheet('index')")},
  {id:'marks',label:'علاماتي',glyph:'▣',defaultZone:'bottom',node:[...bottom.children].find(e=>e.getAttribute('onclick')==="openSheet('marks')")},
  {id:'more',label:'المزيد',glyph:'⋯',defaultZone:'bottom',node:[...bottom.children].find(e=>e.getAttribute('onclick')==="openSheet('more')")}
 ];
 if(entries.some(e=>!e.node))return;
 const duplicateRecitation=document.getElementById('headerRecitationShortcut');
 if(duplicateRecitation)depot.appendChild(duplicateRecitation);
 const initial=entries.map(e=>({id:e.id,zone:e.defaultZone}));
 let layout=initial.map(e=>({...e}));
 try{const saved=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(saved)&&saved.length===entries.length&&new Set(saved.map(e=>e.id)).size===entries.length&&saved.every(e=>entries.some(x=>x.id===e.id)&&['top','bottom','hidden'].includes(e.zone)))layout=saved;}catch(_e){}
 const original=new Map(entries.map(e=>[e.id,e.node.innerHTML]));
 const style=document.createElement('style');style.textContent=`
 #toolbarHiddenDepot{display:none!important}
 .app .readerFooter .navBar.toolbarCustomized{display:flex!important;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;gap:2px;direction:rtl;flex-wrap:nowrap}
 .app .readerFooter .navBar.toolbarCustomized::-webkit-scrollbar{display:none}
 .app .readerFooter .navBar.toolbarCustomized .toolbarItem{flex:0 0 var(--toolbar-button-width,16.66%);min-width:0}
 .app .header .toolbarItem{min-width:32px;padding:3px 5px;font-size:24px}
 .app .header .headBtns{min-width:0}
 .toolbarSettings{border:1px solid #dce5d7;border-radius:13px;padding:10px;margin:8px 0;background:#f7f9f2;color:#29483b}
 .toolbarSettings h3{font-size:15px;margin:0 0 4px}.toolbarSettings p{font-size:12px;line-height:1.5;margin:0 0 8px;color:#5d6c5f}
 .toolbarSettingsRow{display:flex;align-items:center;gap:5px;border-top:1px solid #e3e9df;padding:6px 0}
 .toolbarSettingsRow label{flex:1;min-width:75px;font-size:13px;font-weight:700}
 .toolbarSettingsRow select{max-width:110px;min-width:94px;padding:5px 3px;border:1px solid #cbd7ca;border-radius:7px;background:white;color:#29483b;font:inherit;font-size:12px}
 .toolbarSettingsRow button{width:29px;height:30px;border:1px solid #cbd7ca;border-radius:7px;background:white;color:#29483b;font-size:15px}
 .toolbarSettings .toolbarReset{font:inherit;font-size:12px;border:1px solid #cbd7ca;background:white;color:#29483b;border-radius:8px;padding:6px 12px;margin-top:6px}
 .app.dark .toolbarSettings{background:#293e31;color:#f0f3e8;border-color:#49634e}
 `;document.head.appendChild(style);
 function apply(){
  const top=layout.filter(e=>e.zone==='top');
  const lower=layout.filter(e=>e.zone==='bottom');
  for(const slot of layout){
   const item=entries.find(e=>e.id===slot.id),el=item.node;
   if(slot.zone==='hidden'){depot.appendChild(el);el.hidden=true;continue;}
   el.hidden=false;
   el.className=(slot.zone==='top'?'iconBtn':'tabBtn')+' toolbarItem';
   el.innerHTML=slot.zone==='top'?(item.id==='bookmark'?original.get(item.id):item.glyph):'<span class="tabGlyph" aria-hidden="true">'+item.glyph+'</span><span>'+item.label+'</span>';
   el.setAttribute('aria-label',item.label);el.title=item.label;
   (slot.zone==='top'?(slot.id==='night'?topRight:topLeft):bottom).appendChild(el);
  }
  bottom.classList.add('toolbarCustomized');
  bottom.style.setProperty('--toolbar-button-width',(100/Math.min(6,Math.max(1,lower.length))).toFixed(3)+'%');
  localStorage.setItem(KEY,JSON.stringify(layout));
 }
 function refreshSettings(){if(sheet!=='settings')return;const y=document.getElementById('sheetBody').scrollTop;renderSheet();document.getElementById('sheetBody').scrollTop=y;}
 window.toolbarSetZone=(id,zone)=>{
  if(!['top','bottom','hidden'].includes(zone))return;
  if(zone==='top'&&layout.filter(e=>e.zone==='top'&&e.id!==id).length>=4){toastMsg('يمكن وضع أربع أيقونات أعلى الصفحة؛ انقل واحدة أولًا');refreshSettings();return;}
  layout.find(e=>e.id===id).zone=zone;apply();refreshSettings();
 };
 window.toolbarMove=(id,delta)=>{
  const index=layout.findIndex(e=>e.id===id),zone=layout[index].zone;
  if(zone==='hidden')return;
  const peers=layout.map((e,i)=>e.zone===zone?i:-1).filter(i=>i>=0),at=peers.indexOf(index),other=peers[at+delta];
  if(other===undefined)return;[layout[index],layout[other]]=[layout[other],layout[index]];apply();refreshSettings();
 };
 window.toolbarReset=()=>{layout=initial.map(e=>({...e}));apply();refreshSettings();};
 const oldRender=renderSheet;
 renderSheet=function(){oldRender();if(sheet!=='settings')return;
  const box=document.createElement('section');box.className='toolbarSettings';box.id='toolbarCustomization';
  box.innerHTML='<h3>أيقونات الشريطين</h3><p>اختر مكان كل أداة، واستخدم السهمين لترتيبها. زر القائمة العلوي ثابت لتبقى الإعدادات متاحة.</p>'+
   layout.map(slot=>{const item=entries.find(e=>e.id===slot.id);return '<div class="toolbarSettingsRow"><label for="toolbar-'+item.id+'">'+item.label+'</label><select id="toolbar-'+item.id+'" onchange="toolbarSetZone(\''+item.id+'\',this.value)"><option value="top"'+(slot.zone==='top'?' selected':'')+'>العلوي</option><option value="bottom"'+(slot.zone==='bottom'?' selected':'')+'>السفلي</option><option value="hidden"'+(slot.zone==='hidden'?' selected':'')+'>إخفاء</option></select><button type="button" aria-label="تقديم '+item.label+'" onclick="toolbarMove(\''+item.id+'\',-1)">↑</button><button type="button" aria-label="تأخير '+item.label+'" onclick="toolbarMove(\''+item.id+'\',1)">↓</button></div>'}).join('')+
   '<button class="toolbarReset" onclick="toolbarReset()">استعادة ترتيب الأيقونات</button>';
  document.getElementById('sheetBody').prepend(box);
 };
 apply();
})();
