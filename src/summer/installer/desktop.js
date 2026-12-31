// Each WebView owns one playback surface. Share just the selected theme and
// pinned choices through the origin's existing local preferences.
const binding={applied:false,layer:false,input:false};
const powerKey=prefKey+'.performance';
let idleTimer=0,lastInput=-2000;
function wakeDesk(){
 const now=performance.now();
 if(!deskPower.idle&&now-lastInput<750)return;
 lastInput=now;clearTimeout(idleTimer);
 if(deskPower.idle){deskPower.idle=false;liveSync()}
 idleTimer=setTimeout(()=>{deskPower.idle=true;liveSync()},20000);
}
function performanceMode(mode){
 deskPower.mode=['smart','quality','eco'].includes(mode)?mode:'smart';
 const choice=box('#qPower');if(choice)choice.value=deskPower.mode;
 wakeDesk();liveSync();
}
function updateBinding(){
 const on=binding.applied,layer=binding.layer;
 const row=box('.q-binding');
 if(row){
  row.querySelector('span').textContent=layer?'正在使用风铃岛桌面':on?'已应用到 Windows 桌面':'仅在控制台预览';
  row.querySelector('#qApply').textContent=layer?'打开控制台':on?'回到桌面':'应用到桌面';
  row.querySelector('#qRestore').hidden=!on;
  row.classList.toggle('bound',!!on);
 }
}
function receiveSelection(e){
 if(e.key!==prefKey&&e.key!==prefKey+'pins')return;
 if(e.key===prefKey+'pins'&&window.themeShelves){themeShelves.hydratePins();scene?.tide?.refresh();return}
 let next;try{next=JSON.parse(localStorage.getItem(e.key))}catch{return}
 if(!next||typeof next!=='object')return;
 if(e.key===prefKey+'pins'){
  if(Array.isArray(next)&&next.length===8&&new Set(next).size===8&&next.every(id=>widgetMap.includes(id))){
    pins=next;pinsDraw();scene?.tide?.refresh();
  }
  return;
 }
 if(!valid(next.theme)||!Array.isArray(next.mix)||!wallOK(next.mix[next.theme]))return;
 for(const n of allThemes)if(wallOK(next.mix[n]))remembered[n]=next.mix[n];
 if(Array.isArray(next.heart)){favorites.clear();next.heart.filter(valid).forEach(n=>favorites.add(n))}
 if(Array.isArray(next.wallHearts)){wallHearts.clear();next.wallHearts.filter(wallOK).forEach(n=>wallHearts.add(n))}
 if(typeof next.motion==='boolean')motionActive=next.motion;
 if(current!==next.theme||picture!==remembered[next.theme]){
  const float=device.compact,edge=document.body.dataset.edge;
  if(float)setFloat(false);
  followingChoice=true;
  try{changeTheme(next.theme);used()}finally{followingChoice=false}
  if(float){showWidgets();setFloat(true);if(edge){wq('.wg-title strong').textContent=edge==='left'?'应用抽屉':'桌面组件';wq('#wg-close').hidden=false;wq('#floatMode').innerHTML=I('expand',17)+'回到风铃岛'}}
 }
 liveSync();
}
let followingChoice=false;
function mountDesktopAction(quickBar){
 if(!nativeMode)return;
 const b=document.createElement('button');
 b.id='qDesktop';
 b.title='在 Windows 桌面开启触边抽屉　T';
 b.setAttribute('aria-label',b.title);
 b.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3.5" width="19" height="17" rx="3"/><path d="M8 4v16m5-11 3 3-3 3"/></svg>触边';
 b.onclick=()=>{closeLayers();post('edge:start')};
 quickBar.querySelector('#qHelp').before(b);
 const row=document.createElement('div');
 row.className='q-binding';
 row.innerHTML='<span></span><button id="qRestore">恢复系统桌面</button><button id="qApply"></button>';
 const select=document.createElement('select');
 select.id='qPower';select.setAttribute('aria-label','性能模式');
 select.title='智能：空闲时降低绘制帧率，电池供电时进一步节能。画质：保持原帧率。省电：桌面无操作约 20 秒后暂停动态壁纸。所有模式在桌面被遮挡至少 99%时暂停。';
 select.innerHTML='<option value="smart">智能模式</option><option value="quality">画质优先</option><option value="eco">省电模式</option>';
 select.value=deskPower.mode;
 select.onchange=()=>{performanceMode(select.value);try{localStorage.setItem(powerKey,select.value)}catch{note('性能模式仅本次生效')}};
 row.querySelector('#qRestore').before(select);
 quickBar.querySelector('.q-actions').before(row);
 row.querySelector('#qApply').onclick=()=>{closeLayers();post('desktop:apply')};
 row.querySelector('#qRestore').onclick=()=>{closeLayers();post('desktop:restore')};
 updateBinding();
}
if(nativeMode){
 for(const event of ['pointermove','pointerdown','keydown','wheel'])document.addEventListener(event,wakeDesk,{capture:true,passive:true});
 window.addEventListener('storage',e=>{if(e.key===powerKey)performanceMode(e.newValue)});
 try{performanceMode(localStorage.getItem(powerKey))}catch{performanceMode('smart')}
 updateBinding();
 window.addEventListener('storage',receiveSelection);
 document.addEventListener('contextmenu',e=>{
   if(!binding.layer||!binding.input||locked||e.defaultPrevented||e.target.closest('button,a,input,textarea,[role="button"],[data-slot],#compass'))return;
   e.preventDefault();post('desktop:menu');
 });
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.repeat)return;
  if(document.body.dataset.edge&&e.key==='Escape'){
   e.preventDefault();e.stopImmediatePropagation();
   if(!pageW.hidden)panelBack();else post('edge:dismiss');
  }else if(e.key.toLowerCase()==='t'&&!device.compact&&(!locked||!quick.hidden)&&!e.target.closest?.('input,textarea,[contenteditable]')){
   e.preventDefault();e.stopImmediatePropagation();closeLayers();post('edge:start');
  }
 },true);
 wq('#wg-close').addEventListener('click',e=>{
   if(document.body.dataset.edge){e.stopImmediatePropagation();post('edge:dismiss')}
 },true);
 window.chrome.webview.addEventListener('message',e=>{
   const d=e.data;
   if(d.kind==='economy'){
     const resume=deskPower.covered&&!d.covered;
     deskPower.covered=!!d.covered;deskPower.battery=!!d.battery;
     document.documentElement.toggleAttribute('data-obscured',deskPower.covered);
     if(resume)wakeDesk();
     liveSync();return;
   }
   if(d.kind==='binding'){
     Object.assign(binding,d);
     document.body.toggleAttribute('data-wall-layer',!!binding.layer);
     window.planeInsets=d.layer?d.gap:null;
     updateBinding();fit();return;
   }
   if(d.kind==='bindFailed'){note('还未应用到桌面，请点上方按钮重试');return}
   if(d.kind!=='desktop')return;
   const cmd=d.action;
   if(cmd==='suspend'||cmd==='resume'){
     if(!document.body.dataset.edge)document.documentElement.toggleAttribute('data-parked',cmd==='suspend');
     liveSync();return;
   }
   // Reset the web surface before changing the native frame. Avoid posting a
   // compact:off in response to an intentional park or edge switch.
   if(device.compact)setFloat(false);
   delete document.body.dataset.edge;
   clearTimeout(widgetTimer);
   wq('.wg-toast').hidden=true;
   wq('.wg-title strong').textContent='桌面组件';
   const edge=cmd==='left'||cmd==='right';
   document.documentElement.toggleAttribute('data-parked',cmd==='park'||cmd==='fold'||edge);
   closeLayers();
   if(edge){
     document.body.dataset.edge=cmd;
     showWidgets();
     for(const a of wg.getAnimations())a.finish();
     setFloat(true);
     wq('.wg-title strong').textContent=cmd==='left'?'应用抽屉':'桌面组件';
     wq('#wg-close').hidden=false;
     wq('#wg-close').title='收起　Esc';
     wq('#floatMode').innerHTML=I('expand',17)+'回到风铃岛';
     post('edge:painted:'+cmd);
   }else{
     wq('#wg-close').title='关闭小组件';
     if(cmd==='quick')quickSet();
     if(cmd==='gallery')library();
     if(cmd==='walls')mix();
     if(cmd==='mini'){showWidgets();post('compact:on')}
     if(cmd==='help')help();
     if(cmd==='play')flipMotion();
     if(cmd==='next')arrow(1);
     liveSync();
   }
 });
}

