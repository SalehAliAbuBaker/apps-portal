/* Experimental isolated module. All times refer to the original media timeline. */
(function(root){
'use strict';
const SOURCE='mp3quran-husary-duri-269';
const DURI_SOURCES=new Set([SOURCE,'mp3quran-129-duri','mp3quran-138-duri','mp3quran-211-duri']);
function localRecordingMatches(track,url){const match=/^https:\/\/mushaf\.local\/recitation\/(?:(269|129|138|211)\/)?\d{3}\.mp3$/.exec(url);if(!match)return false;const reader=Number(match[1]||269);return track.source===(reader===269?SOURCE:'mp3quran-'+reader+'-duri');}
function validate(track,allowExperimental=false){
 if(!track||!DURI_SOURCES.has(track.source)||track.riwaya!=='duri-abu-amr'||!(track.reviewed===true||(allowExperimental&&track.timingStatus==='provider-automatic'))||!track.audioSha256?.match(/^[a-f0-9]{64}$/))throw Error('يلزم تسجيل الدوري وتوقيت مطابق مراجع');
 if(!Array.isArray(track.cues)||!track.cues.length)throw Error('لا توجد توقيتات مراجعة');
 let end=-1;
 for(const c of track.cues){
  if(!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<0||c.end<=c.start||c.start<end)throw Error('توقيت متداخل أو غير مرتب');
  if(!['tayseer','madinah'].every(e=>c.positions?.[e]?.length))throw Error('يلزم ربط الطبعتين');
  for(const e of ['tayseer','madinah'])for(const p of c.positions[e]){
   if(!Number.isInteger(p.page)||p.page<1||p.page>604||!Number.isFinite(p.y)||p.y<0||p.y>1||!Number.isFinite(p.time)||p.time<c.start||p.time>c.end)throw Error('موضع صفحة غير صالح');
  }
  for(const e of ['tayseer','madinah']){const ps=c.positions[e];for(let i=1;i<ps.length;i++)if(ps[i].time<=ps[i-1].time)throw Error('نقاط الموضع غير مرتبة');}
  end=c.end;
 }
 return track;
}
class SmartRecitation {
 constructor({createAudio=()=>new Audio(),onPosition=()=>{},onState=()=>{},store=null,requestFrame=requestAnimationFrame,cancelFrame=cancelAnimationFrame,speedQualified=false,allowExperimental=false}={}){
  this.createAudio=createAudio;this.onPosition=onPosition;this.onState=onState;this.store=store;this.frame=callback=>requestFrame.call(root,callback);this.cancelFrame=id=>cancelFrame.call(root,id);
  this.rate=1;this.speedQualified=speedQualified;this.allowExperimental=allowExperimental;this.edition='tayseer';this.state='idle';this.serial=0;this.raf=0;this.current=null;this.next=null;this.listeners=[];
  const saved=Number(store?.getItem('smartRecitation.rate'));
  this.rate=Number.isFinite(saved)&&saved>=.75&&saved<=1.5?Math.round(saved*20)/20:(speedQualified?1.25:1);
 }
 setState(s){this.state=s;this.onState(s);}
 setRate(v){if(!Number.isFinite(v)||v<.75||v>1.5)throw Error('سرعة خارج النطاق');this.rate=Math.round(v*20)/20;for(const slot of [this.current,this.next])if(slot){slot.audio.preservesPitch=true;slot.audio.playbackRate=this.rate;}this.store?.setItem('smartRecitation.rate',String(this.rate));this.sync();return this.rate;}
 setEdition(e){if(!['tayseer','madinah'].includes(e))throw Error('طبعة غير صالحة');this.edition=e;this.sync();}
 makeSlot(track,url){validate(track,this.allowExperimental);const audio=this.createAudio();if(!('preservesPitch' in audio))throw Error('هذا المحرك لا يعلن دعم حفظ طبقة الصوت');audio.preservesPitch=true;audio.preload='auto';audio.src=url;audio.playbackRate=this.rate;return {track,audio,url};}
 loadLocal(track,url,{start=0,autoplay=false,verified=false}={}){
  if(!verified||!localRecordingMatches(track,url))throw Error('يلزم ملف محلي متحقق منه ومطابق للقارئ');
  validate(track,this.allowExperimental);this.serial++;this.disposePlayers();this.pendingSeek=start;this.wantPlay=autoplay;
  this.current=this.makeSlot(track,url);this.bind(this.current);this.setState('loading');this.current.audio.load();
 }
 preloadLocal(track,url,verified){if(!verified||!localRecordingMatches(track,url))return;const slot=this.makeSlot(track,url);if(this.next)this.release(this.next);this.next=slot;slot.audio.load();}
 async loadVerified(track,bytes,{next=null,start=0,autoplay=false}={}){
  validate(track);const token=++this.serial;this.disposePlayers();this.setState('loading');
  const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('');
  if(token!==this.serial)return;
  if(sha!==track.audioSha256){this.setState('error');throw Error('التسجيل لا يطابق ملف التوقيت');}
  const url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
  try{this.current=this.makeSlot(track,url);this.bind(this.current);this.pendingSeek=start;this.wantPlay=autoplay;this.current.audio.load();}
  catch(e){URL.revokeObjectURL(url);this.setState('error');throw e;}
  if(next)this.preloadVerified(next.track,next.bytes).catch(()=>this.onState('next-unavailable'));
 }
 async preloadVerified(track,bytes){validate(track);const token=this.serial;const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('');if(token!==this.serial)return;if(sha!==track.audioSha256)throw Error('التسجيل التالي غير مطابق');const url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));if(this.next)this.release(this.next);try{this.next=this.makeSlot(track,url);this.next.audio.load();}catch(e){URL.revokeObjectURL(url);throw e;}}
 bind(slot){const a=slot.audio;const on=(event,fn)=>{const guard=()=>{if(this.current===slot)fn();};a.addEventListener(event,guard);this.listeners.push([a,event,guard]);};
  on('loadedmetadata',()=>{if(this.pendingSeek!==null){a.currentTime=this.pendingSeek;this.pendingSeek=null;}this.setState('ready');if(this.wantPlay)this.play();});
  on('playing',()=>{this.setState('playing');this.tick();});
  for(const event of ['waiting','stalled','seeking'])on(event,()=>{this.haltFrame();this.setState(event==='seeking'?'seeking':'buffering');});
  on('seeked',()=>{this.sync();if(!a.paused&&a.readyState>=3){this.setState('playing');this.tick();}});
  on('pause',()=>{this.haltFrame();this.setState('paused');});
  on('error',()=>{this.haltFrame();this.setState('error');});
  on('ended',()=>{this.haltFrame();if(this.next){const old=this.current;this.clearListeners();this.current=this.next;this.next=null;this.release(old);this.bind(this.current);this.play();}else this.setState('ended');});
 }
 async play(){if(!this.current)return;try{this.current.audio.preservesPitch=true;this.current.audio.playbackRate=this.rate;await this.current.audio.play();}catch(e){this.haltFrame();this.setState('paused');this.onState('play-rejected');}}
 pause(){this.wantPlay=false;this.haltFrame();this.current?.audio.pause();}
 seekCue(id){const cue=this.current?.track.cues.find(c=>c.id===id);if(!cue)throw Error('لا يوجد توقيت موثوق لهذا الموضع');this.current.audio.currentTime=cue.start;this.sync();}
 seekPage(page){const cue=this.current?.track.cues.find(c=>c.positions[this.edition].some(p=>p.page===page));const point=cue?.positions[this.edition].find(p=>p.page===page);if(!point)throw Error('لا يوجد توقيت موثوق لبداية هذه الصفحة');this.current.audio.currentTime=point.time;this.sync();}
 position(time){const cues=this.current?.track.cues||[];let lo=0,hi=cues.length;while(lo<hi){const m=(lo+hi)>>1;if(cues[m].start<=time)lo=m+1;else hi=m;}const cue=cues[lo-1];if(!cue)return null;
  // A pause or unknown gap holds the last observed point. Never extrapolate to the next cue.
  const points=cue.positions[this.edition];let i=0;while(i+1<points.length&&points[i+1].time<=time)i++;
  const p=points[i],n=points[i+1];if(time<p.time)return null;let y=p.y;
  // Interpolation requires explicit reviewed endpoints in the SAME reading segment and page.
  if(time<cue.end&&cue.interpolation==='reviewed-linear'&&n&&n.page===p.page)y=p.y+(n.y-p.y)*Math.min(1,Math.max(0,(time-p.time)/(n.time-p.time)));
  return {cue:cue.id,cueStart:cue.start,cueEnd:cue.end,page:p.page,y,time,edition:this.edition};
 }
 sync(){if(this.current){const p=this.position(this.current.audio.currentTime);if(p)this.onPosition(p);}}
 tick(){this.haltFrame();if(this.state!=='playing')return;const a=this.current?.audio;if(!a||a.paused||a.readyState<3)return;this.sync();this.raf=this.frame(()=>this.tick());}
 haltFrame(){if(this.raf)this.cancelFrame(this.raf);this.raf=0;}
 clearListeners(){for(const [a,e,f]of this.listeners)a.removeEventListener(e,f);this.listeners=[];}
 release(slot){slot.audio.pause();slot.audio.removeAttribute('src');slot.audio.load();URL.revokeObjectURL(slot.url);}
 disposePlayers(){this.haltFrame();this.clearListeners();if(this.current)this.release(this.current);if(this.next)this.release(this.next);this.current=null;this.next=null;}
 stop(){this.serial++;this.wantPlay=false;this.disposePlayers();this.setState('idle');}
}
root.SmartRecitation=SmartRecitation;root.validateRecitationTrack=validate;
if(typeof module!=='undefined')module.exports={SmartRecitation,validate};
})(typeof window!=='undefined'?window:globalThis);
