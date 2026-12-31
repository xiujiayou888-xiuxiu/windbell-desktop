const shell=document.querySelector('main');
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const instructions=['','碰左右边缘打开抽屉，点图钉固定','划过底栏，向上甩出图标，点击九宫格找应用','按住圆心划向图标，松手启动，滚轮换组','上下拖动玉坠收放画卷，滚轮换页','拖动图标换位，点右侧文件夹展开素材','点站名换乘，点击车票上的应用检票','点扇轴收放折扇，滚轮换组','打开背包，拖动图标交换位置','沿航线拖动光标换组，点星图上的应用','划过气泡选择应用，滚轮换组','拖动唱片换专辑，点曲目打开应用','点提手收放玩具盒，彩色按钮换组','上下拖动挡杆或滚动鼠标换挡','点专注开始 25 分钟计时，再点可暂停','点令牌展开应用，滚轮翻到下一组',"按猫爪肉垫切换分组，点击图标打开应用","点加号把常用的应用叠在甜筒上","点纸飞机展开或收起，点击分类换组","翻动照片换组，轻点日历翻月","拖动调频条选应用，按旋钮打开","划过灯串，点击灯泡打开应用","点击夜空放烟花，点水灯打开应用","点提灯收放应用，滚轮切换分组","转一转摇出应用，再点它打开","切换卡带，方向键选应用，按 A 打开","点柚子收放水晶浮盘，点玉牌换组","拖动星轨旋转，点星球上的应用","滑动图标区换组，点编辑分类调整应用","滑动卡片换组，点击应用打开","点橙色月亮，跟着圆环放松一分钟"];
const accents=['','#dec6ff','#d4f2ff','#8deafa','#ffdfba','#ff9464','#f9db82','#ffbadc','#ffc982','#ffbe7d','#6ff1f7','#ffc68b','#c5f6df','#ffa1d5','#ffbeb0','#ffd98b',"#ffc59d","#a3e4f5","#cbff89","#ff986b","#ffc282","#94f6d2","#ffbd96","#ffdf85","#ff8a76","#7ee4bd","#72ccb9","#ffdf89","#cfdbff","#ffa8c9","#8ce5f5"];
const mounts=[null,mountAnime,mountCoast,mountCyber,mountInk,mountStudio,mount6,mount7,mount8,mount9,mount10,mount11,mount12,mount13,mount14,mount15,mount16,mount17,mount18,mount19,mount20,mount21,mount22,mount23,mount24,mount25,mount26,mount27,mount28,mount29,mount30];
for(const t of tideCatalog){instructions.push(t.tip);accents.push(t.color);mounts.push((root,api)=>mountTide(root,api,t))}
const px=(e)=>{const r=shell.getBoundingClientRect();return {x:(e.clientX-r.left)*1600/r.width,y:(e.clientY-r.top)*1000/r.height}};
let current=3,picture=3,session,dispose,scene,lastPulse,popTime,helperTime,locked=false;
const recent=[];
shell.style.setProperty('--paper','url('+wall(4)+')');

