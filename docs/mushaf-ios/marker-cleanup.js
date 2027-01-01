/* Keep all 478 historic marks while replacing the three stray phrase frames
   with badges centered on the printed verse numbers. */
(()=>{
 'use strict';
 const tailNumbers=[
  {page:49,surah:2,ayah:287,target:[272,1188]},
  {page:54,surah:3,ayah:37,target:[260,1188]},
  {page:249,surah:13,ayah:6,target:[256,1184]}
 ];
 for(const location of tailNumbers){
  const matches=BUNDLED_TAYSEER.marks.filter(mark=>mark.page===location.page&&mark.surah===location.surah&&mark.ayah===location.ayah&&mark.kind==='phrase-frame');
  if(matches.length!==1)throw Error('Tail verse mark mismatch on page '+location.page);
  const mark=matches[0];mark.kind='verse-ring';mark.target=location.target;delete mark.rects;
  const verse=BUNDLED_TAYSEER.verses.find(item=>item.page===location.page&&item.surah===location.surah&&item.ayah===location.ayah);
  if(verse){verse.target=location.target;verse.virtual=false}
 }
 if(BUNDLED_TAYSEER.marks.some(mark=>mark.kind==='phrase-frame'))throw Error('Unreviewed Tayseer phrase frame remains');

 // A word selected for reading resources is a temporary visual cue. Saved
 // favorites remain in readingPins and keep their own ribbon markers.
 const previousUpdateControls=updateControls;
 updateControls=function(){
  if(directSelection&&(directSelection.page!==page||directSelection.edition!==currentEdition)){
   directSelection=null;
   selectedContextWord=null;
   contextVerse=null;
   document.querySelectorAll('.selectedWordHighlight').forEach(node=>node.remove());
  }
  if(searchPageHighlight&&searchPageHighlight.page!==page){
   searchPageHighlight=null;
   document.querySelectorAll('.searchWordHighlight').forEach(node=>node.remove());
  }
  return previousUpdateControls();
 };
 // The saved page was drawn before this script loaded. Refresh it now so a
 // user reopening directly on one of the three pages sees the corrected badge.
 paintMarks(document.getElementById('pageLeaf'),page);
 for(const leaf of smartLeaves())paintMarks(leaf,Number(leaf.dataset.page));
})();
