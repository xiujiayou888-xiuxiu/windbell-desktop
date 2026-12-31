// Common inputs for the four everyday themes; each renders its own controls.
function cozyHelpers(root,api) {
  const q=s=>root.querySelector(s),list=s=>[...root.querySelectorAll(s)];
  const move=(el,frames,duration=330,delay=0)=>api.reduced()?null:el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.19,.8,.18,1)'});
  const launch=(el,id)=>{api.used();api.launch(id,el)};
  const tabs=(s,n)=>list(s).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
  const wheel=(el,cb)=>{
    let prev=-1e3;
    el.addEventListener('wheel',e=>{
      if(e.ctrlKey||Math.abs(e.deltaY)<3||e.timeStamp-prev<295)return;
      e.preventDefault();e.stopPropagation();prev=e.timeStamp;cb(Math.sign(e.deltaY));
    },{passive:false});
  };
  return {q,list,move,launch,tabs,wheel};
}
function mount16(root,api){
  const {q,list,move,launch,tabs,wheel}=cozyHelpers(root,api);
  const pages=[['常用','heart',[12,29,20,9,35,11]],['创作','film',[8,16,9,4,27,'folder']],['办公','brief',[6,40,35,10,37,'files']],['智能','star',[20,5,22,25,'codex',31]]];
  if(window.themeShelves)themeShelves.bindRows(pages);
  const paw='<svg width="32" height="31" viewBox="0 0 32 30" fill="currentColor"><ellipse rx="3" ry="4.5" cx="5" cy="11" transform="rotate(-21 5 11)"/><ellipse rx="3.4" ry="4.7" cx="12" cy="6"/><ellipse rx="3.4" ry="4.7" cx="21" cy="6"/><ellipse rx="3" ry="4.5" cx="28" cy="11" transform="rotate(22 28 11)"/><path d="M9 18Q16 6 23 18C31 26 25 31 18 28Q16 27 14 28C6 31 1 26 9 18Z"/></svg>';
  root.innerHTML=`<div class="pawShelf">
    <div class="pawTime"><strong></strong><span></span></div>
    <div class="pawToes">${pages.map(([title,ic],i)=>`<button class="pawToe" data-group="${i}"><span>${I(ic,26)}${title}</span></button>`).join('')}</div>
    <div class="pawPalm">
      <svg class="pawFur" viewBox="0 0 500 375" width="500" height="375">
        <defs><linearGradient id="pawPad" x2="0.23" y2="1"><stop stop-color="#fffffff5"/><stop offset="1" stop-color="#fff2e5ee"/></linearGradient></defs>
        <path d="M250 17C361 17 382 59 425 134C493 189 509 312 412 343C352 365 316 332 250 332C184 332 148 365 88 343C-9 312 7 189 75 134C118 59 139 17 250 17Z" fill="url(#pawPad)" stroke="#fffcf1c9" stroke-width="2"/>
      </svg>
      <button class="pawNext" title="下一组">${paw}<b></b>${I('right',19)}</button>
      <div class="pawApps"></div>
    </div>
  </div>`;
  const clock=()=>{const d=api.now();q('.pawTime strong').textContent=d.toTimeString().slice(0,5);q('.pawTime span').textContent=(d.getMonth()+1)+'月'+d.getDate()+'日　周'+'日一二三四五六'[d.getDay()]};
  clock();const timer=setInterval(clock,12000);
  let page=0;
  function show(i,first=false){
    if(!first)api.used();page=(i+4)%4;tabs('.pawToe',page);
    const [title,,ids]=pages[page];q('.pawNext b').textContent=title+'应用';
    q('.pawApps').innerHTML=ids.map(id=>`<button class="pawApp" data-app="${id}">${item(id)}</button>`).join('');
    list('.pawApp').forEach((b,j)=>{
      b.onclick=()=>{launch(b,ids[j]);move(b.firstChild,[{transform:'scale(.76)'},{transform:'scale(1.12)',offset:.44},{transform:'none'}],320)};
      move(b.firstChild,[{transform:'scale(.4) translateY(21px)',opacity:0},{transform:'none',opacity:1}],290,j*26)
    });
    move(q('.pawToe[aria-pressed=true] span'),[{transform:'translateY(5px) scale(.77)'},{transform:'scale(1.07)',offset:.55},{transform:'none'}],370);
  }
  list('.pawToe').forEach((b,i)=>b.onclick=()=>show(i));
  q('.pawNext').onclick=()=>show(page+1);wheel(q('.pawShelf'),d=>show(page+d));show(0,true);
  return ()=>clearInterval(timer);
}
function mount17(root,api){
  const {q,list,move,launch,tabs,wheel}=cozyHelpers(root,api);
  const orders=[['常点',[12,29,20,9,35,11]],['创作',[8,16,33,27,4,9]],['办公',[6,37,40,10,35,'files']],['工具',['codex',41,28,26,14,'folder']]];
  const picks=mount17.picks||(mount17.picks=[9,20,12]);let page=0;
  const ice=`<svg width="35" height="40" viewBox="0 0 36 42" stroke-width="2.2" stroke-linejoin="round" stroke="#17556d"><path d="M8 20L18 40L28 20Z" fill="#e9a35a"/><path d="M8 16A10 10 0 0 1 28 16 C36 18 31 26 25 22Q18 27 12 22C3 27-1 17 8 16Z" fill="#ffb6b8"/><circle fill="#d84948" cx="20" cy="6" r="4"/></svg>`;
  window.themeShelves?.bindRows(orders);
  root.innerHTML=`<section class="iceMenu">
    <header><strong>海风冰室</strong>${ice}<b></b></header>
    <div class="iceTabs">${orders.map(([name],i)=>`<button class="iceTab" data-group="${i}">${name}</button>`).join('')}</div>
    <div class="iceList"></div>
    <small>点 ＋ 加到甜筒　·　最多三球</small>
  </section><div class="iceStack"><div class="iceCone"></div><div class="iceMound"></div></div>`;
  function sync(fresh=false){
    const ids=orders[page][1];
    list('.iceAdd').forEach((b,i)=>{
      const on=picks.includes(ids[i]);b.innerHTML=I(on?'dash':'plus',20);b.setAttribute('aria-pressed',on);
      b.title=(on?'从甜筒移除':'加入甜筒')+' · '+nicks[ids[i]];
    });
    q('.iceMenu header b').textContent=picks.length+' / 3';
    q('.iceMound').innerHTML=picks.length?picks.map((id,i)=>`<button class="iceScoop" data-app="${id}" aria-label="${nicks[id]}" title="${nicks[id]}" style="bottom:${i*79}px;z-index:${1+i}">${ico(id)}</button>`).join(''):'<span>待加球</span>';
    list('.iceScoop').forEach((b,j)=>{b.onclick=()=>launch(b,picks[j]);if(fresh&&j===picks.length-1)move(b,[{transform:'translate(0,-89px) scale(.55)',opacity:.3},{transform:'translateY(6px) scale(1.04,.89)',offset:.74},{transform:'none'}],415)});
  }
  function show(i,intro=false){
    if(!intro)api.used();page=(i+4)%4;tabs('.iceTab',page);const ids=orders[page][1];
    q('.iceList').innerHTML=ids.map(id=>`<div><button class="iceOrder" data-app="${id}">${ico(id)}${nicks[id]}<i></i></button><button class="iceAdd" data-app="${id}"></button></div>`).join('');
    list('.iceOrder').forEach((b,j)=>{b.onclick=()=>launch(b,ids[j]);move(b,[{transform:'translateY(8px)',opacity:0},{transform:'none',opacity:1}],260,j*25)});
    list('.iceAdd').forEach((b,j)=>b.onclick=()=>{
      api.used();const k=picks.indexOf(ids[j]);
      if(k<0){if(picks.length>=3){const old=picks.shift();api.note('甜筒已满，换下了最早加入的'+nicks[old])}picks.push(ids[j])}
      else picks.splice(k,1);
      sync(k<0);
    });
    sync();
  }
  list('.iceTab').forEach((b,i)=>b.onclick=()=>show(i));wheel(q('.iceMenu'),d=>show(page+d));show(0,true);
}
function mount18(root,api){
  const {q,list,move,launch,tabs,wheel}=cozyHelpers(root,api);
  const stacks=[['随身',[12,29,20,9,35,11]],['灵感',[5,8,16,22,32,25]],['工作',[6,40,10,'files',37,27]],['娱乐',[4,42,1,44,11,33]]];
  const seal='<svg viewBox="0 0 64 64" width="40" height="40"><path fill="currentColor" d="M2 26 61 6 41 60 26 38 53 12 20 34Z"/><path fill="currentColor" opacity=".6" d="m20 34 33-22-27 26-6 12Z"/></svg>';
  window.themeShelves?.bindRows(stacks);
  root.innerHTML=`<section class="mailBag">
    <div class="mailLetter"><div class="mailTabs">${stacks.map(([name],i)=>`<button class="mailTab" data-group="${i}">${name}</button>`).join('')}</div>
      <div class="mailPage"><div class="mailStamps"></div></div></div>
    <button class="mailSeal" aria-expanded="true" title="收起应用">${seal}<span>森林来信</span>${I('down',22)}</button></section>`;
  const bag=q('.mailBag'),letter=q('.mailLetter'),grid=q('.mailStamps'),btn=q('.mailSeal');
  let page=0,closed=false;
  function toggle(){
    api.used();closed=!closed;bag.classList.toggle('mailFolded',closed);letter.inert=closed;
    btn.setAttribute('aria-expanded',!closed);btn.title=closed?'展开应用':'收起应用';
  }
  function show(i,intro=false){
    if(!intro)api.used();page=(i+4)%4;tabs('.mailTab',page);
    const ids=stacks[page][1];
    grid.innerHTML=ids.map(id=>`<button class="mailStamp" data-app="${id}">${item(id)}</button>`).join('');
    list('.mailStamp').forEach((b,j)=>{
      b.onclick=()=>{
        launch(b,ids[j]);move(b,[{transform:'scale(.88)'},{transform:'none'}],170);
        if(api.reduced())return;
        const mark=document.createElement('span');mark.innerHTML=seal;mark.className='mailFlight';
        bag.append(mark);mark.style.left=(b.offsetLeft+45)+'px';mark.style.top=(b.offsetTop+45)+'px';
        const fx=move(mark,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'translate(75px,-68px) rotate(22deg) scale(1.35)',offset:.39},{opacity:0,transform:'translate(470px,-206px) rotate(30deg) scale(.6)'}],880);
        if(fx)fx.onfinish=()=>mark.remove();else mark.remove();
      };
      move(b,[{transform:'translate(-28px,15px) scale(.96)',opacity:.1},{transform:'none',opacity:1}],340,j*27);
    });
  }
  list('.mailTab').forEach((b,i)=>b.onclick=()=>show(i));
  btn.onclick=toggle;wheel(bag,d=>closed?toggle():show(page+d));show(0,true);
}
function mount19(root,api){
  const {q,list,move,launch,tabs,wheel}=cozyHelpers(root,api);
  const entries=[
   ['日常','蔚蓝海岸',19,[12,29,20,9,35,11]],['创作','森林之旅',18,[8,16,33,27,4,9]],
   ['办公','云上车站',6,[6,40,10,32,37,'files']],['工具','海风冰室',17,['codex',41,28,26,14,'pc']]
  ];
  window.themeShelves?.bindRows(entries);
  root.innerHTML=`<section class="tripDiary">
    <div class="tripTabs">${entries.map(([name],i)=>`<button class="tripTab" data-group="${i}">${name}</button>`).join('')}</div>
    <div class="tripPage">
      <div class="tripTop"><button class="tripPhoto" title="翻看下一页"><img alt=""><span></span></button>
        <div class="tripCal"><div class="tripNav"><button class="tripMonth" title="上月">${I('left',18)}</button><button class="tripToday" title="回到今天"></button><button class="tripMonth" title="下月">${I('right',18)}</button></div>
        <div class="tripDates"></div></div></div>
      
      <div class="tripItems"></div>
    </div>
    <div class="tripFlip"><button class="tripBack" aria-label="上一页">${I('left',25)}</button><strong></strong><button class="tripNext" aria-label="下一页">${I('right',25)}</button></div>
  </section>`;
  const seen=api.now();let m=0,page=0;
  function month(){
    const start=new Date(seen.getFullYear(),seen.getMonth()+m,1);
    const length=new Date(start.getFullYear(),start.getMonth()+1,0).getDate();
    q('.tripToday').textContent=start.getFullYear()+' 年 '+(start.getMonth()+1)+' 月';
    const d=range(length).map(i=>'<span class="'+(m===0&&i+1===seen.getDate()?'thisDay':'')+'">'+(i+1)+'</span>').join('');
    q('.tripDates').innerHTML=[...'一二三四五六日'].map(w=>'<b>'+w+'</b>').join('')+'<i></i>'.repeat((start.getDay()+6)%7)+d;
  }
  function turn(i,intro=false){
    if(!intro)api.used();const sign=i>page?-1:1;page=(i+4)%4;
    const [group,name,im,ids]=entries[page];
    tabs('.tripTab',page);q('.tripPhoto').setAttribute('aria-label',name+'，点击翻到下一组');
    q('.tripPhoto img').src=wall(im);q('.tripPhoto span').textContent=name;q('.tripFlip strong').textContent='0'+(page+1)+'　/　04';
    q('.tripItems').innerHTML=ids.map(id=>`<button class="tripApp" data-app="${id}">${item(id)}</button>`).join('');
    list('.tripApp').forEach((b,j)=>b.onclick=()=>launch(b,ids[j]));
    move(q('.tripPhoto img'),[{transform:'scale(1.12) translateX('+(-sign*5)+'%)',opacity:.15},{transform:'scale(1)',opacity:1}],420);
    move(q('.tripItems'),[{transform:'translateX('+(-sign*45)+'px)',opacity:.15},{transform:'none',opacity:1}],310);
  }
  list('.tripTab').forEach((b,i)=>b.onclick=()=>turn(i));q('.tripNext').onclick=q('.tripPhoto').onclick=()=>turn(page+1);q('.tripBack').onclick=()=>turn(page-1);
  list('.tripMonth').forEach((b,j)=>b.onclick=()=>{api.used();m+=j?1:-1;month()});q('.tripToday').onclick=()=>{api.used();m=0;month()};
  wheel(q('.tripDiary'),d=>turn(page+d));month();turn(0,true);
}