shell.innerHTML=`<div id="port"></div><div id="cue"></div><div id="focusToast" role="status"></div><div id="guide" hidden></div><div id="deck" hidden></div>
<button id="returnIcons" hidden title="" aria-label="回到桌面"></button><button id="lightbox" hidden aria-label="收起快捷菜单" tabindex="-1"></button>
<div id="compass">
 <div id="rails"><button title="上一套　←" id="prior">${I('left',19)}</button><strong></strong><button title="下一套　→" id="after">${I('right',19)}</button></div>
 <button id="switcher" class="first" aria-label="切换桌面" aria-expanded="false" title="点击切换主题 · 滚轮快切 · 右键打开主题库">${mark(35,'var(--tone)')}<i></i></button>
 <div id="label">切换桌面 ${I('right',16)}</div>
</div>
<div id="quick" hidden></div>`;
const box=s=>shell.querySelector(s),menu=box('#deck'),compass=box('#compass'),cue=box('#cue'),guide=box('#guide'),toast=box('#focusToast');
let reachX=0,reachY=0;
function fit(){
 if(document.body.classList.contains("compact")){widgetFit();return}
 const [l,t,r,b]=window.planeInsets?window.planeInsets.map(n=>n/devicePixelRatio):[0,0,0,0];
 const z=Math.max(.05,Math.min((innerWidth-l-r)/1600,(innerHeight-t-b)/1000));
 shell.style.transform='scale('+z+')';shell.style.left=(innerWidth+l-r-1600*z)/2+'px';shell.style.top=(innerHeight+t-b-1000*z)/2+'px';
 reachX=Math.max(0,Math.min(window.planeInsets?900:200,((innerWidth+Math.abs(l-r))/z-1600)/2));reachY=Math.max(0,Math.min(window.planeInsets?640:100,((innerHeight+Math.abs(t-b))/z-1000)/2));
 // The taskbar can occupy just one edge. The wallpaper spans the
 // entire monitor, while buttons remain inside the work area.
 const dx=(innerWidth+l-r-1600*z)/2,dy=(innerHeight+t-b-1000*z)/2;
 const sides=[dx/z,dy/z,(innerWidth-dx)/z-1600,(innerHeight-dy)/z-1000];
 for(const [i,side] of ['left','top','right','bottom'].entries()){
   shell.style.setProperty('--bleed-'+side,Math.max(0,sides[i])+'px');
 }
 shell.style.setProperty('--control-x',Math.max(0,((innerWidth-l-r)/z-1600)/2)+'px');
 shell.style.setProperty('--control-y',Math.max(0,((innerHeight-t-b)/z-1000)/2)+'px');
 shell.style.setProperty('--extra-x',reachX+'px');shell.style.setProperty('--extra-y',reachY+'px');
}
window.addEventListener('resize',fit);fit();
function used(){clearTimeout(helperTime);cue.classList.remove('show')}
function tip(text,duration=5600){used();cue.innerHTML=I('star4',15)+'<span>'+text+'</span>';cue.classList.add('show');helperTime=setTimeout(used,duration)}
function note(t){tip(t,2150)}
function launch(id,src){
 if(window.themeShelves&&themeShelves.handleAdd(id,src))return;
 if(!src||!scene.contains(src))return;
 used();
 const r=(src.querySelector('.ico')||src).getBoundingClientRect(),s=px({clientX:r.x+r.width/2,clientY:r.y+r.height/2});
 const tag=nicks[id]||String(id);if(nativeMode)post('open:'+id);
 const destX=727,destY=45;
 if(!reduced()){
   const fly=document.createElement('div');fly.className='fly';fly.innerHTML=ico(id);shell.append(fly);
   const tr=(x,y,z)=>'translate('+(x-28)+'px,'+(y-28)+'px) scale('+z+')';
   const fx=fly.animate([{transform:tr(s.x,s.y,1),opacity:.96},{transform:tr(s.x,s.y-45,1.56),opacity:1,offset:.26},{transform:tr((s.x+destX)*.5,Math.min(s.y-16,(s.y+destY)*.45),1.05),offset:.61},{transform:tr(destX,destY,.48),opacity:.4}],{easing:'cubic-bezier(.27,.62,.32,1)',duration:475});fx.onfinish=()=>fly.remove();
   const rip=document.createElement('i');rip.className='shock';rip.style.cssText='left:'+s.x+'px;top:'+s.y+'px';shell.append(rip);
   let a=rip.animate([{opacity:.95,transform:'scale(.24)'},{opacity:0,transform:'scale(1.6)'}],{duration:440,easing:'ease-out'});a.onfinish=()=>rip.remove();
 }
 clearTimeout(lastPulse);clearTimeout(popTime);
 shell.dataset.launched=String(id);
 if(recent[0]!==id){const ix=recent.indexOf(id);if(ix!==-1)recent.splice(ix,1);recent.unshift(id);recent.length=Math.min(5,recent.length)}
 lastPulse=setTimeout(()=>{
   if(nativeMode)return;toast.innerHTML=ico(id)+'<b>'+tag+'</b><span>模拟启动</span>'+I('tick',18);
   shell.classList.add('launched');popTime=setTimeout(()=>shell.classList.remove('launched'),1370);
 },reduced()?0:295);
}

