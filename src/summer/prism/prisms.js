(()=>{
const {register,groups,read,save,pad,seq,svg,time,app,btn,tabs,pager,tool,dots,grid,coord,dial,dayKey,find,clockFields,groupKeys,rail,roll,clamp,fx,onExit,textAt,wait,inside,stamp,clock,marks,vector,tipKey,point,escapeHtml}=Prism;

// 81. Basket handles pull against the balloon. Each envelope has a different fabric.
const balloon=vector(103,130,`<g stroke="#7d5443" stroke-width="2">
 <path d="M32 78L42 110H62L73 77M51 86v24"/><rect x="37" y="107" width="30" height="18" rx="4" fill="#d39348"/><path stroke="#8f522f" d="M39 111h25M45 115v8m13-8v8"/>
 <path fill="var(--fabric)" d="M51 2C4 2-9 52 34 88L43 94H61L70 88C111 52 99 2 51 2Z" stroke-opacity=".18"/>
 <path d="M50 3C5 13 24 67 44 91H49Q23 34 50 3ZM53 3C99 17 78 67 60 91H55Q83 34 53 3Z" fill="#fff5d4" stroke="none"/>
 <path d="M34 86Q52 91 69 86L61 95H42Z" fill="#774137" stroke="none"/>
 <path d="M17 27q6-12 17-15" stroke="#fff" stroke-width="3" opacity=".7"/></g>`);
register(81,()=>`
 <article class="p81-clouds">
  <div class="p81-fleet">${groups.map((g,i)=>`<div class="p81-balloon" style="--fabric:${['#ef633a','#2887b6','#edb52e','#31987d'][i]}">
   ${tipKey(i,balloon+`<b>${g}</b>`)}
   ${btn('tug','<i></i>','拉绳升空','p81-tug','data-drag data-no="'+i+'"')}</div>`).join('')}</div>
  <div class="p81-club"><header>${time()}${time('dayline')}</header>${grid('p81-cargo')}</div>
 </article>`,c=>{
    function fly(b){
       const root=b.parentNode,ball=root.querySelector('[data-g] svg'),no=+b.dataset.no;
       c.pick(no);
       fx(c,ball,[{translate:'0 7px',rotate:'2deg'},{translate:'10px -51px',rotate:'-5deg',offset:.34},{translate:'-6px 2px',rotate:'6deg',offset:.75},{translate:'0 0',rotate:'0deg'}],989,'ease-in-out');
    }
    c.custom.tug=fly;
    c.all('.p81-tug').forEach(b=>{
      c.drag(b,null,d=>{
        b.style.setProperty('--pull',clamp(d.dy,-10,38)+'px');
        b.parentNode.style.setProperty('--low',clamp(d.dy*.34,-8,13)+'px');
      },d=>{
        b.style.removeProperty('--pull');b.parentNode.style.removeProperty('--low');
        if(Math.hypot(d.dx,d.dy)>10)fly(b);
      });
    });
 });
// 82. Pixel counter. Text search uses only applications already known to the launcher.
const catLines=['2200000000022','2120000000212','2113333333112','2333333333332','2332322232332','2333332333332','2003333333002','0222222222220'];
const luckyCat=svg(52,32,catLines.map((line,y)=>[...line].map((b,x)=>b==='0'?'':`<rect fill="${['','#ff8176','#332044','#ffcf80'][+b]}" stroke="none" x="${4*x}" y="${4*y}" width="4" height="4"/>`).join('')).join(''));
register(82,()=>`<section class="p82-order">
 <header>${luckyCat}<span>猫咪点单</span><strong>${time()}</strong></header>
 <div class="p82-search">${I('search',23)}<input type="text" aria-label="搜索本机应用" placeholder="想打开什么？" maxlength="45" spellcheck="false" autocomplete="off">${tool('clearTerm','close','清空搜索',18)}</div>
 <div class="p82-static">
   <div class="p82-menu" data-swipe="y">${seq(i=>app(i,'','<i></i>'))}</div>${tabs()}
 </div>
 <div class="p82-results" hidden data-scroll></div>
 </section>`,c=>{
    const query=c.q('.p82-search input'),list=c.q('.p82-results'),usual=c.q('.p82-static');
    let pointer=0;
    function mark(index){
      const rows=[...list.querySelectorAll('[data-target]')];if(!rows.length)return;
      pointer=(index+rows.length)%rows.length;
      rows.forEach((r,i)=>r.classList.toggle('on',i===pointer));
      const active=rows[pointer],top=active.offsetTop;
      if(top<list.scrollTop)list.scrollTop=top;
      else if(top+active.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=top+active.offsetHeight-list.clientHeight;
    }
    function update(){
      const text=query.value.trim();
      usual.hidden=!!text;list.hidden=!text;list.replaceChildren();
      c.q('[data-do=clearTerm]').hidden=!query.value;
      if(!text)return;
      const result=find(text);
      list.innerHTML=result.map(k=>`<button data-target="${k}">${ico(k)}<b>${escapeHtml(nicks[k])}</b>${I('right',20)}</button>`).join('')||'<div>找不到这个应用，试试其他名称</div>';
      list.scrollTop=0;mark(0);
    }
    c.custom.clearTerm=()=>{query.value='';update();query.focus()};
    c.custom.dismiss=()=>{if(query.value){c.custom.clearTerm();return true}if(document.activeElement===query){query.blur();return true}return false};
    c.on(query,'input',update);
    c.on(query,'keydown',e=>{
      if(e.isComposing||!query.value.trim())return;
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();mark(pointer+(e.key==='ArrowDown'?1:-1))}
      if(e.key==='Enter'&&!e.repeat){e.preventDefault();list.querySelector('button.on')?.click()}
    });update();
 });


// 83. The slider is a clean, tactile model of the silver droplet in the scene.
register(83,()=>`
 <section class="p83-fluid">
  <header>${time()}<em></em><div>${time('en')}${time('md')}</div></header>
  <div data-swipe class="p83-bubbles">${seq(i=>app(i,'--r:'+[-8,2,10,-7,7,-9,-1,8][i]+'deg;'))}</div>
  <div class="p83-slider" data-drag>
   <div class="p83-river">${seq(i=>`<i style="--j:${i}"></i>`,4)}<em></em></div>
   ${groupKeys('p83-fields')}
  </div>
 </section>`,c=>{
    const el=c.q('.p83-slider'),blob=c.q('.p83-river em');
    rail(c,el,116);
    c.watch((g,d)=>{
      if(d)fx(c,blob,[{scale:'1 1'},{scale:'1.68 .63',offset:.33},{scale:'.81 1.15',offset:.69},{scale:'1 1'}],538,'ease-in-out');
    });
    if(c.preview||c.api.reduced())return;
    for(const b of c.all('.p83-bubbles .td-app')){
      c.on(b,'pointermove',e=>{
        const [x,y]=inside(e,b);b.style.setProperty('--ripple',`${x*100}% ${y*100}%`);
      });
    }
 });
// 84. A lunar watch, plus four selectable points on its ecliptic.
const orbit=vector(307,307,`<g transform="translate(1.5 1.5)"><circle cx="152" cy="152" r="129" stroke-width="2" stroke-dasharray="3 7"/>${marks(152,152,100,60,5,5)}<circle cx="152" cy="152" r="148" opacity=".32"/><path d="M152 6v16M6 152h16m260 0h16M152 283v15" stroke-width="2"/></g>`);
const lunarDial=new Intl.DateTimeFormat('zh-CN-u-ca-chinese',{day:'numeric',timeZone:undefined});
register(84,()=>`
 <section class="p84-orrery" data-drag>
   <div class="p84-markers">${orbit}${groups.map((g,i)=>tipKey(i,`<i>${g}</i>`,coord(-Math.PI*.5+i*Math.PI*.5,130,130,153.5,153.5))).join('')}</div>
   ${btn('moon',`<div class="p84-phase" hidden><span></span><b></b></div><div class="p84-date">${time()}${time('md')}</div>`,'日期与月相','p84-display')}
 </section>
 <div class="p84-console">${grid('p84-table')}${pager()}</div>`,c=>{
    const phase=c.q('.p84-phase'),calendar=c.q('.p84-date');
    let since='';
    function update(t){
      const d=dayKey(t);if(since===d)return;since=d;
      const day=Number(lunarDial.formatToParts(t).find(p=>p.type==='day')?.value);
      const index=Number.isFinite(day)?Math.round((day-1)*8/29.53)%8:Math.round((t.getTime()/86400000-10962.76)*8/29.53+8*13000)%8;
      const names=['新月','蛾眉月','上弦月','盈凸月','满月','亏凸月','下弦月','残月'];
      textAt(phase.querySelector('b'),names[index]);
      phase.dataset.phase=index;
      c.q('.p84-display').title='月相示意 · '+names[index]+'　点击切换';
    }
    c.custom.moon=()=>{phase.hidden=!phase.hidden;calendar.hidden=!phase.hidden};
    c.each(update);
    roll(c,'.p84-orrery',90,(el,a)=>el.style.setProperty('--orbit',-a+'deg'));
 });


// 85. A pressure-sensitive bubble wand. Bubbles drift up and dissipate.
const starfish=vector(68,67,`<path d="M34 5Q37 1 40 11T50 24H62Q72 25 58 35T51 51 51 61Q49 67 39 56T26 55Q10 68 14 55T18 41Q17 37 6 31T10 22Q24 25 27 18Z" stroke="#fff2c2" stroke-width="1.5" fill="var(--shell)"/><path stroke="#fff0cd" stroke-width="4" d="M34 12v6M15 28l4 1m33 0-3 2m-28 20 3-5m21 3-2-4" stroke-dasharray="1 5"/>`);
const soap=vector(36,36,`<circle cx="15" cy="21" r="12" stroke-width="2"/><path d="M8 21q0-4 5-6" stroke-width="2.5"/><circle cx="27" cy="8" r="5" stroke-width="2"/>`);
register(85,()=>`
 <div class="p85-water" aria-label="按住鼠标划出一串气泡" data-drag>${btn('pourBubbles',soap+'划出气泡','轻点或按住鼠标划出气泡','p85-wand')}</div>
 <div class="p85-shoal" data-swipe>${seq(i=>app(i,`--dip:${[9,-15,-32,-39,-32,-15,8,18][i]}px`))}</div>
 <div class="p85-sand">${groupKeys('p85-stars',(i,g)=>starfish+`<span>${g}</span>`)}</div>
 `,c=>{
    if(c.preview)return;
    const zone=c.q('.p85-water');
    let last=0;
    function blow(x,y,count=1,pressure=.45){
      if(c.api.reduced()){if(count>1)c.api.note('已开启减少动画');return}
      for(let i=0;i<count;i++){
        if(zone.childElementCount>64)return;
        const bubble=document.createElement('i'),d=12+Math.random()*38*(.5+pressure);
        bubble.style.cssText=`left:${x-d/2}px;top:${y-d/2}px;width:${d}px`;
        zone.append(bubble);
        const drift=(Math.random()-.5)*168,lift=210+Math.random()*214;
        const anim=fx(c,bubble,[{transform:'translate(0,0) scale(.2)',opacity:.1},
         {transform:`translate(${drift*.31}px,${-lift*.2}px) scale(1)`,opacity:.95,offset:.22},
         {transform:`translate(${drift*.56-19}px,${-lift*.51}px) scale(1.04,.97)`,opacity:.81,offset:.57},
         {transform:`translate(${drift+9}px,${-lift*.95}px) scale(.98,1.04)`,opacity:.4,offset:.94},
         {transform:`translate(${drift}px,${-lift}px) scale(1.4)`,opacity:0}],1130+Math.random()*800,'ease-out',{delay:35*i,fill:'backwards'});
        if(anim)anim.addEventListener('finish',()=>bubble.remove(),{once:true});else bubble.remove();
      }
    }
    function trail(d,e){
      if(performance.now()-last<26)return;last=performance.now();
      const [u,v]=inside(e,zone);
      blow(u*zone.offsetWidth,v*zone.offsetHeight,1,e.pressure||.45);
    }
    c.drag(zone,trail,trail);
    c.custom.pourBubbles=()=>blow(122,423,14);
    c.watch((g,d)=>{if(d)blow(295+146*g,369,6)});
 });


})();

