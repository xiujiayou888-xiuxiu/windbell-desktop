const premiere=[146,147,148];
const tideIDs=tideCatalog.map(t=>t.id), tideMap=Object.fromEntries(tideCatalog.map(t=>[t.id,t]));
const closePortraits=[...premiere,57,1,58,59,31,55,56,85,...tideCatalog.filter(t=>t.kind==='人物').map(t=>t.id)];
const liveChoices=[...premiere,...tideIDs.slice(30),...tideIDs.slice(0,30),...closePortraits.filter(n=>!tideMap[n]&&!premiere.includes(n)),60,61,62,63,64,65,66,28,32,33,34,35,36,...Array.from({length:18},(_,i)=>37+i),7];
const isLive=n=>liveChoices.includes(n);
const deskPower={mode:'smart',covered:false,battery:false,idle:false};
function frameBudget(id){
 const base=id===7?15:31;
 if(deskPower.mode==='quality')return base;
 if(deskPower.mode==='eco'||deskPower.battery)return 64;
 return deskPower.idle?48:base;
}
let deskMovie=null,previewMovie=null,motionActive=true,previewAbort=null;
const darkWallpaper=n=>n===146||n===147||tideMap[n]?.tone==='dark'||studioWallpapers[n-55]?.tone.includes('dark')||[1,3,5,8,9,10,11,13,15,20,21,22,23,27,31,33,44,48,50,53].includes(n);
// A/B playback of an unmodified local recording. Two standard media elements
// take turns so a seek never exposes a black frame or a partially loaded image.
const localPlaybackRanges={1:[184/60,422/60]};
function boundedPlayback(primary,bounds){
 const [start,finish]=bounds,fade=.24,standby=primary.cloneNode(false);
 const elements=[primary,standby];
 let top=primary,enabled=false,closed=false,blending=false,priming=null,raf=0;
 primary.after(standby);
 const ready=v=>v.readyState>=2&&!v.seeking&&v.currentTime>=start-.025&&v.currentTime<=finish+.1;
 const play=v=>{if(v.paused&&enabled&&!closed)v.play().catch(()=>{})};
 const rewind=v=>{v.pause();if(v.readyState>=1&&!v.seeking&&Math.abs(v.currentTime-start)>.016)v.currentTime=start};
 // This recording has a long distance between keyframes. Jumping straight
 // to 'start' on every pass decodes 184 frames at once on the shared GPU.
 // Cue the paused source from its nearest earlier keyframe at normal speed.
 function cue(v){
    priming=v;v.style.opacity='0';v.pause();
    if(v.readyState>=1&&!v.seeking&&v.currentTime>.02)v.currentTime=0;
    play(v);
 }
 function checkCue(){
    const v=priming;
    if(!v||v.seeking||v.readyState<2||v.currentTime<start-.003)return;
    v.pause();priming=null;
    if(v.currentTime>start+.09)rewind(v);
 }
 const visibility=v=>{
   if(!ready(v)){if(v.currentTime>finish+.1)v.style.opacity='0';return}
   v.classList.add('ready');
   if(v===top&&!blending)v.style.opacity='1';
 };
 function advance(){
   if(!enabled||closed)return;
   const other=top===primary?standby:primary;
   checkCue();visibility(top);
   const t=top.currentTime;
   if(t>=finish-fade){
     if(other!==priming&&ready(other)){
        if(!blending){blending=true;play(other)}
        const u=Math.min(1,Math.max(0,(t-finish+fade)/fade));
        standby.style.opacity=String(top===primary?u:1-u);
        primary.style.opacity='1';
        if(t>=finish||top.paused){
          let prev=top;top=other;blending=false;
          top.style.opacity='1';play(top);cue(prev);
        }
     }else if(t>=finish){blending=false;rewind(top);play(top)}
   }
 }
 function onFrame(){advance();if(enabled&&!closed)raf=requestAnimationFrame(onFrame)}
 for(const v of elements){
   v.defaultMuted=v.muted=v.playsInline=v.loop=true;
   v.style.transition='none';v.style.opacity='0';v.preload='auto';
   v.addEventListener('loadedmetadata',()=>{if(!closed){if(v===top){rewind(v);play(v)}else cue(v)}});
   v.addEventListener('seeked',()=>{if(!closed){visibility(v);if(v===top)play(v)}});
   v.addEventListener('timeupdate',()=>{if(enabled&&!closed){if(v===top)advance();else if(v===priming)checkCue()}});
 }
 return {
   get current(){return top},
   show(on){
     if(closed||enabled===on)return;
     enabled=on;cancelAnimationFrame(raf);
     if(!enabled){elements.forEach(v=>v.pause());return}
     if(top.readyState>=1){if(top.currentTime<start-.02||top.currentTime>finish+.05)rewind(top);play(top)}
     if(priming)play(priming);
     if(blending)elements.forEach(play);
     raf=requestAnimationFrame(onFrame);
   },
   dispose(){closed=true;cancelAnimationFrame(raf);standby.pause();standby.removeAttribute('src');standby.load();standby.remove()}
 };
}
// Watch wall time only while a local decoder is waiting. No timer is needed
// during normal playback. Never resume a hidden, disposed or user-paused track.
function recoverLocalPlayer(v,shouldRun){
 let timer=null,attempt=0,position=0,restore=null,advances=0;
 const events=['seeking','waiting','stalled'];
 function clear(){if(timer!==null)clearTimeout(timer);timer=null}
 function stop(){
   clear();attempt=0;advances=0;
   if(restore)v.removeEventListener('loadedmetadata',restore);
   restore=null;
 }
 function moving(){if(!v.seeking&&v.readyState>=3&&!v.paused){clear();attempt=0;advances=0}}
 function watch(){
   if(timer!==null||!shouldRun()||v.error||attempt>=2)return;
   position=v.currentTime;
   // Some local films have only one keyframe. Decoding directly into the
   // middle is expensive. Do not cancel such a seek while it is progressing.
   const decode=v.seeking&&position>.12?Math.min(5500,position*245):0;
   timer=setTimeout(recover,(attempt?1800:1450)+decode);
 }
 // A range being actively delivered needs time to fill the decoder.
 function progress(){
   if(timer!==null&&attempt===0&&v.seeking&&advances<5){advances++;clear();watch()}
 }
 function recover(){
   timer=null;
   if(!shouldRun()||v.error||v.paused)return;
   if(!v.seeking&&v.readyState>=3&&Math.abs(v.currentTime-position)>.05){attempt=0;return}
   if(Math.abs(v.currentTime-position)>.10){attempt=0;watch();return}
   const t=Number.isFinite(v.duration)&&v.currentTime<v.duration-.13?v.currentTime:0;
   const resume=()=>{if(shouldRun())v.play().catch(()=>{})};
   attempt++;
   if(attempt===1&&v.readyState>0){
     // A fresh byte-range seek, close enough to retain the current frame.
     try{v.currentTime=t+1/60;resume()}catch{}
   }else{
     attempt=2;
     restore=()=>{
       restore=null;
       if(!shouldRun())return;
       if(t>0&&t<v.duration-.05)v.currentTime=t;
       resume();
     };
     v.addEventListener('loadedmetadata',restore,{once:true});
     v.classList.remove('ready');v.load();resume();
   }
   if(shouldRun())watch();
 }
 for(const ev of events)v.addEventListener(ev,watch);
 v.addEventListener('progress',progress);
 v.addEventListener('playing',moving);
 v.addEventListener('timeupdate',moving);
 v.addEventListener('error',stop);
 return {watch,stop,dispose(){
   stop();
   for(const ev of events)v.removeEventListener(ev,watch);
   v.removeEventListener('progress',progress);
   v.removeEventListener('playing',moving);
   v.removeEventListener('timeupdate',moving);
   v.removeEventListener('error',stop);
 }};
}
// Warm the next first frame while the current film is still visible. The spare
// decoder only exists at a natural loop boundary. Preview tiles use one decoder.
function gaplessLocalVideo(primary,allowed){
 const src=primary.getAttribute('src');
 let top=primary,extra=null,queued=null,running=false,closed=false,turn=0,cleanup=0;
 const playing=()=>running&&!closed&&allowed();
 let guard=recoverLocalPlayer(top,playing);
 const needed=v=>!v.error&&!v.seeking&&v.readyState>=3;
 function release(v){
   if(!v||v===top||!v.hasAttribute('src'))return;
   v.pause();v.style.opacity='0';
   v.removeAttribute('src');v.load();
 }
 function clearQueue(){
   cancelAnimationFrame(turn);turn=0;
   if(queued){release(queued);queued=null}
 }
 function play(v){
   if(!playing())return;
   guard.watch();
   v.play().catch(e=>{if(playing()&&top===v&&e.name==='NotAllowedError')note('请按 V 暂停，再按 V 播放')});
 }
 function handoff(){
   const outgoing=top;
   if(!playing()||!queued||!needed(queued)||outgoing.seeking)return;
   const fresh=queued;
   queued=null;guard.dispose();
   outgoing.pause();
   top=fresh;
   top.classList.add('ready');
   top.style.opacity='1';
   outgoing.style.transition='none';outgoing.style.opacity='0';
   guard=recoverLocalPlayer(top,playing);
   play(top);
   clearTimeout(cleanup);
   cleanup=setTimeout(()=>{if(!closed&&queued!==outgoing)release(outgoing)},280);
 }
 function tick(){
   turn=0;
   if(!playing()||!queued)return;
   const left=top.duration-top.currentTime;
   if(left>2.1||queued.error){clearQueue();return}
   if(left<=.018&&needed(queued)&&!top.seeking){handoff();return}
   turn=requestAnimationFrame(tick);
 }
 function prepare(event){
   if(event.target!==top||!playing()||top.seeking||top.paused||queued)return;
   const left=top.duration-top.currentTime;
   if(!(left<=1.55&&left>.58))return;
   if(!extra){
      extra=document.createElement('video');
      extra.className=primary.className;extra.dataset.paperId=primary.dataset.paperId;
      extra.setAttribute('aria-hidden','true');
      extra.defaultMuted=extra.muted=extra.loop=extra.playsInline=true;
      extra.addEventListener('timeupdate',prepare);
      primary.after(extra);
   }
   queued=top===primary?extra:primary;
   queued.style.transition='none';queued.style.opacity='0';queued.preload='auto';
   queued.src=src;
   turn=requestAnimationFrame(tick);
 }
 primary.addEventListener('timeupdate',prepare);
 return {
  get current(){return top},
  show(on){
    if(closed||running===on)return;
    running=on;
    if(!running){guard.stop();clearQueue();top.pause()}
    else play(top);
  },
  dispose(){
    closed=true;running=false;
    clearTimeout(cleanup);clearQueue();guard.dispose();
    primary.removeEventListener('timeupdate',prepare);
    if(extra){extra.pause();extra.removeEventListener('timeupdate',prepare);extra.removeAttribute('src');extra.load();extra.remove()}
  }
 };
}
function motionTrack(host,id,small){
 const video=nativeMode&&movieIds.includes(id),node=document.createElement(video?'video':'canvas');
 node.className='live-art';node.dataset.paperId=id;node.setAttribute('aria-hidden','true');
 if(small)host.appendChild(node);else host.prepend(node);
 let guard=null,pair=null,disposed=false,retired=false,active=false,phase=0,now=0,last=-1,request=null,ctx,visible=true;
 function show(on){
   if(active===on||disposed)return;
   active=on;
   if(video){
    if(pair){pair.show(on);return}
    if(on)guard?.watch();else guard?.stop();
    if(on)node.play().catch(e=>{if(!disposed&&active&&e.name==='NotAllowedError')note('请按 V 暂停，再按 V 播放')});else node.pause();
   }else if(on){now=performance.now();last=-1;request=requestAnimationFrame(tick)}
   else{cancelAnimationFrame(request);request=null}
 }
 function tick(ms){
   if(!active||disposed)return;
   if(last<0||ms-last>=frameBudget(id)){
     const elapsed=Math.min(Math.max(0,ms-now),180);
     phase=(phase+elapsed/1000)%12;now=ms;last=ms;
     ctx.save();
     try{
       ctx.clearRect(0,0,1600,1000);
       if(!customIds.includes(id))drawBreeze(ctx,phase,id);
       else {
         if(id===7)drawGarden(ctx,phase);
         else if(id===31)drawIris31(ctx,phase);
         else if(id>=37&&id<=42)drawPets(ctx,phase,id);
         else if(id>=43&&id<=48)drawVoyage(ctx,phase,id);
         else if(id===55)drawCoral(ctx,phase);
         else if(id===56)drawMint(ctx,phase);
         else if(id>=60&&id<=66)drawCollection(ctx,phase,id);
         else drawLightshow(ctx,phase,id);
       }
     }finally{ctx.restore()}
   }
   request=requestAnimationFrame(tick);
 }
 function sync(){
  const visibleHost=!retired&&visible&&!document.hidden&&!document.body.classList.contains('compact')&&!document.documentElement.hasAttribute('data-parked')&&(small?!menu.hidden:menu.hidden);
  const rest=!small&&deskPower.idle&&deskPower.mode==='eco';
  show(motionActive&&visibleHost&&!deskPower.covered&&!rest);
 }
 if(video){
  node.defaultMuted=true;node.muted=true;node.loop=true;node.playsInline=true;node.controls=false;
  const film=tideMap[id];
  const reveal=()=>{if(!disposed&&!retired&&!node.error&&!node.seeking&&node.readyState>=2){node.classList.add('ready')}};
  if(film&&node.requestVideoFrameCallback){
   node.classList.add('tide-movie');
   node.requestVideoFrameCallback(reveal);
  }
  node.addEventListener('playing',reveal);
  node.addEventListener('seeked',reveal);
  node.addEventListener('error',()=>{if(disposed)return;node.classList.remove('ready');if(small&&menu.querySelector('#wm-tag'))menu.querySelector('#wm-tag').textContent='本机原片未载入 · 显示静帧';else note('本机动态原片未载入，已显示静帧')});
  if(id!==1){
    if(nativeMode)node.src='https://shanhai.invalid/gallery/'+id+'.mp4';
    else if(location.protocol==='file:')node.src=new URL('./动态壁纸/'+(tideMap[id]?(id>=116?'万象新作/':'流光新作/')+tideMap[id].file:paperSource[id]+'.mp4'),document.baseURI).href;
  }else if(nativeMode)node.src='https://shanhai.invalid/loop.mp4';
  else if(location.protocol==='file:')node.src='./动态壁纸/紫月.mp4';
  if(localPlaybackRanges[id]&&node.hasAttribute('src'))pair=boundedPlayback(node,localPlaybackRanges[id]);
  else if(nativeMode&&!small&&node.hasAttribute('src'))pair=gaplessLocalVideo(node,()=>active&&!retired&&!disposed&&!document.hidden&&motionActive);
  else if(node.hasAttribute('src'))guard=recoverLocalPlayer(node,()=>active&&!retired&&!disposed&&!document.hidden&&motionActive);
 }else{
  node.width=small?1200:1600;node.height=small?750:1000;
  ctx=node.getContext('2d');ctx.scale(node.width/1600,node.height/1000);
 }
 const watcher=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()}):null;
 watcher?.observe(node);
 document.addEventListener('visibilitychange',sync);
 sync();
 return {id,get node(){return pair?.current||node},sync,show,get position(){return video?this.node.currentTime:phase},get running(){return active&&!retired},freeze(){retired=true;show(false)},dispose(){
   show(false);disposed=true;watcher?.disconnect();
   document.removeEventListener('visibilitychange',sync);
   if(video){guard?.dispose();pair?.dispose();node.removeAttribute('src');node.load()}else{node.width=0;node.height=0}
   node.remove();
 }};
}
function arrangeArtwork(root,n){
 root.classList.toggle('night-letter',darkWallpaper(n));
 root.classList.toggle('bright-art',n===148||tideMap[n]?.tone==='light'||!!studioWallpapers[n-55]?.tone.includes('light'));
 root.classList.toggle('right-air',n===58);
 root.classList.toggle('fish-air',n===60);
 root.classList.toggle('fawn-air',n===66);
 root.classList.toggle('lower-air',[61,62,63,65,67,68,69,70,74,82].includes(n));
 root.dataset.artwork=String(n);root.tide?.arrange(n);
}
function wallpaperLayer(root,n){
 deskMovie?.dispose();deskMovie=null;
 arrangeArtwork(root,n);
 const wide=Boolean(root.tide&&tideMap[n]);
 root.classList.toggle('tide-wide',wide);shell.classList.toggle('tide-fill',wide);
 shell.dataset.wall=String(n);
 if(nativeMode&&!root.querySelector(':scope>.wall-base')){
   const backing=document.createElement('div');
   backing.className='wall-base';backing.setAttribute('aria-hidden','true');root.append(backing);
 }
 if(isLive(n)&&wallPlayable(n)&&(!premiere.includes(n)||nativeMode))deskMovie=motionTrack(root,n,false);
}
function releasePreview(){
 previewMovie?.dispose();previewMovie=null;
}
function previewLive(holder,n){
 if(!isLive(n)||!wallPlayable(n)||(premiere.includes(n)&&!nativeMode)){releasePreview();return}
 if(previewMovie?.id===n){
   if(previewMovie.node.parentNode!==holder)holder.append(previewMovie.node);
   previewMovie.sync();return;
 }
 releasePreview();
 previewMovie=motionTrack(holder,n,true);
}
function liveSync(){
 deskMovie?.sync();previewMovie?.sync();
}
function flipMotion(){
 const visible=menu.hidden?deskMovie:previewMovie;
 if(!visible){note('在混搭壁纸里选择「动态」即可体验');return}
 motionActive=!motionActive;liveSync();savePrefs();
 const toggler=menu.querySelector('#wallMotion');
 if(!menu.hidden&&toggler)toggler.querySelector('b').textContent=motionActive?'暂停动效':'播放动效';
 if(menu.hidden)note(motionActive?'动态壁纸已播放':'动态壁纸已暂停');
}

function drawBreeze(c,t,id){
  const phase=t*Math.PI/6;
  for(let k=0;k<58;k++){
    const x=(k*719+id*443)%1600 + 19*Math.cos(phase+(k%9));
    const y=(k*k*127+id*53)%930 + 13*Math.sin(phase*2+k);
    c.globalAlpha=.45+.25*Math.cos(phase*2+k);
    c.fillStyle='#fff6da';
    c.beginPath();c.arc(x,y,1.2+(k%3)*.55,0,Math.PI*2);c.fill();
  }
}
