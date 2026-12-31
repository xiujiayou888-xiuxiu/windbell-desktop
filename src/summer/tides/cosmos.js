(()=>{
 const {register,kit}=Tide;
 const {seq,time,app,grid,btn,tool,tabs,dots,pager,svg,pad,read,save,dayKey,dial,groups}=kit;
 const {interval}=TideTools;
 // 55   Plate of luminous sea strings. The media button focuses the real Windows controls.
 register(55,()=>{
    const heights=[41,19,56,30,92,34,12,23,67,40,22,38,53,10,61,98,44,12,49,68,40,31,22,13,10,34,69,32,21,29,65,44,20];
    const harp=svg(720,444,seq(i=>{
       let x=86+(i%4)*149,y=122+Math.sin(i%4*1.98+.6)*34+(i>3?136:0);
       return '<path d="M109 19 Q'+(376+x*.32)+' 23 '+x+' '+y+' Q '+(x-20)+' '+(y+54)+' '+(x+17)+' '+(y+110)+'" stroke-width="'+(i>3?'1.4':'1.1')+'" opacity=".37"/>';
    })+seq(i=>'<path d="M29 '+(116+i*9)+' C182 '+(5+i*10)+' 423 '+(296+i*12)+' 649 '+(137+i*12)+'" stroke-width=".9" opacity=".53"/>',5),'t55-silk');
    return '<div class="t55-strings"><header>'+btn('media',I('music',36),'打开本机音乐控制','t55-sound')+
      '<div class="t55-wave" aria-hidden="true">'+heights.map((h,i)=>'<i style="--h:'+h+'%;--a:'+(-i*.089)+'s"></i>').join('')+'</div>'+time()+'</header>'+
      '<div class="t55-current" data-swipe>'+harp+seq(i=>app(i,'left:'+(38+(i%4)*149)+'px;top:'+(74+Math.sin(i%4*1.98+.6)*34+(i>3?136:0))+'px;','<i></i>'))+'</div>'+pager()+dots()+'</div>';
 });
 // 56   Fractured leaf rims and radial veins, with flower petals at the waterline.
 const padLeaf=svg(124,115,'<path fill="currentColor" stroke="none" d="M60 55 108 21C129 48 120 81 99 99C74 116 49 116 24 98C1 81 0 53 10 34C28 0 75 -6 102 16Z"/>'+
    '<path d="M56 57 27 20M56 57C37 48 23 49 9 49M56 57C36 66 32 74 20 88M56 57 48 106M56 57 83 102M56 57 113 69M56 57 115 43" stroke="#e1ffc3" stroke-width="1.7" opacity=".39"/>'+
    '<circle cx="30" cy="38" r="5" fill="#efffdf77" stroke="#fff" stroke-width=".9"/><circle cx="23" cy="48" r="2" fill="#fff"/><path d="M9 42 Q24 -6 88 9" stroke-width="2" stroke="#efffd991" stroke-linecap="round"/>','t56-leaf');
 register(56,()=>{
   const petals=svg(68,68,seq(i=>'<path transform="rotate('+(i*45)+' 34 34)" d="M34 34Q22 17 34 3Q46 17 34 34" stroke="#ffd9d2" fill="#ffb0bf"/>',8)+'<circle cx="34" cy="34" r="8" fill="#ffd770" stroke="#fff6ba"/>');
   return '<div class="t56-pond"><header>'+time()+'<span>'+time('cn')+'<i></i>'+time('shortWeek')+'</span></header><div class="t56-leaves">'+
     seq(i=>app(i,'left:'+(i%4*125+(i>3?54:0))+'px;top:'+(i>3?117:0)+'px;margin-top:'+Math.floor(16*Math.sin(i*1.73))+'px;--turn:'+[-37,31,95,65,157,42,-68,11][i]+'deg;',padLeaf))+
     '</div><div class="t56-group">'+btn('next',petals+'<span data-cat></span><i></i><i></i><i></i>','漾起水纹，切换下一组','t56-bloom')+'</div></div>';
 },c=>c.watch((g,d)=>{
   if(!d||c.api.reduced()||c.preview)return;
   c.all('.t56-bloom i').forEach((r,i)=>r.animate([{scale:'.72',opacity:1},{scale:'1.91',opacity:0}],{duration:1150,delay:122*i,easing:'ease-out'}));
 }));
 // 57   Four primary geometric shapes act as group selectors.
 register(57,()=>{
   return '<div class="t57-atlas"><div class="t57-block">'+
     btn('clock',dial(119)+'<strong>'+time()+'</strong>','切换表盘和数字','t57-clock')+
     '<aside><div class="t57-almanac"><b>'+time('day')+'</b><span>'+time('monthEn')+'<br>'+time('shortWeek')+'</span></div>'+
     '<div class="t57-shapes">'+seq(i=>'<button data-g="'+i+'" title="'+groups[i]+'"><i></i><b>'+groups[i]+'</b></button>',4)+'</div></aside></div>'+
     grid('t57-sun')+'</div>';
 },c=>TideStation.changeClock(c,'bauhaus'));
 // 58   Separate ignition decks keep the horizon and the tail lights unobstructed.
 register(58,()=>{
   const paddle=(k,d)=>btn(k,svg(48,27,'<path d="M42 3 28 13.5 42 24M22 3 8 13.5 22 24" stroke-width="5"/>'),d);
   const dash=svg(385,57,seq(i=>'<path transform="translate('+(7+i*11.6)+',0)" d="M0 49 L5 '+(7+Math.round(34*Math.sin(i*Math.PI/32)))+'" stroke-width="'+(i%4?1.75:4)+'"/>',33));
   return '<div class="t58-hud">'+time()+'<small>'+time('seconds')+'</small>'+dash+'<div class="t58-gears">'+paddle('back','上一组')+'<b data-cat></b>'+paddle('next','下一组')+'</div></div>'+
    seq(side=>'<div class="t58-cockpit half'+side+'" data-swipe><header>'+seq(i=>'<i></i>',11)+'</header>'+seq(i=>app(i+side*4),4)+'</div>',2);
 });
 // 59   An actual stopwatch. Only one scene owns the fast tick. The record lives on this machine.
 const duration=t=>pad(Math.floor(t/60000))+':'+pad(Math.floor(t/1000)%60)+'.'+Math.floor(t/100)%10;
 register(59,()=>{
    const filigree=svg(374,374,seq(i=>'<g transform="rotate('+(90*i)+' 187 187)"><path d="M50 76L76 50 141 16 187 10 233 16 298 50 324 76" stroke-width="1.4"/><path d="M171 14L187 2 203 14 187 22Z" fill="currentColor" stroke="none"/></g>',4)+
       '<circle cx="187" cy="187" r="155" stroke-width=".9"/><circle cx="187" cy="187" r="163" stroke-width=".8" opacity=".56"/>','t59-flower');
    return '<div class="t59-vault"><div class="t59-clock">'+filigree+btn('chrono',dial(151)+'<span class="t59-elapsed"></span>','切换时钟与秒表','t59-face')+
     '<div class="t59-info">'+time('dayline')+I('right',18)+'</div><div class="t59-switch" hidden>'+btn('stopwatch','','开始计时')+btn('split','计次','记录当前时间')+tool('zero','reset','秒表清零')+'</div>'+
     '<div class="t59-laps" data-scroll hidden></div></div><div class="t59-chain">'+grid('td-nolabel',i=>app(i,'','<i></i>'))+pager()+'</div></div>';
 },c=>{
   const {q,custom,main,preview}=c;
   let state=read('stopwatch',{}),base=Math.max(0,Number(state?.base)||0),started=Number(state?.started)||0,mode=!!state?.mode;
   let laps=Array.isArray(state?.laps)?state.laps.filter(Number.isFinite).slice(-9):[],count=Math.max(laps.length,Math.floor(Number(state?.count)||0));
   const face=q('.t59-face'),panel=q('.t59-switch'),button=q('[data-do=stopwatch]'),log=q('.t59-laps'),elapsed=q('.t59-elapsed');
   const value=()=>base+(started?Math.max(0,Date.now()-started):0);
   const persist=()=>{if(!preview)save('stopwatch',{base,started,laps,mode,count})};
   const update=()=>{if(mode)elapsed.textContent=duration(value())};
   function show(){
      panel.hidden=!mode;q('.t59-info').hidden=mode;main.classList.toggle('t59-race',mode);
      face.title=mode?'切换到钟表':'切换到秒表';
      button.textContent=button.title=started?'暂停':base?'继续':'开始';button.setAttribute('aria-label',button.title);
      q('[data-do=split]').disabled=!started;
      log.hidden=!mode||!laps.length;
      log.innerHTML=laps.slice().reverse().map((t,i)=>'<span><b>'+pad(count-i)+'</b>'+duration(t)+'</span>').join('');
      update();
   }
   custom.chrono=()=>{mode=!mode;persist();show()};
   custom.stopwatch=()=>{if(started){base=value();started=0}else started=Date.now();persist();show()};
   custom.zero=()=>{base=started=count=0;laps=[];persist();show()};
   custom.split=()=>{if(!started)return;laps.push(value());if(laps.length>9)laps.shift();count++;persist();show()};
   show();
   interval(c,()=>{if(mode&&started&&!c.main.hidden&&!document.hidden&&!device.compact)update()},84);
 });
 // 60   A windmill that turns by a quarter for each group, flowers grown by watering.
 register(60,()=>{
    const mill=svg(137,137,'<g stroke="#943b1f" stroke-linejoin="round">'+seq(i=>'<g transform="rotate('+(90*i)+' 68 68)"><path d="M68 68V6H88L96 38Z" stroke-width="4" fill="'+(i%2?'#ffaf26':'#ec4936')+'"/><path d="M71 15H88M71 25H90M71 35H94" stroke="#fff8da" stroke-width="5"/></g>',4)+'<circle cx="68" cy="68" r="12" fill="#ffcd60" stroke-width="4"/><circle cx="68" cy="68" r="4" fill="#fff9c9"/></g>','t60-blades');
    const bloom=svg(37,58,'<path d="M18 55V24M17 48Q2 46 4 35Q18 35 17 48M18 41Q33 37 32 31Q23 27 18 41" stroke="#40821e" fill="#8fc64b" stroke-width="3" stroke-linecap="round"/>'+
      seq(i=>'<ellipse transform="rotate('+(i*72)+' 18 18)" cx="18" cy="10" rx="6" ry="9" stroke-width="1.25" stroke="#ca631d" fill="currentColor"/>',5)+'<circle cx="18" cy="18" r="6.2" fill="#ffdb36" stroke="#f28d19"/>','t60-daisy');
    const drop=svg(24,30,'<path d="M12 2 Q22 15 22 20A10 10 0 0 1 2 20Q2 15 12 2Z" stroke="#0c67a5" stroke-width="1.8" fill="#63d6ff"/><path d="M7 17Q4 22 10 24" stroke="white" stroke-width="2.5" stroke-linecap="round"/>');
    return '<div class="t60-garden"><header>'+btn('next','<i></i>'+mill,'点风车换一组应用','t60-wind')+
      '<div class="t60-patch">'+seq(i=>'<span style="--order:'+i+'">'+bloom+'</span>',5)+'</div>'+
      btn('water',drop+'<b>浇水</b>','给花园浇水','t60-water')+'</header>'+
      '<div class="t60-plot"><div class="t60-board"><b data-cat></b>'+dots()+'</div>'+grid()+'</div></div>';
 },c=>{
   const {q,all,main,custom}=c;
   const today='garden.'+dayKey(c.now());
   const get=()=>Math.min(5,Math.max(0,Number(read(today,2))|0));
   let plants=get(),turns=0;
   const flowers=all('.t60-patch>span'),water=q('.t60-water');
   const show=()=>{
     flowers.forEach((flower,i)=>flower.classList.toggle('grown',i<plants));
     water.querySelector('b').textContent=plants<5?'浇水':'播种';
     water.setAttribute('aria-label',water.title=plants<5?'浇水，已开花 '+plants+' / 5':'重新播种');
   };
   c.watch((g,d)=>{turns+=d;main.style.setProperty('--turns',turns)});
   custom.water=()=>{
     plants=plants===5?0:plants+1;save(today,plants);show();
     if(c.api.reduced()||!plants)return;
     const petal=flowers[plants-1];
     petal.animate([{translate:'0 -9px'},{translate:'0 3px'},{translate:'0'}],{duration:563,easing:'ease-out'});
     const drop=water.querySelector('svg');
     for(let i=0;i<4;i++){
       const dot=document.createElement('i');dot.className='t60-rain';water.append(dot);
       const a=drop.getBoundingClientRect(),b=petal.getBoundingClientRect(),s=main.getBoundingClientRect().width/1600;
       const dx=(b.x-a.x)/s+(i-1)*6;
       const fx=dot.animate([{translate:'0 0',opacity:1},{translate:dx*.4+'px -54px',opacity:.9,offset:.36},{translate:dx+'px 11px',opacity:0}],{duration:416,delay:43*i,easing:'ease-out',fill:'backwards'});
       fx.oncancel=fx.onfinish=()=>dot.remove();
     }
   };show();
 });
})();
