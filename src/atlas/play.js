function playGroups24(){
 const choices=[
  ['常用',[12,29,20,9,35,11,8,6]],
  ['创作',[8,16,33,9,27,4,20,22]],
  ['办公',[6,37,40,35,10,32,29,'files']],
  ['影音',[11,42,44,1,4,9,29,'folder']]
 ];
 if(window.themeShelves)themeShelves.bindRows(choices);return choices;
}
function mount24(root,api){
 const g=playGroups24(),colors=['#9cd9bf','#f5c751','#ec91b4','#83c8ec','#bfa4f3','#ff9678'];
 const motion=(el,fr,d,delay=0)=>!api.reduced()&&el.animate(fr,{duration:d,delay,easing:'cubic-bezier(.22,.69,.21,1)',fill:'backwards'});
 root.innerHTML=`<section class="gp24-unit">
   <div class="gp24-main"><div class="gp24-window"></div>
    <div class="gp24-foot">
     <div class="gp24-turnpad">
       <button class="gp24-knob" aria-label="转动旋钮抽一颗" title="点击或顺时针转动"><span></span></button>
       <span>扭一扭</span>
     </div>
     <div class="gp24-slot"><div class="gp24-pop"></div></div>
    </div>
   </div>
   <div class="gp24-head">${g.map(([label],n)=>`<button data-group="${n}">${label}</button>`).join('')}</div>
 </section>`;
 const q=s=>root.querySelector(s),knob=q('.gp24-knob'),tray=q('.gp24-window'),bin=q('.gp24-pop'),keys=[...q('.gp24-head').children];
 let current=-1,angle=0,drag=null,last=-1;
 function choose(n){
   current=n;last=-1;
   keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
   tray.innerHTML=g[n][1].slice(0,6).map((id,i)=>`<button data-id="${id}" style="--cap:${colors[(n+i)%6]}"><span class="gp24-ball">${ico(id)}</span><b>${nicks[id]}</b></button>`).join('');
   [...tray.children].forEach((b,i)=>{
     b.onclick=()=>api.launch(g[n][1][i],b);
     motion(b,[{opacity:0,transform:'translateY(-20px) scale(.84)'},{opacity:1,transform:'translateY(5px)',offset:.62},{opacity:1,transform:'none'}],310,i*29);
   });
   bin.innerHTML='<div class="gp24-wait">'+I('star',24)+'抽一颗</div>';
 }
 function shake(){
   api.used();
   angle+=360;knob.style.transform='rotate('+angle+'deg)';
   let n=(last+1+Math.floor(Math.random()*5))%6;
   if(last<0)n=Math.floor(Math.random()*6);
   last=n;
   const id=g[current][1][n];
   [...tray.children].forEach((b,i)=>{
     b.classList.toggle('gp24-winner',i===n);
     motion(b.firstElementChild,[{transform:'none'},{transform:'translateY(-'+(10+(i*3%13))+'px) rotate('+((i%2?-1:1)*20)+'deg)'},{transform:'none'}],380,i*27);
   });
   bin.innerHTML=`<button class="gp24-prize" data-id="${id}" style="--cap:${colors[(current+n)%6]}"><span class="gp24-ball">${ico(id)}</span><b>${nicks[id]}</b></button>`;
   const prize=bin.firstElementChild;
   prize.onclick=()=>api.launch(id,prize);
   motion(prize,[{transform:'translateY(-112px) rotate(-35deg)'},{transform:'translateY(4px)',offset:.63},{transform:'translateY(-6px)',offset:.8},{transform:'none'}],420,192);
 }
 function rotate(e){
   const b=knob.getBoundingClientRect();
   return Math.atan2(e.clientY-b.top-b.height/2,e.clientX-b.left-b.width/2)*180/Math.PI;
 }
 knob.onpointerdown=e=>{if(e.button!==0||!e.isPrimary||drag)return;drag={id:e.pointerId,a:rotate(e),t:0};knob.setPointerCapture(e.pointerId);knob.style.transition='none'};
 knob.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const a=rotate(e);drag.t=Math.max(0,Math.min(337,drag.t+(a-drag.a+540)%360-180));drag.a=a;
    knob.style.transform='rotate('+(angle+drag.t)+'deg)';
 };
 knob.onpointerup=knob.onpointercancel=knob.onlostpointercapture=e=>{
    if(!drag||e.pointerId!==drag.id)return;drag=null;knob.style.transition='';
    if(e.type==='pointerup')shake();else knob.style.transform='rotate('+angle+'deg)';
 };
 knob.onclick=e=>{if(e.detail===0)shake()};
 keys.forEach((b,i)=>b.onclick=()=>{api.used();choose(i)});
 choose(0);
}

