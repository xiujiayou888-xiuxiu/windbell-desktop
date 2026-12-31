function mountInk(root, api) {
  const groups = [
    ['常用', [12,29,20,9,35,11,8,6,'folder']],
    ['创作', [8,16,33,27,9,4,42,'folder',35]],
    ['办公', [40,6,10,12,37,32,35,29,'files']],
    ['工具', ['pc','files','bin','codex',41,28,26,19,14]]
  ];
  if(window.themeShelves)themeShelves.bindRows(groups);
  const height=432, reduced=api.reduced, clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const cn=v=>(v>=10?(v>=20?'一二三'[Math.floor(v/10)-1]:'')+'十':'')+
                 (v%10?'一二三四五六七八九'[v%10-1]:'');
  const pick=s=>root.querySelector(s);
  const options={signal:api.signal};
  const rod='<span class="rod"><i></i></span>';
  const cords=`<svg class="inkCord" viewBox="0 0 50 115" aria-hidden="true">
    <path d="M22 3c0-7 6-7 6 0v21h-6Z" stroke="#75402a" stroke-width="1.6" fill="none"/>
    <circle cx="25" cy="14" r="4" fill="#b7432b"/><circle cx="24" cy="13" r="1.3" fill="#f7b48b"/>
    <circle cx="25" cy="32" r="12.2" stroke="#35625a" stroke-width="9.9" fill="none"/>
    <circle cx="25" cy="31" r="12.5" stroke="#649083" stroke-width="7.6" fill="none"/>
    <path d="M13 35a12 12 0 0 1 7-15" fill="none" stroke="#c4dcba" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M25 20v5m0 14v17" stroke="#9c4123" stroke-width="3"/>
    <circle cx="25" cy="53" r="4.2" fill="#d1a764" stroke="#865f38"/>
    <path d="M24 56q-8 6-6 12l-2 37 8 3 2-18 1 17 7-3-2-36q1-7-6-12Z" fill="#9d381d"/>
    <path d="M23 59q-4 6-2 13l-2 32m7-44q3 8 2 14l3 30m-7-44-2 44m4-42 3 43" stroke="#cf5536" fill="none" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M18 67h14m-14 3h14" stroke="#e3b778" stroke-width="1.8"/>
  </svg>`;
  root.innerHTML=`
    <div class="poem inkPoem"><span>云起</span><b></b><i>山海</i></div>
    <div class="orclock inkTime" aria-label="本地时间"></div>
    <div class="scroll inkScroll">
      ${rod}
      <div class="inkWindow">
        <div class="book inkSheet">
          <div class="inkStack"></div>
          <div class="inkTabs" role="group" aria-label="应用分组">
            ${groups.map(([name],n)=>`<button type="button" data-ink-tab="${n}">${name}</button>`).join('')}
          </div>
        </div>
        <div class="inkFold"></div>
      </div>
      <button class="inkPull" type="button" title="轻点收放，或上下拖动">
        ${rod}
        <span class="inkHandle">${I('down',20)}</span>
        ${cords}
      </button>
    </div>`;

  const timer=pick('.inkTime'), date=pick('.inkPoem b');
  function setDate(){
    const now=api.now(), two=n=>String(n).padStart(2,'0');
    date.textContent=cn(now.getMonth()+1)+'月'+cn(now.getDate())+'日';
    timer.innerHTML=two(now.getHours())+':'+two(now.getMinutes())+'<span></span>星期'+'日一二三四五六'[now.getDay()];
  }
  setDate();
  const clock=setInterval(setDate,15000);
  const scroll=pick('.inkScroll'), pull=pick('.inkPull'), sheet=pick('.inkWindow'), tassel=pick('.inkCord');
  const stack=pick('.inkStack'), tabs=Array.from(root.querySelectorAll('[data-ink-tab]'));
  const settle='cubic-bezier(.18,.84,.23,1)';
  let active=-1, amount=0, wanted=true, drag=null, rollFrame=0, pageFrame=0, swing=null;
  let wheelSum=0,wheelAt=-1e4,switched=-1e4;
  function swingCord(start){
    if(swing)swing.cancel();
    tassel.style.transform='';
    if(reduced())return;
    swing=tassel.animate([start,-start*.52,start*.21,-start*.08,0].map(a=>({transform:'rotate('+a+'deg)'})),
                         {duration:940,easing:'linear'});
  }
  function depth(next){
    amount=clamp(next,0,height);
    scroll.style.setProperty('--ink-depth',amount.toFixed(1)+'px');
    scroll.classList.toggle('folded',amount<height/2);
    sheet.inert=amount<height-2;
    pull.setAttribute('aria-expanded',String(amount>=height-2));
    pull.setAttribute('aria-label',amount<height/2?'展开画卷':'收起画卷');
  }
  function roll(open, intro=false){
    wanted=open;
    cancelAnimationFrame(rollFrame);
    const target=open?height:0, start=amount, delta=target-start;
    if(reduced()||Math.abs(delta)<1){depth(target);swingCord(0);return;}
    const time=performance.now(), duration=intro?710:clamp(Math.abs(delta)*1.07,180,480);
    swingCord(drag?drag.angle:open?-16:12);
    function animate(t){
      const x=clamp((t-time)/duration,0,1);
      const f=intro?x*x*(3-2*x):1-(1-x)**3;
      depth(start+delta*f);
      if(x<1)rollFrame=requestAnimationFrame(animate);
    }
    rollFrame=requestAnimationFrame(animate);
  }
  function dragStart(e){
    if(e.button!==0||drag)return;
    api.used();
    cancelAnimationFrame(rollFrame);
    if(swing)swing.cancel();
    const p=api.point(e);
    drag={pid:e.pointerId,y:p.y,x:p.x,depth:amount,last:p.y,t:e.timeStamp,v:0,moved:false,angle:0};
    pull.setPointerCapture(e.pointerId);
    scroll.classList.add('dragging');
  }
  function dragMove(e){
    if(!drag||drag.pid!==e.pointerId)return;
    const p=api.point(e);
    if(Math.abs(p.y-drag.y)>4) drag.moved=true;
    if(!drag.moved)return;
    const step=(p.y-drag.last)/Math.max(5,e.timeStamp-drag.t);
    drag.v=.25*drag.v+.75*step;
    drag.last=p.y;drag.t=e.timeStamp;
    drag.angle=clamp((drag.x-p.x)*.35+drag.v*2,-33,33);
    if(!reduced())tassel.style.transform='rotate('+drag.angle+'deg)';
    depth(drag.depth+p.y-drag.y);
  }
  function dragEnd(e){
    if(!drag||drag.pid!==e.pointerId)return;
    const flick=e.timeStamp-drag.t<100&&Math.abs(drag.v)>.52;
    const open=e.type!=='pointerup'?wanted:!drag.moved?!wanted:flick?drag.v>0:amount>=height/2;
    scroll.classList.remove('dragging');
    roll(open);drag=null;
  }
  pull.addEventListener('pointerdown',dragStart,options);
  pull.addEventListener('pointermove',dragMove,options);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])pull.addEventListener(type,dragEnd,options);
  pull.addEventListener('click',e=>{
    if(!e.detail&&!e.pointerType&&!drag){api.used();roll(!wanted);}
  },options);
  pull.addEventListener('keydown',e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();e.stopPropagation();api.used();roll(e.key==='ArrowDown');
  },options);

  // The old page stays below the new one. A soft blue-green ink front
  // spreads from the chosen chapter seal across the paper in one pass.
  function reveal(old,page,index){
    if(!old)return;
    if(reduced()||amount<height-2){old.remove();return;}
    old.inert=true;old.setAttribute('aria-hidden','true');
    const wash=document.createElement('div');
    wash.className='inkWash';
    stack.insertBefore(wash,page);
    const uy=47+index*95;
    const bells=range(96).map(i=>{
      const a=2*Math.PI*i/96;
      const r=1+.067*Math.sin(5*a+index)+.037*Math.cos(11*a)+.026*Math.sin(21*a+index*4)+.012*Math.sin(37*a);
      return [Math.cos(a)*r,Math.sin(a)*r];
    });
    const shape=r=>'polygon('+bells.map(([x,y])=>(345+r*x).toFixed(1)+'px '+(uy+r*y).toFixed(1)+'px').join(',')+')';
    const start=performance.now();
    const draw=now=>{
      const t=clamp((now-start)/450,0,1), r=580*(1-(1-t)**2);
      wash.style.clipPath=shape(r+17);
      page.style.clipPath=shape(r);
      if(t<1)pageFrame=requestAnimationFrame(draw);
      else {old.remove();wash.remove();page.style.clipPath='';}
    };
    draw(start);
  }
  function switchPage(i,announce=true){
    if(active===i)return;
    if(announce)api.used();
    cancelAnimationFrame(pageFrame);
    const old=stack.lastElementChild;
    if(old){stack.replaceChildren(old);old.style.clipPath='';}
    active=i;
    tabs.forEach((tab,n)=>tab.setAttribute('aria-pressed',String(n===active)));
    const page=document.createElement('div');
    page.className='inkGrid';
    page.setAttribute('aria-label',groups[i][0]);
    for(const id of groups[i][1]){
      const cell=document.createElement('button');
      cell.type='button';cell.className='inkEntry';
      cell.setAttribute('aria-label',nicks[id]);
      cell.innerHTML=ico(id)+'<span>'+nicks[id]+'</span>';
      cell.onclick=()=>{api.used();api.launch(id,cell);};
      page.append(cell);
    }
    stack.append(page);reveal(old,page,i);
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>switchPage(i),options);
    tab.addEventListener('keydown',e=>{
      if(!['ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      const next=(i+(e.key==='ArrowUp'?3:1))%4;
      switchPage(next);tabs[next].focus({preventScroll:true});
    },options);
  });
  scroll.addEventListener('wheel',e=>{
    if(e.ctrlKey||!e.deltaY)return;
    e.preventDefault();e.stopPropagation();
    if(drag||e.timeStamp-switched<320)return;
    if(e.timeStamp-wheelAt>200||Math.sign(wheelSum)!==Math.sign(e.deltaY))wheelSum=0;
    wheelSum+=e.deltaY*(e.deltaMode?30:1);wheelAt=e.timeStamp;
    if(Math.abs(wheelSum)<28)return;
    if(amount<height-2)roll(true);
    else switchPage((active+(wheelSum>0?1:3))%4);
    switched=wheelAt;wheelSum=0;
  },{...options,passive:false});
  // An extra, deliberately quiet interaction in the open water.
  root.addEventListener('pointerdown',e=>{
    if(reduced()||e.button!==0||e.target!==root)return;
    const {x,y}=api.point(e);
    if(x<520||y<785)return;
    const rip=document.createElement('div');
    rip.className='inkRip';rip.style.left=x+'px';rip.style.top=y+'px';
    root.append(rip);
    for(let n=0;n<3;n++){
      const ring=document.createElement('i');rip.append(ring);
      const anim=ring.animate([{transform:'scale(.02)',opacity:0},{opacity:.85,offset:.13},{transform:'scale(1)',opacity:0}],
        {duration:1280,delay:n*160,easing:'cubic-bezier(.12,.52,.49,.98)',fill:'both'});
      if(n===2)anim.onfinish=()=>rip.remove();
    }
  },options);
  switchPage(0,false);depth(0);roll(true,true);
  const off=()=>{
    clearInterval(clock);cancelAnimationFrame(rollFrame);cancelAnimationFrame(pageFrame);
    if(swing)swing.cancel();
  };
  api.signal.addEventListener('abort',off,{once:true});
  return off;
}
