function mountAnime(root,api){
 const groups=[
 [['star','常用应用',[12,29,20,9,35,11]],['twilight','AI 助手',[5,22,34,13,31,30]],['film','视频创作',[8,16,33,27,4]],['brief','办公协作',[6,37,40,10,32,36]],['phones','影音娱乐',[42,44,1,38]]],
 [['code','开发工具',[18,41,28,26,19,25]],['flow','自动化',[2,17,14,24]],['tools','系统工具',[3,43,39,21,15]],['folder','文件管理',['files','folder','pc','bin']]]];
 const page=(right)=>`<div class="aura ${right?'aurR':'aurL'}">
 <div class="waveTouch"><svg viewBox="0 0 140 1000" width="140" height="1000"><defs><linearGradient id="aur${right}"><stop stop-color="#af5afa" stop-opacity=".75"/><stop offset="1" stop-color="#e5aaff" stop-opacity=".04"/></linearGradient></defs>
 <path fill="url(#aur${right})" stroke="#e8c6ff" stroke-width="1.6"/></svg></div>
 <button class="rune" title="展开${right?'工具':'应用'}">${I(right?'tools':'star',21)}<span>${right?'工具':'应用'}</span>${I(right?'left':'right',17)}</button>
 <div class="veil"><div class="runeHead">${I('star',24)}<b>${right?'工具':'应用'}</b>
 <button title="固定" aria-pressed="false">${I('pin',22)}</button><button title="收起">${I('close',21)}</button></div>
 <div class="aurList">${groups[+right].map(([ic,label,ids],i)=>`<div class="aurGrp ${i<3?'unfold':''}"><button class="aurSub" aria-expanded="${i<3}">${I(ic,20)}${label}<small>${ids.length}</small>${I('down',17)}</button>
 <div class="aurGrid">${ids.map(x=>`<button class="aurApp" data-id="${x}">${item(x)}</button>`).join('')}</div></div>`).join('')}</div></div></div>`;
 root.innerHTML=page(false)+page(true);
 const panels=[...root.querySelectorAll('.aura')].map((el,right)=>{
   const q=s=>el.querySelector(s),veil=q('.veil'),path=q('.waveTouch path'),pin=q('[title=固定]'),toggle=q('.rune');
   let s={open:false,pin:false,latched:false,delay:0,side:right},timer,rest;
   function wave(y,pull){
     y=Math.max(90,Math.min(y,910));const x=pull;
     path.setAttribute('d',`M-4 ${y-155}C0 ${y-65} ${x} ${y-58} ${x} ${y} S0 ${y+65} -4 ${y+155}Z`);
     q('.waveTouch').style.opacity=Math.min(1,x/50);
   }
   function show(yes){
     clearTimeout(timer);clearTimeout(rest);s.delay=0;
     if(s.open===yes)return;
     if(yes)api.used();
     s.open=yes;veil.inert=!yes;
     el.classList.toggle('exposed',yes);toggle.setAttribute('aria-expanded',yes);
     if(yes&&!api.reduced()){
       [...el.querySelectorAll('.aurGrp.unfold .aurApp')].forEach((b,i)=>b.animate([
         {opacity:0,transform:'translate('+((right?1:-1)*(76+i%3*20))+'px,18px) scale(.63)'},
         {opacity:1,transform:'translate(0,0) scale(1)'}],{duration:364,delay:65+i*12,easing:'cubic-bezier(.18,.81,.18,1)',fill:'backwards'}));
       for(let i=0;i<18;i++){
         const sp=document.createElement('i');sp.className='sparkle';sp.innerHTML=I('star4',4+i%7);sp.style.top=(10+((45*i)%83))+'%';el.append(sp);
         const a=sp.animate([{transform:'translate(0,0) scale(.3)',opacity:.2},{opacity:.94,offset:.44},{transform:`translate(${(right?-1:1)*(230+(i%7)*41)}px,${-32+i%5*17}px) scale(.25)`,opacity:0}],{duration:490+i%5*92,easing:'ease-out'});a.onfinish=()=>sp.remove();
       }
     }
   }
   function close(){s.latched=false;s.pin=false;pin.setAttribute('aria-pressed','false');show(false)}
   function move(p){
     const x=right?1600-p.x:p.x,y=p.y;
     if(!s.open){
      wave(y,api.reduced()?24:Math.max(0,80-x*.58));
      if(x>56)s.latched=false;
      if(x<22&&y>5&&y<995&&!s.latched){
        if(!s.delay){s.delay=1;timer=setTimeout(()=>show(true),100)}
      }else{clearTimeout(timer);s.delay=0}
     }else{
       clearTimeout(rest);
       if(!s.pin&&x>411)rest=setTimeout(()=>show(false),310);
     }
   }
   veil.inert=true;
   toggle.onclick=()=>{if(!s.open)show(true)};
   pin.onclick=()=>{s.pin=!s.pin;pin.setAttribute('aria-pressed',s.pin)};
   q('[title=收起]').onclick=()=>{close();s.latched=true};
   el.querySelectorAll('.aurSub').forEach(b=>b.onclick=()=>{
     const g=b.parentElement,open=g.classList.toggle('unfold');
     b.setAttribute('aria-expanded',open);
     if(open){
       if(!api.reduced())b.nextElementSibling.animate([{opacity:.1,transform:'translateY(-12px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
       g.scrollIntoView({block:'nearest',behavior:api.reduced()?'instant':'smooth'});
     }
   });
   function reload(){
    if(window.themeShelves)themeShelves.defaults(groups[+right].map(([,label,ids])=>[label,ids]));
    if(window.themeShelves)el.querySelectorAll('.aurGrp').forEach((grp,i)=>{
      const [,original,ids]=groups[+right][i],label=themeShelves.nativeNames(groups.flat().map(x=>x[1]))[i+(right?groups[0].length:0)],list=themeShelves.list(label,label===original?ids:undefined);
      const text=[...grp.querySelector('.aurSub').childNodes].find(t=>t.nodeType===3&&t.textContent.trim());if(text)text.textContent=label;
      grp.querySelector('small').textContent=list.length;
      grp.querySelector('.aurGrid').innerHTML=list.map(x=>'<button class="aurApp" data-id="'+x+'">'+item(x)+'</button>').join('');
      grp.querySelector('.aurEdit')?.remove();{
        const btn=document.createElement('button');btn.className='aurEdit';btn.title='编辑'+label;btn.textContent='＋';btn.onclick=()=>themeShelves.editor(label);grp.append(btn)
      }
    });
    el.querySelectorAll('.aurApp').forEach(b=>b.onclick=()=>{api.launch(+b.dataset.id||b.dataset.id,b);if(!s.pin)show(false)});
   }
   reload();
   root.refreshShelf=()=>panels.forEach(p=>p.reload());return {reload,move,close,leave:()=>{wave(500,0);if(!s.pin)show(false)}};
 });
 const move=e=>{if(root.inert||!root.isConnected||e.pointerType==='touch'||e.buttons)return;const p=api.point(e);panels.forEach(a=>a.move(p))};
 window.addEventListener('pointermove',move,{signal:api.signal});
 root.addEventListener('pointerdown',e=>{if(!e.target.closest('.veil,.rune'))panels.forEach(a=>a.leave())});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')panels.forEach(a=>a.close())},{signal:api.signal});
}
