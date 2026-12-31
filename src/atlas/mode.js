function mount12(root,api){
 const groups=[
  ['常用',[12,29,20,9,35,11,8,6,'folder']],
  ['创作',[22,5,20,8,16,33,9,27,4]],
  ['办公',[6,40,10,12,37,32,29,35,'files']],
  ['娱乐',[11,42,4,1,44,37,29,'folder','pc']]
 ];
  if(window.themeShelves)themeShelves.bindRows(groups);
 const daisy=`<svg viewBox="0 0 50 50" width="43" height="43" class="mc-flower"><g fill="#fff8ef">${range(6).map(i=>'<ellipse cx="25" cy="13.5" rx="8.5" ry="11.3" transform="rotate('+i*60+' 25 25)"/>').join('')}</g><circle cx="25" cy="25" r="9" fill="#ffbd5d"/><circle cx="22" cy="21" r="2.7" fill="#ffdc8d"/></svg>`;
 root.innerHTML=`<section class="mc-toy">
  <button class="mc-handle" title="收起玩具盒" aria-expanded="true">${daisy}<span>我的玩具盒</span>${I('down',23)}</button>
  <div class="mc-body"><div class="mc-keys">${groups.map(([title],i)=>'<button data-mode="'+i+'">'+title+'</button>').join('')}</div><div class="mc-grid"></div></div>
 </section>`;
 const q=s=>root.querySelector(s),box=q('.mc-toy'),handle=q('.mc-handle'),tray=q('.mc-grid'),keys=Array.from(q('.mc-keys').children);
 const hop=(node,frames,ms,delay=0)=>{if(!api.reduced())node.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.22,.75,.19,1)',fill:'backwards'})};
 let current=0;
 function draw(n){
   current=n;
   keys.forEach((k,i)=>k.setAttribute('aria-pressed',n===i));
   tray.innerHTML=groups[n][1].map(id=>`<button data-id="${id}"><span>${ico(id)}</span><b>${nicks[id]}</b></button>`).join('');
   [...tray.children].forEach((b,i)=>{
    hop(b,[{opacity:0,transform:'translateY(18px) scale(.58)'},{opacity:1,transform:'translateY(-6px) scale(1.04)',offset:.62},{opacity:1,transform:'none'}],390,i*18);
    b.onclick=()=>{api.launch(groups[n][1][i],b);hop(b.firstElementChild,[{transform:'scale(1.14,.74)'},{transform:'translateY(-15px) scale(.96,1.14)'},{transform:'none'}],380)};
   });
 }
 keys.forEach((k,n)=>k.onclick=()=>{api.used();if(current!==n)draw(n)});
 handle.onclick=()=>{
   api.used();
   const closed=box.classList.toggle('mc-closed');
   handle.title=closed?'展开玩具盒':'收起玩具盒';handle.setAttribute('aria-expanded',String(!closed));
   q('.mc-body').inert=closed;
   if(!closed)draw(current);
   hop(handle.firstElementChild,[{transform:'rotate(0)'},{transform:'rotate(120deg)'}],430);
 };
 draw(0);
}

function mount13(root,api){
 const groups=[['常用',[12,29,20,9,35,11]],['创作',[8,9,16,33,27,4]],['开发',['codex',41,18,28,26,19]],['影音',[11,42,4,44,1,37]]];
  if(window.themeShelves)themeShelves.bindRows(groups);
 const ticks=range(44).map(i=>`<i style="--k:${i};--bar:${i>35?'#ff6047':'#ff2465'};height:${14+Math.floor(10*Math.min(i/22,1))}px"></i>`).join('');
 root.innerHTML=`<section class="mr-dash">
   <div class="mr-display"><div class="mr-gear"></div><div class="mr-caption"><strong></strong><span></span></div>
   <div class="mr-bars">${ticks}</div></div>
   <div class="mr-controls">
    <div class="mr-gate"><div class="mr-road"></div><div class="mr-knob"><i></i><i></i><i></i></div>
     ${groups.map((g,i)=>'<button data-gear="'+(i+1)+'" aria-label="切换到'+g[0]+'">'+(i+1)+'</button>').join('')}
    </div>
    <div class="mr-grid"></div>
   </div>
   <div class="mr-foot"><span></span>拖动换挡<i></i>${I('chevup',18)}${I('down',18)}</div>
 </section>`;
 const q=s=>root.querySelector(s),track=q('.mr-gate'),knob=q('.mr-knob'),grid=q('.mr-grid'),bars=[...q('.mr-bars').children],handle=[...track.querySelectorAll('button')];
 const gear=q('.mr-gear'),plate=q('.mr-caption strong'),caption=q('.mr-caption span');
 let current=-1,drag=null,last=-1000;
 function shift(n){
   if(n===current)return;
   const d=n>current?1:-1;current=n;
   gear.textContent=n+1;plate.textContent=groups[n][0];caption.textContent='第'+'一二三四'[n]+'挡';
   knob.style.transform='translateY('+(n*72)+'px)';
   handle.forEach((k,i)=>k.setAttribute('aria-pressed',String(i===n)));
   grid.innerHTML=groups[n][1].map(id=>`<button data-launch="${id}">${item(id)}</button>`).join('');
   bars.forEach((el,i)=>el.classList.toggle('mr-lit',i<(n+1)*11));
   if(!api.reduced()){
    gear.animate([{opacity:.2,transform:'translateY('+d*64+'px) skewX(-10deg)'},{opacity:1,transform:'translateY(0) skewX(-10deg)'}],{duration:220,easing:'ease-out'});
    grid.animate([{transform:'translate('+(-d*43)+'px,12px)',opacity:.2},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.13,.77,.29,1)'});
   }
   [...grid.children].forEach((k,i)=>k.onclick=()=>api.launch(groups[n][1][i],k));
 }
 const choose=e=>{
    const rect=track.getBoundingClientRect();
    const y=(e.clientY-rect.top)/rect.height*288;
    shift(Math.max(0,Math.min(3,Math.floor(y/72))));
 };
 track.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary||drag!==null)return;
   api.used();drag=e.pointerId;track.setPointerCapture(drag);track.classList.add('mr-gripped');choose(e);
 };
 track.onpointermove=e=>{if(e.pointerId===drag)choose(e)};
 track.onpointerup=track.onpointercancel=track.onlostpointercapture=e=>{if(e.pointerId===drag){drag=null;track.classList.remove('mr-gripped')}};
 handle.forEach((b,i)=>b.onclick=e=>{if(!e.detail){api.used();shift(i)}});
 root.addEventListener('wheel',e=>{
   if(e.ctrlKey||Math.abs(e.deltaY)<3||drag!==null||e.timeStamp-last<260)return;
   last=e.timeStamp;e.preventDefault();api.used();shift((current+Math.sign(e.deltaY)+4)%4);
 },{passive:false,signal:api.signal});
 shift(0);
}

