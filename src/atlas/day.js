function dayMotion(api, el, states, duration=380, delay=0, easing='cubic-bezier(.14,.87,.23,1)'){
  if(!api.reduced())return el.animate(states,{duration,delay,easing,fill:'backwards'});
}
function dayWheel(target,fn){
  let last=-1e3;
  target.addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaY)<3||e.timeStamp-last<240)return;
    last=e.timeStamp;e.preventDefault();e.stopPropagation();fn(Math.sign(e.deltaY));
  },{passive:false});
}
function mount6(root,api){
  const list=[['常用',[12,29,20,9,35,11,8,'files']],['创作',[9,8,16,33,27,4,42,'folder']],['办公',[40,6,35,10,32,37,29,12]],['开发',['codex',18,41,28,26,19,14,25]],['影音',[42,11,4,1,44,9,27,33]]];
  if(window.themeShelves)themeShelves.bindRows(list);
  const train=`<svg width="38" height="38" viewBox="0 0 38 38" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M12 29 6 36M26 29l6 7M9 33h20M19 9v11"/><rect x="6" y="4" width="26" height="25" rx="6"/><path d="M7 10h24M7 19h24M12 24h1m12 0h1"/></svg>`;
  const q=s=>root.querySelector(s);
  root.innerHTML=`<div class="railPass"><div class="railPaper">
    <div class="railHead">${train}<b>山海电铁</b><strong></strong></div>
    <div class="railTitle"><span>云上车站</span><svg width="49" height="31" viewBox="0 0 49 31" stroke="currentColor" fill="none" stroke-width="3.5" stroke-linecap="round"><path d="M3 16h42L32 5"/></svg><span></span></div>
    <div class="railRoute"><div class="railLine"></div>${list.map(([s],i)=>`<button class="railStop" data-stop="${i}"><i></i>${s}</button>`).join('')}</div>
    <div class="railHole"></div>
    <div class="railShelf"></div>
    <div class="railStrip"><b></b><div class="railBarcode"></div><time></time></div>
  </div></div>`;
  const stops=[...root.querySelectorAll('.railStop')],shelf=q('.railShelf'),pass=q('.railPass');
  let cur=0;
  const now=()=>{const d=api.now();q('.railHead strong').textContent=d.toTimeString().slice(0,5);q('.railStrip time').textContent=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,'0')).join(' · ')};
  now();const timer=setInterval(now,10000);
  function select(i,intro=false){
    const n=(i+list.length)%list.length;
    if(!intro&&n===cur)return;
    if(!intro)api.used();
    const [name,ids]=list[n],fwd=i>cur?1:-1;
    cur=n;
    const dest=q('.railTitle span:last-child');
    dest.textContent=name+'站';
    q('.railStrip b').textContent='0'+(n+1)+' 站台';
    q('.railLine').style.transform='scaleX('+(n/(list.length-1))+')';
    stops.forEach((b,j)=>b.setAttribute('aria-pressed',j===n));
    shelf.innerHTML=ids.map(id=>'<button class="railApp" data-app="'+id+'">'+item(id)+'</button>').join('');
    [...shelf.children].forEach((b,j)=>{
      b.onclick=()=>{
        api.launch(ids[j],b);
        dayMotion(api,b,[{transform:'scale(.82)'},{transform:'none'}],270);
        const t=q('.railStrip b');dayMotion(api,t,[{transform:'rotate(-7deg) scale(1.8)',opacity:.15},{transform:'rotate(2deg) scale(.88)',opacity:1,offset:.7},{transform:'none'}],245);
      };
      dayMotion(api,b,[{opacity:0,transform:'translateX('+fwd*95+'px)'},{opacity:1,transform:'none'}],295,(j%4)*36+Math.floor(j/4)*19);
    });
    dayMotion(api,dest,[{transform:'rotateX(-88deg)',opacity:.2},{transform:'none',opacity:1}],365);
  }
  stops.forEach((s,i)=>s.onclick=()=>select(i));dayWheel(root,n=>select(cur+n));select(0,true);
  dayMotion(api,pass,[{opacity:0,transform:'translate(-45px,70px) rotate(-6deg)'},{opacity:1,transform:'none'}],470);
  return ()=>clearInterval(timer);
}
function mount7(root,api){
  const groups=[['常用',[12,29,20,9,35,11]],['创作',[8,16,9,27,4,42]],['办公',[40,6,10,32,'files',37]],['智能',[20,22,5,25,'codex',31]]];
  if(window.themeShelves)themeShelves.bindRows(groups);
  const flower=`<svg width="36" height="36" viewBox="-20 -20 40 40" fill="currentColor">${range(5).map(i=>`<path transform="rotate(${i*72})" d="M0-2Q-11-11-4-18L0-15 4-18Q11-11 0-2"/>`).join('')}<circle r="2"/></svg>`;
  const foldAngle=10.5;
  const leaf=(i)=>{
    const a=(i-5.5)*foldAngle,light=i%2;
    return `<g class="fanLeaf" style="--angle:${a}deg">
      <path d="M-36.8-388Q0-397 36.8-388L17.2-179Q0-174-17.2-179Z" fill="${light?'#fbe2d5':'#ffefe4'}" stroke="${light?'#fce6d8':'#fff4ec'}" stroke-width="1.1"/>
      <path d="M-36.9-388Q0-397 36.9-388L35-370Q0-376-35-370Z" fill="${light?'#a94450':'#be5361'}"/>
      <path d="M-34.6-366Q0-372 34.6-366M-19.5-203Q0-198 19.5-203" stroke="#aa773f" stroke-width="2" fill="none"/>
      <path d="M-24-254L24-254 17-179Q0-174-17-179Z" fill="${light?'#dfa49d':'#eab9b2'}" opacity=".46"/>
      <path d="M0 0L17-181" stroke="#57302a" stroke-width="8"/><path d="M1 0L17-181" stroke="#ba8060" stroke-width="3"/>
      <path d="M0 0L-17-181" stroke="#5c2a27" stroke-width="7"/><path d="M-1 0L-17-181" stroke="#ba8060" stroke-width="3"/>
      <path d="M-17-181L-35-376" stroke="#8a433d" stroke-width="1.5" opacity=".27"/>
      <g fill="#b96362" opacity=".44" transform="translate(0,-222)">${range(5).map(j=>`<ellipse transform="rotate(${j*72})" cy="-8" ry="7" rx="4.5"/>`).join('')}</g>
    </g>`;
  };
  root.innerHTML=`<div class="fanPetals" aria-hidden="true"></div>
  <div class="fanStage">
    <svg class="fanFrame" width="842" height="475" viewBox="-421 -418 842 475" aria-hidden="true">${range(12).map(leaf).join('')}
      ${[-63,63].map(a=>`<g class="fanLeaf" style="--angle:${a}deg"><rect x="-6" y="-395" width="12" height="420" rx="5" fill="#572b24"/><path d="M0-391V16" stroke="#db9a69" stroke-width="2"/></g>`).join('')}
    </svg>
    <div class="fanItems"></div>
    <button class="fanHub">${flower}</button>
    <div class="fanGroups">${groups.map(([name],i)=>`<button class="fanGroup" data-group="${i}">${name}</button>`).join('')}</div></div>`;
  const q=s=>root.querySelector(s),hub=q('.fanHub'),wrap=q('.fanStage'),tray=q('.fanItems'),tabs=[...q('.fanGroups').children];
  let active=0,expanded=true;
  function setOpen(flag,first=false){
    expanded=flag;wrap.classList.toggle('fanFold',!flag);
    hub.setAttribute('aria-label',flag?'收扇':'展扇');hub.setAttribute('aria-expanded',flag);
    tray.inert=!flag;
    if(!first)api.used();
  }
  function choose(i,intro=false){
    const prev=active,was=expanded;
    active=(i+groups.length)%groups.length;
    setOpen(true,intro);
    if(!intro&&prev===active)return;
    tabs.forEach((t,j)=>t.setAttribute('aria-pressed',j===active));const ids=groups[active][1];
    tray.innerHTML=ids.map((id,j)=>`<button class="fanApp" data-app="${id}" style="--angle:${(j-2.5)*21}deg">${item(id)}</button>`).join('');
    [...tray.children].forEach((b,j)=>{
      b.onclick=()=>api.launch(ids[j],b);
      dayMotion(api,b.firstElementChild,[{opacity:0,transform:'translateY(27px) scale(.73)'},{opacity:1,transform:'none'}],270,j*26+(intro||!was?180:0));
    });
  }
  if(!api.reduced()){
    const petals=q('.fanPetals');
    petals.innerHTML=range(18).map(i=>`<i style="left:${i*6.7}%;animation-delay:-${1+i*5.2}s;animation-duration:${12+i%8}s"></i>`).join('');
    wrap.classList.add('fanFold');void wrap.offsetHeight;
  }
  choose(0,true);tabs.forEach((s,i)=>s.onclick=()=>choose(i));hub.onclick=()=>setOpen(!expanded);
  dayWheel(root,d=>choose(active+d));
}
function mount8(root,api){
  const pages=[['常用',[12,29,20,9,35,11,8,'files']],['创作',[9,8,16,33,27,4,42,'folder']],['助手',[20,22,5,31,'codex',25,32,13]],['工具',['pc',40,6,10,26,28,41,'bin']]];
  if(window.themeShelves)themeShelves.bindRows(pages);
  const bag=`<svg width="48" height="48" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="M5 1h6v2h2v2h1v3h2v6h-2v1H2v-1H0V8h2V5h1V3h2Z" fill="#291d35"/><path d="M6 2h4v1H6ZM1 9h2v4H1Zm12 0h2v4h-2Z" fill="#d28e45"/><path d="M4 4h8v2h1v7h-1v1H4v-1H3V6h1Z" fill="#c87038"/><path fill="#f8b452" d="M4 4h8v3H4Zm1 6h6v3H5Z"/><path fill="#713c29" d="M5 4h1v5H5Zm5 0h1v5h-1ZM5 11h6v1H5Z"/><path d="M5 6h1v2H5Zm5 0h1v2h-1Z" fill="#ffe391"/></svg>`;
  const heart='<svg width="25" height="23" viewBox="0 0 11 10" shape-rendering="crispEdges"><path fill="#fd765b" d="M1 0h3v1h1v1h1V1h1V0h3v1h1v4h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V1h1Z"/><path fill="#ffdbc4" d="M1 2h2v1H2v1H1Z"/></svg>';
  const q=s=>root.querySelector(s);
  root.innerHTML=`<div class="campChest">
    <div class="campTop">${bag}<strong>营地背包</strong><span>${heart.repeat(3)}</span><button class="campFold" aria-label="收起背包" aria-expanded="true">${I('dash',25)}</button></div>
    <div class="campBody"><div class="campTabs">${pages.map(([name],i)=>`<button class="campTab" data-group="${i}">${name}</button>`).join('')}</div><div class="campBoard"></div><div class="campHelp"></div></div>
  </div>`;
  const board=q('.campBoard'),tabs=[...q('.campTabs').children],help=q('.campHelp'),fold=q('.campFold');
  let current=0,drag=null;
  const phrase=()=>help.textContent='拖动交换位置　·　轻点打开';
  function show(i,init=false){
    if(drag)return;current=(i+pages.length)%pages.length;
    if(!init)api.used();
    const ids=pages[current][1];tabs.forEach((t,j)=>t.setAttribute('aria-pressed',j===current));
    board.innerHTML=ids.map((id,j)=>`<button class="campSlot" data-slot="${j}" data-app="${id}">${item(id)}</button>`).join('');
    [...board.children].forEach((b,j)=>{
      b.onclick=e=>{if(!e.detail)api.launch(ids[j],b)};
      dayMotion(api,b.firstChild,[{transform:'translateY(-17px)',opacity:.1},{transform:'none',opacity:1}],240,j*19,'steps(5,end)');
    });
    phrase();
  }
  const slotAt=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.campSlot');
  board.onpointerdown=e=>{
    const b=e.target.closest('.campSlot');if(drag||e.button!==0||!b)return;
    api.used();board.setPointerCapture(e.pointerId);
    drag={pointer:e.pointerId,b,j:+b.dataset.slot,start:api.point(e),moved:false};
  };
  board.onpointermove=e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    const {b,j,start}=drag,pos=api.point(e),dx=pos.x-start.x,dy=pos.y-start.y;
    if(!drag.moved&&Math.hypot(dx,dy)<6)return;
    drag.moved=true;board.classList.add('moving');b.classList.add('grabbed');
    b.firstChild.style.transform='translate('+dx+'px,'+dy+'px) scale(1.08)';
    const hover=slotAt(e);
    [...board.children].forEach(c=>c.classList.toggle('target',hover===c&&b!==c));
    help.textContent=hover&&hover!==b?'松手与 '+hover.innerText+' 交换':'拖到其他格子，松开换位';
  };
  const end=(e,cancel)=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    const {b,j,moved}=drag,ids=pages[current][1],hover=slotAt(e);drag=null;
    b.firstChild.style.transform='';board.classList.remove('moving');
    for(const c of board.children)c.classList.remove('grabbed','target');
    phrase();if(cancel)return;
    if(!moved){api.launch(ids[j],b);return}
    if(hover&&hover!==b&&board.contains(hover)){
      const k=window.themeShelves?themeShelves.reorder(pages[current][0],j,+hover.dataset.slot):+hover.dataset.slot;
      if(k===false)return;
      [ids[j],ids[k]]=[ids[k],ids[j]];
      for(const n of [j,k]){
        const cell=board.children[n];cell.innerHTML=item(ids[n]);cell.dataset.app=ids[n];
        dayMotion(api,cell.firstChild,[{transform:'scale(.64)'},{transform:'none'}],200,0,'steps(4,end)');
      }
    }
  };
  board.onpointerup=e=>end(e,false);board.onlostpointercapture=board.onpointercancel=e=>end(e,true);
  tabs.forEach((t,i)=>t.onclick=()=>show(i));
  fold.onclick=()=>{
    api.used();const shut=q('.campChest').classList.toggle('campShut');
    q('.campBody').inert=shut;fold.innerHTML=I(shut?'plus':'dash',25);
    fold.setAttribute('aria-expanded',!shut);fold.setAttribute('aria-label',shut?'打开背包':'收起背包');
  };
  dayWheel(q('.campChest'),n=>{if(q('.campBody').inert)fold.click();else show(current+n)});
  show(0,true);
}
