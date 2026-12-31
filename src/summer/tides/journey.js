const TideTools=(()=>{
 const {register,kit}=Tide;
 const {seq,time,coord,dots,tool,btn,grid,svg,app,pager,tabs,pad,read,save,find,groups}=kit;
 function interval(c,fn,wait){if(c.preview)return;const id=setInterval(fn,wait);c.signal.addEventListener('abort',()=>clearInterval(id),{once:true});return id}
 function timer(ctx,options){
    const {q,on,custom,each,all,meta,api}=ctx;
    const key='timer.'+meta.layout;
    let value=read(key,{}),end=Number(value?.until)||0,minutes=options.includes(value?.minutes)?value.minutes:options[0],left=Math.min(minutes*60,Math.max(0,Number(value?.remaining)||minutes*60));
    function sync(){
      if(end)left=Math.max(0,Math.ceil((end-Date.now())/1000));
      if(!left&&end){end=0;if(!ctx.preview){api.note('休息一下吧，计时已结束');persist()}}
      for(const t of all('[data-counter]'))t.textContent=pad(Math.floor(left/60))+':'+pad(left%60);
      for(const t of all('[data-timer-icon]'))t.innerHTML=I(end?'pause':'play',20);
      let b=q('[data-do=timer]');
      b.setAttribute('aria-label',b.title=end?'暂停计时':left<minutes*60&&left?'继续计时':'开始计时');
      b.classList.toggle('td-running',!!end);
      ctx.main.style.setProperty('--elapsed',(1-left/(minutes*60))*360+'deg');
      all('[data-minutes]').forEach(t=>t.setAttribute('aria-pressed',Number(t.dataset.minutes)===minutes));
    }
    function persist(){save(key,{minutes,until:end,remaining:left})}
    custom.timer=()=>{sync();if(!left)left=minutes*60;end=end?0:Date.now()+left*1000;sync();persist()};
    custom.resetTime=()=>{end=0;left=minutes*60;sync();persist()};
    custom.minutes=b=>{minutes=Number(b.dataset.minutes);custom.resetTime()};
    each(sync);
 }
 const durations=list=>'<div class="td-periods">'+list.map(n=>btn('minutes',n+' 分钟','设置 '+n+' 分钟','','data-minutes="'+n+'"')).join('')+'</div>';
 const slide=(c,element,vert=false,change=()=>{})=>{
   const {q,pick,watch,drag}=c;
   let current;
   const move=e=>{
     const u=q(element).getBoundingClientRect(),a=px({clientX:u.left,clientY:u.top}),b=px({clientX:u.right,clientY:u.bottom});
     const x=vert?(e.y-a.y)/(b.y-a.y):(e.x-a.x)/(b.x-a.x);
     current=Math.max(0,Math.min(3,3*x));pick(Math.round(current));change(current);
   };
   drag(element,null,move,()=>change(c.group));
   watch(change);
 };
 const foldTool=(name='收放应用')=>btn('fold',I('down',22),name,'td-fold');
 const ring=(n,r,c,extra)=>svg(2*r+4,2*r+4,seq(i=>'<g transform="rotate('+360*i/n+' '+(r+2)+' '+(r+2)+')"><path d="M'+(r+2)+' 2v'+(i%5?6:14)+'"/></g>',n)+(extra||''),c);
 // 31 • marine train. Drag the car along a four-station transfer line.
 register(31,()=>{
    const train=svg(52,28,'<path d="M6 5H35Q41 5 46 14L50 19Q51 22 48 22H5Q2 22 2 19V9Q2 5 6 5Z" fill="#fcfcf6" stroke="none"/><path d="M3 15H46L49 19H3Z" fill="#f35849" stroke="none"/><path d="M8 10H14M19 10H24M29 10H37" stroke="#196592" stroke-width="4" stroke-linecap="round"/><path d="M10 23h4M35 23h4M15 4l6-3 4 3" stroke-width="3" stroke="#234a65" stroke-linecap="round"/>');
    return '<div class="t31-cloud">'+time()+'<div>'+time('dayline')+I('star4',15)+'</div></div>'+
    '<div class="t31-terminal"><div class="t31-route"><div class="t31-rail" data-drag><div class="t31-progress"></div>'+
     seq(i=>'<button data-g="'+i+'" title="'+groups[i]+'"><i></i><b>'+groups[i]+'</b></button>',4)+
     btn('next',train,'拖动换站，轻点下一站','t31-train')+'</div>'+tool('apps','grid9','全部应用',22)+'</div>'+
     '<div class="t31-platform">'+grid()+'<div class="t31-right">'+tool('docs','folder','最近文档',22)+tool('media','music','连接播放器',22)+'</div></div></div>';
 },c=>slide(c,'.t31-rail',false,x=>c.q('.t31-rail').style.setProperty('--car',x/3*100+'%')));
 // 32 • pivoting flower with individually drawn stamen and petals.
 register(32,()=>{
  const motif=svg(450,450,seq(i=>'<g transform="rotate('+i*15+' 225 225)"><path d="M225 36Q184 105 225 188Q266 105 225 36Z" opacity=".35"/><path d="M225 4V30" opacity=".82"/><circle cx="225" cy="16" r="'+(i%3?2:4)+'" fill="currentColor"/></g>',24),'t32-bloom');
  const leaf=svg(120,142,'<path d="M60 139C46 110 4 95 4 53Q4 20 43 6Q60 29 77 6Q116 20 116 53C116 95 74 110 60 139Z" fill="currentColor" stroke="none"/>');
  return '<div class="t32-box">'+motif+'<div class="t32-wheel td-foldable">'+seq(i=>app(i,'--a:'+45*i+'deg;','<i>'+leaf+'</i>'))+'</div>'+
   btn('fold',time()+'<span data-cat></span>','绽开或收起花轮','t32-core')+'<div class="t32-controls">'+pager()+tool('widgets','four','小组件')+'</div></div>';
 });
 // 33 • range finding.
 register(33,()=>{
  let echo=svg(362,362,seq(i=>'<circle cx="181" cy="181" r="'+(39+i*43)+'" stroke-dasharray="'+(i%2?'2 3':'0')+'"/>',4)+'<path d="M181 8V354M8 181H354"/>','t33-echo');
  return '<div class="t33-outpost"><div class="t33-sonar">'+echo+'<i></i>'+btn('next',I('net',32),'下一组')+'</div>'+
  '<aside><div class="t33-gauge" data-drag><i></i>'+seq(i=>'<button data-g="'+i+'"><b>0'+(i+1)+'</b>'+groups[i]+'</button>',4)+'</div></aside>'+
  '<div class="t33-cabin"><header>'+time()+'<b>'+time('cn')+'　'+time('shortWeek')+'</b>'+tool('widgets','four','小组件')+'</header>'+grid()+'</div></div>';
 },c=>slide(c,'.t33-gauge',true,x=>c.q('.t33-gauge').style.setProperty('--level',x/3*100+'%')));
 // 34 • the timer persists when the window closes or a different style is in use.
 register(34,()=>{
    const latte=svg(112,104,'<path d="M81 34C120 18 114 75 81 67" stroke-width="9" stroke="#ffefcc"/><circle cx="48" cy="52" r="46" fill="#fffaeb" stroke="#f8daae" stroke-width="2"/><circle cx="48" cy="52" r="37" fill="#a74d22" stroke="#e89552" stroke-width="4"/><path d="M47 78C40 66 18 61 22 42Q25 26 47 42Q70 26 74 42C79 61 54 70 47 78Z" stroke="none" fill="#ffeccc"/><path d="M28 49Q31 58 42 58M66 49Q62 58 52 58M47 33V69" stroke="#ba622e" stroke-width="2" stroke-linecap="round"/>');
    return '<div class="t34-box"><div class="t34-time">'+btn('timer',latte+'<b data-counter></b><span data-timer-icon></span>','开始计时','t34-coffee')+
    tool('resetTime','reset','重置计时')+durations([5,15,25])+'</div><div class="t34-tray"><header>'+tabs()+tool('apps','grid9','全部应用')+'</header>'+grid()+'</div></div>';
 },c=>timer(c,[5,15,25]));
 // 35 • shop sign with a local launcher search.
 register(35,()=>{
  return '<div class="t35-store"><header>'+I('store',30)+time()+'<b>'+time('en')+'　'+time('md')+'</b>'+tool('apps','grid9','全部应用')+'</header>'+
   '<div class="t35-awning"></div><label>'+I('search',21)+'<input spellcheck="false" autocomplete="off" aria-label="搜索本机应用" maxlength="40" placeholder="搜索应用">'+tool('clear','close','清空搜索',18)+'</label>'+
   '<div class="t35-shelf">'+grid()+'</div><div class="t35-results" data-scroll hidden></div>'+tabs()+'</div>';
 },c=>{
   const {q,custom,on,api}=c,field=q('input'),res=q('.t35-results');
   function update(){
     const term=field.value.trim(),ids=find(term);q('.t35-shelf').hidden=!!term;q('.td-tabs').hidden=!!term;
     res.hidden=!term;q('[data-do=clear]').hidden=!field.value;
     res.innerHTML=term?(ids.map(id=>'<button data-target="'+id+'">'+ico(id)+'<b>'+nicks[id]+'</b>'+I('right',17)+'</button>').join('')||'<p>没有找到这个应用<br>试试应用名或拼音</p>'):'';
   }
   function clear(){field.value='';update();field.focus({preventScroll:true})}
   custom.clear=clear;custom.dismiss=()=>{if(!field.value)return false;clear();return true};
   on(field,'input',update);on(field,'keydown',e=>{if(e.key==='Enter'&&!e.isComposing)res.querySelector('button')?.click()});update();
 });
 // 36 • postal stationery, stamp acts as a tactile page turn.
 register(36,()=>{
   const crest=svg(96,87,'<path d="M45 65Q36 51 29 39C4 3 80-7 66 32Q61 46 50 64Z" fill="#ed6444" stroke="#fcf5d1" stroke-width="2"/><path d="M45 63Q19 10 47 10Q75 10 50 63" stroke="#ffe9bd" stroke-width="7"/><path d="M44 65l2 10h5l2-10M42 64h12" stroke="#844d30" stroke-width="2"/><path d="M8 39h18M5 45h25M62 55h27M70 49h24" stroke="#fff" stroke-width="2"/>');
   return '<div class="t36-paper"><header><div class="t36-date"><div>'+time('day')+'<small>'+time('monthEn')+'</small></div><span>'+time()+'　'+time('week')+'</span></div>'+
    '<div class="t36-postmark">'+I('mail',32)+'<em data-cat></em></div>'+btn('postage',crest,'翻到下一页','t36-stamp')+'</header>'+
    '<div class="t36-book">'+grid()+'</div><div class="t36-bottom">'+tool('back','left','上一组')+dots()+tool('next','right','下一组')+'</div></div>';
 },c=>{
   c.custom.postage=()=>c.pick(c.group+1);
   c.watch((g,d)=>{if(!d||c.preview||c.api.reduced())return;
      c.q('.t36-book').animate([{transform:'rotateX('+(d<0?69:-69)+'deg)',opacity:.18},{transform:'rotateX(0)',opacity:1}],{duration:429,easing:'cubic-bezier(.13,.82,.21,1)'})});
 });
 return {slide,timer,durations,interval,ring,foldTool};
})();
