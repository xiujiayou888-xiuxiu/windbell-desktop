function slowScene(root,api){
  const names=['常用','创作','办公','开发'];
  const ids=[[12,29,20,9,35,11],[8,16,9,4,27,42],[40,6,37,10,32,35],['codex',41,28,26,19,25]];
  if(window.themeShelves)themeShelves.adaptMatrix(names,ids);
  const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
  const wrap=(n,c=4)=>(n%c+c)%c;
  const motion=(el,frames,ms,delay=0)=>{
    if(api.reduced())return;
    return el.animate(frames,{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.17,.84,.18,1)'});
  };
  function wheel(fn){
    let last=-900;
    root.addEventListener('wheel',e=>{
      if(e.ctrlKey||e.defaultPrevented||e.timeStamp-last<220||Math.abs(e.deltaY)<5)return;
      e.preventDefault();last=e.timeStamp;api.used();fn(Math.sign(e.deltaY));
    },{passive:false,signal:api.signal});
  }
  function tabs(cls,fn){
    const a=all('.'+cls);
    a.forEach((b,j)=>b.onclick=()=>{api.used();fn(j)});
    return n=>a.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===n)));
  }
  return {names,ids,q,all,wrap,motion,wheel,tabs};
}

function mount20(root,api){
  const {names,ids,q,all,wrap,motion,wheel,tabs}=slowScene(root,api);
  const frequency=[88.0,91.6,95.2,98.8,102.4,106.0];
  root.innerHTML=`<div class="radio20-box"><div class="radio20-main">
    <div class="radio20-grill"><span>${mark(33,'#ffb28b')} 雨夜电台</span><div class="radio20-eq">${range(41).map(j=>`<i style="--n:${.12+Math.abs(Math.sin(j*1.41)*Math.cos(j*.23))*.87};--t:${.9+((j*47)%100)*.02}s"></i>`).join('')}</div></div>
    <div class="radio20-controls">
      <div class="radio20-screen">
       <div class="radio20-read"><em>FM</em><strong></strong><small>MHz</small><span></span></div>
       <div class="radio20-band" role="slider" tabindex="0" aria-label="调至不同应用" aria-valuemin="0" aria-valuemax="5">
        ${range(51).map(j=>`<i style="left:${j*2}%" class="${j%10?'':'major'}"></i>`).join('')}
        ${frequency.map((f,j)=>`<b style="left:${j*20}%">${f.toFixed(1)}</b>`).join('')}
        <div class="radio20-pin"></div>
       </div>
      </div>
      <div class="radio20-row"><div>${names.map((s,j)=>`<button class="radio20-group" data-g="${j}">${s}</button>`).join('')}</div>
       <button class="radio20-knob" title="按下启动已选应用"><i></i>${I('play',22)}</button>
      </div>
    </div>
    <div class="radio20-bank"></div>
   </div></div>`;
  let group=0,chosen=2,pid=null;
  const band=q('.radio20-band'),knob=q('.radio20-knob'),pin=q('.radio20-pin');
  const markGroup=tabs('radio20-group',refresh);
  function tune(j){
    chosen=wrap(j,6);
    q('.radio20-read strong').textContent=frequency[chosen].toFixed(1);
    const label=nicks[ids[group][chosen]];
    q('.radio20-read span').textContent=label;
    band.setAttribute('aria-valuenow',chosen);
    band.setAttribute('aria-valuetext',label);
    knob.setAttribute('aria-label','打开'+label);
    knob.firstChild.style.transform='rotate('+(chosen*53-132.5)+'deg)';
    pin.style.left=chosen*20+'%';
    all('.radio20-station').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)));
  }
  function refresh(i){
    group=i;markGroup(i);
    q('.radio20-bank').innerHTML=ids[group].map((id,j)=>`<button class="radio20-station" data-app="${id}"><i></i>${ico(id)}<b>${nicks[id]}</b></button>`).join('');
    all('.radio20-station').forEach((b,j)=>{
      b.onclick=()=>{tune(j);api.launch(ids[group][j],b)};
      motion(b.firstElementChild.nextElementSibling,[{opacity:0,transform:'translateY(13px)'},{opacity:1,transform:'none'}],240,j*29);
    });
    tune(i===0?chosen:0);
  }
  function seek(e){
    const r=band.getBoundingClientRect();
    const p=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));
    const index=Math.round(p*5);if(chosen!==index)tune(index);
    pin.style.left=p*100+'%';
  }
  band.onpointerdown=e=>{if(e.button!==0||pid!==null)return;pid=e.pointerId;band.setPointerCapture(pid);api.used();band.classList.add('tuning');seek(e)};
  band.onpointermove=e=>{if(pid===e.pointerId)seek(e)};
  band.onlostpointercapture=band.onpointerup=band.onpointercancel=()=>{pid=null;band.classList.remove('tuning');tune(chosen)};
  band.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();tune(chosen+(e.key==='ArrowLeft'?-1:1))}
    if(e.key==='Enter')knob.click();
  };
  knob.onclick=()=>{api.launch(ids[group][chosen],all('.radio20-station')[chosen])};
  wheel(d=>tune(chosen+d));refresh(0);
}
function mount21(root,api){
  const {names,ids,q,all,wrap,motion,wheel,tabs}=slowScene(root,api);
  const cordY=x=>38+530*(x/1080)*(1-x/1080);
  const spots=range(6).map(i=>[96+175*i,cordY(96+175*i),[62,94,48,76,59,80][i]]);
  root.innerHTML=`<svg class="nord21-wire" width="1220" height="240" viewBox="0 0 1220 240">
    <path d="M0 38 Q540 303 1080 38 L1155 -20" stroke="#0e1923" stroke-width="4" fill="none"/>
    <path d="M0 36 Q540 301 1080 36 L1155 -22" stroke="#759599" stroke-width="1.3" fill="none"/>
    ${range(31).map(i=>{const x=i*35+8;return `<circle cx="${x}" cy="${cordY(x)}" r="${i%3===0?4:2.5}" fill="#ffe39a"/>`}).join('')}
    </svg>
    <div class="nord21-string"></div>
    <div class="nord21-post">${names.map((s,j)=>`<button class="nord21-group" data-g="${j}">${I(['star','film','brief','code'][j],19)}${s}${I('right',16)}</button>`).join('')}</div>`;
  let n=0;
  const selected=tabs('nord21-group',reveal);
  function reveal(j){
    n=wrap(j);selected(n);
    q('.nord21-string').innerHTML=spots.map(([x,y,h],i)=>{
      const id=ids[n][i];
      return `<button class="nord21-light" data-app="${id}" style="left:${x-71}px;top:${y-3}px;--cord:${h}px"><i></i><em></em><span class="nord21-globe">${ico(id)}</span><b>${nicks[id]}</b></button>`;
    }).join('');
    all('.nord21-light').forEach((b,i)=>{
      b.onclick=()=>api.launch(ids[n][i],b);
      function sway(deg){
        if(api.reduced())return;
        b.getAnimations().forEach(a=>a.cancel());
        b.animate([0,deg,-deg*.68,deg*.4,-deg*.18,0].map(v=>({transform:'rotate('+v+'deg)'})),{duration:1170,easing:'ease-out'});
      }
      b.onpointerenter=e=>sway(api.point(e).x>spots[i][0]?8:-8);
      motion(b.querySelector('.nord21-globe'),[{opacity:0,transform:'scale(.77)'},{opacity:1,transform:'none'}],325,50*i);
    });
  }
  reveal(0);wheel(d=>reveal(n+d));
}
function mount22(root,api){
  const {names,ids,q,all,wrap,motion,wheel,tabs}=slowScene(root,api);
  const hues=['#ffb04e','#f784af','#8be4ff','#ffe790'];
  const y=[754,850,732,822,748,859];
  root.innerHTML=`<div class="fete22-line">${names.map((s,j)=>`<button class="fete22-group" data-g="${j}"><i></i><span>${s}</span></button>`).join('')}</div><div class="fete22-lights"></div>`;
  let n=0;
  const selected=tabs('fete22-group',reveal);
  function burst(x,y){
    if(api.reduced())return;
    if(root.querySelectorAll('.fete22-show').length>4)return;
    const spark=document.createElement('div');spark.className='fete22-show';
    spark.style.cssText='left:'+x+'px;top:'+y+'px';
    root.append(spark);
    for(let i=0;i<60;i++){
      const el=document.createElement('i');
      const a=i*2.39996,r=55+(i*39)%122,dx=Math.cos(a)*r,dy=Math.sin(a)*r;
      el.style.color=hues[(i%2?0:n+1)%4];
      spark.append(el);
      const f=el.animate([{transform:'scale(1.25)',opacity:.35},{opacity:1,offset:.21},{transform:`translate(${dx*.87}px,${dy*.87}px) scale(1)`,opacity:.9,offset:.59},{transform:`translate(${dx}px,${dy+37}px) scale(.25)`,opacity:0}],{duration:990,delay:i%7*12,easing:'cubic-bezier(.12,.58,.24,1)',fill:'both'});
      if(i===55)f.onfinish=()=>spark.remove();
    }
  }
  function reveal(j){
    n=wrap(j);selected(n);
    q('.fete22-lights').innerHTML=ids[n].map((id,i)=>`<button class="fete22-lamp" data-app="${id}" style="left:${49+184*i}px;top:${y[i]-74}px;--shine:${hues[(n+i)%4]};--time:${4+i%3*.7}s"><span class="fete22-boat"><span class="fete22-paper">${ico(id)}<b>${nicks[id]}</b></span><i></i></span></button>`).join('');
    all('.fete22-lamp').forEach((b,i)=>{
      b.onclick=()=>{burst(151+i*171,260+(i%2)*117);api.launch(ids[n][i],b)};
      motion(b,[{opacity:.05,transform:'translate(50px,-46px) scale(.47)'},{opacity:1,transform:'none'}],540,i*47);
    });
  }
  root.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('button'))return;
    const p=api.point(e);if(p.y>669)return;api.used();burst(p.x,p.y);
  },{signal:api.signal});
  reveal(0);wheel(d=>reveal(n+d));
}
function mount23(root,api){
  const {names,ids,q,all,wrap,motion,wheel,tabs}=slowScene(root,api);
  const positions=[[136,293],[309,223],[505,330],[507,590],[323,688],[132,578]];
  const light=`<svg width="137" height="174" viewBox="0 0 137 174">
    <defs><linearGradient id="camp23Graphite"><stop stop-color="#15191d"/><stop offset=".17" stop-color="#48504b"/><stop offset=".32" stop-color="#4f5954"/><stop offset=".64" stop-color="#2d332e"/><stop offset=".92" stop-color="#13191b"/><stop offset="1" stop-color="#696857"/></linearGradient>
    <linearGradient id="camp23Led"><stop stop-color="#f19531"/><stop offset=".2" stop-color="#ffe381"/><stop offset=".5" stop-color="#fffdeb"/><stop offset=".81" stop-color="#ffeb92"/><stop offset="1" stop-color="#ffad45"/></linearGradient></defs>
    <path d="M42 52V35C42 0 95 0 95 35V52" stroke="#878c78" stroke-width="6" fill="none"/>
    <path d="M42 52V35C42 0 95 0 95 35V52" stroke="#313832" stroke-width="4" fill="none"/>
    <rect x="26" y="40" width="85" height="121" rx="16" fill="url(#camp23Graphite)" stroke="#bcb59c" stroke-opacity=".65"/>
    <g class="camp23-led">
    <rect x="27" y="57" width="83" height="76" rx="4" fill="url(#camp23Led)" stroke="#fff1bc"/>
    ${range(20).map(i=>`<path d="M${30+i*4} 58v74" stroke="#ffffff6a"/>`).join('')}
    </g>
    <circle cx="68.5" cy="147" r="9" fill="#1e241d" stroke="#757863"/>
    <path d="M68.5 142v5m-3.5-3a5 5 0 1 0 7 0" fill="none" stroke="#feffcf" stroke-width="1.4" stroke-linecap="round"/>
   </svg>`;
  root.innerHTML=`<div class="camp23-scene"><div class="camp23-shimmer"></div>
   <button class="camp23-torch" aria-label="收起应用" aria-expanded="true">${light}<span>收起</span></button>
   <div class="camp23-menu">${names.map((t,i)=>`<button class="camp23-group" data-g="${i}">${t}</button>`).join('')}</div>
   <div class="camp23-glow"></div></div>`;
  const scene=q('.camp23-scene'),lights=q('.camp23-glow'),btn=q('.camp23-torch');
  const selected=tabs('camp23-group',show);
  let n=0,on=true;
  function toggle(v){
    on=v;api.used();scene.classList.toggle('dark',!on);
    btn.setAttribute('aria-expanded',String(on));btn.setAttribute('aria-label',on?'收起应用':'点灯展开应用');btn.querySelector('span').textContent=on?'收起':'点灯';
    lights.inert=!on;q('.camp23-menu').inert=!on;
  }
  function show(i){
    if(!on)toggle(true);
    n=wrap(i);selected(n);lights.innerHTML=ids[n].map((id,j)=>{
      const [x,y]=positions[j];
      return `<button class="camp23-app" style="left:${x-68}px;top:${y-57}px;--cx:${314-x}px;--cy:${445-y}px" data-app="${id}"><span>${ico(id)}<b>${nicks[id]}</b></span></button>`;
    }).join('');
    all('.camp23-app').forEach((b,i)=>{
      b.onclick=()=>api.launch(ids[n][i],b);
      motion(b.firstChild,[{opacity:0,transform:'translate(var(--cx),var(--cy)) scale(.18)'},{opacity:1,transform:'none'}],500,i*42);
    });
  }
  q('.camp23-shimmer').innerHTML=range(30).map(k=>`<i style="left:${51+k*97%659}px;top:${128+k*k*37%666}px;--dur:${3+k%7*.53}s;--shift:${10+k%5*8}px;animation-delay:-${k*.81}s"></i>`).join('');
  root.addEventListener('pointermove',e=>{
    if(!on||api.reduced())return;
    const {x,y}=api.point(e);scene.style.setProperty('--tx',x+'px');scene.style.setProperty('--ty',y+'px');
  },{signal:api.signal});
  btn.onclick=()=>toggle(!on);wheel(d=>show(n+d));show(0);
}