function mount25(root,api){
 const g=playGroups24();
 root.innerHTML=`<section class="hh25-console">
  <div class="hh25-slots">${g.map(([label],i)=>`<button data-chip="${i}"><i></i><b>${label}</b></button>`).join('')}</div>
  <div class="hh25-shell">
   <div class="hh25-screen"><div class="hh25-status"><b></b><span></span>${I('battery',22)}</div><div class="hh25-grid"></div></div>
   <div class="hh25-lamp"><i></i><i></i><i></i></div>
   <div class="hh25-pad">${[['up','上'],['right','右'],['down','下'],['left','左']].map(([dir,cn],i)=>`<button data-dir="${dir}" style="--a:${i*90}deg" title="向${cn}选择">${I('chevup',17)}</button>`).join('')}</div>
   <div class="hh25-buttons"><button data-key="B" title="切换卡带">B</button><button data-key="A" title="打开所选应用">A</button></div>
   <div class="hh25-grille">${'<i></i>'.repeat(6)}</div>
  </div></section>`;
 const q=s=>root.querySelector(s),grid=q('.hh25-grid'),head=q('.hh25-status b'),info=q('.hh25-status span'),tabs=[...q('.hh25-slots').children];
 let group=0,index=0;
 function move(n){
  index=(n+6)%6;
  [...grid.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  info.textContent=(index+1)+' / 6';
 }
 function load(n){
  group=n;
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));head.textContent=g[n][0]+'卡带';
  grid.innerHTML=g[n][1].slice(0,6).map(id=>`<button data-id="${id}">${item(id)}</button>`).join('');
  [...grid.children].forEach((b,i)=>b.onclick=()=>{move(i);api.launch(g[group][1][i],b)});
  move(0);
  if(!api.reduced())grid.animate([{clipPath:'inset(49% 0 49% 0)',filter:'brightness(1.5)'},{clipPath:'inset(0 0 0 0)',filter:'brightness(1)'}],{duration:252,easing:'ease-out'});
 }
 function action(k){
  api.used();
  if(k==='A')api.launch(g[group][1][index],grid.children[index]);
  else if(k==='B')load((group+1)%4);
  else move(index+({up:-3,right:1,down:3,left:-1})[k]);
 }
 tabs.forEach((b,i)=>b.onclick=()=>{api.used();load(i)});
 root.querySelectorAll('.hh25-pad button,.hh25-buttons button').forEach(b=>b.onclick=()=>action(b.dataset.key||b.dataset.dir));
 root.addEventListener('keydown',e=>{
  const k=({ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'A',b:'B',A:'A',B:'B'})[e.key];
  if(!k||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  e.preventDefault();e.stopPropagation();action(k);
 },{signal:api.signal});
 load(0);
}

function mount26(root,api){
 const g=playGroups24();
 root.innerHTML=`<section class="onsen">
   <div class="onsen-branch"><i></i></div><div class="onsen-tags">${g.map(([name],n)=>`<button data-tag="${n}"><b>${name}</b>${I('star4',14)}</button>`).join('')}</div>
   <div class="onsen-bath"><div class="onsen-tray"></div></div>
   <button class="onsen-citrus" title="轻点柚子收放浮盘" aria-expanded="true"><i></i>${I('down',23)}</button>
  </section>`;
 const q=s=>root.querySelector(s),body=q('.onsen'),tray=q('.onsen-tray'),buttons=[...q('.onsen-tags').children],fruit=q('.onsen-citrus');
 function splash(b){
   if(api.reduced())return;
   const a=b.getBoundingClientRect(),c=root.getBoundingClientRect();
   for(let i=0;i<2;i++){
     const wave=document.createElement('i');wave.className='onsen-wave';
     wave.style.left=(a.left+a.width/2-c.left)*1600/c.width+'px';wave.style.top=(a.bottom-c.top)*1000/c.height+'px';
     root.append(wave);
     const anim=wave.animate([{transform:'scale(.15)',opacity:.8},{transform:'scale(1)',opacity:0}],{duration:890,delay:i*190,easing:'ease-out',fill:'both'});
     anim.onfinish=()=>wave.remove();
   }
 }
 function toggle(open){
    body.classList.toggle('onsen-hide',!open);tray.inert=!open;fruit.setAttribute('aria-expanded',String(open));
 }
 function change(n){
    toggle(true);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
    tray.innerHTML=g[n][1].slice(0,6).map(id=>`<button data-id="${id}">${item(id)}</button>`).join('');
    [...tray.children].forEach((b,i)=>{
      if(!api.reduced())b.animate([{opacity:0,transform:'translateY(16px) rotate(-6deg)'},{opacity:1,transform:'none'}],{duration:300,delay:i*32,fill:'backwards',easing:'ease-out'});
      b.onclick=()=>{splash(b);api.launch(g[n][1][i],b)};
    });
 }
 buttons.forEach((b,i)=>b.onclick=()=>{api.used();splash(b);change(i)});
 fruit.onclick=()=>{api.used();splash(fruit);toggle(body.classList.contains('onsen-hide'))};
 change(0);
}

