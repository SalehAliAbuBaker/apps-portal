/* Compact bookmark and index sheets; existing saved records remain untouched. */
(()=>{
 'use strict';
 let deleted=null,undoTimer=0;
 const header=document.querySelector('.sheetHeader');
 const names={tayseer:'التيسير',madinah:'المدينة'};
 function ordinal(starts,value){let lo=0,hi=starts.length;while(lo<hi){const mid=(lo+hi)>>1;if(starts[mid]<=value)lo=mid+1;else hi=mid}return Math.max(0,lo-1)}
 function position(record){
  const p=Math.max(1,Math.min(604,Math.trunc(Number(record.page))||1));
  const edition=record.edition==='madinah'?'madinah':'tayseer';
  let word=Number(record.pin?.wordIndex);
  if(!Number.isFinite(word)||word<0){
   const verse=Number(record.pin?.verseIndex);
   if(Number.isInteger(verse)&&verse>=0){
    const canonical=edition==='tayseer'?BUNDLED_TAYSEER.verses[verse]?.canonicalIndex:verse;
    word=BUNDLED_DURI.ayah_starts[canonical];
   }
  }
  if(!Number.isFinite(word)||word<0)word=edition==='tayseer'?BUNDLED_TAYSEER.pages[p-1]?.wordStart:BUNDLED_DURI.page_starts[p-1];
  word=Math.max(0,Math.trunc(Number(word)||0));
  const surah=Number(record.pin?.surah)||ordinal(BUNDLED_DURI.surah_starts,word)+1;
  const juz=ordinal(BUNDLED_DURI.juz_starts,word)+1;
  const name=(BUNDLED_DURI.surahs[surah-1]?.name_ar||surahFor(p)).replace(/[\u064B-\u0652\u0670\u06D6-\u06ED]/g,'');
  return {page:p,edition,surah:name,juz,ayah:Number(record.pin?.ayah)||0,word:record.pin?.word||''};
 }
 function records(){
  const saved=readingPins.filter(p=>Number.isInteger(Number(p.page))&&Number(p.page)>=1&&Number(p.page)<=604).map(p=>({kind:'pin',id:p.id,page:p.page,edition:p.edition,pin:p}));
  const legacy=bookmarks.filter(p=>Number.isInteger(Number(p))&&Number(p)>=1&&Number(p)<=604).map(p=>({kind:'legacy',id:Number(p),page:Number(p),edition:'tayseer'}));
  return [...saved.reverse(),...legacy.reverse()];
 }
 function redraw(){if(sheet==='marks')renderSheet();updateControls();paintMarks($('pageLeaf'),page);for(const leaf of smartLeaves())paintMarks(leaf,Number(leaf.dataset.page))}
 window.bookmarkUiOpen=(kind,id)=>{
  if(kind==='pin'){restoreReadingPin(id);return}
  if(currentEdition!=='tayseer')selectEdition('tayseer');goPage(id);closeSheet();
 };
 window.bookmarkUiAddPage=()=>{
  if(readingPins.some(p=>p.pageBookmark&&p.edition===currentEdition&&p.page===page)||currentEdition==='tayseer'&&bookmarks.some(p=>Number(p)===page)){toastMsg('الصفحة محفوظة في علاماتي');return}
  savePageBookmark();redraw();
 };
 window.bookmarkUiDelete=(kind,id,event)=>{
  event?.stopPropagation();
  if(kind==='pin'){const index=readingPins.findIndex(p=>Number(p.id)===id);if(index<0)return;deleted={kind,index,value:readingPins[index]};readingPins.splice(index,1);safePut('readingPins',readingPins)}
  else{const index=bookmarks.findIndex(p=>Number(p)===id);if(index<0)return;deleted={kind,index,value:bookmarks[index]};bookmarks.splice(index,1);safePut('marks',bookmarks)}
  clearTimeout(undoTimer);undoTimer=setTimeout(()=>{deleted=null;if(sheet==='marks')renderSheet()},8000);redraw();toastMsg('حُذفت الإشارة، ويمكن التراجع من أعلى القائمة');
 };
 window.bookmarkUiUndo=()=>{
  if(!deleted)return;const {kind,index,value}=deleted;deleted=null;clearTimeout(undoTimer);
  if(kind==='pin'){readingPins.splice(Math.min(index,readingPins.length),0,value);safePut('readingPins',readingPins)}
  else{bookmarks.splice(Math.min(index,bookmarks.length),0,value);safePut('marks',bookmarks)}
  redraw();toastMsg('أُعيدت الإشارة المرجعية');
 };
 function card(r){
  const m=position(r),key=String(r.id),subtitle=names[m.edition]+' · صفحة '+toArabic(m.page)+' · الجزء '+toArabic(m.juz);
  const heading='سورة '+m.surah+(m.ayah?' · الآية '+toArabic(m.ayah):'');
  return '<div class="compactBookmark" role="button" tabindex="0" aria-label="الانتقال إلى '+esc(heading)+'، '+esc(subtitle)+'" onclick="bookmarkUiOpen(\''+r.kind+'\','+key+')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();bookmarkUiOpen(\''+r.kind+'\','+key+')}"><div class="bookmarkDetails"><strong>'+esc(heading)+'</strong><small>'+esc(subtitle)+'</small></div><button class="bookmarkDelete" type="button" aria-label="حذف إشارة '+esc(heading)+'" title="حذف" onclick="bookmarkUiDelete(\''+r.kind+'\','+key+',event)">✕</button></div>';
 }
 function marks(){
  const body=document.getElementById('sheetBody'),all=records();
  body.innerHTML='<div class="bookmarkAddRow"><button type="button" onclick="startPinPlacement()">＋ إضافة آية</button><button type="button" onclick="bookmarkUiAddPage()">＋ إضافة صفحة</button></div>'+
   (deleted?'<button class="bookmarkUndo" onclick="bookmarkUiUndo()">↶ التراجع عن الحذف</button>':'')+
   (all.length?'<div class="bookmarkList">'+all.map(card).join('')+'</div>':'<p class="muted">لا توجد إشارات مرجعية محفوظة.</p>');
 }
 const style=document.createElement('style');style.textContent=`
 .bookmarkAddRow{display:flex;gap:8px;direction:rtl;margin:0 0 9px}
 .bookmarkAddRow button{flex:1 1 0;min-width:0;min-height:44px;padding:8px 5px;border:0;border-radius:11px;background:#60734c;color:#fff;font-family:inherit;font-size:14px;font-weight:700;line-height:1.3}
 .bookmarkList{display:grid;gap:6px}.compactBookmark{display:flex;align-items:center;gap:7px;direction:rtl;min-height:59px;padding:7px 9px;background:#fffdf8;border:1px solid #e1e6db;border-radius:12px;cursor:pointer}
 .compactBookmark:focus-visible{outline:2px solid #60734c;outline-offset:2px}.bookmarkDetails{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
 .bookmarkDetails strong{font-size:14px;line-height:1.3;color:#244d3d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bookmarkDetails small{font-size:11px;line-height:1.45;color:#6b776b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .bookmarkDelete{flex:0 0 42px;width:42px;height:42px;border:0;background:transparent;border-radius:9px;color:#9b6c65;font-family:inherit;font-size:20px;cursor:pointer}
 .bookmarkDelete:focus-visible,.bookmarkDelete:hover{background:#f6eae8}.bookmarkUndo{width:100%;min-height:39px;margin-bottom:7px;border:1px solid #b4c6af;background:#ecf5e8;border-radius:9px;color:#24513c;font-family:inherit;font-size:13px;font-weight:700}
 .indexCompactHeader{gap:6px;padding:9px 11px;min-height:48px}.indexCompactHeader #sheetTitle{font-size:15px;flex:0 0 auto;white-space:nowrap}.indexCompactHeader #indexQuickGo{flex:1;min-width:0;max-width:170px;min-height:35px;padding:5px 7px;border:1px solid #d8e1d6;border-radius:9px;background:#fff;color:#24513c;font-family:inherit;font-size:12px;font-weight:700;white-space:nowrap}
 .indexCompactHeader .closeBtn{flex:0 0 auto;min-height:35px;padding:5px 7px;font-size:12px;white-space:nowrap}
 .app.dark .compactBookmark{background:#293e31;border-color:#49634e}.app.dark .bookmarkDetails strong{color:#f0f3e8}.app.dark .bookmarkDetails small{color:#bdcabb}
 @media(max-width:360px){.indexCompactHeader #sheetTitle{font-size:13px}.indexCompactHeader #indexQuickGo{font-size:11px;padding-inline:4px}.indexCompactHeader .closeBtn{font-size:11px;padding-inline:5px}}
 `;document.head.appendChild(style);
 const oldRender=renderSheet;
 renderSheet=function(){oldRender();header.classList.remove('indexCompactHeader');header.querySelector('#indexQuickGo')?.remove();
  if(sheet==='marks')marks();
  if(sheet==='index'){
   const body=document.getElementById('sheetBody');
   const jump=[...body.querySelectorAll('button')].find(b=>b.textContent.includes('الذهاب إلى صفحة'));
   if(jump){jump.id='indexQuickGo';jump.textContent='↗ الذهاب إلى صفحة';header.insertBefore(jump,header.querySelector('.closeBtn'));header.classList.add('indexCompactHeader')}
  }
  if(sheet==='aboutMushaf'){
   const box=document.createElement('section');box.className='aboutCard';box.innerHTML='<h3>ما الجديد في 2.29.7 التجريبية</h3><p>بطاقات إشارات مرجعية أوضح وأصغر، إضافة صفحة مباشرة، حذف مع إمكانية التراجع، ووضع زر الانتقال إلى الصفحة في رأس الفهرس.</p>';
   document.getElementById('sheetBody').prepend(box);
  }
 };
})();
