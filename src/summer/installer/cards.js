// A small, local desktop widget host. Cards use only resolved shortcut IDs.
// No configuration can contain a path, shell argument, URL, script or file name.
function mountDesktopCards(){
 const storeKey=prefKey+'.desktop.widgets.1', timerKey=storeKey+'.focus';
 const known=key=>key==='brand'?'brand':widgetMap.find(a=>String(a)===String(key));
 const name=id=>nicks[known(id)]||'应用';
 const icon=id=>ico(known(id)??'files');
 const permitted=id=>known(id)!=null&&(!nativeMode||device.available.includes(String(id)));
 const cap=(a,l,h)=>Math.max(l,Math.min(h,a)), nums=v=>Number.isFinite(v);
 const glyph=(d,s=18)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
 const plus=glyph('M5 12h14M12 5v14'),minus=glyph('M5 12h14');
 const dots=glyph('M5 12h.6m6.1 0h.6m6.1 0h.6',23);
 const grip=glyph('M8 5h.5M15.5 5h.5M8 12h.5M15.5 12h.5M8 19h.5M15.5 19h.5');
 const rightUp=glyph('M6 18 18 6M7 6h11v11',15);
 const playerPath={pause:'M8 5v14M16 5v14',play:'M7 4 20 12 7 20Z',prev:'M4 4v16M20 5 8 12l12 7Z',next:'M20 4v16M4 5l12 7-12 7Z',reset:'M3 4v6h6M4 9a8.5 8.5 0 1 1 1 8'};
 const types={
  music:{title:'正在播放',desc:'跟随播放状态，点「词」打开歌词',app:11,feed:1,sz:[356,152],mini:[302,91],tone:'plum'},
  stats:{title:'系统状态',desc:'查看实时处理器和内存占用',app:3,feed:2,sz:[312,158],mini:[282,95],tone:'teal'},
  drive:{title:'磁盘空间',desc:'查看本机磁盘，点开此电脑',app:'pc',feed:4,sz:[304,156],mini:[268,96],tone:'blue'},
  weather:{title:'天气',desc:'自动定位或选城市 · 三天预报',section:'日常',sz:[298,218],mini:[268,109],tone:'night'},
  clock:{title:'时钟日历',desc:'本机时间、日期和本周日历',app:6,sz:[310,187],mini:[268,109],tone:'paper'},
  focus:{title:'专注计时',desc:'开始或暂停计时，打开工作应用',app:35,sz:[300,151],mini:[265,98],tone:'sun'},
  recent:{title:'最近文档',desc:'按类型筛选最近文档，点击打开',app:40,feed:8,sz:[340,231],mini:[296,110],tone:'paper'},
  group:{title:'常用应用',desc:'同步抽屉里的两排应用',sz:[345,218],mini:[300,116],tone:'night'},
  link:{title:'应用快捷方式',desc:'任选一个应用放在桌面',sz:[211,90],mini:[93,94],tone:'slate'}
 };
 const reg=kind=>Object.hasOwn(types,kind)?types[kind]:null;
 const safeId=id=>Object.hasOwn(types,id)||/^link\.[\w]+$/.test(id);
 const storageRead=key=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}};
 function item(kind,app){
   const def=types[kind];
   return {skin:'auto',id:kind==='link'?'link.'+app:kind,kind,app:app??def.app,small:false,light:def.tone==='paper',x:null,y:null};
 }
 function readStore(){
   const raw=storageRead(storeKey),items=[],unique=new Set();
   if(!raw||!Array.isArray(raw.items))return {items:[item('music')],hidden:false};
   for(const c of raw.items){
     if(!c||!reg(c.kind)||!safeId(c.id)||unique.has(c.id)||items.length>=18)continue;
     const def=types[c.kind],n=item(c.kind,def.mobile&&!def.choices?.includes(known(c.app))?def.app:known(c.app));
     if(typeof c.peer==='string'&&safeId(c.peer)&&c.peer!==c.id){n.peer=c.peer;n.axis=c.axis==='stack'?'stack':'row';n.lead=!!c.lead}
     n.factor=nums(c.factor)?cap(c.factor,.65,1.5):1;
     n.home=Number.isInteger(c.home)?c.home:current;
     n.places={};
     for(const [k,p] of Object.entries(c.places||{}))if(+k>=1&&+k<=90&&Array.isArray(p)&&nums(p[0])&&nums(p[1]))n.places[k]=[cap(p[0],16,1568),cap(p[1],16,968)];
     n.manualAxis=!!c.manualAxis;
     n.transparency=cap(Math.round(+c.transparency||0),0,100);
     n.skin=['auto','desk','light','dark'].includes(c.skin)?c.skin:!!c.light!==(def.tone==='paper')?(c.light?'light':'dark'):'auto';
     if(n.id!==c.id||c.kind==='link'&&known(c.app)==null)continue;
     for(const k of ['small','light','fixed'])n[k]=!!c[k];
     if(nums(c.x)&&nums(c.y)){n.x=cap(c.x,9,1500);n.y=cap(c.y,10,915)}
     items.push(n);unique.add(c.id);
   }
   return {items,hidden:raw.hidden===true};
 }
 const layer=document.createElement('div');layer.id='ds-layer';layer.setAttribute('aria-label','桌面组件');
 const stamp=document.createElement('div');stamp.id='desk-time';stamp.hidden=true;stamp.innerHTML='<time></time><small></small><span>'+dots+'</span>';layer.append(stamp);
 stamp.tabIndex=0;stamp.setAttribute('role','button');stamp.setAttribute('aria-label','时钟大小和背景透明度');stamp.title='调整大小和背景透明度';
 const timeKey=storeKey+'.autoTime';
 function readTime(){
   const p=storageRead(timeKey)||{};
   return {id:'autoTime',kind:'clock',factor:nums(p.factor)?cap(p.factor,.65,1.5):1,transparency:nums(p.transparency)?cap(p.transparency,0,100):0};
 }
 let autoTime=readTime();
 function saveTime(){
   try{localStorage.setItem(timeKey,JSON.stringify({factor:autoTime.factor,transparency:autoTime.transparency}))}catch{message('时钟设置未能保存')}
 }
 function timeSettings(e){
   e.preventDefault();e.stopPropagation();if(locked)return;
   if(editing===autoTime.id)hideMenu();else showMenu(autoTime);
 }
 stamp.onclick=stamp.oncontextmenu=timeSettings;
 stamp.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')timeSettings(e)};
 const pop=document.createElement('div');pop.id='ds-pop';pop.hidden=true;
 const systems=document.createElement('div');
 systems.id='system-pair';systems.setAttribute('role','group');systems.setAttribute('aria-label','系统位置');
 for(const [id,label,path] of [
   ['pc','此电脑','M4 3.5h16a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2ZM12 17v4m-4 0h8'],
   ['bin','回收站','M3.5 6h17M9 6V3h6v3M5.5 6l1 13a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2l1-13M10 10v7m4-7v7']
 ]){
   const b=document.createElement('button');b.type='button';b.dataset.system=id;
   b.title=id==='pc'?'打开此电脑（我的电脑）':'打开回收站';
   b.innerHTML=glyph(path,21)+label;
   b.onclick=e=>{e.stopPropagation();openLocal(id)};
   systems.append(b);
 }
 layer.append(systems);
 shell.append(layer,pop);
 let config,audio=0,raf=0,clockHandle=null,gesture=null,ignoreClick=null,editing='',editTarget='',volumes=null,recents=null,initial=true;
 const find=id=>config.items.find(c=>c.id===id),panel=wq('.wg-page>div');
 const nodes=new Map(),history=[];
 const phone=phoneCards({types,known,permitted,name,icon,find,nodes,layer,storageRead,message,commit,go,glyph,storeKey,target});
 // Old layouts can still contain retired cards. Preserve other items verbatim,
 // including local shortcuts which may not have arrived from the native host yet.
 const previous=storageRead(storeKey);
 if(Array.isArray(previous?.items)){
   const keep=previous.items.filter(c=>!['assist','reply'].includes(c?.kind));
   if(keep.length!==previous.items.length)try{localStorage.setItem(storeKey,JSON.stringify({...previous,items:keep}))}catch{}
 }
 config=readStore();
 const studio=cardStudio({storageRead,storeKey,nodes,find,post,message,pop,hideMenu,move,cardRect,cap});
 const safe=()=>!document.hidden&&!device.compact&&!document.documentElement.hasAttribute('data-parked')&&!document.body.dataset.edge;
 function save(){
   try{localStorage.setItem(storeKey,JSON.stringify(config))}catch{widgetNotice('桌面组件未能保存，请检查本机存储')}
 }
 function message(text){if(wg.hidden)note(text);else widgetNotice(text)}
 function target(c){
   if(c.kind==='music'&&!c.fixed&&device.music.status==='ready'&&permitted(device.music.player))return known(device.music.player);
   return known(c.app);
 }
 function go(c){
   if(c.kind==='looks'){library();return}
   const id=target(c);
   if(!permitted(id)){message('未找到'+name(id)+'，请在组件菜单更换应用');return}
   openLocal(String(id));
 }
 function toggleFeeds(){
   const on=!config.hidden&&safe()&&!scenery&&!shell.classList.contains('covered');
   const active=on&&!document.documentElement.hasAttribute('data-obscured');
   layer.hidden=!on;studio.toggle(active);
   layer.inert=locked;
   if(!on||locked){hideMenu();island.close()}if(on&&!locked)queueLayout();
   const mask=active?config.items.reduce((m,x)=>m|(types[x.kind].feed||0),(island.music()?1:0)|phone.feeds(on,config.items)):phone.feeds(false,[]);
   if(mask!==audio){audio=mask;post('feeds:'+mask);if(!(mask&8))recents=null}
   clearInterval(clockHandle);clockHandle=null;
   if(active){drawTime();if(listening.isOpen())listening.refresh();clockHandle=setInterval(drawTime,1000)}
 }
 function switchInfo(){
   const btn=wq('#wg-add');
   const sub=!pageW.hidden&&!!pageW.dataset.route;
   btn.setAttribute('aria-label',sub?'返回桌面组件':'添加桌面组件');btn.title=sub?'返回桌面组件':'添加或管理桌面组件';
   btn.classList.toggle('ds-in',sub);
   const a=wq('#ds-manage');
   if(a)a.textContent=config.hidden?'桌面组件已隐藏':'已放置 '+config.items.length+' 个组件';
 }
 function appChip(id){return '<span class="ds-appchip">'+icon(id)+'<b>'+name(id)+'</b>'+rightUp+'</span>'}
 const listening=listeningPanel({find,go,message,layout:()=>{const c=find('music'),e=nodes.get('music');if(!c||!e)return;dimensions(c,e);layout()},target,nodes,glyph,name,icon});
 function mediaBtn(m,label){return '<button data-cmd="'+m+'" class="ds-player" title="'+label+'" aria-label="'+label+'">'+glyph(playerPath[m],m==='play'?21:17)+'</button>'}
 function body(c){
   if(reg(c.kind).mobile)return '<div class="ph-body"></div>';
   switch(c.kind){
    case 'music':return '<button class="ds-art ds-open" aria-label="打开播放器"><span class="ds-vinyl"><i></i></span></button><button class="ds-track" data-listen="track" aria-expanded="false"><strong></strong><span></span></button><div class="ds-transport">'+mediaBtn('prev','上一首')+mediaBtn('play','播放')+mediaBtn('next','下一首')+listening.wordsHtml()+'</div>'+listening.markup();
    case 'stats':return '<div class="ds-meters">'+['cpu','ram'].map((key,i)=>'<div data-meter="'+key+'"><small>'+(i?'内存':'处理器')+'</small><strong>—</strong><svg viewBox="0 0 112 28" preserveAspectRatio="none" aria-hidden="true"><polyline/></svg></div>').join('')+'</div>';
    case 'drive':return '<div class="ds-vols">正在读取磁盘…</div>';
    case 'weather':return '<div class="sky-view"></div>';
    case 'clock':return '<div class="face-art"></div><div class="ds-time"><time></time><b></b></div><div class="ds-week"></div>';
    case 'focus':return '<div class="ds-count"><button data-act="length" title="切换 15、25 或 45 分钟" aria-label="切换专注时长"><time></time><small></small></button><button data-act="start" title="开始专注">'+glyph(playerPath.play,21)+'</button><button data-act="reset" aria-label="重置" title="重置">'+glyph(playerPath.reset)+'</button></div>';
    case 'recent':return '<div class="ph-doc-tabs">'+['全部','文档','表格','演示','PDF'].map((label,i)=>'<button data-doc-mode="'+i+'" aria-pressed="'+(i===docMode)+'">'+label+'</button>').join('')+'</div><div class="ds-docs">查找最近文档…</div>';
    case 'group':return '<div class="ds-pins"></div>';
    case 'link':return '<button class="ds-link ds-open">'+icon(c.app)+'<span>'+name(c.app)+'</span></button>';
   }
 }
 function make(c){
  const d=reg(c.kind),el=document.createElement('section');
  el.className='ds-card';el.dataset.kind=c.kind;el.dataset.tile=c.id;
  el.setAttribute('aria-label',c.kind==='link'?name(c.app):d.title);
  const hdr=c.kind==='weather'?'<button class="sky-title" data-sky="place"></button>':c.kind==='group'?'<span class="ds-tag">常用应用</span>':c.kind==='link'?'':'<button class="ds-open ds-chip"></button>';
  el.innerHTML='<header>'+hdr+'<button data-act="drag" title="单击设置，按住拖动或用方向键移动" aria-label="组件设置，按住拖动或用方向键移动">'+grip+'</button><button data-act="options" title="组件设置" aria-label="组件设置">'+dots+'</button></header>'+body(c);
  if(c.kind==='music')el.insertAdjacentHTML('beforeend','<span aria-hidden="true" class="music-wave"><i></i><i></i><i></i><i></i><i></i></span>');
  el.insertAdjacentHTML('beforeend','<button data-act="resize" title="拖动缩放 · 双击恢复 100%" aria-label="调整大小" tabindex="-1">'+glyph('M6 18 18 6M13 18l5-5',17)+'</button><output class="ds-percent" hidden></output>');
  el.addEventListener('dragstart',e=>e.preventDefault());
  el.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();const cur=find(el.dataset.tile);if(cur)showMenu(cur)});
  return el;
 }
 function labelChip(c,el){
   if(c.kind==='group')return;
   const id=target(c),btn=el.querySelector('.ds-chip');
   const m=device.music;
   const generic=c.kind==='music'&&!c.fixed&&m.status==='ready'&&m.source==='system'&&!permitted(m.player);
   if(btn&&(btn.dataset.app!==String(id)||btn.classList.contains('ds-unmapped')!==generic)){
     btn.classList.toggle('ds-unmapped',generic);
     btn.innerHTML=generic?'<span class="ds-appchip">'+glyph('M9 17V5l11-2v12M9 8l11-2M9 17c0 3-6 4-6 1s6-4 6-1M20 15c0 3-6 4-6 1s6-4 6-1',18)+'<b>系统媒体</b>'+rightUp+'</span>':appChip(id);
     btn.dataset.app=id;
   }
   for(const b of el.querySelectorAll('.ds-open')){
     const txt=(generic?'系统媒体 · 默认打开':'打开')+name(id);if(b.title!==txt){b.title=txt;b.setAttribute('aria-label',txt)}
   }
 }
 let lastMedia=null;
 function media(){
   lastMedia=device.music;
   const c=find('music'),el=nodes.get('music');
   const resolved=target(c||item('music')),link=wq('.wg-cloud');
   if(link.dataset.open!==String(resolved)){
     link.dataset.open=String(resolved);link.title='打开'+name(resolved);link.innerHTML=icon(resolved);
   }
   if(device.music.status!=='ready')wq('[data-media=play]').title='打开'+name(resolved);
   listening.refresh();
   if(!c||!el)return;
   phone.skin(c,el);
   const m=device.music,ready=m.status==='ready',playing=ready&&m.playing;
   labelChip(c,el);
   el.classList.toggle('is-playing',playing);
   el.querySelector('.ds-track strong').textContent=ready?m.title||'系统媒体':m.status==='loading'?'连接播放器…':'暂无播放';
   el.querySelector('.ds-track span').textContent=ready?m.artist||'来自系统媒体':'点击打开'+name(target(c));
   for(const b of el.querySelectorAll('[data-cmd]')){
     const k=b.dataset.cmd;b.disabled=ready?!m[k]:k!=='play';
     if(k==='play'){
       b.title=ready?(playing?'暂停':'播放'):'打开'+name(target(c));
       b.setAttribute('aria-label',b.title);b.innerHTML=glyph(playerPath[playing?'pause':'play'],20)
     }
   }
 }
 function gauges(sample){
   const el=nodes.get('stats');if(!el)return;
   if(sample&&device.cpu>=0&&device.ram>=0){history.push([device.cpu,device.ram]);if(history.length>24)history.shift()}
   for(const [i,key] of ['cpu','ram'].entries()){
     const div=el.querySelector('[data-meter="'+key+'"]'),v=device[key];
     div.querySelector('strong').textContent=v>=0?v+'%':'—';
     const seq=history.length?history.map(x=>x[i]):[Math.max(0,v)];
     if(seq.length===1)seq.unshift(seq[0]);
     div.querySelector('polyline').setAttribute('points',seq.map((x,j)=>(j*112/(seq.length-1)).toFixed(1)+','+(26-.24*x).toFixed(2)).join(' '));
   }
 }
 const space=b=>(b>=1099511627776?(b/1099511627776).toFixed(1)+' TB':(b/1073741824).toFixed(1)+' GB');
 function drives(){
   const box=nodes.get('drive')?.querySelector('.ds-vols');if(!box||!volumes)return;
   box.replaceChildren();
   for(const row of volumes.slice(0,2)){
    if(!Number.isFinite(row.free)||!(row.total>0))continue;
    const div=document.createElement('div');div.innerHTML='<b></b><span></span><i></i>';
    div.querySelector('b').textContent=row.name;div.querySelector('span').textContent='可用 '+space(row.free)+' / '+space(row.total);
    div.querySelector('i').style.setProperty('--used',cap(100*(1-row.free/row.total),0,100)+'%');box.append(div);
   }
   if(!box.childElementCount)box.textContent='打开此电脑查看存储空间';
 }
 let docMode=0;
 function files(){
   const root=nodes.get('recent')?.querySelector('.ds-docs');if(!root||!recents)return;
   root.replaceChildren();
   const filters=[null,/\.(docx|md|txt)$/i,/\.xlsx$/i,/\.pptx$/i,/\.pdf$/i];
   const visible=filters[docMode]&&!find('recent').small?recents.filter(row=>filters[docMode].test(row.name)):recents;
   for(const r of visible.slice(0,3)){
     if(!/^recent\.\d+\.\d+$/.test(r.id)||typeof r.name!=='string')continue;
     const b=document.createElement('button');b.dataset.file=r.id;b.innerHTML='<b></b><span></span>'+rightUp;
     b.querySelector('b').textContent=r.name.split('.').at(-1).toUpperCase();b.querySelector('span').textContent=r.name;b.title='用默认应用打开 '+r.name;root.append(b);
   }
   if(!root.childElementCount)root.textContent='最近没有匹配的本地文档';
 }
 function group(){
    const p=nodes.get('group')?.querySelector('.ds-pins');if(!p)return;
    p.innerHTML=pins.map(key=>'<button data-local="'+key+'" title="打开'+name(key)+'">'+icon(key)+'<span>'+name(key)+'</span></button>').join('');
 }
 function timerValue(){
   const f=storageRead(timerKey)||{},len=[15,25,45].includes(f.len)?f.len:25;
   return {len,end:nums(f.end)?f.end:0,remain:nums(f.remain)?cap(f.remain,0,len*60):len*60};
 }
 let focus=timerValue();
 const island=deskIsland({layer,storeKey,storageRead,glyph,adjustFocus,toggleFeeds,timer:()=>({remaining:left(),running:focus.end>Date.now(),len:focus.len})});
 const left=()=>focus.end>0?cap(Math.ceil((focus.end-Date.now())/1000),0,focus.len*60):focus.remain;
 function adjustFocus(cmd){
   const running=focus.end>Date.now(),remain=left();
   if(cmd==='start'){
     if(running){focus.remain=remain;focus.end=0}
     else focus.end=Date.now()+1000*(remain||focus.len*60);
   }else{
     if(cmd==='length'){if(running){message('暂停后可以切换时长');return}focus.len=({15:25,25:45,45:15})[focus.len]}
     focus.end=0;focus.remain=focus.len*60;
   }
   try{localStorage.setItem(timerKey,JSON.stringify(focus))}catch{}
   drawTime()
 }
 const pad=n=>String(n).padStart(2,'0');
 function drawTime(){
   phone.agenda.tick();island.tick();
   const dt=new Date(),a=nodes.get('clock'),week='一二三四五六日',day=(dt.getDay()+6)%7;
   if(!a){
     const now=dt.toTimeString().slice(0,5),d=now+dt.toDateString();
     if(stamp.dataset.minute!==d){
       stamp.dataset.minute=d;stamp.firstElementChild.textContent=now;
       stamp.querySelector('small').innerHTML=(dt.getMonth()+1)+' 月 '+dt.getDate()+' 日<br>星期'+week[day];
     }
   }
   if(a){
     const key=dt.toDateString()+' '+dt.getHours()+':'+dt.getMinutes();
     if(a.dataset.hour!==key){
       a.dataset.hour=key;studio.clock(a,dt);
       a.querySelector('.ds-time b').textContent=(dt.getMonth()+1)+'月'+dt.getDate()+'日 · 周'+week[day];
       a.querySelector('.ds-week').innerHTML=Array.from(week,(t,j)=>{
         const when=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()-day+j),date=phone.agenda.key(when);
         return '<span role="button" tabindex="0" data-agenda-day="'+date+'" title="'+date+' 安排日程" class="'+(day===j?'today':'')+'"><small>'+t+'</small><b>'+when.getDate()+'</b></span>'
       }).join('');
       phone.agenda.mark();
     }
   }
   const el=nodes.get('focus');if(!el)return;
   const rem=left(),run=focus.end>dt.getTime();
   el.querySelector('time').textContent=pad(Math.floor(rem/60))+':'+pad(rem%60);
   el.querySelector('small').textContent=rem===0?'本次专注已完成':run?'专注中':rem===focus.len*60?'专注 · '+focus.len+' 分钟':'已暂停';
   const start=el.querySelector('[data-act="start"]');
   if(start.dataset.on!==String(run)){start.dataset.on=run;start.innerHTML=glyph(playerPath[run?'pause':'play'],20);start.title=run?'暂停':'开始专注';start.setAttribute('aria-label',start.title)}
 }

 // Coordinates stay in the same 1600 by 1000 work area as the desk. Wallpaper
 // bleed and Windows display scale never change the stored coordinates.
 const rawSize=c=>themeShelves.boxSize(c,c.small?reg(c.kind).mini:reg(c.kind).sz,c.kind==='music'&&listening.isOpen());
 const boxSize=c=>rawSize(c).map(n=>Math.ceil(n*(c.factor||1)));
 function dimensions(c,el){
   const [w,h]=rawSize(c);
   el.style.width=w+'px';el.style.height=h+'px';el.style.transformOrigin='top left';el.style.scale=String(c.factor||1)
 }
 function clampPoint(c,x,y){
   const [w,h]=boxSize(c);
   return [Math.round(cap(x,16,1600-w-16)),Math.round(cap(y,16,1000-h-16))];
 }
 const rect=(x,y,w,h)=>({x,y,w,h});
 function cardRect(c){
   const el=nodes.get(c.id),[w,h]=boxSize(c);
   return rect(parseFloat(el.style.left),parseFloat(el.style.top),w,h);
 }
 const overlap=(a,b,m=12)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w+m)-Math.max(a.x,b.x-m))*Math.max(0,Math.min(a.y+a.h,b.y+b.h+m)-Math.max(a.y,b.y-m));
 function move(el,x,y){
   el.style.left=x+'px';el.style.top=y+'px';
 }
 function obstacles(){
   const s=shell.getBoundingClientRect(),out=[rect(1353,8,245,89),rect(626,10,348,62)];
   if(s.width<=1||!scene)return out;
   const scale=1600/s.width;
   let nativeClock=false;
   const selectors='[data-when=time],[data-when=full],[data-when=hour],[data-when=minute],.cytime,.nav9-time,.sea10-time,.ms-time,.railHead strong,.pawTime strong,.mo-heart span,time:not([data-when])';
   for(const k of scene.querySelectorAll(selectors)){
     if(k.closest('[hidden],[inert]:not(#scene),.td-edge,.ms-busy .ms-time')||!k.checkVisibility({visibilityProperty:true,opacityProperty:true}))continue;
     const r=k.getBoundingClientRect();
     if(!/\d{1,2}\s*[:：]\s*\d\d/.test(k.textContent)&&!['hour','minute'].includes(k.dataset.when))continue;
     if(r.width*scale<15||r.height*scale<17||r.x<s.left||r.right>s.right+1||r.top<s.top||r.bottom>s.bottom+1)continue;
     nativeClock=true;out.push(rect((r.x-s.x)*scale,(r.y-s.y)*scale,r.width*scale,r.height*scale))
   }
   stamp.hidden=!!find('clock')||nativeClock;
   if(!stamp.hidden){
     themeShelves.style(autoTime,stamp);stamp.style.scale=String(autoTime.factor);
   }
   if(picture===20)out.push(rect(1260,224,102,481));
   const face=({1:[710,50,305,340],99:[399,143,298,352],103:[931,66,345,322],130:[400,66,305,356],131:[457,61,352,348]})[picture];
   if(face)out.push(rect(...face));
   for(const k of scene.querySelectorAll('button:not([hidden]),[data-slot]:not([hidden]),[role="button"],.fanApp,.td-clock,.ms-time,.ms-tabs,.ms-actions,.ms-list')){
     const r=k.getBoundingClientRect(),w=r.width*scale,h=r.height*scale;
     if(k.closest('[hidden],[inert]:not(#scene),.aura .veil')||!k.checkVisibility({visibilityProperty:true}))continue;
     if(w<11||h<10||w*h>155000||r.right<=s.x||r.left>=s.right||r.bottom<=s.top||r.top>=s.bottom)continue;
     out.push(rect((r.left-s.left)*scale,(r.top-s.top)*scale,w,h));
   }
   if(!stamp.hidden){
     const w=238*autoTime.factor,h=82*autoTime.factor,right=1558-w,bottom=950-h,center=(1600-w)/2;
     const points=[[42,42],[right,116],[42,bottom],[right,bottom],[center,40],[center,bottom]];
     const cost=([x,y])=>out.reduce((sum,b)=>sum+overlap(rect(x,y,w,h),b),0);
     const [x,y]=points.sort((a,b)=>cost(a)-cost(b))[0];move(stamp,x,y);out.push(rect(x,y,w,h))
   }
   // Reserve a compact shared tray before fitting cards. Respect hand-placed cards.
   const slots=[],bounds=out.slice();
   for(const c of config.items)if(c.x!=null&&(!c.home||c.home===current)&&nodes.has(c.id))bounds.push(rect(c.x,c.y,...boxSize(c)));
   for(const y of [30,896,145,810,220,720,310,615,400,500]){
     for(const x of [38,1356,270,1124]){
       const slot=rect(x,y,206,48);
       const score=bounds.reduce((sum,b)=>sum+overlap(slot,b),0);
       slots.push({slot,score});
       if(!score)break;
     }
     if(!slots[slots.length-1].score)break;
   }
   const {slot}=slots.sort((a,b)=>a.score-b.score)[0];
   move(systems,slot.x,slot.y);out.push(slot);
   return out;
 }
 // A pair is laid out as one obstacle. Keep the same links while either
 // card changes dimensions, including the expanded music player.
 function mate(c){const q=find(c.peer);return q&&q!==c&&q.peer===c.id?q:null}
 function unit(c){
   const q=mate(c),[w,h]=boxSize(c);
   if(!q)return {w,h,parts:[[c,0,0]]};
   const [a,b]=c.lead?[c,q]:[q,c], [aw,ah]=boxSize(a),[bw,bh]=boxSize(b);
   const stack=a.axis==='stack'&&ah+bh+12<=968,gap=12;
   const width=stack?Math.max(aw,bw):aw+bw+gap,height=stack?ah+bh+gap:Math.max(ah,bh);
   return {w:width,h:height,parts:stack?[[a,Math.round((width-aw)/2),0],[b,Math.round((width-bw)/2),ah+gap]]:[[a,0,Math.round((height-ah)/2)],[b,aw+gap,Math.round((height-bh)/2)]]};
 }
 function separate(c){
    const q=mate(c);for(const x of q?[c,q]:[c]){
      const box=nodes.has(x.id)&&cardRect(x);
      if(box&&Number.isFinite(box.x)){x.x=box.x;x.y=box.y}
      delete x.peer;delete x.axis;delete x.lead
    }
 }
 function pair(a,b){
    separate(a);separate(b);
    a.manualAxis=b.manualAxis=false;a.peer=b.id;b.peer=a.id;a.lead=true;b.lead=false;
    a.axis=b.axis=['index','coast','ticket','paper'].includes(themeShelves.family[current])?'stack':'row';
    b.x=b.y=null;
 }
 function duo(){
   const missing=['clock','weather'].filter(k=>!find(k));
   if(config.items.length+missing.length>18){message('请先腾出两个组件位');return}
   for(const k of missing)config.items.push(item(k));
   const a=find('clock'),b=find('weather');a.small=b.small=false;
   pair(a,b);config.hidden=false;commit();
   if(!binding.layer&&!binding.applied&&nativeMode)post('cards:apply');
   if(device.compact)catalog();else{closeLayers();layout()}
   message('已组合 · 拖动一起移动，右键可切换排列或拆分')
 }
 function pickMate(c){
   const choices=config.items.filter(q=>q!==c&&!mate(q));
   if(!choices.length){message('请先添加另一个独立组件');return}
   const rc=cardRect(c);pop.classList.add('join-pop');pop.hidden=false;editing=c.id;
   pop.innerHTML='<strong>选择搭配组件</strong>';move(pop,cap(rc.x,16,1380),cap(rc.y+40,18,575));
   for(const q of choices){
      const b=document.createElement('button');b.textContent=q.kind==='link'?name(q.app):reg(q.kind).title;
      b.onclick=()=>{pair(c,q);commit()};pop.append(b)
   }
 }
 function follow(c,x,y,persist=false){
   const u=unit(c),[,dx,dy]=u.parts.find(p=>p[0]===c);
   const a=cap(x-dx,16,1584-u.w),b=cap(y-dy,16,984-u.h);
   for(const [q,i,j] of u.parts){move(nodes.get(q.id),a+i,b+j);if(persist){q.x=a+i;q.y=b+j}}
 }
 function rememberPoint(c){
   c.home=current;c.places??={};
   if(c.x==null)delete c.places[current];else c.places[current]=[c.x,c.y]
 }
 function activateDesk(c){
   if(c.home===current)return;
   c.places??={};
   if(c.x!=null&&c.home)c.places[c.home]=[c.x,c.y];
   [c.x,c.y]=c.places[current]||[null,null];c.home=current
 }
 // Place automatic groups against a common edge before resorting to free space.
 // Try a single column and balanced two-column arrangements, keeping pairs intact.
 function compose(order,blocks){
   if(gesture||order.length<2||order.length>9||order.some(c=>c.x!=null))return false;
   const units=order.map(unit).filter((u,i)=>u.parts[0][0]===order[i]);
   if(picture===20&&order.length<=2&&order.some(c=>c.kind==='music')&&!mate(find('music')))return false;
   if(picture===1){
     const targets=[],side=[48,112];
     for(const u of units){
       const lane=['clock','weather','tasks'].includes(u.parts[0][0].kind)?0:1;
       const x=lane?1516-u.w:84,y=side[lane];
       if(y+u.h>968||u.w>620||blocks.some(b=>overlap(rect(x,y,u.w,u.h),b,6)))break;
       for(const [part,i,j] of u.parts)targets.push([nodes.get(part.id),x+i,y+j]);
       side[lane]+=u.h+16
     }
     if(targets.length===order.length){for(const [node,x,y] of targets)move(node,x,y);return true}
   }
   const gap=16;
   // A small shortcut beside a wider card closes the row instead of floating
   // alone above the whole stack. Retain independent targets for each.
   const last=units.at(-1),above=units.at(-2);
   if(above&&last.w<170&&above.w+gap+last.w<=Math.max(...units.map(u=>u.w))+24){
     const h=Math.max(above.h,last.h);
     units.splice(-2,2,{w:above.w+gap+last.w,h,parts:[...above.parts,...last.parts.map(([c,x,y])=>[c,x+above.w+gap,y])]})
   }
   let best=null;
   for(let cut=1;cut<=units.length;cut++){
     const stacks=[units.slice(0,cut),units.slice(cut)].filter(a=>a.length);
     const columns=stacks.map(a=>({a,w:Math.max(...a.map(u=>u.w)),h:a.reduce((s,u)=>s+u.h+gap,-gap)}));
     const width=columns.reduce((v,k)=>v+k.w+gap,-gap),height=Math.max(...columns.map(k=>k.h));
     if(width>900||height>948)continue;
     const [aim]=themeShelves.corner(order[0],width,height);
     const preferLeft=aim<400;
     for(const left of [preferLeft,!preferLeft]){
       const edge=picture===1?84:44;
       const x=left?edge:1600-edge-width;
       for(const y of [...new Set([left?48:112,952-height,Math.round(500-height/2),24,976-height])]){
         if(y<16||y+height>984)continue;
         let cursor=left?x:x+width,items=[],collision=false;
         for(const col of columns){
           let top=y;
           for(const u of col.a){
             const l=left?cursor:cursor-u.w;
             if(blocks.some(b=>overlap(rect(l,top,u.w,u.h),b,8))){collision=true;break}
             for(const [part,i,j] of u.parts)items.push([nodes.get(part.id),l+i,top+j]);
             top+=u.h+gap
           }
           if(collision)break;
           cursor+=(left?1:-1)*(col.w+gap);
         }
         if(collision)continue;
         const score=width*.45+height*.13+(left===preferLeft?0:230)+Math.abs(y-(left?48:112))*.15+
           (columns.length===2?Math.abs(columns[0].h-columns[1].h)*.7:0);
         if(!best||score<best.score)best={items,score}
       }
     }
   }
   if(!best)return false;
   for(const [el,x,y] of best.items)move(el,x,y);
   return true
 }
 function layout(){
   if(device.compact||!scene||!safe()||config.hidden||gesture)return;
   const blocks=obstacles(),others=[];
   const placed=c=>c.x!=null&&(!c.home||c.home===current);
   const rank=c=>placed(c)?0:c.kind==='clock'?1:c.kind==='weather'?2:c.kind==='music'?3:c.kind==='link'?5:4;
   const order=config.items.slice().sort((a,b)=>rank(a)-rank(b));
   if(compose(order,blocks))return;
   for(const c of order){
     const {w,h,parts}=unit(c);
     if(parts[0][0]!==c||parts.some(([q])=>!nodes.has(q.id)||gesture?.c===q))continue;
     const fit=(x,y)=>[Math.round(cap(x,16,1584-w)),Math.round(cap(y,16,984-h))];
     const wanted=!placed(c)?fit(...themeShelves.corner(c,w,h)):fit(c.x-parts[0][1],c.y-parts[0][2]);
     const measure=([x,y])=>{
       const b=rect(x,y,w,h);
       const hits=others.reduce((v,k)=>v+overlap(b,k),0);
       const hides=blocks.reduce((v,k)=>v+overlap(b,k,6),0);
       const aligned=others.some(q=>q.x===x||q.x+q.w===x+w||q.y===y||q.y+q.h===y+h);
       return hits*35+hides*2+Math.hypot(x-wanted[0],y-wanted[1])+(placed(c)||!others.length||aligned?0:110);
     };
     let best=wanted,score=measure(best);
     if(score>0){
       const entries=[],xs=[48,1600-w-48,wanted[0]],ys=[114,1000-h-48,wanted[1]];
       for(const q of others){xs.push(q.x,q.x+q.w-w,q.x-w-16,q.x+q.w+16);ys.push(q.y,q.y+q.h-h,q.y-h-16,q.y+q.h+16)}
       for(let j=1000-h-48;j>=24;j-=60)ys.push(j);
       for(const x of xs)for(const y of ys)entries.push(fit(x,y));
       const seek=p=>{const v=measure(p);if(v<score){best=p;score=v}};
       entries.forEach(seek);
       if(score>2300)for(let x=24;x<1580-w;x+=47)for(let y=24;y<990-h;y+=42)seek([x,y]);
     }
     for(const [q,i,j] of parts)move(nodes.get(q.id),best[0]+i,best[1]+j);others.push(rect(best[0],best[1],w,h));
   }
 }
 function queueLayout(){cancelAnimationFrame(raf);raf=requestAnimationFrame(layout)}
 function sync(){
   hideMenu();
   for(const [id,el] of nodes)if(!find(id)){el.remove();nodes.delete(id)}
   for(const c of config.items){
     activateDesk(c);
     if(mate(c)&&!c.manualAxis)c.axis=['index','coast','ticket','paper'].includes(themeShelves.family[current])?'stack':'row';
     let el=nodes.get(c.id);
     if(!el){el=make(c);layer.append(el);nodes.set(c.id,el)}
     dimensions(c,el);
     el.dataset.tint=c.light?'paper':reg(c.kind).tone==='paper'?'night':reg(c.kind).tone;
     el.classList.toggle('ds-mini',c.small&&!(c.kind==='music'&&listening.isOpen()));
     if(c.kind==='music'){el.classList.toggle('lp-open',listening.isOpen());el.querySelector('.lp-inner').hidden=!listening.isOpen()}
     labelChip(c,el);phone.sync(c,el);
     el.dataset.pair=mate(c)?c.axis+(c.lead?'-a':'-b'):'';
     if(c.kind==='weather')studio.weather(el);
   }
   media();drives();gauges(false);files();group();drawTime();toggleFeeds();switchInfo();
   if(!layer.hidden)layout();
 }
 function commit(){save();sync()}
 function align(c,xy){
   const [w,h]=boxSize(c);let [x,y]=xy;
   const snap=(v,j)=>Math.abs(v-j)<7?j:v;
   for(const k of config.items){
     if(k===c||mate(c)===k||!nodes.has(k.id))continue;
     const b=cardRect(k);
     for(const v of [b.x,b.x+b.w-w,b.x-w-16,b.x+b.w+16])x=snap(x,v);
     for(const v of [b.y,b.y+b.h-h,b.y-h-16,b.y+b.h+16])y=snap(y,v);
   }
   return clampPoint(c,snap(snap(x,48),1600-w-48),snap(snap(y,48),1000-h-48));
 }
 function shifted(c,el,xy){
   c.home=current;if(mate(c))mate(c).home=current;
   if(mate(c)){follow(c,...xy,true);rememberPoint(c);rememberPoint(mate(c));layout();save();return}
   [c.x,c.y]=clampPoint(c,...xy);move(el,c.x,c.y);
   // Honor manually selected positions on this desk. Leave native launch targets reachable.
   const [w,h]=boxSize(c),b=rect(c.x,c.y,w,h);
   if(obstacles().some(o=>overlap(b,o,0)>Math.min(o.w*o.h*.4,1500))||config.items.some(q=>q!==c&&overlap(b,cardRect(q),0)>20)){
     layout();[c.x,c.y]=[parseFloat(el.style.left),parseFloat(el.style.top)];
   }
   rememberPoint(c);save();
 }
 function resize(c,value){
   c.factor=cap(Math.round(value*100),65,150)/100;dimensions(c,nodes.get(c.id))
 }
 function stopDrag(ev,cancel=false){
   if(!gesture||ev&&ev.pointerId!==gesture.pid)return;
   const g=gesture;gesture=null;
   g.el.classList.remove('ds-moving');
   if(g.el.hasPointerCapture(g.pid))g.el.releasePointerCapture(g.pid);
   if(g.resizing){
     if(g.moved)ignoreClick={el:g.el,until:performance.now()+510};
     g.el.querySelector('.ds-percent').hidden=true;
     if(cancel)resize(g.c,g.factor);
     if(g.moved&&!cancel){shifted(g.c,g.el,[g.at.x,g.at.y]);layout()}else layout();
     return
   }
   if(!g.moved)return;
   ignoreClick={el:g.el,until:performance.now()+510};
   if(cancel)follow(g.c,g.at.x,g.at.y);else shifted(g.c,g.el,g.next);
 }
 layer.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||gesture||locked)return;
   const el=e.target.closest('.ds-card'),b=e.target.closest('button');
   if(e.target.closest('input,textarea,select,.lp-inner,.ph-body'))return;
   if(!el||b&&!b.matches('[data-act="drag"],[data-act="resize"],.ds-open'))return;
   const c=find(el.dataset.tile);if(!c)return;
   hideMenu();ignoreClick=null;
   const at=cardRect(c);
   gesture={el,c,at,resizing:b?.dataset.act==='resize',factor:c.factor||1,sx:e.clientX,sy:e.clientY,pid:e.pointerId,scale:1600/shell.getBoundingClientRect().width,moved:false};
 });
 window.addEventListener('pointermove',e=>{
   const g=gesture;if(!g||e.pointerId!==g.pid)return;
   const dx=e.clientX-g.sx,dy=e.clientY-g.sy;
   if(!g.moved&&Math.hypot(dx,dy)<6)return;
   if(!g.moved){
      if(!e.buttons&&e.pointerType==='mouse'){stopDrag(e,true);return}
      g.moved=true;g.el.classList.add('ds-moving');g.el.setPointerCapture(g.pid);
   }
   if(g.resizing){
      const [w,h]=rawSize(g.c);
      const delta=(dx*w+dy*h)*g.scale/(w*w+h*h);
      resize(g.c,g.factor+delta);follow(g.c,g.at.x,g.at.y);
      const out=g.el.querySelector('.ds-percent');out.textContent=Math.round(g.c.factor*100)+'%';out.hidden=false;
      e.preventDefault();return
   }
   g.next=align(g.c,[g.at.x+dx*g.scale,g.at.y+dy*g.scale]);follow(g.c,...g.next);e.preventDefault();
 },{passive:false});
 window.addEventListener('pointerup',e=>stopDrag(e));
 window.addEventListener('pointercancel',e=>stopDrag(e,true));
 window.addEventListener('blur',()=>{stopDrag(null,true);hideMenu()});
 layer.addEventListener('keydown',e=>{
   if(e.target.matches('input,textarea,select')){e.stopPropagation();return}
   if(e.target.matches('.ds-week [data-agenda-day]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();e.target.click();return}
   if(!e.target.matches('[data-act="drag"]')||!e.key.startsWith('Arrow'))return;
   const el=e.target.closest('.ds-card'),c=find(el.dataset.tile),r=cardRect(c),step=e.shiftKey?24:6;
   const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!v)return;
   e.preventDefault();e.stopPropagation();shifted(c,el,[r.x+v[0]*step,r.y+v[1]*step]);
 });
 layer.addEventListener('dblclick',e=>{const b=e.target.closest('[data-act=resize]');if(!b)return;e.stopPropagation();const c=find(b.closest('.ds-card').dataset.tile);resize(c,1);commit()});
 layer.addEventListener('click',e=>{
   const el=e.target.closest('.ds-card');if(!el||locked)return;
   e.stopPropagation();
   if(ignoreClick?.el===el&&ignoreClick.until>performance.now()&&e.detail!==0){e.preventDefault();ignoreClick=null;return}
   const c=find(el.dataset.tile),b=e.target.closest('button');if(!c)return;
   if(b?.dataset.act==='resize'||e.target.closest('[data-act=resize]'))return;
   const day=e.target.closest('[data-agenda-day]');
   if(day){if(!find('month'))add('month');phone.agenda.open(day.dataset.agendaDay);return}
   if(listening.click(c,e)||phone.click(c,e))return;
   if(b?.dataset.act==='options'||b?.dataset.act==='drag'){if(editing===c.id)hideMenu();else showMenu(c);return}
   if(c.kind==='weather'){studio.click(b);return}
   if(b?.dataset.act){adjustFocus(b.dataset.act);return}
   if(b?.dataset.local){openLocal(b.dataset.local);return}
   if(b?.dataset.docMode!==undefined){
     docMode=+b.dataset.docMode;for(const one of el.querySelectorAll('[data-doc-mode]'))one.setAttribute('aria-pressed',String(+one.dataset.docMode===docMode));
     files();return
   }
   if(b?.dataset.file){openLocal(b.dataset.file);return}
   if(b?.dataset.cmd){if(device.music.status==='ready')post('media:'+b.dataset.cmd);else go(c);return}
   if(c.kind!=='group')go(c);
 });
 function hideMenu(){pop.classList.remove('sky-pop','join-pop');pop.hidden=true;editing='';pop.replaceChildren()}
 function showMenu(c){
    hideMenu();editing=c.id;
    const clock=c===autoTime;
    const rc=clock?{x:stamp.offsetLeft,y:stamp.offsetTop,w:238*c.factor,h:82*c.factor}:cardRect(c);
    const persist=clock?saveTime:save;
    const setScale=v=>{if(clock)c.factor=cap(Math.round(v*100)/100,.65,1.5);else resize(c,v)};
    const swap=!reg(c.kind).mobile&&!['link','group','weather'].includes(c.kind);
    pop.innerHTML='<strong>'+ (c.kind==='link'?name(c.app):reg(c.kind).title)+'</strong>'+
      (c.kind==='weather'?'<button data-set="city">选择城市或定位</button>':'')+
      (swap&&!clock?'<button data-set="choose">更换应用 '+rightUp+'</button>':'')+
      (c.kind==='group'?'<button data-set="pins">编辑常用应用</button>':'')+
      (clock?'':'<button data-set="size">'+(c.small?'标准尺寸':'缩小组件')+'</button>')+
      '<div class="ds-scale"><button data-set="less" aria-label="缩小比例">−</button><input type="range" min="65" max="150" aria-label="组件大小" value="'+Math.round((c.factor||1)*100)+'"><button data-set="normal" title="恢复默认比例">'+Math.round((c.factor||1)*100)+'%</button><button data-set="more" aria-label="放大比例">＋</button></div>'+
      (clock?'':mate(c)?'<button data-set="orient">'+(c.axis==='stack'?'改为并排':'改为上下排列')+'</button><button data-set="split">拆分组合</button>':'<button data-set="join">与其他组件组合</button>')+
      (clock?'':phone.skinMenu(c))+
      '<label class="sh-fade">背景透明度 <output>'+(c.transparency||0)+'%</output><input aria-label="背景透明度" type="range" min="0" max="100" step="1" value="'+(c.transparency||0)+'"></label>'+
      (clock?'':'<button data-set="home">自动摆放</button><button class="ds-remove" data-set="remove">移除组件</button>');
    const zoom=pop.querySelector('.ds-scale input');
    zoom.oninput=()=>{setScale(+zoom.value/100);pop.querySelector('[data-set=normal]').textContent=zoom.value+'%';queueLayout()};
    zoom.onchange=persist;
    zoom.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
    const alpha=pop.querySelector('.sh-fade input');
    alpha.oninput=()=>{c.transparency=+alpha.value;pop.querySelector('output').textContent=alpha.value+'%';if(clock)themeShelves.style(c,stamp);else phone.sync(c,nodes.get(c.id))};
    alpha.onchange=persist;
    alpha.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
    pop.hidden=false;
    let x=cap(rc.x+rc.w-185,15,1600-202),y=rc.y+(clock?82*c.factor+8:44);
    if(y+pop.offsetHeight>983)y=rc.y-pop.offsetHeight+2;
    move(pop,x,Math.max(15,y));
    pop.querySelector('button').focus({preventScroll:true});
 }
 pop.addEventListener('click',e=>{
    const c=editing===autoTime.id?autoTime:find(editing),cmd=e.target.closest('button')?.dataset.set;if(!cmd||!c)return;
    e.stopPropagation();hideMenu();
    if(cmd==='choose'||cmd==='pins'){
      showWidgets();
      if(cmd==='choose')chooseApp(c.id);else wq('#editPins').click();return;
    }
    if(cmd==='city'){studio.picker();return}
    if(cmd==='join'){pickMate(c);return}
    if(cmd==='split')separate(c);
    if(cmd==='orient'&&mate(c)){mate(c).manualAxis=c.manualAxis=true;mate(c).axis=c.axis=c.axis==='row'?'stack':'row'}
    if(['less','more','normal'].includes(cmd)){
      const factor=cmd==='normal'?1:(c.factor||1)+(cmd==='more'?1:-1)*.05;
      if(c===autoTime){c.factor=cap(Math.round(factor*100)/100,.65,1.5);saveTime();layout();showMenu(c);return}
      resize(c,factor);
      commit();showMenu(c);return
    }
    if(cmd==='remove'){remove(c.id);return}
    if(cmd==='size'){if(c.kind==='music')listening.collapse();c.small=!c.small;}
    if(cmd.startsWith('skin-')||cmd==='style'){c.skin=cmd==='style'?'light':cmd.slice(5);c.light=c.skin==='light'}
    if(cmd==='home'){c.x=c.y=null;rememberPoint(c);const q=mate(c);if(q){q.x=q.y=null;rememberPoint(q)}}
    commit();
 });
 document.addEventListener('pointerdown',e=>{
   if(!pop.hidden&&!pop.contains(e.target)&&!e.target.closest('[data-act="options"],#desk-time'))hideMenu();
 },true);
 document.addEventListener('keydown',e=>{
   if(!pop.hidden&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();hideMenu();return}
   if(e.key==='Escape'&&gesture){e.preventDefault();e.stopImmediatePropagation();stopDrag(null,true);return}
   if(!pop.hidden&&['ArrowRight','ArrowLeft',' '].includes(e.key))e.stopPropagation();
   if(e.key==='Escape'&&!pageW.hidden&&pageW.dataset.route&&!device.compact){
     e.preventDefault();e.stopImmediatePropagation();goBack();
   }
 },true);
 function remove(id){
   if(!find(id))return;
   if(mate(find(id)))separate(find(id));
   config.items=config.items.filter(c=>c.id!==id);commit();
   if(!wg.hidden&&pageW.dataset.route==='catalog')catalog();
   message('已从桌面移除');
 }

 function page(route,title,cls){
   clearTimeout(widgetTimer);wq('.wg-toast').hidden=true;
   switchPin=-1;pageW.hidden=false;wq('.wg-content').hidden=true;
   pageW.dataset.route=route;wq('.wg-page strong').textContent=title;
   panel.className=cls;panel.replaceChildren();panel.scrollTop=0;
   switchInfo();
 }
 function labelAction(kind,c){
    return '<button class="ds-put'+(c?' active':'')+'" data-put="'+(c?c.id:kind)+'" aria-label="'+(c?'移除':'添加')+reg(kind).title+'">'+(c?minus:plus)+'</button>';
 }
 function catalog(){
   const from=pageW.dataset.route==='preview'?returnInfo:null;
   preview=null;returnInfo=null;
   const y=from?from.top:pageW.dataset.route==='catalog'?panel.scrollTop:0;
   editTarget='';
   const prior=pageW.dataset.route==='catalog'?panel.querySelector('.ph-filter .on')?.dataset.filter:null,query=pageW.dataset.route==='catalog'?panel.querySelector('input')?.value:'';
   page('catalog','添加到桌面 · '+Object.keys(types).length+' 种','ds-catalog');
   const visible=config.items.length>0;
   panel.innerHTML='<div class="ds-note"><span>'+(config.hidden?'桌面组件已隐藏':'已放置 '+config.items.length+' 个 · 可拖动位置')+'</span><button data-mode="duo">时钟 ＋ 天气</button><button data-mode="visibility" '+(visible?'':'disabled')+'>'+(config.hidden?'全部显示':'全部隐藏')+'</button></div>';
   panel.insertAdjacentHTML('afterbegin','<div class="ph-filter"><input type="search" placeholder="搜应用或功能" aria-label="搜索组件">'+['全部','日常','办公','创作','设备','已放'].map((n,i)=>'<button data-filter="'+n+'">'+n+'</button>').join('')+'</div>');
   const filter=panel.querySelector('.ph-filter'),search=filter.querySelector('input');
   search.value=from?.term||query||'';let group=from?.tab||prior||'全部';
   const apply=()=>{const term=search.value.trim().toLowerCase();let count=0;
    for(const x of filter.querySelectorAll('button'))x.classList.toggle('on',x.dataset.filter===group);
    for(const x of panel.querySelectorAll('.ds-option')){
      const yes=group==='全部'||(group==='已放'?x.dataset.pinned==='yes':x.dataset.group===group);
      x.hidden=!yes||!(x.textContent+' '+x.dataset.match).toLowerCase().includes(term);if(!x.hidden)count++;
    }
    panel.querySelector('.ph-empty').hidden=!!count;
   };
   filter.onclick=e=>{if(e.target.dataset.filter){group=e.target.dataset.filter;apply();panel.scrollTop=0}};
   search.oninput=()=>{group='全部';apply();panel.scrollTop=0};search.onkeydown=e=>e.stopPropagation();
   const first=['music','weather','clock','tasks','clips','jot','month','volume','photos','group','looks','recent'];
   const order=first.concat(Object.keys(types).filter(k=>!first.includes(k)));
   for(const key of order){
     const d=types[key];
     const c=find(key);
     const r=document.createElement('div');r.className='ds-option';r.dataset.group=d.section||phone.sections[key];r.dataset.pinned=c?'yes':'no';
     if(!c){r.classList.add('ds-add-row');r.addEventListener('click',e=>{if(!e.target.closest('button'))r.querySelector('.ds-put').click()})}
     const app=c?target(c):d.app;
     const installed=c&&key!=='weather'&&key!=='group'&&!d.mobile;
     const glyphs={weather:studio.icon,group: I('grid9',24),link:plus};
     const label=key==='weather'?'天气':app?name(app):'';
     const itemImage=app?icon(app):glyphs[key];r.dataset.match=[label,d.desc,...(d.choices||[]).map(name)].join(' ');
     r.innerHTML='<span class="ds-asset" data-type="'+key+'">'+itemImage+'</span>'+
      '<div><b>'+d.title+'</b><small>'+(!c?d.desc:key==='group'?'与左侧抽屉同步':label+' · 已放置')+'</small></div>'+
      (installed?'<button data-choose="'+c.id+'" class="ds-swap" title="更换应用">更换</button>':'')+
      (!c&&key!=='link'?'<button class="ph-peek" data-preview="'+key+'" title="预览'+d.title+'">预览</button>':'')+labelAction(key,c);
     panel.append(r);
   }
   for(const c of config.items.filter(c=>c.kind==='link')){
      const r=document.createElement('div');r.className='ds-option';r.dataset.group='日常';r.dataset.pinned='yes';r.dataset.match=name(c.app);
      r.innerHTML='<span class="ds-asset">'+icon(c.app)+'</span><div><b>'+name(c.app)+'</b><small>已放置</small></div>'+labelAction('link',c);panel.append(r);
   }
   panel.insertAdjacentHTML('beforeend','<p class="ph-empty" hidden>没有匹配的组件</p>');apply();panel.scrollTop=y;
 }
 function chooseApp(id='link'){
   editTarget=id;
   const cur=find(id);
   page('apps',cur?'更换打开的应用':'选一个应用放到桌面','ds-choice');
   if(cur?.kind==='music'){
     const b=document.createElement('button');b.className='ds-follow';b.dataset.pickApp='auto';b.textContent='跟随系统播放器，空闲时打开网易云音乐';panel.append(b);
   }
   const choices=document.createElement('div');choices.className='wg-grid';
   const list=widgetMap.filter(permitted);
   for(const a of list){
     const b=document.createElement('button');b.dataset.pickApp=a;
     b.title=name(a);b.innerHTML=icon(a)+'<span>'+name(a)+'</span>';
     b.classList.toggle('ds-current',!!cur&&String(cur.app)===String(a)||!cur&&!!find('link.'+a));
     choices.append(b);
   }
   panel.append(choices);
   if(!list.length){const line=document.createElement('p');line.textContent='本机应用载入中…';panel.append(line)}
 }
 let returnInfo=null,preview=null;
 function previewWidget(kind){
   const d=reg(kind);if(!d||kind==='link'||find(kind))return;
   returnInfo={top:panel.scrollTop,term:panel.querySelector('input')?.value||'',tab:panel.querySelector('.ph-filter .on')?.dataset.filter||'全部'};
   preview=item(kind);
   page('preview',d.title,'ph-preview');
   const app=kind==='weather'?'天气':d.app?name(d.app):'常用应用';
   panel.innerHTML='<div class="ph-demo"></div><div class="ph-caption">'+app+' · 外观示例</div><div class="ph-size"><button data-size="full">标准</button><button data-size="mini">小号</button></div><div class="ph-paint"></div><p></p><button data-confirm="1">添加到桌面</button>';
   const tips={weather:'点左上角选城市或自动定位，点更新时间刷新。天气由 Open-Meteo 提供。',tasks:'清单保存在风铃岛。勾选、复制都在桌面完成，点标题打开 To Do。',jot:'输入时自动保存本机草稿。点新建才会复制内容并让 Obsidian 新建一篇笔记。',music:'点歌名展开同步歌词，点唱片回播放器。「词」控制网易云原生桌面歌词。',photos:'从本机选 1 至 8 张照片，保存缩略图。点标题打开照片应用。',clips:'读取剪映本机草稿名称和时长。点草稿打开文件夹，点标题进剪映。',marker:'用独立秒表给录制片段打点，之后可以复制时间表。',month:'选一天和开始时间，打开飞书日程创建页。由你检查并保存。',films:'本机片单可以勾选，点片名复制并打开已选的视频应用。'};
   panel.querySelector('p').textContent=tips[kind]||d.desc+'。';
   showSample();
 }
 function showSample(){
   const c=preview;if(!c)return;const stage=panel.querySelector('.ph-demo');
   const node=make(c),[w,h]=boxSize(c);
   node.inert=true;node.setAttribute('aria-hidden','true');node.classList.toggle('ds-mini',c.small);
   node.style.width=w+'px';node.style.height=h+'px';
   stage.style.height=(Math.max(145,h)+24)+'px';
   labelChip(c,node);phone.example(c,node);if(c.kind==='weather')studio.weather(node,true);if(c.kind==='clock')studio.clock(node,new Date());stage.replaceChildren(node);
   panel.querySelector('.ph-paint').innerHTML=phone.skinMenu(c);
   for(const b of panel.querySelectorAll('[data-size]'))b.setAttribute('aria-pressed',String((b.dataset.size==='mini')===c.small));
 }
 function goBack(){if(['apps','preview'].includes(pageW.dataset.route))catalog();else{panelBack();switchInfo()}}
 function add(kind,app,custom=null){
   if(!reg(kind)||kind==='link'&&!permitted(app))return;
   const c=custom||item(kind,app);
   if(find(c.id)){message('这个组件已经在桌面上了');return}
   if(config.items.length>=18){message('桌面空间有限，请先移除一个组件');return}
   config.items.push(c);config.hidden=false;commit();
   if(!binding.layer&&!binding.applied&&nativeMode)post('cards:apply');
   if(device.compact){catalog();message('已放到桌面');return}
   closeLayers();layout();
   const el=nodes.get(c.id);
   if(!reduced())el.animate([{opacity:.45,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:190,easing:'ease-out'});
   message('已放到桌面 · 拖动可调整位置');
 }
 panel.addEventListener('click',e=>{
   if(!pageW.dataset.route)return;
   const b=e.target.closest('button');if(!b)return;
   const p=b.dataset;e.stopPropagation();
   if(p.preview){previewWidget(p.preview);return}
   if(pageW.dataset.route==='preview'&&preview){
     if(p.size){preview.small=p.size==='mini';showSample();return}
     if(p.set){preview.skin=p.set==='style'?'light':p.set.slice(5);preview.light=preview.skin==='light';showSample();return}
     if(p.confirm){add(preview.kind,preview.app,preview);return}
   }
   if(p.mode==='duo'){duo();return}
   if(p.mode==='visibility'){config.hidden=!config.hidden;commit();catalog();return}
   if(p.choose){chooseApp(p.choose);return}
   if(p.put){
     if(find(p.put)){remove(p.put);return}
     if(p.put==='link')chooseApp();else add(p.put);
     return;
   }
   if(p.pickApp){
     const c=find(editTarget);
     if(c){
       if(p.pickApp!=='auto'&&!permitted(p.pickApp))return;
       c.fixed=p.pickApp!=='auto';c.app=c.fixed?known(p.pickApp):11;
       commit();catalog();message('已更换打开的应用');return;
     }
     if(editTarget==='link')add('link',known(p.pickApp));
   }
 });
 const addBtn=document.createElement('button');addBtn.id='wg-add';
 addBtn.innerHTML=plus+'<span>添加组件</span>';
 wq('#floatMode').before(addBtn);
 addBtn.onclick=()=>{if(!pageW.hidden&&pageW.dataset.route==='preview'){goBack()}else if(!pageW.hidden&&pageW.dataset.route){panelBack();switchInfo()}else catalog()};
 const manage=document.createElement('span');manage.id='ds-manage';
 wq('footer').append(manage);
 wq('#wg-back').onclick=goBack;
 wkey.title='桌面组件 · 按 W 打开';wkey.setAttribute('aria-label','桌面组件');
 wq('.wg-title strong').textContent='桌面组件';
 const onPortal=()=>{
   stopDrag(null,true);themeShelves.change();
   const view=scene;
   setTimeout(()=>{if(view===scene)queueLayout()},780);
   phone.sceneChange();
   if(initial){initial=false;sync()}
   else{sync();queueLayout()}
 };
 function updatePanels(){
   if(!pageW.hidden&&pageW.dataset.route==='catalog')catalog();
   switchInfo();
 }
 window.addEventListener('storage',e=>{
  if(e.key===storeKey){
    stopDrag(null,true);config=readStore();sync();updatePanels();
  }else if(e.key===timeKey){if(editing===autoTime.id)hideMenu();autoTime=readTime();queueLayout()}
  else if(e.key===timerKey){focus=timerValue();drawTime()}
  else if(e.key===prefKey+'pins')group();
 });
 document.addEventListener('visibilitychange',()=>{toggleFeeds();if(!document.hidden)queueLayout()});
 window.addEventListener('resize',queueLayout);
 new MutationObserver(()=>{toggleFeeds();queueLayout()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-parked','data-obscured']});
 if(nativeMode)window.chrome.webview.addEventListener('message',e=>{
    const v=e.data;if(v.kind==='island'){island.receive(v);return}phone.receive(v);if(v.kind==='sky')studio.receive(v);
    if(v.kind==='hello'){media();if(pageW.dataset.route==='apps'&&!pageW.hidden)chooseApp(editTarget)}
    if(v.kind==='stats')gauges(true);
    if(v.kind==='music'&&device.music!==lastMedia)media();
    if(v.kind==='recents'){recents=v.rows;files()}
    if(v.kind==='volumes'){volumes=v.volumes;drives()}
    if(v.kind==='binding'||v.kind==='compact'){toggleFeeds();queueLayout()}
 });
 return {sceneChanged:onPortal,refresh:toggleFeeds,position:queueLayout,pins:group,info:switchInfo};
}
window.desktopCards=mountDesktopCards();

