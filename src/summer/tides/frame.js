// The new compositions share navigation, app identities and lifecycle only.
// All listeners owned by one scene are released by its AbortSignal.
const Tide=(()=>{
const groups=['常用','创作','影音','工具'];
const choices=[null,[8,9,27,35,16,33,2,40],[11,42,4,1,44,34,37,9],['codex',25,22,31,28,26,32,'files']];
const designs=new Map(),register=(i,render,wire)=>designs.set(i,{render,wire});
const count=8,seq=(f,n=count)=>range(n).map(f).join('');
const pad=n=>String(n).padStart(2,'0');
const save=(id,val)=>{try{localStorage.setItem(prefKey+'.tides.'+id,JSON.stringify(val));return true}catch{return false}};
const read=(id,fallback)=>{try{return JSON.parse(localStorage.getItem(prefKey+'.tides.'+id))??fallback}catch{return fallback}};
const dayKey=t=>t.getFullYear()+'-'+pad(t.getMonth()+1)+'-'+pad(t.getDate());
const initials=['日','一','二','三','四','五','六'];
const svg=(width,height,content,cls='')=>'<svg class="'+cls+'" viewBox="0 0 '+width+' '+height+'" width="'+width+'" height="'+height+'" fill="none" stroke="currentColor" aria-hidden="true">'+content+'</svg>';
const time=(k='time')=>'<time data-when="'+k+'"></time>';
const btn=(action,body,name,cls='',attr='')=>'<button type="button" class="'+cls+'" data-do="'+action+'" title="'+name+'" aria-label="'+name+'" '+attr+'>'+body+'</button>';
const tool=(action,icon,name,s=21,cls='')=>btn(action,I(icon,s),name,'td-tool '+cls);
const app=(i,style='',decor='',cls='')=>'<button type="button" class="td-app '+cls+'" data-slot="'+i+'" style="--i:'+i+';'+style+'">'+decor+'<span class="td-picture"></span><span class="td-label"></span></button>';
const grid=(cls='',f=app)=>'<div class="td-grid '+cls+'" data-swipe>'+seq(i=>f(i))+'</div>';
const tabs=(kind='',labels=groups)=>'<div class="td-tabs '+kind+'">'+labels.map((label,i)=>'<button data-g="'+i+'" title="切换至'+groups[i]+'">'+label+'</button>').join('')+'</div>';
const pager=(cls='')=>'<div class="td-page '+cls+'">'+tool('back','left','上一组',19)+'<span data-cat></span>'+tool('next','right','下一组',19)+'</div>';
const dots=()=>'<div class="td-dots">'+seq(i=>'<button data-g="'+i+'" aria-label="'+groups[i]+'" title="'+groups[i]+'"><i></i></button>',4)+'</div>';
const coord=(angle,r1,r2=r1,cx=0,cy=0)=>'left:'+(cx+r1*Math.cos(angle)).toFixed(2)+'px;top:'+(cy+r2*Math.sin(angle)).toFixed(2)+'px;';
function dial(r=90,style=''){
 const f=i=>{const a=i*6,d=i%5===0;return '<path transform="rotate('+a+' 100 100)" d="M100 9V'+(d?20:14)+'" stroke-width="'+(d?2.9:1.18)+'" opacity="'+(d?1:.64)+'"/>'};
 return '<span class="td-dial '+style+'" style="--d:'+r*2+'px">'+svg(200,200,seq(f,60)+'<g stroke-linecap="round"><path class="td-hand td-h" d="M100 105V54" stroke-width="7"/><path class="td-hand td-m" d="M100 109V30" stroke-width="4"/><path class="td-hand td-s" d="M100 113V26" stroke-width="1.9"/><circle cx="100" cy="100" r="5" fill="currentColor"/></g>')+'</span>';
}
function clockFields(t) {
 let h=pad(t.getHours()),m=pad(t.getMinutes()),s=pad(t.getSeconds()),a=pad(t.getMonth()+1),b=pad(t.getDate()),d=t.getDay();
 return {time:h+':'+m,seconds:s,full:h+':'+m+':'+s,hour:h,minute:m,day:b,month:a,year:t.getFullYear(),week:'星期'+initials[d],shortWeek:'周'+initials[d],dayline:a+'月'+b+'日　星期'+initials[d],cn:a+' 月 '+b+' 日',md:a+' / '+b,ymd:t.getFullYear()+' . '+a+' . '+b,en:['SUN','MON','TUE','WED','THU','FRI','SAT'][d],monthEn:['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][t.getMonth()]};
}
function stamp(el,t){
 const fields=clockFields(t);
 for(const z of el.querySelectorAll('[data-when]')){
   const value=String(fields[z.dataset.when]??'');
   if(z.textContent!==value)z.textContent=value;
 }
 for(const face of el.querySelectorAll('.td-dial')){
   face.style.setProperty('--hora',30*(t.getHours()%12+t.getMinutes()/60)+'deg');
   face.style.setProperty('--min',6*(t.getMinutes()+t.getSeconds()/60)+'deg');
   face.style.setProperty('--sec',6*t.getSeconds()+'deg');
 }
}
const nameAlias={12:'weixin wechat wx',11:'wangyiyun music wyy',4:'douyin dy',9:'jianying capcut jy',42:'bilibili bili',29:'gugeliulanqi 谷歌浏览器',20:'chatgpt gpt',8:'jimeng',6:'feishu lark',5:'doubao',35:'obsidian 笔记',16:'zaowuju',27:'evluping',codex:'codex 代码',files:'桌面文件夹',folder:'图片相册'};
const canOpen=i=>!nativeMode||!device.available.length||device.available.includes(String(i));
const find=term=>{term=term.trim().toLowerCase();return widgetMap.filter(id=>canOpen(id)&&((nicks[id]||'')+' '+(nameAlias[id]||'')).toLowerCase().includes(term))};
const kit={groups,read,save,pad,seq,svg,time,app,btn,tabs,pager,tool,dots,grid,coord,dial,dayKey,find,clockFields};
function mount(el,api,meta) {
 const id=meta.layout,design=designs.get(id);
 if(!design)throw new Error('Missing composition '+id);
 const preview=!!api.preview,signal=api.signal;
 const q=s=>el.querySelector(s),all=s=>[...el.querySelectorAll(s)],on=(target,type,fn,opts={})=>target?.addEventListener(type,fn,{...opts,signal});
 const markup=design.render(kit);

 el.innerHTML='<div class="td-world td-'+id+'"><section class="td-main">'+markup+'</section>'+
 (preview?'':'<section class="td-dock" hidden>'+grid()+'<div>'+tabs()+tool('dock','layout','回到原布局　D')+'</div></section>'+(window.themeShelves?'':'<i class="td-sense td-west"></i><i class="td-sense td-east"></i>')+'<aside class="td-edge" aria-label="侧边抽屉" hidden><header>'+I('grid9',23)+'<strong>应用抽屉</strong>'+tool('pin','pin','固定抽屉')+tool('close','close','收起抽屉')+'</header>'+tabs()+grid()+'<div class="td-actions">'+tool('apps','grid9','全部应用')+btn('edit',I('pencil',18)+' 编辑常用','编辑双排常用应用')+btn('dock',I('layout',19)+' <span>双排底栏</span>','切换双排底栏与原布局')+'</div></aside>')+'</div>';
 const world=q('.td-world'),main=q('.td-main'),edge=q('.td-edge'),dock=q('.td-dock');
 if(!preview&&window.themeShelves)themeShelves.defaults(groups.slice(1).map((label,i)=>[label,choices[i+1]]));
 if(!preview&&window.themeShelves)for(const b of all('.td-tool[data-do=widgets]')){
    b.dataset.do='edit';b.innerHTML=I('pencil',20);b.title='编辑本组应用';b.setAttribute('aria-label',b.title)
 }
 world.style.setProperty('--ts',meta.color);
 let group=0,apps=[],folded=false,flat=false,leaveTimer,edgeTimer,parked=false,wanted='',skipClick=0,delay=-1000,grab=null;
 const watches=[],ticks=[],custom={},state={};
 function tick(){
  const now=api.now();
  stamp(world,now);ticks.forEach(run=>run(now));
 }
 function entrance(items,direction){
   if(preview||api.reduced())return;
   for(const [i,t] of items.entries()){
     const dir=direction<0?-1:1;
     const turn=id%5,sign=(i%2?-1:1);
     const start=['translate3d('+(dir*21)+'px,0,0)','scale(.56) rotate('+(sign*7)+'deg)','translateY('+(sign*15)+'px) scale(.87)','perspective(390px) rotateY('+(dir*61)+'deg)','translateY(23px) rotate('+(dir*5)+'deg)'][turn];
     t.getAnimations().filter(a=>a.id==='tide-icon').forEach(a=>a.cancel());
     t.animate([{opacity:.26,transform:start},{opacity:1,transform:'none'}],{id:'tide-icon',duration:343,delay:(dir>0?i:items.length-1-i)*18,easing:'cubic-bezier(.14,.82,.22,1)',fill:'backwards'});
   }
 }
 let active='',page=0,routes=[],routeIndex=0;
 const labels=()=>window.themeShelves?.cycle(groups)||groups;
 const size=()=>id===39&&!flat?16:8;
 function appsOf(label){
   const base=choices[groups.indexOf(label)]||(label==='常用'?pins:undefined);
   const ids=window.themeShelves?.list(label,base)||base||[];
   if(ids!==base||!nativeMode||!device.available.length)return ids;
   const out=ids.filter(canOpen);
   for(const i of [...pins,...widgetMap]){
      if(out.length>=8)break;
      if(canOpen(i)&&!out.includes(i))out.push(i)
   }
   return out
 }
 function honey(count){
   const bay=q('.t39-hangar');if(!bay||flat)return;
   const cells=[...bay.querySelectorAll('[data-slot]')];
   while(cells.length>Math.max(1,count))cells.pop().remove();
   while(cells.length<Math.max(1,count)){
      const next=cells[0].cloneNode(true);next.dataset.slot=cells.length;
      next.style.setProperty('--i',cells.length);bay.insertBefore(next,bay.lastElementChild);cells.push(next);
   }
   const cols=count<=8?3:count<=10?4:count<=14?5:6;
   const scale=4/(cols+1),offset=(365-360*scale)/2;
   const mid=count<5?0:Math.min(count<=10?2:4,Math.max(2,count-2*cols));
   const top=Math.ceil((cells.length-mid)/2),bottom=cells.length-top-mid;
   const loc=(n,j)=>[253+(j-n/2)*126*scale+scale,0];
   cells.forEach((cell,i)=>{
      const row=i<top?0:i<top+mid?1:2;
      let x=row===1?(i-top<mid/2?i-top:cols-(mid-1-(i-top)))*126*scale:loc(row===0?top:bottom,row===0?i:i-top-mid)[0];
      cell.dataset.honey='';cell.style.setProperty('--honey-scale',scale);
      cell.style.left=x+'px';cell.style.top=offset+109*row*scale+'px';
   });
   const center=bay.querySelector('.t39-warp');
   const w=cols===5&&mid>=3?156:216;
   center.style.left=(506-w)/2+'px';center.style.right=(506-w)/2+'px';
 }
 function refresh(direction=0){
   const names=labels(),limit=size();
   if(!names.includes(active)){active=names[0];page=0}
   const sets=names.map(n=>appsOf(n));
   routes=names.flatMap((n,i)=>Array.from({length:Math.max(1,Math.ceil(sets[i].length/limit))},(_,p)=>({n,p})));
   page=Math.min(page,Math.max(0,Math.ceil(sets[names.indexOf(active)].length/limit)-1));
   routeIndex=routes.findIndex(r=>r.n===active&&r.p===page);
   group=routeIndex%4;
   const label=active,allApps=sets[names.indexOf(active)];
   apps=allApps.slice(page*limit,(page+1)*limit);
   if(id===39&&!preview)honey(apps.length);
   for(const slot of all('[data-slot]')){
     const i=+slot.dataset.slot,a=apps[i],empty=!preview&&!apps.length&&i===0;
     slot.hidden=a==null&&!empty;slot.classList.toggle('td-empty',empty);
     if(a==null)delete slot.dataset.appId;
     if(slot.hidden)continue;
     if(!empty)slot.dataset.appId=a;
     const name=empty?'添加应用':nicks[a]||'';
     slot.querySelector('.td-picture').innerHTML=empty?'＋':ico(a);
     slot.querySelector('.td-label').textContent=name;
     slot.setAttribute('aria-label',empty?name:'打开'+name);
     slot.title=name+(empty?'':' · 右键调整或移除');
   }
   const title=r=>r.n+(sets[names.indexOf(r.n)].length>limit?' '+(r.p+1)+'/'+Math.ceil(sets[names.indexOf(r.n)].length/limit):'');
   for(const nav of all('.td-tabs,.td-dots')){
     const buttons=[...nav.querySelectorAll('[data-g]')];if(!buttons.length)continue;
     while(buttons.length>routes.length)buttons.pop().remove();
     while(buttons.length<routes.length){
       const b=buttons[0].cloneNode(true);b.dataset.g=buttons.length;nav.append(b);buttons.push(b)
     }
     nav.classList.toggle('td-more',routes.length>4)
   }
   for(const t of all('[data-g]')){
     const i=+t.dataset.g,isNav=t.closest('.td-tabs,.td-dots'),slot=isNav?i:Math.floor(routeIndex/4)*4+i;
     const k=slot%routes.length,full=title(routes[k]);
     t.dataset.routeId=k;t.setAttribute('aria-pressed',String(k===routeIndex));
     t.title=full+' · 右键编辑';t.setAttribute('aria-label',full);
     const node=t.querySelector('b')||t;
     if(!t.originalLabel)t.originalLabel=[...node.childNodes].find(q=>q.nodeType===3&&q.textContent.trim());
     if(t.originalLabel){
        t.initialText??=t.originalLabel.textContent;
        t.originalLabel.textContent=full===groups[i]?t.initialText:full;
     }
     if(isNav&&k===routeIndex&&routes.length>4){
        const a=isNav.getBoundingClientRect(),b=t.getBoundingClientRect();
        if(b.right>a.right||b.left<a.left)isNav.scrollLeft+=t.offsetLeft-isNav.offsetLeft-isNav.clientWidth/2;
        if(b.bottom>a.bottom||b.top<a.top)isNav.scrollTop+=t.offsetTop-isNav.offsetTop-isNav.clientHeight/2;
     }
   }
   for(const cell of all('[data-cat]'))cell.textContent=title(routes[routeIndex]);
   world.style.setProperty('--group',String(group));world.dataset.group=group;
   for(const f of watches)f(group,direction);
   if(!preview&&el===scene)window.desktopCards?.position()
   if(direction)entrance(all((flat?'.td-dock':'.td-main')+' .td-picture'),direction);
 }
 function jump(i,direction=1){
   const r=routes[(i%routes.length+routes.length)%routes.length];if(!r)return;
   active=r.n;page=r.p;api.used();refresh(direction)
 }
 function pick(i,direction=i-group){jump(routeIndex+i-group,direction||1)}
 function closeEdge(){
   wanted='';clearTimeout(leaveTimer);clearTimeout(edgeTimer);
   if(edge){edge.hidden=true;parked=false;edge.querySelector('[data-do=pin]').setAttribute('aria-pressed','false')}
 }
 function dockMode(silent=false){
   if(preview)return;
   closeEdge();
   flat=!flat;
   dock.hidden=!flat;main.hidden=flat;
   edge.querySelector('[data-do=dock] span').textContent=flat?'原布局':'双排底栏';
   world.classList.toggle('td-flat',flat);refresh();window.desktopCards?.position();
   if(!silent&&nativeMode)save('dock.'+id,flat);
   if(!silent)api.note(flat?'双排底栏　·　按 D 回到原布局':'已回到原布局');
 }
 function fold(flag=!folded){
   folded=!!flag;main.classList.toggle('td-closed',folded);
   for(const n of main.querySelectorAll('.td-foldable'))n.inert=folded;
   for(const b of main.querySelectorAll('[data-do=fold]'))b.setAttribute('aria-expanded',String(!folded));
   custom.folded?.(folded);window.desktopCards?.position();
 }
 function dismiss(){
   if(edge&&!edge.hidden){closeEdge();return true}
   if(custom.dismiss?.())return true;
   if(flat){dockMode();return true}
   return false;
 }
 function beginEdge(where){
   if(window.themeShelves)return;
   if(locked||preview||signal.aborted||scenery)return;
   if(where==='right'){closeEdge();showWidgets();return}
   if((id===37||id===48)&&!flat){fold(false);return}
   edge.hidden=false;api.used();
   if(!api.reduced())edge.animate([{transform:'translateX(-105%)'},{transform:'none'}],{duration:290,easing:'cubic-bezier(.17,.91,.16,1)'});
 }
 function edgeMotion(e){
   if(window.themeShelves)return;
   if(e.pointerType==='touch'||e.buttons||preview||locked||device.compact||scenery||grab)return;
   const {x,y}=px(e),zone=y>157&&y<849;
   const width=el.classList.contains('tide-wide')?reachX:0;
   const side=zone&&x<=8-width?'left':zone&&x>=1592+width?'right':'';
   if(!edge.hidden){
     if(x<459-width&&y>207&&y<800){clearTimeout(leaveTimer);leaveTimer=null}
     else if(!parked&&!leaveTimer)leaveTimer=setTimeout(closeEdge,310);
   }
   if(wanted===side)return;
   clearTimeout(edgeTimer);wanted=side;
   if(side&&(edge.hidden||side==='right'))edgeTimer=setTimeout(()=>beginEdge(side),172);
 }
 function drag(target,start,move,end){
   if(preview)return;
   const obj=typeof target==='string'?q(target):target;
   function delta(e){
     const a=px(e);return {...a,dx:a.x-grab.x,dy:a.y-grab.y};
   }
   on(obj,'pointerdown',e=>{
    if(e.button!==0||grab||e.target.closest('input,textarea'))return;
    grab={owner:obj,id:e.pointerId,...px(e),held:false};
    start?.({...grab,dx:0,dy:0},e);
   });
   on(window,'pointermove',e=>{
    if(!grab||grab.owner!==obj||grab.id!==e.pointerId)return;
    const d=delta(e);
    if(!grab.held&&Math.hypot(d.dx,d.dy)>6){
     grab.held=true;
     if(obj.isConnected)obj.setPointerCapture(e.pointerId);api.used();
    }
    if(grab.held){move?.(d,e);e.preventDefault()}
   });
   const done=e=>{
    if(!grab||grab.owner!==obj||grab.id!==e.pointerId)return;
    const d=delta(e),held=grab.held;grab=null;
    if(held){skipClick=performance.now()+86;end?.(d,e)}
   };
   function cancel(e){
     if(!grab||grab.owner!==obj||(e.pointerId!=null&&grab.id!==e.pointerId))return;
     const old=grab;grab=null;
     if(old.held)end?.({...old,dx:0,dy:0},e);
   }
   on(window,'pointerup',done);on(window,'pointercancel',cancel);on(window,'blur',cancel);
 }
 function swipe(node,vertical=false){
   let spring;
   drag(node,()=>spring?.cancel(),d=>{
    const n=vertical?d.dy:d.dx,offset=42*Math.tanh(n/176);
    node.style.translate=vertical?'0 '+offset+'px':offset+'px 0';
   },d=>{
    const from=node.style.translate,n=vertical?d.dy:d.dx;
    node.style.translate='';
    if(from&&!api.reduced())spring=node.animate([{translate:from},{translate:'0 0'}],{duration:246,easing:'cubic-bezier(.14,.79,.20,1)'});
    if(Math.abs(n)>38)pick(group-Math.sign(n),-Math.sign(n));
   });
 }
 const ctx={...kit,meta,preview,el,main,world,signal,api,q,all,on,pick,custom,state,drag,swipe,refresh,fold,stamp,
   watch:f=>watches.push(f),each:f=>ticks.push(f),now:api.now,activeName:()=>active,selectName:(n,pos=0)=>{active=n;page=Math.floor(pos/size());refresh()},get group(){return group},get folded(){return folded}};
 el.tide={arrange:n=>{world.classList.toggle('td-mixed',meta.id!==n);world.dataset.light=darkWallpaper(n)?'dark':'light'},dockMode,closeEdge,dismiss,refresh,ctx};
 design.wire?.(ctx);
 refresh();tick();fold(false);
 if(preview)return;
 if(nativeMode){
  const key='dock.'+id;
  const followDock=()=>{if((read(key,false)===true)!==flat)dockMode(true)};
  followDock();
  on(window,'storage',e=>{if(e.key===prefKey+'.tides.'+key)followDock()});
 }
 const ticker=setInterval(()=>{if(!document.hidden&&!device.compact)tick()},1000);
 on(document,'visibilitychange',()=>{if(!document.hidden)tick()});
 on(window,'pointermove',edgeMotion);
 on(window,'pointerdown',e=>{if(!edge.hidden&&!edge.contains(e.target)&&!parked)closeEdge()});
 on(window,'blur',()=>{if(!parked)closeEdge()});
 for(const node of all('[data-swipe]'))swipe(node,node.dataset.swipe==='y');
 on(world,'wheel',e=>{
   const amount=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:e.deltaX;
   if(locked||e.ctrlKey||Math.abs(amount)<3||e.target.closest('textarea,input,[data-scroll],.td-more')||!e.target.closest('section,aside'))return;
   e.preventDefault();if(performance.now()-delay<268)return;
   delay=performance.now();pick(group+Math.sign(amount),Math.sign(amount));
 },{passive:false});
 on(world,'contextmenu',e=>{
   const target=e.target.closest('[data-slot],[data-g],[data-cat]');if(!target)return;
   e.preventDefault();
   if(window.themeShelves){
      const i=target.dataset.routeId;if(i!=null)jump(+i);
      themeShelves.inline.open(active,target,target.dataset.slot==null?-1:page*size()+Number(target.dataset.slot));return
   }
   if(group!==0){api.note('切到常用组，再右键替换应用');return}
   const pin=pins.findIndex(a=>String(a)===target.dataset.appId);
   showWidgets();if(pin>=0)appChooser(pin);else wq('#editPins').click();
 });
 on(world,'click',e=>{
   const b=e.target.closest('button');if(!b||!world.contains(b)||locked)return;
   if(performance.now()<skipClick){e.preventDefault();e.stopImmediatePropagation();return}
   api.used();
   if(window.themeShelves&&(b.dataset.inline||b.classList.contains('td-empty'))){themeShelves.inline.open(active,b,-1,b.dataset.inline||'apps');return}
   if(b.hasAttribute('data-slot')||b.hasAttribute('data-target')){
      const appId=b.dataset.target||b.dataset.appId;
      if(!appId||!widgetMap.some(i=>String(i)===String(appId)))return;
      api.launch(Number(appId)||appId,b);
      if(!parked)closeEdge();
      return;
   }
   if(b.hasAttribute('data-g')){jump(Number(b.dataset.routeId));return}
   const action=b.dataset.do;
   if(action==='next'||action==='back')pick(group+(action==='next'?1:-1));
   else if(action==='fold')fold();
   else if(action==='dock')dockMode();
   else if(action==='pin'){parked=!parked;b.setAttribute('aria-pressed',parked);clearTimeout(leaveTimer);leaveTimer=null}
   else if(action==='close')closeEdge();
   else if(action==='apps'){showWidgets();appChooser(-1)}
   else if(action==='edit'){if(window.themeShelves)themeShelves.inline.open(active,b);else{showWidgets();wq('#editPins').click()}}
   else if(action==='widgets')showWidgets();
   else if(action==='media'){showWidgets();wq('[data-media=play]').focus({preventScroll:true})}
   else if(action==='docs'){showWidgets();wq('#showDocs').click()}
   else if(action==='mix')mix();
   else if(action==='gallery')library();
   else if(action==='motion')flipMotion();
   else if(action)custom[action]?.(b,e);
 },{capture:true});
 signal.addEventListener('abort',()=>{clearInterval(ticker);closeEdge();el.tide=null},{once:true});
}
return {register,mount,groups,kit};
})();
const mountTide=Tide.mount;
