// One category library, with side panels and card silhouettes selected by the theme.
window.themeShelves=(()=>{
 const catalog={
  '常用':[12,29,20,9,35,11,8,40],'办公':[6,40,35,32,10,'files'],'创作':[8,16,9,4,27,42],
  '开发':['codex',41,28,26,18,19],'AI 助手':[5,22,34,13,31,30],'影音':[42,44,1,38,11,4],
  '自动化':[2,17,14,24],'工具':[3,43,39,21,15,'calc'],'文件':['files','folder','pc','bin']
 };
 const titles=Object.keys(catalog),aliases={'常点':'常用','随身':'常用','日常':'常用','灵感':'创作','工作':'办公','常用应用':'常用','视频创作':'创作','办公协作':'办公','开发工具':'开发','影音娱乐':'影音','系统工具':'工具','文件管理':'文件','文件与维护':'文件','开发与工具':'开发','智能':'AI 助手','助手':'AI 助手','影音创作':'创作','视频':'创作','写作':'办公','娱乐':'影音'};
 const norm=n=>aliases[n]||n;
 const family=['',
 'moon','coast','orbit','paper','index','ticket','petal','tile','coast','bubble','orbit','tile','ticket','index','paper',
 'petal','bubble','index','paper','orbit','ticket','tile','moon','paper','coast','petal','bubble','tile','orbit','index',
 'ticket','petal','orbit','bubble','tile','paper','moon','petal','orbit','ticket','paper','moon','coast','petal','index',
 'coast','petal','paper','paper','coast','orbit','ticket','orbit','tile','bubble','petal','index','tile','moon','coast',
 'paper','ticket','index','bubble','orbit','coast','moon','paper','coast','petal','index','ticket','tile','coast','moon',
 'ticket','petal','paper','bubble','petal','tile','bubble','index','orbit','coast','tile','paper','bubble','orbit','ticket'];
 const daylight=n=>n>30?tideCatalog[n-31]?.tone==='light':[2,4,5,7,10,12,14,16,17,18,19,26,27,28,30].includes(n);
 const key=prefKey+'.categories.2';
 const known=id=>widgetMap.find(x=>String(x)===String(id));
 const valid=id=>known(id)!=null;
 const safe=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
 const cmd=(op,id='')=>post('xw:'+JSON.stringify({op,id:String(id)}));
 const make=(name,cl)=>{const el=document.createElement(name);el.className=cl;shell.append(el);return el};
 const shelf=make('aside','sh-drawer'),manage=make('section','sh-manage');
 manage.hidden=shelf.hidden=true;
 shelf.setAttribute('aria-label','主题应用分类');
 manage.setAttribute('aria-label','管理分类应用');

 let picked='常用',side='left',fixed=false,editKey='',draft=[],pending='';
 let original='',changes={},overrides=read(),resetting=false;
 const common='常用';
 // Capture each scene's real defaults before adapting its fixed slots.
 const customName=n=>typeof n==='string'&&/^[\p{L}\p{N} _·-]{1,12}$/u.test(n)&&n.trim()===n&&!titles.includes(n)&&!(n in aliases)&&!(n in Object.prototype);
 function ordered(map=overrides){
   const seq=Array.isArray(map.$order)?map.$order.filter(n=>titles.includes(n)||customName(n)):[];
   return [...new Set([...seq,...titles])];
 }
 function nativeNames(base){
   if(!Array.isArray(overrides.$order))return base;
   return ordered().slice(0,base.length);
 }
 function naturalOrder(){
   if(Array.isArray(overrides.$order))return ordered();
   const first=current>=31?['常用','创作','影音','工具']:Object.keys(scene?.appDefaults||{});
   return [...new Set([...first.filter(n=>titles.includes(n)),...titles])]
 }
 function adaptRows(rows){
   defaults(rows);
   const original=rows.map(row=>row.slice()),names=nativeNames(rows.map(row=>row[0]));
   for(const [i,row] of rows.entries()){
     const label=names[i],n=norm(label),size=row.at(-1).length;
     const matching=original.find(r=>norm(r[0])===n);
     const base=matching?.at(-1)||baseList(n);
     row[0]=label;
     if(matching&&matching.length===row.length)for(let j=1;j<row.length-1;j++)row[j]=matching[j];
     row[row.length-1]=slots(n,base,size)
   }
 }
 function adaptMatrix(names,rows){
   const data=names.map((label,i)=>[label,rows[i]]);adaptRows(data);
   data.forEach(([n,a],i)=>{names[i]=n;rows[i]=a})
 }
 function defaults(rows){
   if(!scene)return;
   const map=scene.appDefaults??=Object.create(null);
   for(const row of rows){const n=norm(row[0]);if(catalog[n]&&!map[n])map[n]=row.at(-1).slice()}
 }
 function baseList(label){return scene?.appDefaults?.[norm(label)]||catalog[norm(label)]||[]}
 function storedList(n){
   if(Array.isArray(overrides[n]))return overrides[n];
   if(n===common){
     try{
       const a=JSON.parse(localStorage.getItem(prefKey+'pins'));
       if(Array.isArray(a)&&a.length===8&&new Set(a).size===8&&a.every(v=>valid(v)||/^local_[a-f0-9]{20}$/.test(v))&&JSON.stringify(a)!==JSON.stringify(catalog[common]))return a;
     }catch{}
   }
   return null;
 }
 function hydratePins(){
   const ids=storedList(common);
   const set=ids?list(common).slice(0,8):catalog[common].slice();
   if(JSON.stringify(pins)!==JSON.stringify(set)){pins=set;pinsDraw()}
 }
 function writeGroups(delta){
   const data=read();
   for(const [n,ids] of Object.entries(delta)){
     if(ids===null)delete data[n];else data[n]=ids;
   }
   try{
     localStorage.setItem(key,JSON.stringify(data));
   }catch{note('分类未保存，请检查磁盘空间');return false}
   overrides=data;
   if(Object.hasOwn(delta,common)){
     // Keep the old format as a compatibility copy for the two-row launcher.
     try{
       if(data[common])localStorage.setItem(prefKey+'pins',JSON.stringify(data[common].slice(0,8)));
       else localStorage.removeItem(prefKey+'pins');
     }catch{}
     hydratePins()
   }
   return true;
 }
 function replacePin(index,id){
   const ids=list(common,catalog[common]).slice();
   if(!valid(id)||index<0||index>=8||index>ids.length)return false;
   const other=ids.indexOf(id);
   if(other>=0){
     if(index===ids.length)return false;
     ids[other]=ids[index]
   }
   ids[index]=id;
   if(!writeGroups({[common]:ids}))return false;
   apply();return true
 }
 function reorder(label,from,to){
   const n=norm(label),ids=list(n).slice();
   if(!valid(ids[from])||from===to)return false;
   to=Math.min(ids.length-1,to);
   if(from===to||!valid(ids[to]))return false;
   [ids[from],ids[to]]=[ids[to],ids[from]];
   if(!writeGroups({[n]:ids}))return false;
   return to
 }
 function read(){try{let map=JSON.parse(localStorage.getItem(key)||'{}');return map&&typeof map==='object'&&!Array.isArray(map)?map:{}}catch{return {}}}
 function list(label,defaults,limit=0){
   let name=norm(label),stored=storedList(name),base=defaults||baseList(name);
   if(!Array.isArray(stored))return base;
   const out=[...new Set(stored.filter(valid).map(known))];
   return limit?out.slice(0,limit):out;
 }
 function slots(label,base,size=base.length){
   const n=norm(label),pos=[...titles,...ordered().filter(x=>!titles.includes(x))].indexOf(n);
   if(pos<0)return base;
   defaults([[n,base]]);
   if(!storedList(n)&&base.length===size)return base;
   const all=list(n,base),ids=all.slice(0,size),id='emptyGroup'+pos;
   if(all.length>size&&size>0){const more='moreGroup'+pos;ids[size-1]=more;nicks[more]='更多 '+(all.length-size+1);lib[more]=lib.folder}
   nicks[id]='添加应用';lib[id]='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" rx="14" fill="#64748b"/><path d="M12 24H36M24 12V36" stroke="white" stroke-width="3" stroke-linecap="round"/></svg>');
   if(ids.length<size)ids.push(id);
   const blank='blankGroup'+pos;nicks[blank]='';lib[blank]='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"/>');
   while(ids.length<size)ids.push(blank);return ids;
 }
 function bindRows(rows){adaptRows(rows)}
 function handleAdd(id,src){
   const match=/^(empty|more|blank)Group(\d+)$/.exec(id);if(!match)return false;
   const n=[...titles,...ordered().filter(x=>!titles.includes(x))][+match[2]];
   inline.open(n,src,-1,match[1]==='more'?'members':'apps');return true
 }
 document.addEventListener('contextmenu',e=>{
   if(current>30||locked||!scene?.contains(e.target))return;
   const b=e.target.closest('button,[data-app],[data-air],[data-id],.aurSub');if(!b)return;
   const label=el=>norm(el?.textContent.trim().replace(/\s*\d+$/,'').trim());
   const names=ordered(),n=label(b);
   if(names.includes(n)&&!b.querySelector('.ico')){e.preventDefault();e.stopImmediatePropagation();inline.open(n,b,-1,'members');return}
   const id=known(b.dataset.app??b.dataset.air??b.dataset.id)??widgetMap.find(a=>nicks[a]&&[b.textContent.trim(),b.title,b.ariaLabel].includes(nicks[a]));
   if(id==null||!b.querySelector('.ico'))return;
   const active=label(scene.querySelector('button[aria-pressed=true],button.active,button.on'));
   const key=[active,...Object.keys(scene.appDefaults||{}),...names].find(k=>names.includes(k)&&list(k).includes(id));
   if(key){e.preventDefault();e.stopImmediatePropagation();inline.open(key,b,list(key).indexOf(id))}
 },true);
 // A family provides the visual grammar. Edition and silhouette distinguish
 // themes in that family, including the compact version of every card.
 function profile(n){
   const f=family[n],v=family.slice(1,n).filter(t=>t===f).length;
   const curve={moon:[42,22,42,22],coast:[24,48,24,24],orbit:[44,44,24,24],paper:[6,6,24,6],index:[14,14,14,14],ticket:[24,8,8,24],petal:[46,14,46,14],tile:[7,7,7,7],bubble:[46,46,46,46]}[f]||[18,18,18,18];
   const face={moon:'lunar',coast:'coast',orbit:'orbit',paper:'journal',index:'index',ticket:'ticket',petal:'bloom',tile:'split',bubble:'bubble'}[f];
   const sizes={moon:[272,258],coast:[340,204],orbit:[276,266],paper:[304,223],index:[334,198],ticket:[318,210],petal:[290,242],tile:[298,219],bubble:[284,246]};
   const [w,h]=sizes[f]||[300,220];
   return {v,face,r:curve.map((r,i)=>Math.max(5,r+(i%2?1:-1)*(v%5)*2+(i===2?v:0))+'px').join(' '),w:w+v%5*4,h:h+Math.floor(v/5)*5};
 }
 // The scene determines the silhouette, music layout and preferred corner.
 const designs=('' +
 'crescent glass bevel scroll spine ticket petal pixel bevel drop vinyl puff bevel spine scroll '+
 'ear drop leaf print radio glass pixel arch sticker console leaf puff glass vinyl drop '+
 'ticket petal bevel puff pixel print leaf arch prism arch scroll crescent bevel petal prism '+
 'drop print scroll leaf ticket prism print vinyl bevel drop petal spine prism crescent ear '+
 'print arch glass puff prism ticket drop print glass petal spine ticket bevel drop vinyl '+
 'ticket leaf scroll radio petal arch ear glass prism drop pixel print puff crescent arch').split(' ');
 const design=()=>designs[current-1];
 function corner(c,w,h){
   const {v}=profile(current),d=design();
   const left=(picture===1&&['clock','weather'].includes(c.kind))||['scroll','print','leaf','spine'].includes(d)||[38,44,48,76,90].includes(current);
   const upper=c.kind==='clock'||c.kind==='weather'||[1,20,39,45,59,75].includes(current);
   if(current===20&&picture===20&&c.kind==='music')return [84,194];
   const margin=40+4*(v%3);
   return [left?margin:1600-w-margin,upper?(left?48:110):1000-h-margin]
 }
 const shape=c=>{
   const f=family[current],k=c.kind;
   if(c.small)return k==='link'?'square':'mini';
   if(k==='music'){
     const d=design();
     if(['vinyl','crescent'].includes(d))return 'groove';
     if(['bevel','prism','pixel','console'].includes(d))return 'deck';
     if(['print','ear','arch','petal','sticker','puff','prism'].includes(d))return 'album';
     if(['radio','drop','glass','console'].includes(d))return 'radio';
     return f==='index'?'linen':'bar'
   }
   if(k==='focus')return ['index','paper','ticket'].includes(f)?'square':'dial';
   if(k==='clock'||k==='weather')return 'skyface';
   if(k==='link')return ['moon','bubble','orbit'].includes(f)?'roundlink':'square';
   if(k==='photos'||k==='jot'||k==='month'||k==='tasks'&&['paper','tile','petal'].includes(f))return 'square';
   if(k==='search'||k==='volume'||k==='battery')return 'capsule';
   return 'sheet';
 };
 function boxSize(c,base,opened){
   if(opened)return [374,390];
   if(c.small)return [base[0]+4*(profile(current).v%3),base[1]];
   const d=design(),v=profile(current).v;
   const sizes={stats:[288,152],drive:[286,151],group:[334,210],recent:[348,242],battery:[258,159],traffic:[300,208],volume:[291,146],search:[364,148],tasks:[338,256],jot:[306,246],photos:[310,286],month:[342,350]};
   const [w,h]=sizes[c.kind]||base;
   switch(shape(c)){
    case 'skyface':{const p=profile(current);return [p.w,p.h]}
    case 'radio':return [370+4*(v%4),178];
    case 'groove':return [392,164];
    case 'deck':return [356+v%3*6,176];
    case 'album':return d==='arch'?[280,264]:[274+v%4*4,246];
    case 'bar':case 'linen':return [356+v%4*4,164];
    case 'dial':return [258,258];
    case 'roundlink':return [137,137];
    case 'square':{let n=({clock:250,focus:222,link:128,jot:273,tasks:290,month:346,photos:294})[c.kind];return [n,n]}
   }
   return [w+4*(v%4),h+(['leaf','crescent','puff'].includes(d)?8:0)];
 }
 function style(c,el){
   el.style.setProperty('--fill-opacity',String(1-(c.transparency||0)/100));
   el.classList.toggle('sh-faded',c.transparency>0);
   el.classList.toggle('sh-ghost',c.transparency>=60);
   const p=profile(current);el.dataset.face=p.face;el.dataset.edition=p.v;el.dataset.mirror=String(p.v%2);el.style.setProperty('--outline',p.r);el.style.setProperty('--phase',(p.v*27+current*3)+'deg');
   const d=design();el.dataset.cut=d;
   const edge={crescent:'48px 48px 48px 16px',glass:'26px',bevel:'6px',scroll:'4px 20px 4px 20px',spine:'12px 28px 28px 12px',ticket:'17px',petal:'49px 13px 49px 13px',pixel:'0px',drop:'46px 46px 46px 9px',vinyl:'42px',puff:'45px',ear:'26px 26px 48px 48px',leaf:'12px 50px 12px 50px',print:'10px',radio:'24px',arch:'50px 50px 16px 16px',sticker:'42px 24px 42px 24px',console:'19px 19px 35px 19px',prism:'5px'}[d];
   const shift=(current%4)*2;
   el.style.setProperty('--silhouette',edge.replace(/(\d+)px/g,(_,n)=>(+n?+n+shift:0)+'px'));
   el.dataset.form=shape(c);el.dataset.family=family[current];el.style.setProperty('--sky',accents[current]||'#a9b4fa');
 }
 const section=(label,ids)=>'<div class="sh-group"><div class="sh-cap"><b>'+label+'</b><span>'+ids.length+'</span><button data-edit="'+label+'" title="编辑'+label+'">＋ 添加</button></div><div class="sh-items">'+ids.map(id=>'<button class="sh-item" data-run="'+id+'" title="'+safe(nicks[id])+'">'+ico(id)+'<span>'+safe(nicks[id])+'</span>'+I('right',15)+'</button>').join('')+(ids.length?'':'<button data-edit="'+label+'">添加第一个应用</button>')+'</div></div>';
 function render(){
   let f=family[current],names=side==='left'?['常用','办公','创作','开发','AI 助手']:['工具','文件','影音','自动化'];
   if(side==='left'&&overrides.$order)names=ordered().filter(x=>names.includes(x)||!titles.includes(x));
   if(!names.includes(picked))picked=names[0];
   shelf.dataset.side=side;
   const styleNo=family.slice(1,current).filter(x=>x===f).length;
   shelf.dataset.density=['regular','compact','spacious'][styleNo%3];
   shelf.dataset.nav=['top','foot','top','rail'][Math.floor(styleNo/3)%4];
   shelf.dataset.align=styleNo>=6?'line':'plain';
   let nav=names.map(x=>'<button data-catkey="'+x+'" aria-pressed="'+(x===picked)+'">'+x+'</button>').join('');
   const multi=['moon','ticket','petal'].includes(f);
   const z=multi?names:[picked];
   shelf.innerHTML='<header><strong>'+(side==='left'?'应用':'工具')+'</strong><span>'+safe(kineticNames[current])+'</span><button data-fix title="固定侧栏" aria-pressed="'+fixed+'">'+I('pin',18)+'</button><button data-close title="收起">'+I('close',21)+'</button></header><div class="sh-content">'+(!multi?'<nav>'+nav+'</nav>':'')+'<div class="sh-scroll">'+z.map(n=>section(n,list(n))).join('')+'</div></div><footer><button data-swap>'+(side==='left'?'右侧工具':'左侧应用')+' '+I(side==='left'?'right':'left',16)+'</button><button data-wg>桌面组件</button></footer>';
 }
 function close(){shelf.hidden=true;fixed=false}
 function allowed(){return current!==1&&!device.compact&&!scenery&&!locked&&manage.hidden&&!document.hidden&&!document.documentElement.hasAttribute('data-parked')}
 function open(next){
   if(!allowed())return;
   used();side=next;render();shelf.hidden=false;
   if(!reduced())shelf.animate([{opacity:.4,transform:'translateX('+(side==='left'?-48:48)+'px)'},{opacity:1,transform:'none'}],{duration:210,easing:'cubic-bezier(.18,.8,.28,1)'});
 }
 // Only a theme's own control may respond to pointer movement at a screen edge.
 let pendingScene=null;
 function afterUnlock(){
   const originalScene=pendingScene;pendingScene=null;
   if(originalScene)queueMicrotask(()=>{if(scene===originalScene)apply()})
 }
 function apply(remount=true){
   if(remount&&current>=2&&current<=30&&current!==14&&scene){
     if(locked)pendingScene=scene;
     else if(manage.hidden)changeTheme(current,picture);
   }
   if(current===1)scene?.refreshShelf?.();
   if(current===14)scene?.refreshIndex?.();
   if(scene?.tide)scene.tide.refresh();
   window.desktopCards?.position();
   if(!shelf.hidden)render()
 }
 const launcher=make('button','sh-key');launcher.id='groupKey';launcher.title='应用分类 · 管理、排序或新建　G';launcher.setAttribute('aria-label','应用分类');launcher.innerHTML=I('folder',24);
 launcher.onclick=()=>{if(!locked&&!scenery)editor(scene?.tide?.ctx?.activeName?.()||nativeNames(['常用'])[0])};
 const inline=launchStrip({safe,known,valid,read,list,customName,ordered,naturalOrder,writeGroups,apply,cmd});
 function cycle(base){
   if(!Array.isArray(overrides.$order))return base;
   const order=ordered(),first=order.slice(0,base.length);
   return order.filter(x=>first.includes(x)||base.includes(x)||customName(x))
 }
 let sequence=[],renaming=false;
 function clearEdit(){manage.hidden=true;editKey='';pending='';manage.replaceChildren();apply(false)}
 function editor(label,base){
    const n=norm(label);
    if(manage.hidden){changes=Object.create(null);sequence=naturalOrder()}
    if(!sequence.includes(n))return;
    inline.close();close();used();editKey=n;
    resetting=changes[n]===null;
    draft=(resetting?baseList(n):changes[n]||list(n,base)).slice();original=JSON.stringify(draft);
    manage.innerHTML='<div class="sh-editor"><header><strong>应用分类</strong><span>所有主题共用 · 桌面优先显示排在前面的分类</span><button data-cancel title="取消">'+I('close',22)+'</button></header>'+
    '<div class="sh-head"><nav>'+sequence.map(x=>'<button data-tab="'+safe(x)+'" aria-pressed="'+(x===n)+'">'+safe(x)+'</button>').join('')+'</nav><button data-new>＋ 新分类</button></div>'+
    '<div class="sh-naming" hidden><input maxlength="12" aria-label="分类名称" placeholder="分类名称，最多 12 字"><button data-accept>确定</button><button data-back>取消</button><small></small></div>'+
    '<div class="sh-split"><div><div class="sh-bar"><b title="'+safe(n)+'">'+safe(n)+'</b><small class="sh-number"></small><button data-earlier title="分类前移" '+(sequence[0]===n?'disabled':'')+'>←</button><button data-later title="分类后移" '+(sequence.at(-1)===n?'disabled':'')+'>→</button>'+
    (titles.includes(n)?'':'<button data-rename>改名</button><button data-delete>删除</button>')+
    '</div><div class="sh-chosen"></div></div><div><div class="sh-bar"><input type="search" placeholder="搜索应用" aria-label="搜索应用"><button data-file>＋ 本机程序</button></div><div class="sh-bank"></div></div></div><footer><button data-reset>恢复本类默认</button><span>点图标启动 · ↑↓ 排序 · 移除不会卸载应用</span><button data-cancel>取消</button><button class="sh-save" data-save>保存</button></footer></div>';
    manage.hidden=false;manage.querySelector('input[type=search]').oninput=paint;paint();
    const tab=manage.querySelector('[data-tab][aria-pressed=true]');tab.parentNode.scrollLeft=tab.offsetLeft-tab.parentNode.offsetLeft-60;
    const field=manage.querySelector('.sh-naming input');field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();acceptName()}}
 }
 function naming(rename){
   renaming=rename;const box=manage.querySelector('.sh-naming');box.hidden=false;
   const input=box.querySelector('input');input.value=rename?editKey:'';input.focus();input.select()
 }
 function acceptName(){
    const box=manage.querySelector('.sh-naming'),name=box.querySelector('input').value.trim();
    if(renaming&&name===editKey){box.hidden=true;return}
    if(!customName(name)||sequence.some(x=>x.toLowerCase()===name.toLowerCase())){
       box.querySelector('small').textContent='请换一个未占用的名称，使用中英文、数字、空格或短横线';return
    }
    stage();
    if(renaming){sequence[sequence.indexOf(editKey)]=name;changes[editKey]=null;changes[name]=draft.slice()}
    else {sequence.splice(Math.min(1,sequence.length),0,name);changes[name]=[]}
    changes.$order=sequence.slice();editor(name)
 }
 function paint(){
   const term=manage.querySelector('input[type=search]').value.trim().toLowerCase();
   const q=s=>manage.querySelector(s);
   q('.sh-number').textContent=draft.length+' 个应用';
   const targets=sequence.filter(n=>n!==editKey).map(n=>'<option value="'+safe(n)+'">'+safe(n)+'</option>').join('');
   q('.sh-chosen').innerHTML=draft.map((id,i)=>'<div><button data-launch-item="'+i+'" title="启动 '+safe(nicks[id])+'">'+ico(id)+'</button><span>'+safe(nicks[id])+'</span><select aria-label="移动到其他分类" data-move="'+i+'"><option value="">移至</option>'+targets+'</select><button data-up="'+i+'" title="上移" '+(!i?'disabled':'')+'>↑</button><button data-down="'+i+'" title="下移" '+(i===draft.length-1?'disabled':'')+'>↓</button><button title="从分类中移除" data-drop="'+i+'">−</button></div>').join('')||'<p>从右侧选择要放进这里的应用</p>';
   const ids=widgetMap.filter(id=>(!nativeMode||device.available.includes(String(id)))&&nicks[id]?.toLowerCase().includes(term));
   q('.sh-bank').innerHTML=ids.map(id=>'<button data-add="'+id+'" aria-pressed="'+draft.includes(id)+'">'+ico(id)+'<span>'+safe(nicks[id])+'</span>'+(draft.includes(id)?'✓':'＋')+'</button>').join('')||'<p>没有匹配的应用，试试「本机程序」</p>';
 }
 function stage(){
   if(resetting&&JSON.stringify(draft)===JSON.stringify(baseList(editKey)))changes[editKey]=null;
   else if(JSON.stringify(draft)!==original)changes[editKey]=draft.slice();
 }
 function saveGroup(){stage();return !Object.keys(changes).length||writeGroups(changes)}
 manage.onchange=e=>{
   const s=e.target;if(s.dataset.move==null||!sequence.includes(s.value)||s.value===editKey)return;
   const n=s.value,id=draft[+s.dataset.move];
   const dest=(changes[n]===null?baseList(n):changes[n]||list(n)).slice();
   if(!dest.includes(id))dest.push(id);
   changes[n]=dest;draft.splice(+s.dataset.move,1);paint()
 };
 manage.onclick=e=>{
   const b=e.target.closest('button');if(!b){if(e.target===manage)clearEdit();return}
   const d=b.dataset;
   if(d.cancel!=null){clearEdit();return}
   if(d.new!=null||d.rename!=null){naming(d.rename!=null);return}
   if(d.accept!=null){acceptName();return}
   if(d.back!=null){manage.querySelector('.sh-naming').hidden=true;return}
   if(d.delete!=null&&!titles.includes(editKey)){
     if(!b.dataset.ask){b.dataset.ask='1';b.textContent='确认删除';return}
     sequence.splice(sequence.indexOf(editKey),1);changes[editKey]=null;changes.$order=sequence.slice();editor(sequence[0]);return
   }
   if(d.earlier!=null||d.later!=null){
      stage();const i=sequence.indexOf(editKey),j=i+(d.earlier!=null?-1:1);
      if(j<0||j>=sequence.length)return;
      [sequence[i],sequence[j]]=[sequence[j],sequence[i]];changes.$order=sequence.slice();editor(editKey);return
   }
   if(d.launchItem!=null){openLocal(String(draft[+d.launchItem]));return}
   if(d.file!=null){pending=editKey;cmd('selectApp');return}
   if(d.tab){if(d.tab!==editKey){stage();editor(d.tab)}return}
   if(d.save!=null){
     if(!manage.querySelector('.sh-naming').hidden){acceptName();if(!manage.querySelector('.sh-naming').hidden)return}
     if(saveGroup()){const selected=editKey;clearEdit();if(Object.keys(changes).length)apply();scene?.tide?.ctx?.selectName?.(selected);note('已保存分类')}return
   }
   if(d.reset!=null){draft=baseList(editKey).slice();resetting=true}
   if(d.add){const x=known(d.add);if(x!=null){if(draft.includes(x))draft=draft.filter(k=>k!==x);else draft.push(x)}}
   if(d.drop!=null)draft.splice(+d.drop,1);
   let i=+(d.up??d.down);if(Number.isInteger(i)){const j=i+(d.up!=null?-1:1);if(j>=0&&j<draft.length)[draft[i],draft[j]]=[draft[j],draft[i]]}
   paint()
 };
 const sideClick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset;
   
   if(d.catkey){picked=d.catkey;render();if(!reduced())shelf.querySelector('.sh-scroll').animate([{opacity:.35,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:180})}
   if(d.run){if(nativeMode)openLocal(d.run);else note('在风铃岛桌面中打开'+nicks[d.run]);if(!fixed)close()}
   if(d.edit)editor(d.edit);
   if(d.swap!=null)open(side==='left'?'right':'left');
   if(d.fix!=null){fixed=!fixed;b.setAttribute('aria-pressed',String(fixed));}
   if(d.close!=null)close();
   if(d.wg!=null){close();showWidgets()}
 };
 shelf.onclick=sideClick;
 shelf.oncontextmenu=e=>{e.preventDefault();const t=e.target.closest('.sh-group');editor(t?.querySelector('b')?.textContent||picked)};

 window.addEventListener('pointerdown',e=>{if(!shelf.hidden&&!fixed&&!shelf.contains(e.target))close()},true);
 window.addEventListener('blur',()=>{if(!fixed)close()});
 window.addEventListener('keydown',e=>{
   if(!manage.hidden&&e.key==='Enter'&&!e.isComposing&&e.target.matches('input')&&e.target.closest('.sh-naming')){e.preventDefault();e.stopImmediatePropagation();acceptName();return}
   if(!manage.hidden||!shelf.hidden){
     if(e.key==='Escape'||(!shelf.hidden&&e.shiftKey&&e.key.toLowerCase()==='g')){if(!manage.hidden)clearEdit();else close();e.preventDefault()}
     e.stopImmediatePropagation();return
   }
   if(!locked&&!device.compact&&!scenery&&!e.target.matches('input,textarea,select')&&!e.ctrlKey&&!e.altKey&&e.key.toLowerCase()==='g'){e.preventDefault();e.stopImmediatePropagation();if(e.shiftKey&&current!==1)open('left');else editor(scene?.tide?.ctx?.activeName?.()||nativeNames(['常用'])[0])}
 },true);
 window.addEventListener('storage',e=>{if(e.key===key){overrides=read();hydratePins();apply()}});
 if(nativeMode)window.chrome.webview.addEventListener('message',e=>{
   const v=e.data;
   if(v.kind!=='extras')return;
   for(const a of v.entries){
     if(!/^local_[a-f0-9]{20}$/.test(a.id))continue;
     if(!widgetMap.includes(a.id))widgetMap.unshift(a.id);
     if(!device.available.includes(a.id))device.available.push(a.id);
     nicks[a.id]=String(a.label).replace(/[<>&"']/g,'').slice(0,52);lib[a.id]=a.icon?'data:image/png;base64,'+a.icon:lib.files;
   }
   if(inline.extra(v.selected)){hydratePins();return}
   if(!manage.hidden){if(pending===editKey&&valid(v.selected)&&!draft.includes(known(v.selected)))draft.push(known(v.selected));pending='';paint()}
   hydratePins();apply(manage.hidden)
 });
 function change(){
   inline.changed();close();if(!manage.hidden)clearEdit();
   shell.dataset.facet=family[current];shell.dataset.brightness=daylight(current)?'light':'dark';
   shell.style.setProperty('--sh-accent',current===14?'#d14932':accents[current]);

 }
 hydratePins();
 return {corner,design,inline,cycle,nativeNames,ordered,adaptMatrix,defaults,afterUnlock,hydratePins,replacePin,reorder,bindRows,slots,handleAdd,change,shape,boxSize,style,list,editor,daylight,close,open,apply,family};
})();
