function mount15(root,api){
 const sets=[['常用','star',[12,29,20,9,35,11,8,'folder']],['创作','pen',[5,22,16,33,27,9,4,42]],['办公','brief',[6,40,10,32,37,35,'files','pc']],['开发','code',['codex',18,41,28,26,19,25,14]]];
  if(window.themeShelves)themeShelves.bindRows(sets);
 const trim=`<svg class="dtrim" viewBox="0 0 72 90" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M2 70V25L18 9h36l16 16v45M5 68V27L19 13h34l14 14v41M15 26v-6h10l11 12 11-12h10v6M8 32h13v-5h-4m47 5H51v-5h4M36 2l7 7-7 7-7-7z" /><path d="m36 5 4 4-4 4-4-4Z" fill="currentColor"/></svg>`;
 const gem=`<svg class="dgem" width="60" height="170" viewBox="0 0 60 170"><path d="M30 3v74" stroke="#c08843" stroke-width="2"/><circle cx="30" cy="38" r="10" stroke="#ddae61" fill="#611608" stroke-width="2"/><path d="M30 33l5 5-5 5-5-5z" fill="#f3cb76"/><path d="M30 55 43 68 30 81 17 68Z" stroke="#f0bf66" fill="#551000"/><path d="M30 61 37 68 30 75 23 68Z" fill="#f3be60"/><path d="M24 87h12l4 64q-8 7-12 2l-1-36-1 36-6-2z" fill="#af2912"/><path d="M23 92h14m-14 4h14" stroke="#ffcc79" stroke-width="3"/></svg>`;
 root.innerHTML=`<div class="dtitle"><span>龙吟</span><em>山海</em></div><div class="dtabs">${sets.map(([title,ic,ids],k)=>`<section class="dcard"><button class="dmark" data-dragon="${k}">${trim}<span>${I(ic,23)}</span><b>${title}</b>${gem}${trim}</button><div class="dgrid">${ids.map(i=>`<button class="dapp" data-id="${i}">${item(i)}</button>`).join('')}</div></section>`).join('')}</div><div class="dembers"></div>`;
 const row=root.querySelector('.dtabs'),cards=[...row.children];let active=0,last=0;
 function pick(k){
   active=(k+4)%4;
   cards.forEach((c,i)=>{
      let x=82*i+(i>active?202:0),on=i===active;
      c.style.transform='translateX('+x+'px)';
      c.classList.toggle('unseal',on);
      c.children[0].setAttribute('aria-expanded',on);
      c.children[1].inert=!on;
      if(on&&!api.reduced()){
        c.querySelectorAll('.dapp').forEach((b,j)=>b.animate([{opacity:0,transform:'translateX(-28px)'},{opacity:1,transform:'none'}],{duration:310,delay:60+24*j,easing:'cubic-bezier(.16,.85,.18,1)',fill:'backwards'}));
      }
   });
 }
 cards.forEach((c,i)=>{
   c.querySelector('.dmark').onclick=()=>{api.used();pick(i)};
   c.querySelectorAll('.dapp').forEach(b=>b.onclick=()=>api.launch(+b.dataset.id||b.dataset.id,b));
 });
 root.addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaY)<5||performance.now()-last<335)return;last=performance.now();api.used();pick(active+Math.sign(e.deltaY))});
 pick(0);
 if(!api.reduced()){
   const sparks=root.querySelector('.dembers');
   sparks.innerHTML=range(35).map(i=>`<i style="left:${(i*43.8)%99}%;top:${40+(i*61.75)%70}%;animation-duration:${4+i%7}s;animation-delay:-${i%13*1.4}s"></i>`).join('');
 }
}
