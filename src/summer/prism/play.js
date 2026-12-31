(()=>{
const {register,groups,read,save,pad,seq,svg,time,app,btn,tabs,pager,tool,dots,grid,coord,dial,dayKey,find,clockFields,groupKeys,rail,roll,clamp,fx,onExit,textAt,wait,inside,stamp,clock,marks,vector,tipKey,point,escapeHtml}=Prism;

// 86. A cue pull transfers the strike to a run of four coloured balls.
const stripe=['#ebaf30','#1c58c3','#e63221','#6b39b5'];
register(86,()=>`
 <section class="p86-frame">
 <div class="p86-score"><div>${time('hour')}<em></em>${time('minute')}</div>
  <div class="p86-colors">${groups.map((g,i)=>tipKey(i,`<i>${i+1}</i>${g}`,'--color:'+stripe[i])).join('')}</div>
 </div>
 <div class="p86-rack" data-swipe>${seq(i=>app(i,'--rim:'+stripe[i%4],'','td-nolabel'))}</div>
 <div class="p86-shot"><div class="p86-run">
  ${btn('strike','<i></i><em></em>','向左拉球杆，松开击球','p86-cue','data-drag')}
  <i class="p86-white"></i>${seq(i=>`<i class="p86-ball" style="--color:${stripe[i]};left:${373+i*42}px"></i>`,4)}
  <b></b>
 </div></div>
 </section>`,c=>{
   const cue=c.q('.p86-cue'),white=c.q('.p86-white'),balls=c.all('.p86-ball');
   let shooting=false;
   function shoot(power=68){
     if(shooting)return;
     if(c.api.reduced()){c.pick(c.group+1);return}
     shooting=true;
     const force=clamp(power,12,114),strike=190-force*.48;
     cue.style.setProperty('--pull','0px');
     fx(c,cue,[{translate:-force+'px 0'},{translate:'9px 0',offset:.69},{translate:'0 0'}],170,'ease-in-out');
     fx(c,white,[{translate:'0 0'},{translate:'80px 0',offset:.38},{translate:'80px 0',offset:.67},{translate:'0 0'}],strike/.38,'linear',{delay:112});
     fx(c,balls[3],[{translate:'0 0',rotate:'0deg'},{translate:'79px 0',scale:1,rotate:'214deg',offset:.48},{translate:'79px 0',scale:0,opacity:.5,offset:.69},{translate:'0 0',scale:0,opacity:0,offset:.7},{translate:'0 0',scale:1,opacity:1}],448,'linear',{delay:112+strike});
     wait(c,112+strike+185,()=>c.pick(c.group+1));
     wait(c,112+strike+449,()=>{shooting=false});
   }
   c.custom.strike=()=>shoot();
   c.drag(cue,null,d=>{if(!shooting)cue.style.setProperty('--pull',clamp(-d.dx,0,114)+'px')},d=>{
     cue.style.removeProperty('--pull');
     if(d.dx< -9)shoot(-d.dx);
   });
 });
// 87. A three-line note that folds back into a seal.
const crane=vector(137,86,`<path d="M3 27 48 42 69 52 107 16 131 22 109 26 84 69 51 66Z" fill="#c1452f" stroke="#9f3927"/><path d="M71 53 43 16 54 67Z" fill="#f97649" stroke="#b83a22"/><path d="M55 66 79 2 90 46 71 65Z" stroke="#aa3527" fill="#ec522e"/><path d="M55 66 78 3 71 65Z" stroke="#c6432c" fill="#bd321f"/><path d="M55 67 84 54 101 72Z" fill="#f1744d" stroke="none"/>`);
register(87,()=>`
 <section class="p87-study">
  <div class="p87-paper">
   <div class="p87-letter" hidden>
   <header>${time('ymd')}<em></em>${tool('crease','tick','折好便笺')}</header>
   <textarea aria-label="纸鹤便笺" rows="3" maxlength="180" placeholder="写给此刻的自己…"></textarea>
   <span class="p87-count"></span></div>
   ${btn('crease',crane+'<span>写一笺</span>','打开便笺','p87-crane')}
  </div>
  <div class="p87-base">
   <div class="p87-seal">${time('hour')}${time('minute')}<i>${time('shortWeek')}</i></div>
   <div class="p87-cards">${grid()}${groupKeys('p87-ink',(i,g)=>`<i></i>${g}`)}</div>
  </div>
 </section>`,c=>{
   const box=c.q('.p87-letter'),bird=c.q('.p87-crane'),field=box.querySelector('textarea');
   field.value=read('crane.note','');
   function update(write=false){
      let ok=true;if(write)ok=save('crane.note',field.value);
      textAt(c.q('.p87-count'),ok?field.value.length+' / 180':'本机存储空间不足');
      textAt(bird.querySelector('span'),field.value.trim()?'读一笺':'写一笺');
   }
   c.on(field,'input',()=>update(true));update();
   function open(on){
     box.hidden=!on;bird.hidden=on;
     const frame=on?box:bird;fx(c,frame,[{opacity:.15,transform:'perspective(600px) rotateX(-57deg) translateY(25px)'},{opacity:1,transform:'none'}],465);
     (on?field:bird).focus({preventScroll:true});
   }
   c.custom.crease=()=>open(box.hidden);
   c.custom.dismiss=()=>{if(box.hidden)return false;open(false);return true};
 });


// 88. Shortcut keys belong to this keyboard only, and only while its panel is active.
register(88,()=>`
 <article class="p88-board">
  <header>${time()}<span>${time('en')} ${time('day')}</span>${tool('widgets','tune','打开小组件')}</header>
  <div class="p88-shell">
   ${groupKeys('p88-functions',(i,g)=>`<em>F${i+1}</em>${g}`)}
   <div class="p88-keys" data-swipe>${seq(i=>app(i,'',`<kbd>${i+1}</kbd>`))}</div>
   <div class="p88-bottom">${tool('back','left','上一组')}${btn('apps',I('grid9',21)+'全部应用','打开全部应用')}${tool('next','right','下一组')}</div>
  </div>
 </article>`,c=>{
   if(c.preview)return;
   function press(node){
     fx(c,node,[{translate:'0 0'},{translate:'0 9px',offset:.28},{translate:'0 0'}],263);
   }
   c.on(document,'keydown',e=>{
      if(locked||scenery||device.compact||c.main.hidden||c.world.inert||e.defaultPrevented||e.isComposing||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey||e.target.closest?.('input,textarea,[contenteditable=true]'))return;
      const digit=/^[1-8]$/.test(e.key),fn=/^F[1-4]$/.test(e.key);
      if(!digit&&!fn)return;
      e.preventDefault();e.stopPropagation();
      if(e.repeat)return;
      const target=digit?c.q(`.p88-keys [data-slot="${+e.key-1}"]`):c.q(`.p88-functions [data-g="${Number(e.key.slice(1))-1}"]`);
      if(!target||target.hidden)return;press(target);target.click();
   },{capture:true});
   c.watch((g,d)=>{if(d)c.all('.p88-keys .td-app').forEach((node,i)=>fx(c,node,[{translate:'0 0'},{translate:'0 6px',offset:.42},{translate:'0 0'}],330,'ease-out',{delay:i*38}))});
 });
// 89. Rotate the frame and counter-rotate each cabin at its hinge.
const wheel=vector(616,616,`
 <path d="M177 588 308 288 439 588ZM208 588l100-247 100 247" fill="#272147" stroke="#ffd589" stroke-width="4"/>
 <path stroke-width="8" d="M143 588H474" stroke="#8d7def"/>
 <g class="p89-rim">
 ${[119,182,209,222].map((r,i)=>`<circle cx="308" cy="279" r="${r}" stroke-width="${i<2?2:4}" stroke="${i%2?'#ffcbd3':'#92c6ff'}"/>`).join('')}
 ${seq(i=>`<g transform="rotate(${i*22.5} 308 279)"><path d="M308 55 289 95 308 276 327 95Z" stroke="${i%2?'#ae96ff':'#74cefc'}" stroke-width="2" opacity=".78" /><path d="M308 84 350 101 308 133 267 101Z" stroke="#d4bcff" stroke-width="1.6" opacity=".72"/></g>`,16)}
 <circle cx="308" cy="279" r="216" stroke-width="5" stroke-dasharray="1 13.14" stroke="#fff9c1"/></g>`);
register(89,()=>`
 <article class="p89-port">
  ${wheel}
  <div class="p89-rotor" data-drag>
    ${seq(i=>app(i,coord((i-2)*Math.PI/4,219,219,284,284),`<i></i>`))}
    ${btn('next',`<strong>${time()}</strong><span data-cat></span><small>${I('right',20)}</small>`,'转到下一组','p89-hub')}
  </div>
  ${groupKeys('p89-pier')}
 </article>`,c=>{
   roll(c,'.p89-rotor',45,(_,a)=>c.main.style.setProperty('--p89-angle',a+'deg'));
 });


// 90. A departure clock with an explicitly armed one-off alarm.
const train=vector(61,64,`<path d="M10 41V9Q10 2 30 2T51 9V41Q51 50 42 50H19Q10 50 10 41Z" fill="#ffe4ae" stroke="none"/>
 <rect x="14" y="14" width="33" height="16" rx="4" fill="#154468" stroke="none"/>
 <path d="M29 14v16m-9 21-8 10m29-10 8 10m-32-3h28" stroke="#ffe4ae" stroke-width="3.3"/>
 <path d="M25 8h12" stroke="#164265" stroke-width="3.7"/><path d="M20 40h.01m21 0h.01" stroke="#d9492e" stroke-width="7"/>`);
register(90,()=>`<article class="p90-railway">
 <div class="p90-house">
  <header>${train}<div>${time('dayline')}<span>${time('full')}</span></div></header>
  <section class="p90-card"><div><b>到站提醒</b><span>选择时刻</span></div>
   <input type="time" aria-label="提醒时刻" class="p90-at">
   ${btn('alarm','设定','设定到站提醒','p90-arm')}</section>
 </div>
 ${groupKeys('p90-choices',(i,g)=>`<i></i>${g}`)}
 ${grid('p90-cases')}
 </article>`,c=>{
    const field=c.q('.p90-at'),b=c.q('.p90-arm'),when=c.q('.p90-card span');
    let last=-1;
    function dueAt(){
      const [h,m]=field.value.split(':').map(Number);
      if(!Number.isInteger(h)||!Number.isInteger(m))return 0;
      const at=c.now();at.setHours(h,m,0,0);
      if(+at<=Date.now())at.setDate(at.getDate()+1);
      return +at;
    }
    function refresh(){
      const due=PrismBells.get(90);
      if(due!==last){
        if(last<0||due)field.value=clockFields(new Date(due||Date.now()+1800000)).time;
        last=due;field.disabled=!!due;
        b.setAttribute('aria-pressed',String(!!due));b.title=due?'取消到站提醒':'设定到站提醒';b.setAttribute('aria-label',b.title);
        textAt(b,due?'取消':'设定');
      }
      const at=due||dueAt(),sameDay=at&&dayKey(new Date(at))===dayKey(c.now());
      textAt(when,at?(sameDay?'今天':'明天')+(due?' · 已设':' · 待设'):'选择时刻');
    }
    c.custom.alarm=()=>{
       const prev=PrismBells.get(90);
       if(!prev&&!dueAt()){c.api.note('请先选择到站时刻');field.focus();return}
       PrismBells.arm(90,prev?0:dueAt());refresh();
       c.api.note(prev?'到站提醒已取消':'已设定到站提醒，请保持风铃岛桌面运行');
    };
    c.on(field,'input',refresh);
    c.each(refresh);
 });


})();

