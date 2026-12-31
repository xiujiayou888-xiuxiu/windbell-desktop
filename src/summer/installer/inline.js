// Edits are applied to the same launcher that the user is looking at.
// This strip never opens the desktop widget library or a second WebView.
function launchStrip({safe,known,valid,read,list,customName,ordered,naturalOrder,writeGroups,apply,cmd}){
 const bar=document.createElement('div');bar.className='in-edit';bar.hidden=true;shell.append(bar);
 let key='',mode='',index=-1,anchor=null,waiting='',query='',focusName='',working=false;
 function close(){bar.hidden=true;bar.replaceChildren();key='';index=-1;waiting='';query=''}
 const button=(act,label,tip='')=>'<button data-in="'+act+'" title="'+safe(tip||label)+'">'+label+'</button>';
 const currentItems=()=>list(key).filter(valid);
 function place(){
   if(bar.hidden)return;
   const r=shell.getBoundingClientRect(),scale=r.width/1600;
   const owner=current===39&&!scene.tide?.ctx?.world.classList.contains('td-flat')?scene.querySelector('.t39-base footer'):anchor;
   const a=owner?.isConnected?owner.getBoundingClientRect():null;
   const x=a?(a.left+a.width/2-r.left)/scale:800, y=a?(a.bottom-r.top)/scale:660;
   const h=bar.offsetHeight,w=bar.offsetWidth,top=a?(a.top-r.top)/scale:0;
   bar.style.left=Math.max(16,Math.min(1584-w,x-w/2))+'px';
   bar.style.top=Math.max(18,Math.min(982-h,y+h+10<986?y+10:top-h-10))+'px'
 }
 function choices(){
    const grid=bar.querySelector('.in-bank');if(!grid)return;
    const ids=currentItems();
    const options=widgetMap.filter(id=>(!nativeMode||device.available.includes(String(id)))&&nicks[id]?.toLowerCase().includes(query.trim().toLowerCase()));
    grid.innerHTML=options.map(id=>'<button data-choose-id="'+id+'" title="'+safe(nicks[id])+'" aria-pressed="'+ids.includes(id)+'">'+ico(id)+'<span>'+safe(nicks[id])+'</span></button>').join('')||'<span>没有匹配的应用，可从本机添加</span>'
 }
 function paint(){
   const ids=currentItems(),selected=ids[index];
   bar.dataset.mode=mode;
   if(mode==='new'){
     bar.innerHTML='<div class="in-row"><input maxlength="12" placeholder="输入新分类名" aria-label="新分类名">'+button('create','创建')+button('close','取消')+'</div><small></small>';
   }else if(mode==='members'&&selected==null){
     bar.innerHTML='<div class="in-row"><select aria-label="选择分类">'+ordered().map(n=>'<option'+(n===key?' selected':'')+'>'+safe(n)+'</option>').join('')+'</select>'+button('clear','＋ 应用')+button('new','＋ 分类')+button('close','完成')+'</div><div class="in-bank">'+(ids.map((id,i)=>'<button data-member="'+i+'" title="'+safe(nicks[id])+' · 右键可排序或移除">'+ico(id)+'<span>'+safe(nicks[id])+'</span></button>').join('')||'尚未添加应用')+'</div>';
     bar.querySelector('select').onchange=e=>{key=e.target.value;paint()};
   }else{
     bar.innerHTML='<div class="in-row"><b>'+safe(key)+' · '+ids.length+'</b>'+
       (selected!=null?'<span>'+safe(nicks[selected])+'</span>'+button('up','←','前移')+button('down','→','后移')+button('drop','移除')+button('clear','添加'):'<input placeholder="搜索应用" aria-label="搜索要添加的应用" value="'+safe(query)+'">'+button('local','本机程序')+button('new','＋ 分类'))+
       button('close','完成')+'</div><div class="in-bank"></div>';
     if(selected!=null)bar.querySelector('.in-bank').innerHTML=ids.map((id,i)=>'<button data-index="'+i+'" title="'+safe(nicks[id])+'" aria-pressed="'+(i===index)+'">'+ico(id)+'<span>'+safe(nicks[id])+'</span></button>').join('');
     else choices();
   }
   const input=bar.querySelector('input');
   if(input){input.oninput=()=>{if(mode!=='new'){query=input.value;choices()}};input.focus({preventScroll:true})}
   place()
 }
 function open(n,b,at=-1,next='apps'){
   if(!n||locked||scenery)return;
   used();key=n;mode=next;anchor=b;query='';index=at;bar.hidden=false;
   if(index>=currentItems().length)index=-1;
   paint()
 }
 function sync(n,pos){
   const t=scene.tide?.ctx;
   if(t){t.selectName(n,pos);t.refresh()}
   else{
      working=true;
      try{apply()}finally{working=false}
   }
   window.desktopCards?.position()
 }
 function save(ids,pos){
   if(!writeGroups({[key]:ids}))return;
   sync(key,pos);paint();
   const slot=bar.querySelector('[data-index="'+index+'"]');if(slot)slot.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function append(id){
    const ids=currentItems();
    if(!valid(id))return;
    if(!ids.includes(id))ids.push(id);else{index=ids.indexOf(id);paint();return}
    index=-1;query='';save(ids,ids.length-1)
 }
 function create(){
   const n=bar.querySelector('input').value.trim(),labels=naturalOrder();
   if(!customName(n)||labels.some(x=>x.toLowerCase()===n.toLowerCase())){
     bar.querySelector('small').textContent='换个未用过的名称，支持中英文、数字和短横线';place();return
   }
   // Keep the original tabs. Extra categories go after the current native set.
   const ix=current>=31?labels.findLastIndex(x=>['常用','创作','影音','工具'].includes(x)||customName(x))+1:0;
   labels.splice(ix,0,n);
   if(!writeGroups({[n]:[],$order:labels}))return;
   key=n;index=-1;mode='apps';query='';sync(key,0);paint()
 }
 bar.addEventListener('click',e=>{
    e.stopPropagation();const b=e.target.closest('button');if(!b)return;
    const d=b.dataset,act=d.in;
    if(d.chooseId!=null){append(known(d.chooseId));return}
    if(d.index!=null){index=+d.index;paint();return}
    if(act==='close'){close();return}
    if(act==='create'){create();return}
    if(act==='new'){mode='new';paint();return}
    if(act==='local'){waiting=key;cmd('selectApp');return}
    if(d.member!=null){const id=currentItems()[+d.member];if(valid(id)){close();openLocal(id)}return}
    if(act==='clear'){mode='apps';index=-1;paint();return}
    const a=currentItems();
    if(index<0||index>=a.length)return;
    if(act==='drop'){const old=index;a.splice(index,1);index=-1;save(a,Math.max(0,old-1));return}
    const j=index+(act==='up'?-1:1);
    if(j>=0&&j<a.length){[a[index],a[j]]=[a[j],a[index]];index=j;save(a,j)}
 });
 bar.addEventListener('contextmenu',e=>{const b=e.target.closest('[data-member]');if(b){e.preventDefault();e.stopPropagation();index=+b.dataset.member;paint()}});
 bar.addEventListener('keydown',e=>{e.stopPropagation();if(e.isComposing)return;if(e.key==='Enter'&&mode==='new'&&e.target.matches('input')){e.preventDefault();create()}if(e.key==='Escape')close()});
 bar.addEventListener('wheel',e=>{const v=e.target.closest('.in-bank');if(v&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();v.scrollLeft+=e.deltaY}e.stopPropagation()},{passive:false});
 document.addEventListener('pointerdown',e=>{if(!bar.hidden&&!bar.contains(e.target)&&!e.target.closest('[data-inline]'))close()},true);
 window.addEventListener('resize',place);
 return {open,close,changed:()=>{if(!working)close()},extra:id=>{if(waiting&&waiting===key){waiting='';if(valid(id))append(known(id));return true}return false}};
}
