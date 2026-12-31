function atlasNoir(root,api){
  const names=['常用','创作','办公','开发'];
  const groups=[
    [12,20,29,9,35,11,8],
    [8,16,9,4,27,42,33],
    [40,6,37,10,32,35,29],
    ['codex',41,28,26,19,25,18]];
  if(window.themeShelves)themeShelves.adaptMatrix(names,groups);
  const q=s=>root.querySelector(s);
  const all=s=>Array.from(root.querySelectorAll(s));
  const animate=(el,frames,ms=380,delay=0)=>{
    if(api.reduced())return;
    el.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.16,.76,.23,1)',fill:'backwards'});
  };
  const wheel=fn=>{
    let last=-1000;
    root.addEventListener('wheel',e=>{
      const dy=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
      if(e.ctrlKey||e.defaultPrevented||Math.abs(dy)<4||e.timeStamp-last<320)return;
      e.preventDefault();last=e.timeStamp;api.used();fn(Math.sign(dy));
    },{passive:false,signal:api.signal});
  };
  const time=el=>{
    function refresh(){
      const d=api.now();
      el.innerHTML='<b>'+d.toTimeString().slice(0,5)+'</b><span>'+(d.getMonth()+1)+'月'+d.getDate()+'日　星期'+'日一二三四五六'[d.getDay()]+'</span>';
    }
    refresh();const t=setInterval(refresh,15000);
    api.signal.addEventListener('abort',()=>clearInterval(t),{once:true});
  };
  return {names,groups,q,all,animate,wheel,time};
}
function mount9(root,api){
  const {names,groups,q,all,animate,wheel,time}=atlasNoir(root,api);
  const paths=[
    [[132,351],[293,252],[473,310],[605,218],[535,530],[319,459],[163,608]],
    [[130,528],[187,272],[342,369],[551,251],[587,460],[424,602],[272,535]],
    [[109,290],[285,344],[431,221],[608,395],[505,603],[324,535],[126,606]],
    [[121,525],[258,610],[368,455],[566,581],[615,340],[394,256],[182,293]]];
  const links=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[2,5],[0,6]];
  let n=0,pointer=null;
  const route=[[137,818],[308,792],[479,766],[650,740]];
  root.innerHTML=`<time class="nav9-time"></time>
  <svg class="nav9-grid" viewBox="0 0 760 940" aria-hidden="true">
  <g stroke="currentColor" stroke-opacity=".52" stroke-width="1.35">
   ${links.map(()=>'<line/>').join('')}
  </g><g fill="currentColor">${range(12).map(i=>`<circle opacity=".7" cx="${68+(i*129)%610}" cy="${190+(i*217)%490}" r="${i%3?.9:1.8}"/>`).join('')}</g></svg>
  <div class="nav9-chart"></div>
  <div class="nav9-route" role="group" aria-label="拖动航线选择应用分组">
   <svg width="690" height="192" aria-hidden="true">
    <path d="M0 141L690 36" stroke="#efbd98" stroke-opacity=".66" stroke-dasharray="2 7" stroke-width="2"/>
    <path d="M87 128L600 50" stroke="#efbd98" stroke-width="1.8"/>
   </svg>
   ${route.map(([x,y],i)=>`<button style="left:${x-50}px;top:${y-690}px" data-route="${i}"><i></i><b>${names[i]}</b></button>`).join('')}
   <div class="nav9-current">${I('star4',25)}</div>
  </div>`;
  time(q('.nav9-time'));
  const nav=q('.nav9-route'),tabs=all('[data-route]'),wire=all('.nav9-grid line');
  const mark=(f)=>{
    q('.nav9-current').style.transform='translate('+(87+171*f)+'px,'+(128-26*f)+'px)';
    tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(Math.round(f)===j)));
  };
  function paint(g){
    n=(g+4)%4;mark(n);
    const pos=paths[n];
    wire.forEach((el,j)=>{
      let [a,b]=links[j];if(n===0&&j===3)a=2;
      const [x,y]=pos[a],[u,v]=pos[b],len=Math.hypot(u-x,v-y);
      const [sx,sy]=[(u-x)/len,(v-y)/len];
      ['x1','y1','x2','y2'].forEach((k,i)=>el.setAttribute(k,[x+sx*56,y+sy*56,u-sx*56,v-sy*56][i]));
      animate(el,[{strokeDasharray:'0px '+len+'px'},{strokeDasharray:len+'px '+len+'px'}],580,j*22);
    });
    q('.nav9-chart').innerHTML=groups[n].map((id,j)=>`<button class="nav9-app" style="left:${pos[j][0]}px;top:${pos[j][1]}px" data-app="${id}"><span class="nav9-halo">${ico(id)}</span><span class="nav9-name">${nicks[id]}</span></button>`).join('');
    all('.nav9-app').forEach((b,j)=>{
      b.onclick=()=>api.launch(groups[n][j],b);
      animate(b,[{opacity:0,transform:'translate(21px,13px) scale(.6)'},{opacity:1,transform:'none'}],350,j*32);
    });
  }
  function preview(e){
    const p=api.point(e);
    const f=Math.max(0,Math.min(3,(p.x-137)/171));
    mark(f);return Math.round(f);
  }
  nav.onpointerdown=e=>{
    if(pointer!==null||e.button!==0)return;
    pointer=e.pointerId;api.used();nav.setPointerCapture(pointer);
    nav.classList.add('sliding');preview(e);
  };
  nav.onpointermove=e=>{if(e.pointerId===pointer)preview(e)};
  nav.onpointerup=e=>{
    if(e.pointerId!==pointer)return;
    pointer=null;nav.classList.remove('sliding');
    const target=preview(e);if(target!==n)paint(target);else mark(n);
  };
  nav.onlostpointercapture=nav.onpointercancel=()=>{pointer=null;nav.classList.remove('sliding');mark(n)};
  tabs.forEach((b,j)=>b.onclick=e=>{if(e.detail===0){api.used();paint(j)}});
  wheel(d=>{if(pointer===null)paint(n+d)});paint(0);
}
function mount10(root,api){
  const {names,groups,q,all,animate,wheel,time}=atlasNoir(root,api);
  const pos=[[150,313,134],[336,245,145],[493,359,116],[308,449,152],[122,520,111],[247,656,133],[467,618,149]];
  root.innerHTML=`<time class="sea10-time"></time>
   <div class="sea10-cells"></div>
   <div class="sea10-menu" role="group" aria-label="气泡应用组">
    ${names.map((s,i)=>`<button class="sea10-opt" data-wave="${i}">${s}</button>`).join('')}<i></i></div>`;
  time(q('.sea10-time'));
  const tabs=all('.sea10-opt'),pad=q('.sea10-cells'),bar=q('.sea10-menu i');
  let n=0,apps=[];
  function sw(g){
    n=(g+4)%4;bar.style.transform='translateX('+(n*114)+'px)';
    tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(j===n)));
    pad.innerHTML=pos.map(([x,y,r],j)=>{
      const id=groups[n][j];
      return `<button class="sea10-bubble" data-app="${id}" style="left:${x-r/2}px;top:${y-r/2}px;--r:${r}px;--drift:${4+j%4*.65}s;--start:${-j*.78}s"><span class="sea10-float"><span class="sea10-lens">${ico(id)}<span>${nicks[id]}</span></span></span></button>`;
    }).join('');
    apps=all('.sea10-bubble');
    apps.forEach((b,j)=>{
      animate(b,[{opacity:0,transform:'translateY(62px) scale(.38)'},{opacity:1,transform:'none'}],440,(6-j)*29);
      b.onclick=()=>{
        api.launch(groups[n][j],b);
        if(api.reduced())return;
        const [x,y,r]=pos[j];
        animate(b.firstChild.firstChild,[{transform:'scale(.78)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],350);
        for(let k=0;k<9;k++){
          const sp=document.createElement('i'),d=k*2.4,sz=4+(k%4)*4;
          sp.className='sea10-mist';sp.style.cssText=`left:${x+Math.cos(d)*r*.41}px;top:${y+Math.sin(d)*r*.4}px;width:${sz}px;height:${sz}px`;
          root.append(sp);
          let fx=sp.animate([{opacity:.94,transform:'scale(.55)'},{opacity:0,transform:'translate('+Math.cos(d)*89+'px,'+(-98+Math.sin(d)*46)+'px) scale(1)'}],{duration:660+(k%4)*90,easing:'ease-out'});
          fx.onfinish=()=>sp.remove();
        }
      };
    });
  }
  function drift(p){
    if(api.reduced())return;
    apps.forEach((b,j)=>{
      const [x,y,r]=pos[j],dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy),far=d>185,inset=d<r*.52;
      const f=far?0:inset?.18:-.17*(1-d/185);
      b.style.transform='translate('+(dx*f).toFixed(1)+'px,'+(dy*f).toFixed(1)+'px) scale('+(inset?1.13:1)+')';
    });
  }
  root.onpointermove=e=>drift(api.point(e));
  root.onpointerleave=()=>drift({x:-300,y:0});
  tabs.forEach((t,i)=>t.onclick=()=>{api.used();if(n!==i)sw(i)});
  sw(0);wheel(d=>sw(n+d));
}
function mount11(root,api){
  const {names,groups,q,all,animate,wheel}=atlasNoir(root,api);
  const albums=['常用精选','创作灵感','办公日常','开发现场'],inks=['#bb4228','#306f70','#8a5129','#41475d'];
  root.innerHTML=`<div class="lp11-player">
    <button class="lp11-disc" aria-label="转动唱片或点按切换专辑"><span class="lp11-groove"><span class="lp11-label"><b></b><i></i><small>山 海 唱 片</small></span></span></button>
    <div class="lp11-cover">
      <div class="lp11-print">${mark(36,'currentColor')}<strong>山海唱片</strong><span></span></div>
      <div class="lp11-title"></div>
      <div class="lp11-tracks"></div>
    </div>
    <div class="lp11-sides" role="group" aria-label="唱片分类">${names.map((t,i)=>`<button data-lp="${i}" style="--vinyl:${inks[i]}"><i></i>${t}</button>`).join('')}</div>
  </div>`;
  const deck=q('.lp11-player'),disc=q('.lp11-disc'),cover=q('.lp11-cover'),tabs=all('[data-lp]');
  let n=0,drag=null,rotation=0;
  function spin(deg){q('.lp11-groove').style.transform='rotate('+deg+'deg)'}
  function load(g,init=false){
    const dir=g>n?1:-1;
    n=(g+4)%4;deck.style.setProperty('--vinyl',inks[n]);
    q('.lp11-label b').textContent=names[n];
    q('.lp11-print span').textContent='LP  /  0'+(n+1);
    q('.lp11-title').textContent=albums[n];
    tabs.forEach((t,i)=>t.setAttribute('aria-pressed',String(n===i)));
    const ids=groups[n];
    q('.lp11-tracks').innerHTML=ids.map((id,j)=>`<button class="lp11-song" data-app="${id}"><small>0${j+1}</small>${ico(id)}<b>${nicks[id]}</b>${I('play',17)}</button>`).join('');
    all('.lp11-song').forEach((b,j)=>b.onclick=()=>api.launch(ids[j],b));
    if(!init){
      rotation+=360*dir;spin(rotation);
      animate(cover,[{transform:'translate(0,0)'},{transform:'translateX(-29px) rotate(-2deg)'},{transform:'none'}],480);
      animate(disc,[{transform:'translateX(0)'},{transform:'translateX(74px)'},{transform:'none'}],580);
      animate(q('.lp11-tracks'),[{opacity:.18,transform:'translateY('+(dir*22)+'px)'},{opacity:1,transform:'none'}],440);
    }
  }
  const angle=e=>{const p=api.point(e);return Math.atan2(p.y-467,p.x-535)*180/Math.PI};
  disc.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    api.used();drag={id:e.pointerId,angle:angle(e),delta:0};
    disc.classList.add('held');disc.setPointerCapture(e.pointerId);
  };
  disc.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const a=angle(e);drag.delta+=(a-drag.angle+540)%360-180;drag.angle=a;
    if(!api.reduced())spin(rotation+drag.delta);
  };
  disc.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const d=drag.delta;drag=null;disc.classList.remove('held');
    load(n+(d< -12?-1:1));
  };
  disc.onlostpointercapture=disc.onpointercancel=()=>{if(drag){drag=null;disc.classList.remove('held');spin(rotation)}};
  disc.onclick=e=>{if(e.detail===0){api.used();load(n+1)}};
  tabs.forEach((b,i)=>b.onclick=()=>{api.used();if(i!==n)load(i)});
  wheel(d=>{if(!drag)load(n+d)});load(0,true);
}
