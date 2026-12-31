const device={available:[],music:{status:nativeMode?'loading':'preview'},ram:-1,cpu:-1,docs:null,compact:false,fullscreen:false};
const post=cmd=>{if(nativeMode)window.chrome.webview.postMessage(cmd)};
const widgetMap=[12,29,20,9,35,11,8,40,6,5,16,22,'codex',32,4,37,42,1,44,2,3,10,13,14,15,17,18,19,21,24,25,26,27,28,30,31,33,34,36,38,39,41,43,'files','folder','pc','bin'];
let pins=[12,29,20,9,35,11,8,40];
try{const p=JSON.parse(localStorage.getItem(prefKey+'pins'));if(Array.isArray(p)&&p.length===8&&new Set(p).size===8&&p.every(id=>widgetMap.includes(id)))pins=p}catch{}
let showing=false,switchPin=-1,widgetTimer,launchTimer;
shell.insertAdjacentHTML('beforeend',`<button id="widgetKey" aria-label="小组件" title="打开小组件　W">${I('four',25)}</button>
<aside id="widgets" hidden>
 <div class="wg-title"><strong>小组件</strong><button id="floatMode"></button><button id="wg-pin" hidden title="小窗置顶" aria-pressed="false">${I('pin',19)}置顶</button><button id="wg-close" title="关闭小组件">${I('close',22)}</button></div>
 <div class="wg-content">
 <section class="wg-music">
  <div class="wg-disc"><i></i></div><div class="wg-meta"><strong></strong><small></small></div>
  <div class="wg-controls"><button data-media="prev" title="上一首"><svg width="21" height="20" viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h3v16H4zm15 0v16L8 12z"/></svg></button><button data-media="play" title="播放或暂停">${I('play',23)}</button><button data-media="next" title="下一首"><svg width="21" height="20" viewBox="0 0 24 24"><path fill="currentColor" d="M20 4h-3v16h3zM5 4v16l11-8z"/></svg></button></div>
  <button class="wg-cloud" data-open="11" title="打开网易云音乐">${ico(11)}</button>
 </section>
 <section class="wg-stats"><div data-stat="cpu"><span>处理器</span><b>—</b><i></i></div><div data-stat="ram"><span>内存</span><b>—</b><i></i></div></section>
 <section class="wg-pins"><header>常用应用<button id="editPins">编辑</button></header><div></div></section>
 <div class="wg-row"><button id="showDocs">${I('layers',22)}最近文档${I('right',17)}</button><button id="showApps">${I('grid9',22)}全部应用${I('right',17)}</button></div>
 <footer><i></i><span></span></footer>
 </div><section class="wg-page" hidden><header><button id="wg-back">${I('left',23)}</button><strong></strong></header><div></div></section>
 <div class="wg-toast" hidden></div>
</aside>`);
const wg=box('#widgets'),wkey=box('#widgetKey'),wq=s=>wg.querySelector(s),pageW=wq('.wg-page');
function widgetFit(){
 const h=document.body.dataset.edge==='left'?472:824;
 const f=Math.min(innerWidth/454,innerHeight/h);
 shell.style.transform='scale('+f+')';shell.style.left=(innerWidth-454*f)/2+'px';shell.style.top=(innerHeight-h*f)/2+'px';
}
function setFloat(on){
 device.compact=on;document.body.classList.toggle('compact',on);fit();window.desktopCards?.refresh();
 liveSync();
 wq('#floatMode').innerHTML=I(on?'expand':'layout',17)+(on?'回到桌面':'桌面小窗');
 wq('#wg-close').hidden=on;
 wq('#wg-pin').hidden=!on||!nativeMode;wq('#wg-pin').setAttribute('aria-pressed','false');
}
function widgetNotice(t){
 if(wg.hidden){note(t);return}
 const msg=wq('.wg-toast');msg.textContent=t;msg.hidden=false;clearTimeout(widgetTimer);widgetTimer=setTimeout(()=>msg.hidden=true,2200);
}
const artIdentity=m=>JSON.stringify([m.source||'',String(m.player||''),m.title||'',m.artist||'',m.album||'']);
let activeArtwork='';
function clearArt(m){
 const next=m.status==='ready'?artIdentity(m):'';
 if(next===activeArtwork)return;
 activeArtwork=next;shell.style.removeProperty('--song-image');delete shell.dataset.artwork;
}
function applyArt(m){
 if(!activeArtwork||artIdentity(m)!==activeArtwork||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.img))return;
 const img=new Image(),key=activeArtwork;
 img.onload=()=>{if(activeArtwork===key){shell.style.setProperty('--song-image','url("'+m.img+'")');shell.dataset.artwork='ready'}};
 img.src=m.img
}
function renderMedia(){
 const rec=device.music,ready=rec.status==='ready',playing=ready&&rec.playing;
 wq('.wg-disc').classList.toggle('listening',playing);
 wq('.wg-meta strong').textContent=ready?(rec.title||'系统媒体'):(nativeMode?'暂无播放':'音乐遥控');
 wq('.wg-meta small').textContent=ready?(rec.artist||'来自系统媒体'):(rec.status==='preview'?'在 Windows 版连接播放器':rec.status==='idle'?'打开播放器，开始听歌':rec.status==='unavailable'?'未能连接系统媒体':'正在连接播放器…');
 wq('[data-media="play"]').innerHTML=playing?'<svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zm8 0h4v16h-4Z"/></svg>':I('play',23);
 wg.querySelectorAll('[data-media]').forEach(b=>{b.disabled=ready?!rec[b.dataset.media]:b.dataset.media!=='play';b.title=!ready&&b.dataset.media==='play'?'打开网易云音乐':b.dataset.media==='prev'?'上一首':b.dataset.media==='next'?'下一首':playing?'暂停':'播放'});
}
function updateStats(){
 for(const k of ['cpu','ram']){const el=wq('[data-stat="'+k+'"]');el.querySelector('b').textContent=device[k]>=0?device[k]+'%':'—';el.style.setProperty('--fraction',Math.max(device[k],0)+'%')}
 wq('footer span').textContent=nativeMode?'已连接本机　·　'+device.available.filter(t=>Number(t)).length+' 个桌面快捷方式':'预览模式　·　使用风铃岛桌面.exe 连接本机';
}
let pinsSignature=null;
function pinsDraw(){
 const sig=pins.join('|');
 if(sig===pinsSignature)return;
 pinsSignature=sig;window.desktopCards?.pins();
 wq('.wg-pins>div').innerHTML=pins.map((id,k)=>`<button data-open="${id}" data-k="${k}" title="${nicks[id]}">${ico(id)}<span>${nicks[id]}</span></button>`).join('')+(pins.length<8?'<button data-pin-add aria-label="添加常用应用">'+I('plus',24)+'<span>添加</span></button>':'');
}
let widgetIntro=null;
function warmWidgets(){
 pinsDraw();
 for(const im of wg.querySelectorAll('img'))if(im.decode)im.decode().catch(()=>{});
}
function panelBack(){
 switchPin=-1;delete pageW.dataset.route;pageW.hidden=true;wq('.wg-content').hidden=false;
 wq('.wg-pins').classList.remove('edits');wq('#editPins').textContent='编辑';window.desktopCards?.info();
}
function hideWidgets(){
 const panel=document.querySelector('#widgets');
 if(!panel||panel.hidden)return;
 if(device.compact){if(nativeMode)post('compact:off');else setFloat(false)}
 widgetIntro?.cancel();widgetIntro=null;clearTimeout(widgetTimer);wq('.wg-toast').hidden=true;
 panel.hidden=true;wkey.setAttribute('aria-expanded','false');shell.classList.remove('widget-up');device.docs=null;wq('.wg-page>div').replaceChildren();post('panel:off');
}
function showWidgets(){
 window.themeShelves?.inline?.close();window.themeShelves?.close();
 if(locked||scenery||!menu.hidden||!quick.hidden||!guide.hidden)closeLayers();
 used();wg.hidden=false;
 wkey.setAttribute('aria-expanded','true');shell.classList.add('widget-up');
 panelBack();pinsDraw();if(!wg.dataset.painted){renderMedia();updateStats();wg.dataset.painted='yes'}
 mask.hidden=false;locked=true;scene.inert=true;window.desktopCards?.refresh();
 post('panel:on');
 if(!reduced()&&!document.body.dataset.edge&&!device.compact)widgetIntro=wg.animate([{opacity:.48,transform:'translate3d(14px,0,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:155,easing:'cubic-bezier(.16,.8,.25,1)'});
}
function appChooser(index){
 switchPin=index;pageW.hidden=false;wq('.wg-content').hidden=true;
 wq('.wg-page strong').textContent=index===-1?'全部应用':index===pins.length?'添加常用应用':'替换「'+nicks[pins[index]]+'」';
 const grid=wq('.wg-page>div');grid.className='wg-grid';
 grid.innerHTML=widgetMap.filter(id=>!nativeMode||device.available.includes(String(id))).map(id=>`<button data-select="${id}" title="${nicks[id]}">${ico(id)}<span>${nicks[id]}</span></button>`).join('');
 grid.scrollTop=0;
}
function displayDocs(){
 const list=wq('.wg-page>div');list.className='wg-docs';list.replaceChildren();
 const hint=document.createElement('p');list.append(hint);
 hint.textContent=!nativeMode?'在 Windows 版查看本机最近打开的文档。':device.docs==null?'正在查找最近文档…':device.docs.length?'点击文件，使用系统默认应用打开。':'没有找到最近的本地文档。';
 (device.docs||[]).forEach((f,i)=>{
  const b=document.createElement('button');b.dataset.open='doc.'+i;
  b.innerHTML='<strong></strong><span></span>'+I('right',19);
  b.querySelector('strong').textContent=f.split('.').pop().toUpperCase();b.querySelector('span').textContent=f;list.append(b);
 });
 const button=document.createElement('button');button.dataset.open='files';button.innerHTML=ico('files')+'桌面文件夹'+I('right',19);list.append(button);
}
function openLocal(id){
 if(!nativeMode){widgetNotice('打开风铃岛桌面.exe 即可使用本机应用');return}
 post('open:'+id);
}
if(window.requestIdleCallback)requestIdleCallback(warmWidgets,{timeout:800});else setTimeout(warmWidgets,150);
wkey.onclick=()=>wg.hidden?showWidgets():closeLayers();
wq('#wg-close').onclick=closeLayers;
wq('#wg-pin').onclick=()=>post('pin');
wq('#floatMode').onclick=()=>{
  if(!nativeMode){setFloat(!device.compact);return}
  const shrink=!device.compact;
  if(binding.layer&&shrink)closeLayers();
  post('compact:'+(shrink?'on':'off'))
 };
wq('#wg-back').onclick=panelBack;
wq('#showDocs').onclick=()=>{
 pageW.hidden=false;wq('.wg-content').hidden=true;wq('.wg-page strong').textContent='最近文档';device.docs=null;displayDocs();post('docs');
};
wq('#showApps').onclick=()=>appChooser(-1);
wq('#editPins').onclick=()=>{const on=wq('.wg-pins').classList.toggle('edits');wq('#editPins').textContent=on?'完成':'编辑';if(on)widgetNotice('点选要替换的应用')};
wg.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-pin-add')){appChooser(pins.length);return}
 if(b.dataset.media){
  if(device.music.status==='ready')post('media:'+b.dataset.media);else openLocal(wq('.wg-cloud').dataset.open);
 }else if(b.dataset.open){
  if(b.dataset.k!=null&&wq('.wg-pins').classList.contains('edits'))appChooser(+b.dataset.k);
  else openLocal(b.dataset.open);
 }else if(b.dataset.select){
  const id=+b.dataset.select||b.dataset.select;
  if(switchPin===-1){openLocal(id);return}
  if(window.themeShelves){
    if(!themeShelves.replacePin(switchPin,id)){widgetNotice('未能添加，请选择其他应用');return}
  }else{
    const i=pins.indexOf(id);if(i>=0)pins[i]=pins[switchPin];pins[switchPin]=id;
    try{localStorage.setItem(prefKey+'pins',JSON.stringify(pins))}catch{}
  }
  panelBack();pinsDraw();scene?.tide?.refresh();widgetNotice('已更新常用应用');
 }
});
if(nativeMode){
 window.chrome.webview.addEventListener('message',e=>{
  const d=e.data;
  if(d.kind==='hello'){device.available=d.available;updateStats();scene?.tide?.refresh()}
  if(d.kind==='compact')setFloat(d.on);
  if(d.kind==='pin')wq('#wg-pin').setAttribute('aria-pressed',String(d.on));
  if(d.kind==='fullscreen')device.fullscreen=d.on;
  if(d.kind==='stats'){device.cpu=d.cpu;device.ram=d.ram;updateStats()}
  if(d.kind==='artwork'){applyArt(d);return}
  if(d.kind==='music'){clearArt(d);const sig=JSON.stringify(d);if(sig!==device.lastTrack){device.lastTrack=sig;device.music=d;renderMedia()}}
  if(d.kind==='docs'&&!wg.hidden&&!pageW.hidden&&wq('.wg-page strong').textContent==='最近文档'){device.docs=d.files;displayDocs()}
  if(d.kind==='fail')widgetNotice(d.text);
  if(d.kind==='launch'){
   const tag=nicks[d.id]||'文档';
   if(!d.ok){widgetNotice('未找到「'+tag+'」，请检查原快捷方式');return}
   if(!wg.hidden){widgetNotice('已请求打开 '+tag);return}
   toast.replaceChildren();toast.textContent='正在打开 '+tag;shell.classList.add('launched');clearTimeout(launchTimer);launchTimer=setTimeout(()=>shell.classList.remove('launched'),1450);
  }
 });
 post('ready');
}
setFloat(false);
