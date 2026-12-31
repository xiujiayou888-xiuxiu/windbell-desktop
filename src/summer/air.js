function airMenu(){const rows=airGroups.map(([n,a])=>[n,a.slice()]);window.themeShelves?.bindRows(rows);return rows}
const airGroups=[['常用',[12,29,20,9,35,11,8,'files']],['创作',[8,9,16,27,33,4,42,'folder']],['办公',[6,40,37,10,35,32,20,'files']],['开发',['codex',22,18,28,41,19,26,25]]];
function airSwipe(el,api,move){
 let last=-1000,d;
 el.addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaY)<4||performance.now()-last<300)return;last=performance.now();move(Math.sign(e.deltaY))},{signal:api.signal});
 el.onpointerdown=e=>{if(e.button!==0)return;d={x:e.clientX,y:e.clientY}};
 el.onpointerup=e=>{if(!d)return;const x=e.clientX-d.x,y=e.clientY-d.y,t=Math.abs(x)>Math.abs(y)?x:y;d=null;if(Math.abs(t)>39){move(-Math.sign(t));el.skip=performance.now()+150}};
 el.addEventListener('click',e=>{if(el.skip>performance.now()){e.preventDefault();e.stopPropagation()}},true);
}
function airDraw(holder,mode,api,cls=''){
 const ids=airMenu()[mode][1];
 holder.innerHTML=ids.map((id,i)=>`<button class="${cls}" data-air="${id}">${ico(id)}<span>${nicks[id]}</span></button>`).join('');
 Array.from(holder.children).forEach((b,i)=>{
   b.onclick=()=>api.launch(ids[i],b);
   if(!api.reduced())b.animate([{opacity:.1,transform:'translateY(18px) scale(.83)'},{opacity:1,transform:'none'}],{duration:335,delay:i*29,fill:'backwards',easing:'cubic-bezier(.16,.85,.25,1)'});
 });
}
function airTime(root,api){
 const f=()=>{const t=api.now();root.querySelector('time').textContent=t.toTimeString().slice(0,5);root.querySelector('.irdate').textContent=(t.getMonth()+1)+' 月 '+t.getDate()+' 日　星期'+'日一二三四五六'[t.getDay()]};
 f();let clock=setInterval(f,8000);api.signal.addEventListener('abort',()=>clearInterval(clock),{once:true});
}
function mount28(root,api){
 root.innerHTML=`<section class="ir28"><div class="irdate"></div><time></time>
 <nav>${airMenu().map(([t],i)=>`<button data-ir="${i}">${t}</button>`).join('')}<i></i></nav>
 <div class="irapps"></div>
 <button class="irwidget">${I('pencil',20)}编辑分类 <span></span>${I('right',16)}</button></section>`;
 const q=s=>root.querySelector(s),nav=q('nav'),grid=q('.irapps');let g=0;airTime(root,api);
 function update(k){g=(k+4)%4;nav.style.setProperty('--g',g);nav.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i==g));airDraw(grid,g,api)}
 update(0);nav.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{api.used();update(i)});
 airSwipe(q('.ir28'),api,d=>{api.used();update(g+d)});
 q('.irwidget').onclick=()=>window.themeShelves?themeShelves.inline.open(airMenu()[g][0],q('.irwidget'),-1,'members'):document.querySelector('#widgetKey').click();
 if(!api.reduced()){
  grid.onpointermove=e=>{const {x,y}=api.point(e);
   for(let i=0;i<8;i++){
    const b=grid.children[i],r=b.getBoundingClientRect(),v=api.point({clientX:r.x+r.width/2,clientY:r.y+r.height/2});
    let dx=x-v.x,dy=y-v.y,w=Math.max(0,1-Math.hypot(dx,dy)/125);
    b.firstElementChild.style.transform=`perspective(480px) translate(${dx*w*.27}px,${dy*w*.27}px) rotateY(${dx*w*.5}deg) rotateX(${-dy*w*.5}deg) scale(${1+w*.28})`;
   }
  };
  grid.onpointerleave=()=>grid.querySelectorAll('.ico').forEach(el=>el.style.transform='');
 }
}
function mount29(root,api){
 root.innerHTML=`<section class="pop29"><div class="pop-top"><span class="irdate"></span><time></time></div><div class="pop-pile"></div>
 <footer><button data-way="-1">${I('left',23)}</button><span></span><button data-way="1">${I('right',23)}</button></footer></section>`;
 const q=s=>root.querySelector(s),pile=q('.pop-pile');let g=0;airTime(root,api);
 const shades=['#ffe9f0','#e8dfff','#c6f2fa','#fff1bf'];
 function refresh(n){
  const dir=n<g?-1:1;g=(n+4)%4;
  pile.innerHTML=[2,1,0].map(k=>{let i=(g+k)%4;return `<div class="pop-card card-${k}" style="--shade:${shades[i]}"><div class="pop-name"><b>${airMenu()[i][0]}</b><span>${range(32).map(j=>`<i style="height:${7+Math.abs(Math.sin(j*.35)+Math.cos(j*4.3))*15}px"></i>`).join('')}</span><strong>0${i+1}</strong></div><div class="pop-apps"></div></div>`}).join('');
  const front=q('.card-0');airDraw(front.lastElementChild,g,api);
  if(!api.reduced())front.animate([{opacity:.1,transform:`translate(${dir*92}px,40px) rotate(${dir*12}deg)`},{opacity:1,transform:'none'}],{duration:410,easing:'cubic-bezier(.17,.84,.14,1)'});
  q('footer span').innerHTML=airMenu().map(([t],i)=>`<button data-pop="${i}" aria-pressed="${i===g}">${t}</button>`).join('');
  q('footer span').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{api.used();refresh(i)});
 }
 refresh(0);root.querySelectorAll('[data-way]').forEach(b=>b.onclick=()=>{api.used();refresh(g+Number(b.dataset.way))});
 airSwipe(pile,api,d=>{api.used();refresh(g+d)});
}
function mount30(root,api){
 root.innerHTML=`<header class="riv30"><time></time><span class="irdate"></span></header><div class="rivbar"><nav>${airMenu().map(([t],i)=>`<button data-riv="${i}">${t}</button>`).join('')}</nav><div class="rivapps"></div><button class="rivpause" title="放松一分钟">${I('twilight',29)}</button></div>
 <button class="seaBreak" hidden aria-label="结束呼吸练习"><div><b></b><small></small></div><span>点击回到桌面</span></button>`;
 const q=s=>root.querySelector(s),nav=q('nav');let g=0;airTime(root,api);
 const set=n=>{g=(4+n)%4;nav.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===g));airDraw(q('.rivapps'),g,api)};
 set(0);nav.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{api.used();set(i)});airSwipe(q('.rivbar'),api,d=>set(g+d));
 const rest=q('.seaBreak');let ticker,start;
 function stop(){clearInterval(ticker);rest.hidden=true;root.classList.remove('resting')}
 function breathe(){const s=Math.floor((Date.now()-start)/1000);if(s>=60){stop();return}q('.seaBreak b').textContent=s%10<4?'吸气':'呼气';q('.seaBreak small').textContent=(60-s)+' 秒'}
 q('.rivpause').onclick=()=>{api.used();start=Date.now();rest.hidden=false;root.classList.add('resting');breathe();ticker=setInterval(breathe,230)};
 rest.onclick=stop;api.signal.addEventListener('abort',stop);
}