const home=box('#switcher'),quick=box('#quick'),mask=box('#lightbox');
let scenery=false;
function bareWallpaper(on){
 if(on&&(!scene?.tide||device.compact))return;
 if(on){closeLayers();scene.tide.closeEdge()}
 scenery=on;shell.classList.toggle('scenery',on);window.desktopCards?.refresh();
 if(scene?.tide)scene.tide.ctx.world.inert=on;
 box('#returnIcons').hidden=!on;
 if(on){
  box('#returnIcons').focus({preventScroll:true});tip('单击画面或按 Esc 回到桌面',2100)
 }else used();
}
box('#returnIcons').onclick=()=>bareWallpaper(false);
shell.addEventListener('dblclick',e=>{
 if(e.button===0&&scene?.tide&&!locked&&!scenery&&e.target===scene)bareWallpaper(true);
});
function setLock(on){
 if(on)window.themeShelves?.close();else window.themeShelves?.afterUnlock();
 locked=on;scene.inert=on;if(on)scene.tide?.closeEdge();
 compass.inert=!menu.hidden||!guide.hidden;
 mask.hidden=quick.hidden;
 shell.classList.toggle('covered',compass.inert);
 shell.classList.toggle('picking',!quick.hidden);
 window.desktopCards?.refresh();
 liveSync();
 used()
}
function closeLayers(){
 if(scenery)bareWallpaper(false);
 previewAbort?.abort();previewAbort=null;
 releasePreview();
 if(typeof hideWidgets==="function")hideWidgets();
 menu.hidden=guide.hidden=quick.hidden=true;menu.onclick=menu.onwheel=menu.oncontextmenu=null;
 if(menu.childElementCount)menu.replaceChildren();
 if(quick.childElementCount){quick.onclick=null;quick.replaceChildren()}
 home.setAttribute('aria-expanded','false');
 if(scene)setLock(false)
}
function changeTheme(num,wp=remembered[num],at={x:800,y:43}){
 const prior=scene;closeLayers();if(session)session.abort();if(dispose)dispose();
 // Keep the visible video frame behind the circular wipe, without decoding it twice.
 const held=prior&&!reduced()&&deskMovie?.node?.tagName==='VIDEO'?deskMovie:null;
 if(held){held.freeze();deskMovie=null}
 clearTimeout(lastPulse);clearTimeout(popTime);shell.classList.remove('launched');
 session=new AbortController();current=num;picture=wp;
 shell.dataset.theme=String(num);shell.style.setProperty('--mini-art','url('+tiny[wp]+')');shell.style.setProperty('--tone',accents[num]);
 document.body.style.setProperty('--art','url('+wall(wp)+')');
 scene=document.createElement('div');scene.id='scene';scene.className='s'+num+' bg'+wp;scene.style.backgroundImage='url('+wall(wp)+')';
 if(prior){prior.inert=true;prior.removeAttribute('id');prior.classList.add('retired')}
 box('#port').append(scene);
 const api={point:px,reduced,launch,used,note,now:()=>new Date(),signal:session.signal};
 dispose=mounts[num](scene,api);
 wallpaperLayer(scene,wp);
 window.desktopCards?.sceneChanged();
 box('#rails strong').textContent=kineticNames[num];document.title=kineticNames[num]+' · 风铃岛桌面';if(prior){savePrefs();home.classList.remove('first');}
 tip(instructions[num],6200);
 if(prior){
  if(reduced())prior.remove();
  else{
   const bleed=scene.classList.contains('tide-wide'),x=at.x+(bleed?reachX:0),y=at.y+(bleed?reachY:0);
   const fx=scene.animate([{clipPath:'circle(0px at '+x+'px '+y+'px)'},{clipPath:'circle(2370px at '+x+'px '+y+'px)'}],{duration:470,easing:'cubic-bezier(.46,.12,.15,1)'});
   fx.onfinish=fx.oncancel=()=>{prior.remove();held?.dispose()};
  }
 }
}

function arrow(n){changeTheme(wrapTheme(current+n),undefined,{x:1537,y:58})}
box('#prior').onclick=()=>arrow(-1);box('#after').onclick=()=>arrow(1);
home.onclick=()=>quick.hidden?quickSet():closeLayers();
mask.onclick=closeLayers;
home.oncontextmenu=e=>{e.preventDefault();library()};
let wheelAt=-1000;
compass.addEventListener('wheel',e=>{
 if(e.ctrlKey||!quick.hidden||Math.abs(e.deltaY)<2)return;
 e.preventDefault();if(performance.now()-wheelAt<285)return;
 wheelAt=performance.now();arrow(Math.sign(e.deltaY));
},{passive:false});
async function fullscreen(){if(nativeMode){post("full");return}try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{note('请用浏览器的全屏功能查看')}}

