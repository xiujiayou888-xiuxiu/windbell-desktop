(()=>{
const {register,groups,read,save,pad,seq,svg,time,app,btn,tabs,pager,tool,dots,grid,coord,dial,dayKey,find,clockFields,groupKeys,rail,roll,clamp,fx,onExit,textAt,wait,inside,stamp,clock,marks,vector,tipKey,point,escapeHtml}=Prism;

// 66. A four-port travel clock, with daylight saving from the system time zone database.
const ports=[['本地',null],['横滨','Asia/Tokyo'],['檀香山','Pacific/Honolulu'],['比雷埃夫斯','Europe/Athens']];
const compass=vector(176,176,`<circle cx="88" cy="88" r="85" stroke-width="1.5"/><circle cx="88" cy="88" r="61" opacity=".35"/>${marks(88,88,79,48,3,6)}
 <g class="p66-arrow"><path d="M88 16 105 88 88 95 71 88Z" stroke="none" fill="#e3532a"/><path d="M88 16V95L71 88Z" fill="#ff9c35" stroke="none"/>
 <path d="M88 160 105 88 88 94 71 88Z" fill="#14538d"/><path d="M88 159V95L71 88Z" fill="#367aba"/><circle cx="88" cy="89" r="9" fill="#fcf2d6" stroke-width="3"/></g>`);
const boat=vector(58,42,'<path d="M5 29h48l-10 8H13Z" fill="currentColor"/><path d="M24 1 9 25h15z" fill="#ea5b1f" stroke="none"/><path d="M29 1v24h20Z" fill="#efad22" stroke="none"/>');
register(66,()=>`<section class="p66-voyage">
 <div class="p66-atlas">
  ${btn('port',compass,'切换港口','p66-compass')}
  <div class="p66-info"><div><strong></strong><small></small></div><time></time>
  <nav>${ports.map(([port],i)=>btn('harbor',port,'查看'+port+'时间','','data-port="'+i+'"')).join('')}</nav></div>
 </div>
 <div class="p66-deck">${boat}${tabs()}${tool('docs','folder','最近打开的文档')}</div>
 <div class="p66-launch p-inline" data-swipe>${seq(i=>app(i))}</div>
 </section>`,c=>{
   let pos=clamp(read('harbor',0)|0,0,3),formatter;
   const tick=t=>{
     const parts=Object.fromEntries(formatter.formatToParts(t).map(p=>[p.type,p.value]));
     textAt(c.q('.p66-info time'),parts.hour+':'+parts.minute);
     textAt(c.q('.p66-info small'),parts.month+' / '+parts.day);
   };
   function pick(i){
     pos=i;const [name,tz]=ports[i];
     formatter=new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',month:'2-digit',day:'2-digit',hourCycle:'h23',...(tz?{timeZone:tz}:{})});
     c.main.style.setProperty('--bearing',[0,47,161,297][i]+'deg');
     textAt(c.q('.p66-info strong'),name+'时间');
     c.all('[data-port]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.port===i));tick(c.now());
   }
   c.custom.harbor=b=>{pick(+b.dataset.port);save('harbor',pos)};
   c.custom.port=()=>{pick((pos+1)%4);save('harbor',pos)};
   pick(pos);c.each(tick);
 });
// 67. Six ten-second breaths. The halo stays in the empty patch of sky.
const moon=vector(70,70,`<path d="M44 6C24 20 38 52 62 44A28 28 0 1 1 44 6Z" fill="currentColor" stroke="none"/><path d="M51 9q0 11-9 11 9 0 9 10 0-10 10-10-10 0-10-11Z" fill="#fff6ca" stroke="none"/>`);
register(67,()=>`
 <div class="p67-pulse"><i></i><i></i><i></i><em></em><div><b>吸气</b><strong>4</strong><span>01 / 06</span></div></div>
 <div class="p67-tide">
  <div class="p67-time">${time()}<b></b>${time('dayline')}</div>
  <div class="p67-wave">${seq(i=>app(i,'--level:'+[0,14,21,16,16,21,14,0][i]+'px;','',i===4?'side':''))}
   ${btn('breathe',moon+'<span>呼吸</span>','一分钟呼吸','p67-moon')}
  </div>
  ${groupKeys('p67-tag',(i,g)=>`<em></em>${g}`)}
 </div>`,c=>{
   const tip=c.q('.p67-moon'),circle=c.q('.p67-pulse');
   let start=0,last=-1;
   function stop(finished){
     start=0;last=-1;
     circle.classList.remove('active','inhale','out');
     tip.setAttribute('aria-pressed','false');tip.title='一分钟呼吸';textAt(tip.querySelector('span'),'呼吸');
     if(finished)c.api.note('六次呼吸已完成');
   }
   function tick(){
     if(!start)return;
     const passed=(Date.now()-start)/1000;if(passed>=60){stop(true);return}
     const t=passed%10,phase=(t<4?0:1);
     if(phase!==last){
       last=phase;circle.classList.toggle('inhale',!phase);circle.classList.toggle('out',!!phase);
       textAt(circle.querySelector('b'),phase?'呼气':'吸气')
     }
     textAt(circle.querySelector('strong'),Math.ceil((t<4?4:10)-t));
     textAt(circle.querySelector('span'),`${pad(1+Math.floor(passed/10))} / 06`);
   }
   c.custom.breathe=()=>{
     if(start){stop(false);return}
     start=Date.now();tip.setAttribute('aria-pressed','true');tip.title='结束练习';
     textAt(tip.querySelector('span'),'结束');circle.classList.add('active');tick();
   };
   c.custom.dismiss=()=>{if(!start)return false;stop(false);return true};
   TideTools.interval(c,tick,200);
 });


// 68. A hand-drawn corgi watches the biscuits and catches one on click.
const corgi=vector(162,140,`
 <g stroke="#673327" stroke-width="4">
 <g class="p68-ear"><path fill="#e68935" d="M23 71Q-5-31 54 27L68 50Z"/><path stroke="none" fill="#f19880" d="M26 59Q8-8 54 42Z"/></g>
 <g class="p68-ear right"><path fill="#e68935" d="M139 71Q167-31 108 27L94 50Z"/><path stroke="none" fill="#f19880" d="M136 59Q154-8 108 42Z"/></g>
 <path d="M81 25Q43 26 24 60Q7 82 17 104Q31 131 81 131T145 104Q155 82 138 60Q119 26 81 25Z" fill="#eb993c"/>
 <path d="M81 28Q75 30 71 55Q68 88 43 87T17 96Q20 127 81 129T145 96Q144 85 119 87T91 55Q87 30 81 28Z" fill="#fff1cf" stroke="none"/>
 <g class="p68-eyes" stroke="none" fill="#48251f"><circle cx="51" cy="73" r="8"/><circle cx="111" cy="73" r="8"/><g fill="white"><circle cx="54" cy="70" r="2.5"/><circle cx="114" cy="70" r="2.5"/></g></g>
 <path fill="#f47777" d="M70 100Q76 130 88 115L93 100Z" stroke-width="3"/>
 <path d="M58 97q8 12 23 0q15 12 23 0M81 98v-7"/>
 <path fill="#48251f" d="M72 86q0-5 9-5t9 5q-9 13-18 0Z"/>
 <path d="M42 55l8-3M112 52l8 3" stroke="#fff3ba" stroke-width="6"/>
 <path d="M35 91h8m76 0h8" stroke="#ffa37c" stroke-width="6"/>
 </g>`);
const paw=vector(36,34,'<g fill="currentColor" stroke="none"><ellipse cx="5" cy="14" rx="4" ry="5.5"/><ellipse cx="13" cy="7" rx="4" ry="6"/><ellipse cx="23" cy="7" rx="4" ry="6"/><ellipse cx="31" cy="14" rx="4" ry="5.5"/><path d="M18 15Q12 15 6 24Q3 34 14 31Q18 30 22 31Q33 34 30 24Q24 15 18 15Z"/></g>');
const bone=vector(60,36,'<path d="M16 9C8-8-4 12 7 18-4 25 9 43 17 27H43C51 43 64 25 53 18 64 12 52-8 44 9Z" fill="#ffcd7c" stroke="#7c3922" stroke-width="3"/>');
register(68,()=>`
 <section class="p68-tin">
  <div class="p68-head"><div class="p68-pup">${corgi}</div>${btn('feed',paw+'<span>小饼干 <b></b></span>','投喂一块饼干','p68-paw')}</div>
  <div class="p68-tray"><header>${time()}<em></em>${time('shortWeek')}</header>
   <div class="p68-shelf" data-swipe="y">${seq(i=>app(i))}</div>
  </div>
  ${tabs()}</section>`,c=>{
    let count=read('biscuit',{day:'',n:0}),busy=false;
    const day=()=>dayKey(c.now()),pup=c.q('.p68-pup'),face=c.q('.p68-pup>svg');
    function sync(){
      if(count.day!==day())count={day:day(),n:0};
      textAt(c.q('.p68-paw b'),count.n||0);
    }
    c.each(sync);
    c.custom.feed=()=>{
      if(busy)return;sync();count.n++;save('biscuit',count);sync();
      if(c.api.reduced()){c.api.note('小狗收到了饼干');return}
      busy=true;
      const treat=document.createElement('i');treat.innerHTML=bone;pup.append(treat);
      fx(c,treat,[{transform:'translate(130px,-16px) rotate(30deg) scale(.75)'},{transform:'translate(54px,-96px) rotate(-140deg)',offset:.44},{transform:'translate(0,0) rotate(-355deg) scale(.6)',offset:.86},{transform:'scale(.1)',opacity:0}],600,'cubic-bezier(.36,.08,.66,.89)');
      fx(c,face,[{translate:'0 0'},{translate:'0 -14px',offset:.45},{translate:'0 1px',offset:.7},{translate:'0 -4px',offset:.8},{translate:'0 0'}],740,'ease-in-out');
      fx(c,c.q('.p68-eyes'),[{scale:'1 1'},{scale:'1 .14'},{scale:'1 1'}],305,'ease-in-out',{delay:394});
      wait(c,630,()=>{treat.remove();busy=false});
    };
    if(!c.preview&&!c.api.reduced())c.on(c.q('.p68-tin'),'pointermove',e=>{
       const [x,y]=inside(e,c.q('.p68-tin'));
       c.q('.p68-eyes').style.translate=`${(x-.21)*5}px ${(y-.32)*4}px`;
    });
 });
// 69. A glass that rises one level per tap, resetting at local midnight.
const glass=vector(108,120,`<g class="p69-fluid"><path fill="#42bba7" stroke="none" d="M0 8 Q20 -2 48 8 T105 8 L110 160H0Z"/><path fill="#8ceadd" d="M0 14 Q22 22 51 12 T114 13 V165H0Z" stroke="none"/><circle cx="42" cy="34" r="5" fill="#e6faf7"/><circle cx="50" cy="25" r="3" fill="#e6faf7"/></g>`);
register(69,()=>`<section class="p69-base">
 <article class="p69-glass">
   ${btn('pour',`<i>${glass}</i>${vector(122,137,'<path d="M8 9h106l-11 107q-2 10-12 10H31q-10 0-12-10Z" stroke-width="4"/><path d="M20 23l5 50M83 114h8" opacity=".7" stroke-width="3"/>')}`,'喝了一杯','p69-cup')}
   <div class="p69-total"><header>今日饮水${time()}</header><div><strong></strong>杯${tool('removeCup','dash','撤销一杯',22)}${tool('pour','plus','增加一杯',22)}</div>
    <div class="p69-level">${seq(i=>'<i></i>',8)}</div>
   </div>
  </article>
  <nav class="p69-tabs">${tabs()}</nav>
  ${grid('p69-pads')}
 </section>`,c=>{
    let data=read('falls.count',{day:'',value:0});
    function show(){
      if(data.day!==dayKey(c.now()))data={day:dayKey(c.now()),value:0};
      textAt(c.q('.p69-total strong'),data.value);
      c.main.style.setProperty('--rise',clamp(data.value/8));
      c.all('.p69-level i').forEach((o,i)=>o.classList.toggle('filled',i<data.value));
      c.q('[data-do=removeCup]').disabled=data.value<=0;
    }
    function add(n){
      show();data.value=clamp(data.value+n,0,99);show();save('falls.count',data);
      fx(c,c.q('.p69-cup'),[{rotate:'0deg'},{rotate:(n>0?-9:9)+'deg'},{rotate:'3deg'},{rotate:'0deg'}],460,'ease-in-out');
    }
    c.custom.pour=()=>add(1);c.custom.removeCup=()=>add(-1);c.each(show)
 });


// 70. The butterfly lands on the active blossom. It never intercepts a click.
const wing=vector(72,60,`<g stroke="#edd095" stroke-width="1.3">
 ${[-1,1].map(s=>`<g transform="translate(36 30) scale(${s} 1)"><g class="p70-wing"><path fill="#347ba3" d="M1 3 Q7-17 31-27Q38-15 25-2 Q38 24 16 24Q5 20 1 3Z"/><path fill="#8ed9e8" d="M3 2Q19-2 30-23M3 2Q20-18 30-23M2 3Q18 5 20 20M2 3Q14-4 25 4"/><path d="M0-2Q2-14 10-16"/></g></g>`).join('')}<path stroke-width="4" d="M36 26v14"/></g>`);
const arc=vector(582,582,`<circle cx="291" cy="291" r="230" stroke-dasharray="3 13"/><circle cx="291" cy="291" r="191" stroke-width="1.2" opacity=".8"/><circle cx="291" cy="291" r="146" opacity=".4"/>${seq(i=>`<g transform="rotate(${i*45+22.5} 291 291)"><path d="M291 122q-26-18 0-58 26 40 0 58Zm0-13V65m0 39q33-18 36-33-18 3-36 33zm0 0q-33-18-36-33 18 3 36 33Z"/><circle cx="291" cy="42" r="2.5" fill="currentColor"/></g>`)}`);
register(70,()=>`<article class="p70-garden">
  ${arc}
  ${seq(i=>app(i,coord(i*Math.PI/4-Math.PI/2,231,231,291,291),'','p-mid'))}
  <nav class="p70-pistil">${groups.map((g,i)=>tipKey(i,`<span>${g}</span>`,`--j:${i}`)).join('')}
    <b>${time()}</b>
  </nav>
  <div class="p70-fly">${wing}</div>
 </article>`,c=>{
    const root=c.q('.p70-garden'),fly=c.q('.p70-fly');
    function land(g){
      const a=g*Math.PI/2-Math.PI/2;
      fly.style.transform=`translate(${Math.cos(a)*139-21}px,${Math.sin(a)*139-9}px) rotate(${g*90-16}deg)`;
    }
    c.watch(land);
    if(c.preview||c.api.reduced())return;
    c.on(root,'pointermove',e=>{
      const [x,y]=inside(e,root);
      fly.style.transform=`translate(${(x-.5)*538-25}px,${(y-.5)*538-47}px) rotate(${(x-.5)*58}deg)`;
    });
    c.on(root,'pointerleave',()=>land(c.group));
 });


})();