function mount14(root,api){
 const groups=[['常用',[12,29,20,9,35,11]],['办公',[6,40,35,32,10,'files']],['创作',[8,16,9,4,27,42]],['开发',['codex',41,28,26,18,19]]];
 root.innerHTML=`<section class="ms-layout">
   <div class="ms-time"><time></time><span></span></div>
   <div class="ms-desk"><div class="ms-tabs">${groups.map(([label],i)=>'<button data-ms="'+i+'">'+label+'</button>').join('')}</div><div class="ms-list"></div></div>
   <div class="ms-actions"><button class="ms-focus"><i></i><span>专注 25 分钟</span></button><button class="ms-end" hidden>结束专注</button></div>
 </section>`;
 const q=s=>root.querySelector(s),list=q('.ms-list'),tabs=[...q('.ms-tabs').children],clock=q('.ms-time time'),calendar=q('.ms-time span'),focus=q('.ms-focus'),end=q('.ms-end');
 let selected=-1;
 if(window.themeShelves){
   const base=groups.slice();themeShelves.defaults(base);
   function relabel(){themeShelves.nativeNames(base.map(row=>row[0])).forEach((name,i)=>{groups[i]=base.find(row=>row[0]===name)||[name,themeShelves.list(name)];tabs[i].textContent=name;tabs[i].title=name})}
   relabel();
   const edit=document.createElement('button');edit.className='ms-custom';edit.textContent='＋';edit.title='编辑当前分类';
   edit.onclick=()=>themeShelves.editor(...groups[selected]);q('.ms-tabs').append(edit);
   root.refreshIndex=()=>{relabel();let ix=selected;selected=-1;set(ix)};
 }
 // Keep an active focus session across theme changes in this preview only.
 const total=25*60;
 const memo=mount14.session||(mount14.session={until:0,left:total,active:false});
 const fmt=n=>String(n).padStart(2,'0');
 function refresh(){
   const d=api.now();
   if(memo.until) memo.left=Math.max(0,Math.ceil((memo.until-d.getTime())/1000));
   if(memo.active&&memo.left<=0){
     memo.active=false;memo.until=0;memo.left=total;api.note('25 分钟专注已完成，休息一下吧');
   }
   const on=memo.active;
   root.classList.toggle('ms-busy',on);
   q('.ms-desk').inert=on;
   end.hidden=!on;
   focus.lastElementChild.textContent=on?(memo.until?'暂停':'继续'):'专注 25 分钟';
   focus.classList.toggle('ms-running',on&&memo.until>0);
   const time=on?[Math.floor(memo.left/60),memo.left%60]:[d.getHours(),d.getMinutes()];
   clock.textContent=time.map(fmt).join(':');
   calendar.textContent=on?(memo.until?'专注中':'已暂停'):(d.getMonth()+1)+' 月 '+d.getDate()+' 日　星期'+'日一二三四五六'[d.getDay()];
 }
 function set(n){
   if(selected===n)return;selected=n;tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
   const ids=window.themeShelves?.list(...groups[n])||groups[n][1];list.innerHTML=ids.map(a=>`<button data-launch="${a}">${ico(a)}<span>${nicks[a]}</span>${I('right',18)}</button>`).join('');
   [...list.children].forEach((btn,i)=>{
    if(!api.reduced())btn.animate([{opacity:0,transform:'translateX(-13px)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out',delay:30*i,fill:'backwards'});
    btn.onclick=()=>api.launch(ids[i],btn);
   });
 }
 tabs.forEach((b,i)=>b.onclick=()=>{api.used();set(i)});
 focus.onclick=()=>{
   api.used();memo.active=true;
   if(memo.until) memo.until=0;else memo.until=api.now().getTime()+memo.left*1000;
   refresh();
 };
 end.onclick=()=>{api.used();memo.active=false;memo.left=total;memo.until=0;refresh()};
 set(0);refresh();
 const timer=setInterval(refresh,500);
 return ()=>clearInterval(timer);
}