function help(){
 if(!guide.hidden){closeLayers();return}
 closeLayers();
 guide.innerHTML=`<div><button id="leaveGuide" title="关闭提示">${I('close',23)}</button><h2>${kineticNames[current]}</h2>
 <div>${instructions[current]}</div>
 <p><kbd>风铃</kbd>点开快切，右键进入主题库</p>
 <p><kbd>滚轮</kbd>移到风铃图标上，滚动换主题</p>
 <p><kbd>空格</kbd>打开主题库</p><p><kbd>B</kbd>浏览 ${art.length-1} 张壁纸</p><p><kbd>V</kbd>暂停或播放动态壁纸</p><p><kbd>←　→</kbd>前后切换</p><p><kbd>Q</kbd>快速切换桌面</p><p><kbd>W</kbd>打开或收起小组件</p><p><kbd>F</kbd>全屏体验</p>
 ${current>=31?'<p><kbd>D</kbd>切换双排底栏与原布局</p><p><kbd>右键</kbd>替换常用组的应用</p><p><kbd>C</kbd>只看壁纸，也可双击桌面空白处</p>':''}<aside>${nativeMode?"本机模式 · 点击会打开电脑上的应用。":"离线预览 · 打开同目录的风铃岛桌面.exe 可接入本机。"}</aside></div>`;
 guide.hidden=false;setLock(true);box('#leaveGuide').onclick=closeLayers;
 if(nativeMode&&typeof mountDesktopAction==='function'){
   guide.querySelector('aside').textContent='打开后自动应用到 Windows 桌面，右上角随时换风格。按 G 管理分类，除动漫沉浸外可按 Shift + G 查看完整分类。按 T 单独开启托盘触边。右键托盘图标可恢复系统桌面。';
 }
}
guide.onclick=e=>{if(e.target===guide)closeLayers()};
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
 if(scenery){
   const key=e.key.toLowerCase();
   if(key==='escape'||key==='c'){bareWallpaper(false);e.preventDefault();return}
   if(key==='arrowright'||key==='arrowleft'){
     e.preventDefault();const step=key==='arrowright'?1:-1;const from=current>=61?61:31;changeTheme(from+(current-from+step+30)%30);bareWallpaper(true);used();return;
   }
   if(!['f','v'].includes(key))bareWallpaper(false);
 }
 if(e.key==='Escape'&&!locked&&scene?.tide?.dismiss()){e.preventDefault();return}
 if(e.key==='Escape'&&nativeMode&&device.fullscreen&&!locked){fullscreen();return}
 if(e.key==='Escape'&&locked){if(!menu.hidden&&menu.querySelector('#paperZoom:not([hidden])'))deckKey(e);else closeLayers();e.preventDefault();return}
 if(/input|textarea|select/i.test(e.target.tagName)||e.target.isContentEditable)return;
 if(!locked&&current>=31&&e.key.toLowerCase()==='c'){e.preventDefault();bareWallpaper(true);return}
 if(!locked&&current>=31&&e.key.toLowerCase()==='d'){e.preventDefault();scene.tide?.dockMode();return}
 if(document.body.classList.contains('compact'))return;
 if(e.key.toLowerCase()==='w'){box('#widgetKey').click();return}
 if(!box('#widgets').hidden)return;
 if(!menu.hidden){deckKey(e);return}
 if(!guide.hidden)return;
 if(e.key.toLowerCase()==='v'){e.preventDefault();flipMotion();return}
 if(e.key.toLowerCase()==='b'){e.preventDefault();mix();return}
 if(e.key===' '&&e.target.closest('button'))return;
 if(e.key===' '){e.preventDefault();library()}
 else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();arrow(e.key==='ArrowRight'?1:-1)}
 else if(/^[1-9]$/.test(e.key)){changeTheme(+e.key)}
 else if(e.key.toLowerCase()==='h')help();
 else if(e.key.toLowerCase()==='q')home.click();
 else if(e.key.toLowerCase()==='f')fullscreen();
});
const nativeMode=!!window.chrome?.webview&&location.origin==='https://shanhai.invalid';
motionActive=typeof saved.motion==='boolean'?saved.motion:!reduced();




