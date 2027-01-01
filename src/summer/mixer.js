function mix(start=current){
 closeLayers();menu.hidden=false;setLock(true);menu.className='mixing';
 let page=start,papers=remembered.slice(),drag=null,slide=0,tab=6,group=0,ids=[],plain=false;
 papers[current]=picture;
 const studioIDs=[57,...studioWallpapers.map((_,i)=>55+i).filter(i=>i!==57)];
 const newWall=range(24).map(n=>n+31),groups=['全部','动漫','萌宠','度假','光影'];
 const halo=['#aaa1ff','#ffb1c1','#87bfff','#ffdfa5','#8be0cc','#ff957b',
 '#b5ddff','#79ded5','#f8b4d1','#ffb684','#ffb8df','#9bcffb',
 '#6cdbc9','#b797ff','#f6dd91','#f9bddd','#ffa676','#8590ff',
 '#9fbcff','#e9c588','#ff9168','#88dfc7','#bfa5ff','#ffc0dc'];
 menu.innerHTML=`<header class="wall-header">${mark(43,'#d2d6ff')}<strong>风铃岛桌面</strong>
 <i></i><span>混搭壁纸</span><small>${art.length-1} 张</small>
 <button id="onDevice" aria-pressed="false" title="只看内置和已下载的壁纸">本机可用</button><button id="wallRandom" title="从当前分类随机挑选">${I('star4',18)}随心换</button>
 <button id="backShelf">${I('grid',19)} 主题库</button><button id="cancel" class="minor" title="关闭 · Esc">${I('close',24)}</button></header>
 <section class="wm-left">
 <div class="wm-title"><button id="backTheme" class="minor" title="上一套布局">${I('left',22)}</button><h1></h1><span></span><button id="nextTheme" class="minor" title="下一套布局">${I('right',22)}</button>
 <button id="wallMotion" class="wm-text"><i></i><b></b></button>
 <button id="viewToggle" class="wm-text" aria-pressed="false">${I('layers',19)}<b>隐藏图标</b></button>
 <button id="viewBig" class="minor" title="看大图">${I('expand',21)}</button></div>
 <div id="track" aria-label="拖动切换布局">
 <div class="slide"><img class="dk-bg" src="${art[papers[page]]}" alt=""><img class="dk-ui" src="${layers[page]}" alt=""><div class="wm-actual s28" inert hidden></div></div>
 </div>
 <div class="wm-caption"><div><span id="wm-tag"></span><strong id="wm-name"></strong></div>
 <button id="heartPaper" title="收藏壁纸" class="minor" aria-label="收藏壁纸">${I('heart',24)}</button>
 <button id="wallReset" class="wm-text">${I('reset',18)}恢复原配</button>
 <button id="tryNow">应用搭配 ${I('right',21)}</button></div>
 </section>
 <section class="wm-right"><nav class="wm-tabs"><button data-pack="6">万象 <small>30</small></button><button data-pack="5">流光 <small>30</small></button><button data-pack="3">${I('play',16)}动态 <small>${liveChoices.length}</small></button><button data-pack="4">工坊</button><button data-pack="0">图集</button><button data-pack="1">原配</button><button data-pack="2" aria-label="喜欢的壁纸" title="喜欢的壁纸">${I('heart',17)}<small></small></button></nav>
 <nav class="wm-filters"></nav>
 <div id="palette"></div></section>
 <footer>点选预览　·　按需下载　·　双击已下载壁纸应用　·　滚轮换壁纸　·　左右拖动切换布局　·　V 播放或暂停</footer>
 <section id="paperZoom" hidden><img src="${art[papers[page]]}" alt=""><button id="exitZoom" class="minor" title="退出大图 · Esc">${I('close',27)}</button><button id="prevWall" class="minor" title="上一张">${I('left',30)}</button><button id="nextWall" class="minor" title="下一张">${I('right',30)}</button><div><b></b><button id="zoomApply">应用搭配</button></div></section>`;
 const q=s=>menu.querySelector(s),all=s=>[...menu.querySelectorAll(s)];
 const track=q('#track'),bg=q('.dk-bg'),ui=q('.dk-ui'),tiles=q('#palette'),zoom=q('#paperZoom');
 let localOnly=false;
 q('#onDevice').hidden=!nativeMode;
 function syncStore(){
  const n=papers[page],status=wallStatus(n);
  const original=n===1?'紫月':pictureInfo(n);
  q('#wm-tag').textContent=(status?status+'　·　':'')+original+(remembered[page]===n?'　·　已保存':'');
  for(const button of [q('#tryNow'),q('#zoomApply')]){
   button.textContent=wallAction(n);
   button.disabled=wallStore.get(n)?.state==='checking';
   button.title=wallPlayable(n)?'应用到桌面':'从 GitHub 下载，校验后预览，再点应用搭配';
  }
  q('#wallMotion').hidden=!isLive(n)||!wallPlayable(n);
  all('[data-paper]').forEach(b=>{
    const id=Number(b.dataset.paper),x=wallStore.get(id);
    const badge=nativeMode&&x?(x.state==='fetching'?x.progress+'%':hasWall(x)?(x.state==='built'?'内置':'✓'):'↓'):'';
    b.dataset.badge=badge;b.title=paperSource[id]+' '+wallStatus(id)+(x&&!hasWall(x)?' · '+wallSize(x.bytes):'');
    b.setAttribute('aria-label',b.title);
  });
 }
 q('#onDevice').onclick=()=>{
  localOnly=!localOnly;q('#onDevice').setAttribute('aria-pressed',String(localOnly));grid();
  if(ids.length&&!ids.includes(papers[page]))select(ids[0]);
 };
 const actual=q('.wm-actual');let ghost=null;
 function discard(){ghost?.abort();ghost=null;actual.tide=null;actual.replaceChildren();delete actual.dataset.shot}
 function overlay(){
   const real=page===28||page>=31;
   ui.hidden=plain||real;
   actual.hidden=plain||!real;
   if(page!==Number(actual.dataset.shot)&&ghost)discard();
   if(real&&page!==Number(actual.dataset.shot)){
     actual.className='wm-actual s'+page;
     actual.dataset.shot=page;
     ghost=new AbortController();
     mounts[page](actual,{preview:true,reduced:()=>true,signal:ghost.signal,now:()=>new Date()});
   }
   if(real)arrangeArtwork(actual,papers[page]);
 }
 function pictureInfo(n){
  if(premiere.includes(n))return '动态初映　·　4K 60 帧　·　10 秒循环';
  if(tideMap[n])return tideMap[n].kind+'　·　'+tideMap[n].seconds+' 秒循环';
  if(n===57)return '原画动效　·　12 秒循环';
  if(n===85)return '独立插画　·　12 秒循环';
  if(n>=55)return n<=57?'微动插画':n<=59?'工坊精选 · 循环原片':n<=66?'工坊精选 · 场景动效':'工坊精选';
  return n>30?groups[1+Math.floor((n-31)/6)]+'系列':'原配壁纸';
 }
 function pulse(el,dx=0){
   if(!reduced())el.animate([{opacity:.28,transform:'translateX('+dx+'px) scale(1.018)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.18,.77,.22,1)'});
 }
 function select(n){
   const changed=papers[page]!==n;
   papers[page]=n;
   overlay();
   menu.style.setProperty('--dk',accents[page]);
   menu.style.setProperty('--halo',({146:'#eab989',147:'#d69beb',148:'#b7d6ff'})[n]||tideMap[n]?.color||studioWallpapers[n-55]?.color||(n>30?halo[n-31]:accents[n]));
   q('#wm-tag').textContent=(n===1?'本机原片':pictureInfo(n))+(isLive(n)&&n<55?'　·　动态':'')+(remembered[page]===n?'　·　已保存':'');
   q('#wallMotion').hidden=!isLive(n);
   q('#wallMotion b').textContent=motionActive?'暂停动效':'播放动效';
   q('#wm-name').textContent=paperSource[n];
   q('#heartPaper').setAttribute('aria-pressed',wallHearts.has(n));
   q('#wallReset').disabled=originalWall(page)===n;
   q('[data-pack="2"] small').textContent=wallHearts.size;
   all('[data-paper]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.paper===n));
   if(bg.dataset.id!==String(n)){
    bg.src=art[n];bg.alt=paperSource[n];bg.dataset.id=n+'';
    if(changed)pulse(bg);
   }
   if(!zoom.hidden){q('#paperZoom img').src=art[n];q('#paperZoom b').textContent=paperSource[n]}
   syncStore();
   previewLive(zoom.hidden?q('.slide'):zoom,n);
 }
 const isPet=n=>(n>=37&&n<=42)||tideMap[n]?.kind==='生灵';
 function grid(){
  const joined=tab===6?tideIDs.slice(30):tab===5?tideIDs.slice(0,30):tab===4?studioIDs:tab===0?newWall:tab===3?liveChoices:tab===1?allThemes.map(originalWall):[...wallHearts];
  const filters=tab>=5?['全部','人物','风物','生灵','幻想','光艺']:tab===4?['全部','人物动画','工坊精选','静态','微动插画']:tab===3?['全部','人像','场景动效','动物']:tab===0?groups:[];
  const strip=q('.wm-filters');
  if(strip.dataset.tab!==String(tab)){
   strip.dataset.tab=tab;
   strip.innerHTML=filters.map((name,i)=>`<button data-wgroup="${i}">${name}</button>`).join('');
  }
  ids=(localOnly?wallList.map(x=>x.id).filter(wallPlayable):joined).filter(n=>{
   if(localOnly||!group)return true;
   if(tab>=5)return tideMap[n]?.kind===filters[group];
   if(tab===4)return group===1?n===57||n===85:group===2?n>=58&&n<=84:group===3?!isLive(n):n===55||n===56;
   if(tab===3)return group===1?closePortraits.includes(n):group===2?!closePortraits.includes(n)&&!isPet(n):isPet(n);
   return 1+Math.floor((n-31)/6)===group;
  });
  all('[data-pack]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pack===tab));
  all('[data-wgroup]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.wgroup===group));
  strip.hidden=localOnly||!filters.length;
  tiles.className=ids.length===1?'wm-solo':ids.length<=8?'wm-wide':ids.length>30?'wm-dense':ids.length>24?'wm-many':'';
  tiles.innerHTML=ids.map(n=>`<button class="paper" data-paper="${n}" aria-label="${paperSource[n]}" title="${paperSource[n]}" aria-pressed="${n===papers[page]}"><img alt="" src="${tiny[n]}"><span>${I('tick',16)}</span><em>${paperSource[n]}</em></button>`).join('')||
   `<div class="wm-empty">${I('heart',44)}<b>还没有收藏壁纸</b><span>点大图下方的爱心，留住喜欢的画面。</span><button id="explore">看看新壁纸</button></div>`;
  all('[data-paper]').forEach(tile=>{if(isLive(+tile.dataset.paper))tile.classList.add('tile-live')});
  syncStore();
  q('#wallRandom').disabled=!ids.length;tiles.scrollTop=0;
  const activeTile=tiles.querySelector('[aria-pressed=true]');if(activeTile)activeTile.scrollIntoView({block:'nearest',inline:'nearest'});
  if(!reduced())tiles.animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:215});
 }
 function setLayout(n,dx=0){
  page=wrapTheme(n);
  q('.wm-title h1').textContent=kineticNames[page];
  q('.wm-title span').textContent=controls[page];
  ui.src=layers[page];ui.alt=kineticNames[page];
  q('.slide').dataset.layout=page;q('.slide').dataset.off=0;
  select(papers[page]);if(dx)pulse(q('.slide'),dx);
 }
 function enter(){
   const n=papers[page];
   if(!wallPlayable(n)){
     const x=wallStore.get(n);
     if(x.state!=='checking')post('wall:'+(x.state==='fetching'?-n:n));
     return;
   }
   remembered[page]=n;
   if(page===current){
    closeLayers();
    if(n!==picture){
     picture=n;
     document.body.style.setProperty('--art','url('+wall(n)+')');
     scene.className=scene.className.replace(/\bbg\d+\b/,'bg'+n);
     scene.style.backgroundImage='url('+wall(n)+')';
     wallpaperLayer(scene,n);
    }
    savePrefs();note('已应用　'+paperSource[n]);return;
   }
   changeTheme(page,n,{x:487,y:496});
 }
 function step(delta){
   const candidates=ids.length?ids:[papers[page]],idx=candidates.indexOf(papers[page]);
   select(candidates[(idx<0?(delta>0?0:candidates.length-1):idx+delta+candidates.length)%candidates.length]);
   const tile=q('[data-paper="'+papers[page]+'"]');
   if(tile&&zoom.hidden&&tiles.scrollHeight>tiles.clientHeight+1){
    const y=tile.offsetTop-tiles.offsetTop;
    if(y<tiles.scrollTop)tiles.scrollTop=y;
    if(y+tile.offsetHeight>tiles.scrollTop+tiles.clientHeight)tiles.scrollTop=y+tile.offsetHeight-tiles.clientHeight;
   }
 }
 function large(open){
   zoom.hidden=!open;
   for(const el of [q('.wm-left'),q('.wm-right'),q('.wall-header')])el.inert=open;
   if(open){select(papers[page]);pulse(zoom);q('#exitZoom').focus({preventScroll:true})}
   else {previewLive(q('.slide'),papers[page]);q('#viewBig').focus({preventScroll:true})}
 }
 q('#cancel').onclick=closeLayers;q('#backShelf').onclick=()=>library(false,themePage(page));
 q('#backTheme').onclick=()=>setLayout(page-1,-42);q('#nextTheme').onclick=()=>setLayout(page+1,42);
 q('#wallReset').onclick=()=>{tab=page>=61?6:page>30?5:1;group=0;grid();select(originalWall(page))};
 q('#tryNow').onclick=enter;q('#zoomApply').onclick=enter;
 q('#wallMotion').onclick=flipMotion;
 q('#viewToggle').onclick=()=>{plain=!plain;overlay();q('#viewToggle').setAttribute('aria-pressed',plain);q('#viewToggle b').textContent=plain?'显示图标':'隐藏图标'};
 q('#viewBig').onclick=()=>large(true);q('#exitZoom').onclick=q('#paperZoom img').onclick=()=>large(false);
 q('#nextWall').onclick=()=>step(1);q('#prevWall').onclick=()=>step(-1);
 q('#wallRandom').onclick=()=>{const pool=ids.filter(i=>i!==papers[page]);if(pool.length)select(pool[Math.floor(Math.random()*pool.length)])};
 q('#heartPaper').onclick=()=>{const n=papers[page];if(wallHearts.has(n))wallHearts.delete(n);else wallHearts.add(n);savePrefs();if(tab===2)grid();select(n)};
 all('[data-pack]').forEach(b=>b.onclick=()=>{localOnly=false;q('#onDevice').setAttribute('aria-pressed','false');tab=+b.dataset.pack;group=0;grid()});
 q('.wm-filters').onclick=e=>{const b=e.target.closest('[data-wgroup]');if(b){group=+b.dataset.wgroup;grid()}};
 tiles.onclick=e=>{const b=e.target.closest('[data-paper]');if(b)select(+b.dataset.paper);else if(e.target.id==='explore'){tab=6;group=0;grid()}};
 tiles.ondblclick=e=>{const b=e.target.closest('[data-paper]');if(b){select(+b.dataset.paper);enter()}};
 track.onpointerdown=e=>{if(e.button!==0||drag)return;drag={x:px(e).x,id:e.pointerId};track.setPointerCapture(e.pointerId)};
 track.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;q('.slide').style.transform='translateX('+Math.max(-60,Math.min(60,(px(e).x-drag.x)*.35))+'px)'};
 track.onpointerup=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const dx=px(e).x-drag.x;drag=null;q('.slide').style.transform='';
   if(Math.abs(dx)>63)setLayout(page-Math.sign(dx),Math.sign(-dx)*65);else if(Math.abs(dx)<6)large(true);
 };
 track.onlostpointercapture=track.onpointercancel=()=>{drag=null;q('.slide').style.transform=''};
 menu.onwheel=e=>{
   const dd=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
   if(e.ctrlKey||drag||Math.abs(dd)<3||performance.now()<slide)return;
   if(tiles.contains(e.target)&&tiles.scrollHeight>tiles.clientHeight+1)return;
   e.preventDefault();slide=performance.now()+235;step(Math.sign(dd));
 };
 deckKey=e=>{
   if(e.key.toLowerCase()==='v'){e.preventDefault();flipMotion();return}
   if(e.key==='Escape'&&!zoom.hidden){large(false);return}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const dx=e.key==='ArrowLeft'?-1:1;if(zoom.hidden)setLayout(page+dx,dx*45);else step(dx)}
   else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();step(e.key==='ArrowDown'?1:-1)}
   else if(e.key==='Enter'){if(menu.contains(e.target)&&e.target.matches('button:not([data-paper])'))return;e.preventDefault();enter()}
   else if(e.key===' '&&!menu.contains(e.target)){e.preventDefault();closeLayers()}
   else if(/^[1-9]$/.test(e.key)&&zoom.hidden)setLayout(+e.key)
 };
 previewAbort=new AbortController();
 document.addEventListener('wall-status',e=>{
   if(localOnly&&e.detail.length)grid();
   if(e.detail.includes(papers[page])){
     delete bg.dataset.id;select(papers[page]);
   }else syncStore();
 },{signal:previewAbort.signal});
 previewAbort.signal.addEventListener('abort',discard,{once:true});grid();setLayout(start);
 if(!reduced())menu.animate([{opacity:0},{opacity:1}],{duration:235});
}




