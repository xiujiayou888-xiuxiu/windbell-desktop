function mountCyber(root,api){
 const groups=[
 ['常用','star',[20,9,29,11,35,12,8,'codex']],
 ['创作','film',[8,16,33,27,9,4,42,6]],
 ['开发','code',['codex',18,41,28,26,19,25,24]],
 ['工具','tools',['files','pc',14,40,10,39,21,'bin']]];
  if(window.themeShelves)themeShelves.bindRows(groups);
 const point=(a,r)=>[Math.sin(a*Math.PI/180)*r,-Math.cos(a*Math.PI/180)*r].map(x=>+x.toFixed(2));
 const xy=(d,r)=>point(d,r).join(' ');
 const arc=(a,b,r,attrs='')=>`<path d="M${xy(a,r)}A${r},${r} 0 0 1 ${xy(b,r)}" ${attrs}/>`;
 const seg=(i,o,p)=>`M${xy(-p,i)}L${xy(-p,o)}A${o} ${o} 0 0 1 ${xy(p,o)}L${xy(p,i)}A${i} ${i} 0 0 0 ${xy(-p,i)}Z`;
 const circle=(r,o=1,w=1)=>`<circle r="${r}" opacity="${o}" stroke-width="${w}"/>`;
 const needle=(count,r,margin,n)=>range(count).map(i=>`M${xy(i*360/count,r)}L${xy(i*360/count,r-(i%n===0?margin:3.5))}`).join('');
 const tri=`<path d="M-6 -133H6L0 -140z" stroke="none" fill="#adf3ff"/>`;
 const dial=`<svg class="vx-face" viewBox="-340 -340 680 680" fill="none" stroke="#80d8fe" stroke-width="1">
 <defs>
 <radialGradient id="rxglass"><stop stop-color="#030f23" stop-opacity=".96"/><stop offset=".46" stop-color="#083856" stop-opacity=".8"/><stop offset=".6" stop-color="#05203a" stop-opacity=".77"/><stop offset=".9" stop-color="#041228" stop-opacity=".8"/><stop offset="1" stop-color="#144374" stop-opacity=".32"/></radialGradient>
 <linearGradient id="rxlight" x2="0" y2="1"><stop stop-color="#6deaff" stop-opacity=".64"/><stop offset=".58" stop-color="#2d9bca" stop-opacity=".28"/><stop offset="1" stop-color="#70faff" stop-opacity=".04"/></linearGradient>
 <radialGradient id="rxcore" cy="0" r="1"><stop stop-color="#145878"/><stop offset="1" stop-color="#071830"/></radialGradient>
 </defs>
 <g class="vx-disk"><circle r="293" fill="url(#rxglass)" stroke-opacity=".48"/>
 <path d="${needle(192,288,13,6)}" opacity=".67" stroke-width="1.5"/>
 ${circle(268,.35)}${circle(147,.48)}
 ${range(8).map(i=>`<g transform="rotate(${i*45})">${arc(-18,18,298,'stroke-width="2.5" stroke-opacity=".9"')}${arc(-7,7,301,'stroke-width="1" stroke-opacity=".7"')}<path d="${seg(151,266,21.9)}" fill="#2378a3" fill-opacity=".12" stroke-opacity=".22"/><circle cx="0" cy="-299" transform="rotate(22.5)" r="2.3" fill="#adf9ff"/>${tri}</g>`).join('')}
 </g>
 <g class="vx-turbine"><path d="${needle(96,126,10,8)}" opacity=".7"/>${range(4).map(i=>arc(90*i-28,90*i+28,108,'stroke-width="3" stroke="#6ae5ff"')).join('')}${circle(101,.6)}</g>
 <circle r="95" fill="url(#rxcore)" stroke="#5ad8ff" stroke-opacity=".45"/>
 <g class="vx-aim"><path d="${seg(147,270,22)}" stroke="#78eaff" fill="url(#rxlight)"/>${arc(-19,19,297,'stroke="#ff9853" stroke-width="5"')}${arc(-21,21,270,'stroke="#d9ffff" stroke-width="3"')}<path d="M-7 -308L0 -300L7 -308Z" fill="#ff9c61" stroke="none"/>${arc(-17,17,144,'stroke="#9df5ff" stroke-width="4"')}</g>
 <g class="vx-ticks">${[15,105,195,285].map(i=>arc(i,i+22,313,'stroke-width="1.4"')+arc(i+25,i+29,313,'stroke-width="2"')).join('')}</g>
 <path class="vx-ray" d="M0 0" stroke="#bdfaff" stroke-width="2.5"/>
 </svg>`;
 root.innerHTML=`<div class="vx-sky" aria-hidden="true"></div>
 <div class="cyhead"><div class="cytime"></div><div class="cydate"></div></div>
 <div class="vx-dial">${dial}<div class="vx-nodes"></div>
 <button class="vx-core" aria-label="从圆心划向应用，单击切换分组"></button></div>
 <div class="vx-track">${groups.map(([n,k],i)=>`<button data-cat="${i}">${I(k,19)}${n}</button>`).join('')}</div>
 <button class="vx-fold" aria-label="收起或唤出轮盘">${I('left',20)}</button>
 <button class="vx-files">${I('folder',23)}文件${I('left',15)}</button>
 <div class="vx-tray">${[['files','文件'],['folder','素材库'],['pc','此电脑'],['bin','回收站']].map(([id,n])=>`<button data-file="${id}">${ico(id)}${n}</button>`).join('')}</div>
 <div class="vx-guide">${I('grid9',17)}<span>按住桌面空白处也能召唤轮盘</span></div>`;
 const q=s=>root.querySelector(s), cd=q('.vx-dial'), hub=q('.vx-core'),nodes=q('.vx-nodes'),aim=q('.vx-aim'),ray=q('.vx-ray'),links=[...q('.vx-track').children];
 let mode=0,sel=-1,ang=0,last=0,drag=null,cx=393,cy=494,temp=false,fold=false,switchAt=0,exit;
 function clock(){const d=api.now();q('.cytime').innerHTML=d.toTimeString().slice(0,5).replace(':','<span>:</span>');q('.cydate').innerHTML=(d.getMonth()+1)+'月'+d.getDate()+'日　星期'+'日一二三四五六'[d.getDay()]+'<i></i>'}
 clock();const ci=setInterval(clock,15000);
 if(!api.reduced())q('.vx-sky').innerHTML=range(29).map(i=>`<i style="left:${(i*34.81+6)%96}%;top:${(i*i*3.51+4)%65}%;animation-delay:-${i*2.1}s;animation-duration:${4+i%6}s"></i>`).join('');
 function center(){
  const t=sel<0?'划向图标':drag?'松手启动':'点击启动';
  hub.innerHTML=(sel<0?I('grid9',30):I('expand',27))+'<b>'+(sel<0?groups[mode][0]+'应用':nicks[groups[mode][2][sel]])+'</b><small>'+(sel<0&&!drag?'按住划选':t)+'</small>';
 }
 function select(j){
  if(sel===j)return;sel=j;aim.classList.toggle('active',j>=0);
  [...nodes.children].forEach((b,i)=>b.classList.toggle('locked',i===j));
  if(j>=0){
   ang+=((j*45-ang)%360+540)%360-180;
   aim.style.transform='rotate('+ang+'deg)';
  }
  center();
 }
 function group(n,dir=1){
  mode=(n+4)%4;
  links.forEach((e,i)=>e.setAttribute('aria-pressed',i===mode));
  nodes.innerHTML=groups[mode][2].map((id,i)=>{
    const [x,y]=point(i*45,207);
    return `<button data-index="${i}" style="left:${340+x}px;top:${340+y}px">${item(id)}</button>`
  }).join('');
  if(!api.reduced()){
    [...nodes.children].forEach((b,i)=>{
      const [x,y]=point(i*45,207),[x1,y1]=point(i*45-dir*34,141);
      b.firstChild.animate([{opacity:0,transform:`translate(${x1-x}px,${y1-y}px) scale(.32)`},{opacity:1,transform:'translate(0,0) scale(1)'}],{duration:370,delay:i*19,easing:'cubic-bezier(.16,.83,.21,1)',fill:'backwards'})
    });
    q('.vx-disk').animate([{transform:'rotate('+(-dir*45)+'deg)'},{transform:'rotate(0)'}],{duration:490,easing:'cubic-bezier(.16,.83,.21,1)'});
  }
  select(-1);center();
 }
 links.forEach((e,i)=>e.onclick=()=>{api.used();group(i,i<mode?-1:1)});
 group(0); 
 function activate(j){
   if(j<0)return;
   const src=nodes.children[j];
   if(!api.reduced())src.animate([{filter:'brightness(2.6)'},{filter:'brightness(1)'}],{duration:370});
   api.launch(groups[mode][2][j],src);
 }
 function update(e){
   const p=api.point(e); const x=p.x-(drag?drag.x:cx),y=p.y-(drag?drag.y:cy),r=Math.hypot(x,y);
   if(drag)drag.max=Math.max(r,drag.max);
   const j=(r<(drag?66:132)||(!drag&&r>304))?-1:(Math.round(Math.atan2(x,-y)*4/Math.PI)+8)%8;
   select(j);
   if(drag&&j>=0){
     const ax=x/r,ay=y/r,reach=Math.min(r,300);
     ray.setAttribute('d',`M${ax*97} ${ay*97}L${ax*reach} ${ay*reach}`);
   }else ray.setAttribute('d','M0 0');
 }
 function position(x,y){
   cx=x;cy=y;cd.style.left=(cx-340)+'px';cd.style.top=(cy-340)+'px';
 }
 function folded(on){fold=on;root.classList.toggle('vx-hidden',on);q('.vx-fold').innerHTML=I(on?'right':'left',20);cd.inert=on;q('.vx-track').inert=on}
 function returned(){
  if(!temp)return;temp=false;
  root.classList.remove('vx-anywhere');
  folded(drag?.wasFolded??fold);
  position(393,494);
 }
 function start(e){
  if(e.button!==0||drag||e.target.closest('.vx-track,.vx-tray,.vx-files,.vx-fold')||!e.isPrimary)return;
  if(root.classList.contains('vx-filesopen')&&!cd.contains(e.target)){root.classList.remove('vx-filesopen');q('.vx-tray').inert=true;return}
  e.preventDefault();api.used();
  const p=api.point(e), free=(!cd.contains(e.target)||fold);
  const mid=Math.hypot(p.x-cx,p.y-cy)<126;
  drag={id:e.pointerId,x:(mid||free)?p.x:cx,y:(mid||free)?p.y:cy,max:0,wasFolded:fold,free,mid};
  if(free){
    temp=true;root.classList.add('vx-anywhere');
    position(Math.min(1280,Math.max(320,p.x)),Math.min(682,Math.max(318,p.y)));
    folded(false);
    if(!api.reduced())cd.animate([{transform:`translate(${p.x-cx}px,${p.y-cy}px) scale(.12)`,opacity:.3},{transform:'translate(0px,0px) scale(1)',opacity:1}],{duration:235,easing:'cubic-bezier(.2,.85,.23,1)'});
  }
  root.setPointerCapture(e.pointerId);cd.classList.add('vx-hold');update(e);center();
 }
 function end(e,abort){
   if(!drag||drag.id!==e.pointerId)return;
   if(!abort){update(e);if(sel>=0)activate(sel);else if(!drag.free&&drag.mid&&drag.max<20)group(mode+1)}
   cd.classList.remove('vx-hold');ray.setAttribute('d','M0 0');returned();drag=null;select(-1);center();
 }
 root.addEventListener('pointerdown',start);
 root.addEventListener('pointermove',e=>{if(drag?drag.id===e.pointerId:cd.contains(e.target))update(e);else select(-1)});
 root.addEventListener('pointerleave',()=>{if(!drag)select(-1)});
 root.addEventListener('pointerup',e=>end(e,false));
 root.addEventListener('pointercancel',e=>end(e,true));
 root.addEventListener('lostpointercapture',e=>end(e,true));
 root.onwheel=e=>{if(drag||fold||Math.abs(e.deltaY)<2||performance.now()-switchAt<285)return;api.used();switchAt=performance.now();const d=Math.sign(e.deltaY);group(mode+d,d)};
 hub.onclick=e=>{if(e.detail===0)group(mode+1)};
 nodes.onclick=e=>{const b=e.target.closest('button');if(e.detail===0&&b)activate(+b.dataset.index)};
 q('.vx-fold').onclick=()=>{api.used();folded(!fold)};
 q('.vx-files').onclick=()=>{api.used();q('.vx-tray').inert=!root.classList.toggle('vx-filesopen')};
 q('.vx-tray').inert=true;
 for(const b of q('.vx-tray').children)b.onclick=()=>{api.launch(b.dataset.file,b);q('.vx-tray').inert=true;root.classList.remove('vx-filesopen')};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(drag)end({pointerId:drag.id},true);q('.vx-tray').inert=true;root.classList.remove('vx-filesopen')}},{signal:api.signal});
 return ()=>clearInterval(ci);
}