function mount27(root,api){
 const g=playGroups24();
 const palette=['#a9ece1','#9dcaff','#d3c2ff','#ffcf80','#dcade7','#ff9f9c','#8ed6f5','#f0b7a0'];
 root.innerHTML=`<section class="mo-dial">
   <svg class="mo-orbit" viewBox="-315 -315 630 630" fill="none" stroke="#d8deff">
    <ellipse rx="253" ry="204" opacity=".56" transform="rotate(-20)"/>
    <ellipse rx="272" ry="226" opacity=".35" stroke-dasharray="2 11" stroke-width="2" transform="rotate(-20)"/>
    <ellipse rx="216" ry="167" opacity=".25" transform="rotate(-20)"/>
    <g transform="translate(26 -226)" stroke="none" fill="#ffd994"><path d="M0 -12Q1 0 11 0Q1 1 0 12Q-1 1-11 0Q-1 0 0-12Z"/></g>
   </svg>
   <div class="mo-worlds"></div>
   <button class="mo-heart" aria-label="转向下一组"><span></span><b></b>${I('right',21)}</button>
  </section>
  <div class="mo-groups">${g.map(([txt],n)=>'<button data-mode="'+n+'">'+txt+'</button>').join('')}</div>`;
 const q=s=>root.querySelector(s),dial=q('.mo-dial'),stars=q('.mo-worlds'),center=q('.mo-heart'),tabs=[...q('.mo-groups').children];
 let current=0,angle=0,drag=null,last=0;
 function pose(){
   [...stars.children].forEach((b,i)=>{
     const t=angle+i*Math.PI/4;
     const a=253*Math.cos(t),c=204*Math.sin(t);
     b.style.transform='translate('+(a*.9397+c*.342)+'px,'+(c*.9397-a*.342)+'px)';
   });
 }
 function load(n){
   current=n;tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
   q('.mo-heart b').textContent=g[n][0];
   stars.innerHTML=g[n][1].map((id,i)=>`<button data-id="${id}" style="--halo:${palette[(n+i)%8]}"><span>${ico(id)}</span><b>${nicks[id]}</b></button>`).join('');
   pose();
   [...stars.children].forEach((b,i)=>{
     if(!api.reduced())b.firstElementChild.animate([{transform:'scale(.01)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:350,easing:'cubic-bezier(.2,.85,.24,1.2)',delay:i*21,fill:'backwards'});
     b.onclick=e=>{if(e.detail===0)api.launch(g[n][1][i],b)};
   });
 }
 function spin(e){
    const r=dial.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2);
 }
 dial.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary||drag||center.contains(e.target))return;
   const b=e.target.closest('button[data-id]');
   api.used();drag={id:e.pointerId,p:spin(e),a:angle,b,i:[...stars.children].indexOf(b),dist:0,x:e.clientX,y:e.clientY};
   dial.classList.add('mo-spin');dial.setPointerCapture(e.pointerId);
 };
 dial.onpointermove=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const a=spin(e),d=a-drag.p;
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7)drag.b=null;
   angle+=Math.atan2(Math.sin(d),Math.cos(d));drag.p=a;drag.dist=Math.max(drag.dist,Math.abs(angle-drag.a));pose();
 };
 dial.onpointerup=dial.onpointercancel=dial.onlostpointercapture=e=>{
   if(!drag||drag.id!==e.pointerId)return;const v=drag;drag=null;
   dial.classList.remove('mo-spin');angle=Math.round(angle/(Math.PI/4))*Math.PI/4;pose();
   if(e.type==='pointerup'&&v.b&&v.dist<.055&&Math.hypot(e.clientX-v.x,e.clientY-v.y)<=7)api.launch(g[current][1][v.i],v.b);
 };
 dial.onwheel=e=>{if(e.ctrlKey||!e.deltaY||drag||e.timeStamp-last<140)return;last=e.timeStamp;e.preventDefault();api.used();angle+=Math.sign(e.deltaY)*Math.PI/4;pose()};
 tabs.forEach((b,i)=>b.onclick=()=>{api.used();load(i)});
 center.onclick=()=>{api.used();load((current+1)%4)};
 const tick=()=>q('.mo-heart span').textContent=api.now().toTimeString().slice(0,5);
 load(0);tick();const timer=setInterval(tick,12000);return ()=>clearInterval(timer);
}
