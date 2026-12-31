(()=>{
 const {kit,register}=Tide;
 const {seq,time,coord,app,grid,btn,tool,tabs,pager,svg,dots,dayKey,read}=kit;
 const {notes,noteBox,slideFold}=TideStation;
 const {slide}=TideTools;
 register(43,()=>{
    const scale=svg(294,294,seq(i=>{
       const a=-136+i*4;
       return '<path transform="rotate('+a+' 147 147)" d="M147 19V'+(i%4?31:39)+'" stroke-width="'+(i%4?1.5:4)+'" stroke="'+(i>50?'#ff4c38':i>36?'#ffd6a7':'#ffc8b9')+'"/>';
    },69)+'<path d="M58 239A128 128 0 1 1 236 239" stroke-width="2.7" stroke="#f25636"/><path d="M75 224A105 105 0 1 1 219 224" stroke-width="1.75" stroke="#ff6f5b"/><path class="t43-stalk" d="M147 49L139 13H155L147 49" fill="#ff4e35" stroke="#ffc381" stroke-width="1.5"/>');
    const bolt=svg(24,25,'<path d="M14 1 3 14H11L9 24 21 9H13Z" fill="currentColor" stroke="none"/>');
    return '<div class="t43-run"><div class="t43-board">'+btn('next',scale+'<b data-gear></b><span data-cat></span>','拨转表盘或点击换组','t43-met','data-drag')+
    '<div class="t43-status">'+time()+'<div>'+time('md')+'<small>'+time('en')+'</small></div>'+btn('widgets',bolt,'小组件','t43-bolt')+'</div></div><div class="t43-bay">'+grid()+
    '<aside>'+tool('back','up','上一组')+tool('next','down','下一组')+'</aside></div></div>';
 },c=>{
   const meter=c.q('.t43-met');
   function spin(evt){
      const b=meter.getBoundingClientRect();
      let angle=Math.atan2(evt.clientX-b.left-b.width*.5,b.top+b.height*.5-evt.clientY)*180/Math.PI;
      c.pick(Math.max(0,Math.min(3,Math.round((angle+121)/80))));
   }
   c.drag(meter,null,(d,e)=>spin(e));
   c.watch(g=>{c.q('[data-gear]').textContent=g+1;meter.style.setProperty('--rpm',(g*80-121)+'deg')});
 });
 register(44,()=>{
   return '<div class="t44-book"><div class="t44-bound"><div class="t44-mast">'+tool('earlier','left','上一周')+
    '<strong data-month></strong>'+btn('today','今天','回到今天')+tool('later','right','下一周')+'</div><div class="t44-days"></div>'+
    '<div class="t44-memo">'+btn('jot',I('pencil',20)+'<span></span>'+I('down',18),'打开这一天的日记')+noteBox('diary',240,'想记住今天的什么？')+'</div></div>'+
    '<div class="t44-skirt">'+grid()+tabs()+'</div></div>';
 },c=>{
    const {q,custom,now,preview}=c;
    let chosen=now();chosen.setHours(12,0,0,0);
    const data=notes(c,()=>dayKey(chosen),close);
    function close(){data.box.hidden=true;q('[data-do=jot]').setAttribute('aria-expanded','false');draw()}
    function draw(){
      const start=new Date(chosen);
      start.setDate(chosen.getDate()-(chosen.getDay()+6)%7);
      q('[data-month]').textContent=chosen.getFullYear()+' 年 '+(chosen.getMonth()+1)+' 月';
      q('.t44-days').innerHTML=seq(i=>{
        const d=new Date(start);d.setDate(start.getDate()+i);
        const label=dayKey(d),active=label===dayKey(chosen),has=!preview&&read('entry.'+label,'');
        return btn('day','<span>'+'一二三四五六日'[i]+'</span><b>'+d.getDate()+'</b>',label,has?'written':'','aria-pressed="'+active+'" data-date="'+label+'"');
      },7);
      const saved=!!data.area.value;
      q('[data-do=jot] span').textContent=(chosen.getMonth()+1)+' 月 '+chosen.getDate()+' 日　'+(saved?'读日记':'写日记');
    }
    function select(t){chosen=t;data.readDay();draw()}
    custom.day=b=>select(new Date(b.dataset.date+'T12:00:00'));
    const shift=d=>{let t=new Date(chosen);t.setDate(t.getDate()+d);select(t)};
    custom.today=()=>select(now());custom.earlier=()=>shift(-7);custom.later=()=>shift(7);
    custom.jot=()=>{if(data.box.hidden){data.box.hidden=false;q('[data-do=jot]').setAttribute('aria-expanded','true');data.area.focus()}else close()};
    custom.dismiss=()=>{if(data.box.hidden)return false;close();return true};
    close();
 });
 register(45,()=>{
   const prism=svg(128,121,'<path fill="#0c274dd4" stroke="#d9f7ffde" d="M19 5H109L125 22V98L106 116H22L3 97V24Z"/><path fill="#d7ffff4a" d="M3 24 19 5H109L125 22 109 29 29 93 22 116 3 97Z" stroke="none"/><path d="M19 5L29 20H102L109 5M125 23 102 20 109 101 125 98M22 116 29 101H109L106 116M3 97 29 101V20L3 24" stroke="#cff6ff55"/><path d="M3 25 19 5 88 5M124 68V98L106 116H78" stroke="#f5feff" stroke-width="2.5"/>');
   const shard=svg(48,125,'<path d="M43 2 4 63 43 123V82L24 63 43 44Z" fill="#bceaffc7" stroke-width="1.4" stroke="#f1feff"/>');
   return '<div class="t45-station"><header>'+time('time')+'<span>'+time('dayline')+'</span></header><div class="t45-stage">'+
    btn('back',shard,'上一面','t45-side')+'<div class="t45-bays">'+grid('td-nolabel',i=>app(i,'',prism))+'</div>'+btn('next',shard,'下一面','t45-side t45-reverse')+'</div>'+tabs()+'</div>';
 },c=>{
   if(c.preview||c.api.reduced())return;
   const stage=c.q('.t45-bays'),tiles=c.all('.t45-bays .td-app');
   c.on(stage,'pointermove',e=>{
     const r=stage.getBoundingClientRect();stage.style.setProperty('--v',(e.clientX-r.x)/r.width-.5);stage.style.setProperty('--u',.5-(e.clientY-r.y)/r.height);
   });
   c.on(stage,'pointerleave',()=>{stage.style.setProperty('--v',0);stage.style.setProperty('--u',0)});
   c.watch((g,d)=>{
     if(!d)return;
     tiles.forEach((b,i)=>b.animate([{transform:'rotateY('+(d<0?82:-82)+'deg) scale(.84)',filter:'brightness(1.8)'},{transform:'none',filter:'brightness(1)'}],{duration:392,delay:(i%4)*39,easing:'cubic-bezier(.17,.91,.2,1)'}));
   });
 });
 register(46,()=>{
   const ticks=svg(42,432,seq(i=>'<path d="M42 '+(i*9)+'h-'+(i%16===0?38:i%4?9:19)+'" opacity="'+(i%16===0?1:.64)+'" stroke-width="'+(i%4?1:2)+'"/>',49));
   return '<div class="t46-tidal"><div class="t46-shelf">'+seq(i=>app(i,'--dx:'+[-44,14,-14,44,0,36,-54,6][i]+'px;'))+'</div>'+
   '<div class="t46-depth" data-drag>'+ticks+seq(i=>'<button data-g="'+i+'" style="--depth:'+i+'">'+kit.groups[i]+'</button>',4)+
   btn('next','<i></i>','拖动浮标换组','t46-drop')+'</div><div class="t46-marker">'+time()+tool('widgets','four','小组件')+'</div></div>';
 },c=>slide(c,'.t46-depth',true,x=>c.q('.t46-depth').style.setProperty('--float',x/3*100+'%')));
 register(47,()=>{
    let reel=svg(106,106,'<circle cx="53" cy="53" r="48" fill="#f3d3e0" stroke="#faecf0" stroke-width="3"/><circle cx="53" cy="53" r="7" fill="#804968" stroke="none"/>'+seq(i=>'<circle cx="'+(53+28.7*Math.cos(2*Math.PI*i/5))+'" cy="'+(53+28.7*Math.sin(2*Math.PI*i/5))+'" r="12.5" fill="#382635" stroke="#db98b1" stroke-width="2"/>',5),'t47-reel');
    return '<div class="t47-film">'+btn('next',reel,'转一卷胶片','t47-spool')+
     '<div class="t47-roll" data-swipe>'+seq(i=>app(i,'','<i>'+String(i+1).padStart(2,'0')+'</i>'))+'</div>'+
     '<div class="t47-track"><b data-cat></b><div>'+tool('back','left','上一卷')+tool('next','right','下一卷')+'</div></div></div>';
 },c=>{
    let turns=0;c.watch((g,d)=>{if(d)c.q('.t47-reel').style.rotate=(turns+=Math.sign(d)*144)+'deg'});
 });
 register(48,()=>{
   const bell=svg(103,130,'<path d="M51 0V32M51 94V117" stroke="#fce6a8" stroke-width="4"/><circle cx="51" cy="114" r="7" fill="#e89f26" stroke="#fff0a8" stroke-width="2"/><path d="M7 99Q17 91 17 62Q17 31 51 24Q85 31 85 62Q85 91 96 99Z" fill="#5a2817ed" stroke="#fff0a3" stroke-width="2"/><path d="M7 99H96M17 91H85M42 24Q51 8 60 24" stroke="#e9aa4f" stroke-width="4"/><path d="M33 35Q20 47 23 70M75 40Q82 49 79 77" stroke="#e6b776" stroke-width="1.5"/>');
   const tassel=svg(65,192,'<path d="M32 0V48M32 34 54 58 32 85 10 58Z" stroke="#ffdfa4" stroke-width="4"/><circle cx="32" cy="58" r="8" fill="#a33424" stroke="#fff6b1" stroke-width="2"/><path d="M19 96 16 185M26 96 23 184M33 96 32 189M39 96 40 185M45 96 48 184" stroke-width="5" stroke="#a13c24"/><path d="M18 93H47M18 102H47" stroke-width="6" stroke="#f7ba56"/>');
   return '<div class="t48-belfry"><div class="t48-hanging td-foldable">'+seq(i=>'<div style="--l:'+([149,102,179,65][i])+'px;--k:'+i+'"><i></i>'+app(i,'',bell)+app(4+i,'',bell)+'</div>',4)+'</div>'+
    '<div class="t48-options">'+btn('fold',tassel,'上下拖动流苏或点按收放风铃','t48-knot','data-drag')+btn('next','<span data-cat></span>'+I('right',17),'轻点换组','t48-switch')+'</div></div>';
 },c=>slideFold(c,'.t48-knot',0));
})();
