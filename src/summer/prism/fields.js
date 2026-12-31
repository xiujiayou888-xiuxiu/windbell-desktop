(()=>{
const {register,groups,read,save,pad,seq,svg,time,app,btn,tabs,pager,tool,dots,grid,coord,dial,dayKey,find,clockFields,groupKeys,rail,roll,clamp,fx,onExit,textAt,wait,inside,stamp,clock,marks,vector,tipKey,point,escapeHtml}=Prism;

// 61. Fly the active group along a taut reel.
const kite=svg(42,51,`<path fill="#e45139" stroke="#ffe49b" stroke-width="2" d="m4 18 15-15 19 10-11 24z"/><path fill="#ffc342" stroke="none" d="m19 4 3 11L6 17zm4 12 4 18 10-20Z"/><path stroke="#fff9c9" d="m19 4 8 33M5 18l32-5"/><path stroke="#e1532d" stroke-width="2" d="M27 36q4 3-2 6t3 7"/>`);
const wing=vector(118,34,'<path d="M1 22q49 0 58-8c13-13-3-18-11-8m20 9q25-1 47-11M30 30q33-8 61-6" stroke-width="2.5"/>');
register(61,()=>`
 <div class="p61-time">${time()}<div>${time('dayline')}${wing}</div></div>
 <article class="p61-lawn">
  <nav data-drag class="p61-reel" aria-label="拖动风筝切换应用组">
   ${vector(420,76,'<path d="M0 51 420 11" stroke="#0677b7" stroke-width="2.5"/><path stroke="#30a0c6" stroke-dasharray="1 6" d="M4 57 415 18"/>')}
   <i>${kite}</i>
   ${groups.map((g,i)=>tipKey(i,`<b></b>${g}`,`--j:${i}`)).join('')}
  </nav>
  ${grid()}
 </article>`,c=>rail(c,'.p61-reel',112));
// 62. A pair of lattice shutters meets in the middle.
const lattice=side=>`<div class="p62-leaf ${side}">${svg(184,273,`<g stroke="#f1bc72" stroke-width="2">${seq(i=>`<path d="M${i*36+2} -2v277"/>`,6)}${seq(i=>`<path d="M0 ${i*68+1}h184" />`,5)}${seq(i=>`<path d="M${(i%3)*72+2} ${Math.floor(i/3)*68+1}l36 34-36 34-36-34z"/>`,12)}</g><path d="M8 10h168v250H8Z" stroke-width="3"/>`)}</div>`;
const drop=svg(22,27,'<path d="M11 2Q10 6 4 14a8 8 0 1 0 14 0Q14 8 11 2Z" stroke-width="1.7"/><path d="M7 16q-2 5 3 6" stroke-width="1.7" stroke-linecap="round"/>');
register(62,()=>`
 <article class="p62-porch">
 <header><b>${time()}</b><div>${time('cn')}<em> · </em>${time('week')}</div></header>
 <div class="p62-pane">${grid('td-foldable')}${lattice('lft')}${lattice('rgt')}</div>
 ${btn('fold',`<b></b><i></i><i></i>`,'开合花窗','p62-latch')}
 ${groupKeys('p62-drops',(i,g)=>drop+g)}
 </article>`);


// 63. A single sun is both the timer control and its progress indicator.
const sun=vector(174,127,`${seq(i=>`<path transform="rotate(${i*9-90} 87 92)" d="M87 2v${i%2?5:12}" stroke-width="${i%2?2:3}"/>`,21)}<path d="M9 94h156M32 104h110M57 114h60" stroke-width="2" />`);
register(63,()=>`
 <section class="p63-sky">
  <div class="p63-big">
   ${btn('timer',`<i class="p63-disk"></i>${sun}<span data-timer-icon></span>`,'开始计时','p63-sun')}
   <div><div class="p63-caption"><b>起来走走</b><em>·</em>${time()}</div>
     <div class="p63-digits" data-counter></div>
     <div class="p63-setting">${[20,30,45].map(n=>btn('duration',n+' 分',n+' 分钟','','data-minutes="'+n+'"')).join('')}${tool('resetTime','reset','重新计时',17)}</div>
   </div>
  </div>
 </section>
 <div class="p63-walk"><div class="p63-floor">
   ${pager()}${time('dayline')}${tool('edit','tune','编辑常用应用')}
 </div><div class="p-inline" data-swipe>${seq(i=>app(i))}</div></div>`,c=>{
   const key='sunrise';
   let state=read(key,{}),mins=[20,30,45].includes(state.mins)?state.mins:20;
   let pause=clamp(+state.left||mins*60,0,mins*60);
   function update(){
     const due=PrismBells.get(63),left=due?clamp(Math.ceil((due-Date.now())/1000),0,mins*60):pause;
     const b=c.q('[data-do=timer]'),s=Boolean(due);
     if(b.dataset.running!==String(s)){
       b.dataset.running=s;
       b.title=s?'暂停计时':left===mins*60?'开始计时':'继续计时';
       b.setAttribute('aria-label',b.title);
       c.q('[data-timer-icon]').innerHTML=I(s?'pause':'play',32);
     }
     textAt(c.q('[data-counter]'),clock(left));
     c.main.style.setProperty('--set',1-left/(mins*60));
     c.all('[data-minutes]').forEach(o=>o.setAttribute('aria-pressed',+o.dataset.minutes===mins));
   }
   function store(){save(key,{mins,left:pause});update()}
   c.custom.timer=()=>{
     const due=PrismBells.get(63);
     if(due){pause=Math.max(1,Math.ceil((due-Date.now())/1000));PrismBells.arm(63,0)}
     else {PrismBells.arm(63,Date.now()+pause*1000);pause=mins*60}
     store()
   };
   c.custom.duration=b=>{mins=+b.dataset.minutes;c.custom.resetTime()};
   c.custom.resetTime=()=>{PrismBells.arm(63,0);pause=mins*60;store()};
   c.each(update);
 });
// 64. A small shopping list. Notes are plain text and stay on this device.
const berry=vector(32,35,'<path d="M16 32C10 32 1 19 2 11 3 5 10 5 16 7 22 5 29 5 30 11 31 19 22 32 16 32Z" fill="#d74736" stroke="#963125" stroke-width="1.5"/><path d="M16 10Q4 12 4 4q6-1 10 2-1-4 3-5 3 2 2 5 4-3 9-2-1 6-10 6l1 4Z" fill="#78a948" stroke="#477137" stroke-width="1.6"/><path d="M9 14v2m6 3v2m7-7v2m-3 7v1" stroke="#ffe293" stroke-width="2.6"/>');
register(64,()=>`<div class="p64-box">
 <div class="p64-pad"><header>${berry}<strong>今日小事</strong><span class="p64-tally"></span>${time('md')}</header>
   <div class="p64-list" data-scroll></div>
   <div class="p64-line"><input maxlength="58" aria-label="添加待办" placeholder="记一件小事…">${tool('write','plus','加入清单',22)}</div>
 </div>
 <div class="p64-basket">
 ${groupKeys('p64-tabs')}${grid('td-nolabel')}
 </div></div>`,c=>{
    const key='berries.list';
    let items=read(key,[]);
    if(!Array.isArray(items))items=[];
    const field=c.q('.p64-line input'),list=c.q('.p64-list');
    function show(persist=false){
      if(persist&&!save(key,items))c.api.note('本机存储空间不足');
      const done=items.filter(k=>k.ok).length;
      textAt(c.q('.p64-tally'),items.length?`${done} / ${items.length}`:'');
      list.innerHTML=items.map((v,i)=>`<div data-idx="${i}" class="${v.ok?'crossed':''}">${btn('checkItem',(v.ok?I('tick',20):berry)+'<span>'+escapeHtml(v.name)+'</span>',v.ok?'标记为未完成':'标记为已完成','p64-check')}${tool('forget','close','移除这条待办',17)}</div>`).join('');
    }
    function write(){
      const name=field.value.trim();if(!name){field.focus();return}
      if(items.length>=40){c.api.note('清单里已经有 40 件小事了');return}
      items.push({name,ok:false});field.value='';show(true);list.scrollTop=list.scrollHeight;field.focus();
    }
    c.custom.checkItem=b=>{const it=items[+b.parentNode.dataset.idx];it.ok=!it.ok;show(true)};
    c.custom.forget=b=>{items.splice(+b.parentNode.dataset.idx,1);show(true)};
    c.custom.write=write;
    c.on(field,'keydown',e=>{if(e.isComposing)return;if(e.key==='Enter'){e.preventDefault();write()}if(e.key==='Escape')field.blur()});
    show();
 });


// 65. Sealed launch bays with an elevator on the left.
register(65,()=>`<section class="p65-bays">
  <header>${vector(48,48,'<circle cx="24" cy="24" r="14" stroke-width="1.7"/><ellipse rx="24" ry="6" cx="24" cy="24" transform="rotate(-32 24 24)" stroke-width="2.4"/><circle cx="36" cy="8" r="3" fill="currentColor"/>')}<div>${time('full')}<small>${time('ymd')}</small></div>
   ${tool('apps','grid9','打开应用库',22)}
  </header>
  <div class="p65-mid">
  <section class="p65-lift" data-drag><i></i>
   ${seq(i=>tipKey(i,`<b>${pad(4-i)}</b><small>${groups[i]}</small>`,'--j:'+i),4)}
   <span></span>
  </section>
  <div class="p65-pods" data-swipe="y">${seq(i=>app(i,'',`<i></i>`))}</div>
  </div>
 </section>`,c=>rail(c,'.p65-lift',118,true));


})();

