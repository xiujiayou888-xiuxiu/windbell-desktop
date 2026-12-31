(()=>{
 const {kit,register}=Tide;
 const {seq,time,app,grid,btn,tool,tabs,pager,svg,dots,save,read}=kit;
 const {timer,durations,ring}=TideTools;
 const {noteBox,notes}=TideStation;
 register(49,()=>{
   const brush=svg(238,238,'<path d="M120 10C61 8 11 53 9 116C7 168 40 214 98 227C154 238 219 194 225 135C231 80 209 39 165 20C203 46 224 86 216 137C205 197 153 226 102 218C47 207 19 163 25 107C32 53 80 20 128 18Z" fill="currentColor" stroke="none"/><path d="M120 6C47 1-5 66 10 148M219 74C252 169 164 239 108 227" stroke-width="1.1"/>');
   return '<div class="t49-bamboo"><header>'+btn('timer',brush+'<b data-counter></b><span data-timer-icon></span>','开始计时','t49-ink')+
    '<div class="t49-meta">'+durations([25,15,5])+tool('resetTime','reset','重置计时',18)+'</div></header>'+
    '<div class="t49-scroll">'+seq(i=>'<div><i></i>'+app(i)+app(i+4)+'<i></i></div>',4)+'</div>'+pager()+'</div>';
 },c=>timer(c,[25,15,5]));
 register(50,()=>{
   const map=svg(520,520,seq(i=>'<circle cx="260" cy="260" r="'+(67+i*55)+'" stroke-dasharray="'+(i===3?'none':'3 5')+'" opacity="'+(i===3?.61:.46)+'"/>',4)+'<path d="M260 11V509M11 260H509M92 92 428 428M92 428 428 92" opacity=".34"/>','t50-chart');
   const points=[[-46,-181],[101,-156],[180,-58],[170,79],[56,175],[-79,156],[-179,56],[-169,-82]];
   const light=svg(50,58,'<path d="M5 54H45M16 24 11 54H39L34 24ZM13 22H37M17 22V12H33V22M13 12 25 4 37 12ZM12 33 34 26M12 45 36 37" stroke-width="3" stroke-linejoin="round"/><circle cx="25" cy="17" r="3" fill="currentColor"/>');
   return '<div class="t50-bridge"><div class="t50-map">'+map+ring(245,251,'t50-ring')+'<i class="t50-sector"></i>'+
    points.map(([x,y],i)=>app(i,'left:'+(216+x)+'px;top:'+(216+y)+'px;')).join('')+btn('next',light+'<span data-cat></span>','灯塔切换下一组','t50-light')+'</div>'+
    '<div class="t50-codes">'+tabs()+'</div></div>';
 },c=>{
   const area=c.q('.t50-map'),beam=c.q('.t50-sector');
   let sweep;
   c.on(area,'pointermove',e=>{
      const b=area.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
      if(Math.hypot(x,y)<b.width*.085)return;
      const a=Math.atan2(y,x)+Math.PI/2;
      sweep=beam.getAnimations().find(a=>a.animationName==='t50-search');
      if(sweep){sweep.pause();sweep.currentTime=(a/(2*Math.PI)+1)%1*12000}
      else beam.style.transform='rotate('+a+'rad)';
      area.classList.add('tracking');
   });
   c.on(area,'pointerleave',()=>{area.classList.remove('tracking');sweep?.play()});
 });
 const cities=[['雷克雅未克','Atlantic/Reykjavik'],['东京','Asia/Tokyo'],['伦敦','Europe/London'],['纽约','America/New_York'],['巴黎','Europe/Paris'],['悉尼','Australia/Sydney'],['上海','Asia/Shanghai']];
 register(51,()=>{
   const earth=svg(24,24,'<g stroke-width="1.6"><circle cx="12" cy="12" r="9.4"/><ellipse cx="12" cy="12" rx="4.3" ry="9.4"/><path d="M3 9H21M3 15H21"/></g>');
   return '<div class="t51-globe"><div class="t51-local">'+time()+'<span>'+time('dayline')+'</span></div>'+
    btn('zone','<span>'+earth+'<b data-city></b>'+I('right',19)+'</span><strong data-zone-time></strong><small data-zone-date></small>','切换城市','t51-zone')+'</div>'+
    '<div class="t51-sled"><aside>'+tool('back','left','上一组')+'<b data-cat></b>'+tool('next','right','下一组')+'</aside>'+grid('td-nolabel')+
    '<div class="t51-keys">'+tool('widgets','four','小组件')+tool('apps','grid9','全部应用')+'</div></div>';
 },c=>{
    let index=read('world',0);if(!Number.isInteger(index)||!cities[index])index=0;
    let fmt;
    function draw(t){
       const v=Object.fromEntries(fmt.formatToParts(t).map(p=>[p.type,p.value]));
       c.q('[data-zone-time]').textContent=v.hour+':'+v.minute;
       c.q('[data-zone-date]').textContent=v.month+' 月 '+v.day+' 日　'+v.weekday;
    }
    function choose(){
       const [name,tz]=cities[index];
       c.q('[data-city]').textContent=name;
       fmt=new Intl.DateTimeFormat('zh-CN',{timeZone:tz,hour:'2-digit',minute:'2-digit',month:'2-digit',day:'2-digit',weekday:'short',hourCycle:'h23'});
       draw(c.now());
    }
    c.custom.zone=()=>{index=(index+1)%cities.length;save('world',index);choose()};
    choose();c.each(draw);
 });
 register(52,()=>{
    const leaf=svg(55,55,'<path d="M28 51V21M28 41C18 41 7 30 6 19Q19 21 23 26Q19 15 28 3Q36 14 33 26Q40 19 50 18Q47 35 28 41Z" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 25 28 37 41 25" stroke-width="2.1"/>');
    return '<div class="t52-stack"><div class="t52-letter td-foldable"><header>'+time()+'<b>'+time('dayline')+'</b></header>'+grid()+tabs()+'</div>'+
     '<div class="t52-envelope"><i></i>'+btn('fold',leaf,'收放信封里的应用','t52-wax')+
      btn('letter',I('mail',22)+'<b>写封信</b>','写给自己','t52-write')+tool('docs','folder','最近文档')+'</div>'+noteBox(52,210,'给未来的自己留几句话')+'</div>';
 },c=>{
    const data=notes(c,()=>52,close),title=c.q('.t52-write b');
    function close(){data.box.hidden=true;title.textContent=data.area.value?'读来信':'写封信';c.q('.t52-write').setAttribute('aria-expanded','false')}
    c.custom.dismiss=()=>{if(data.box.hidden)return false;close();return true};
    c.custom.letter=()=>{if(!data.box.hidden){close();return}data.box.hidden=false;c.q('.t52-write').setAttribute('aria-expanded','true');title.textContent='收起信';data.area.focus()};
    close();
 });
 register(53,()=>{
   const orbit=svg(1010,710,'<ellipse cx="505" cy="355" rx="451" ry="288" stroke-width="1.2"/><ellipse cx="505" cy="355" rx="462" ry="299" stroke-dasharray="1 12" stroke-width="2" opacity=".79"/>','t53-ring');
   return '<div class="t53-binary"><header>'+time()+'<small>'+time('dayline')+'</small></header>'+pager()+dots()+'</div>'+
     '<div class="t53-system" data-drag>'+orbit+seq(i=>app(i,'','<i></i>'))+'</div>';
 },c=>{
    const obj=c.q('.t53-system'),ions=c.all('.t53-system .td-app');
    let angle=Number(read('orbit',0))||0,last=0;
    function orbit(){
      ions.forEach((ion,i)=>{
        let t=Math.PI*i/4+angle+.158;
        let X=451*Math.cos(t),Y=288*Math.sin(t);
        let a=-.226;
        ion.style.transform='translate3d('+(X*Math.cos(a)-Y*Math.sin(a))+'px,'+(X*Math.sin(a)+Y*Math.cos(a))+'px,0)';
      });
    }
    function bearing(evt){
      const o=obj.getBoundingClientRect();const x=evt.clientX-o.x-o.width/2,y=evt.clientY-o.y-o.height/2;
      return Math.atan2((x*Math.sin(.226)+y*Math.cos(.226))*451,(x*Math.cos(.226)-y*Math.sin(.226))*288);
    }
    c.drag(obj,(d,e)=>{last=bearing(e)},(d,e)=>{
      const next=bearing(e);angle+=Math.atan2(Math.sin(next-last),Math.cos(next-last));last=next;orbit();
    },()=>{save('orbit',angle%(Math.PI*2))});
    orbit();
 });
 const glass=[['极光紫','#9980fe'],['珊瑚红','#f27ca5'],['湖水蓝','#4ebbc9'],['蜜橙','#ffa34b']];
 register(54,()=>{
    return '<div class="t54-prism"><header>'+time()+'<div class="t54-swatches">'+glass.map(([name,color],i)=>btn('swatch','<i></i>',name,'','data-color="'+i+'" style="--tint:'+color+'"')).join('')+'</div></header>'+
      '<div class="t54-panels">'+seq(i=>'<div style="--order:'+i+'">'+app(i)+app(i+4)+'</div>',4)+btn('next',I('right',24),'翻开下一页','t54-tab')+'</div>'+tabs()+'</div>';
 },c=>{
   const {q,all,main,custom,watch}=c;
   function tint(ix){if(!glass[ix])ix=0;main.style.setProperty('--tint',glass[ix][1]);all('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.color==ix))}
   custom.swatch=b=>{let n=+b.dataset.color;tint(n);save('prism',n)};
   tint(read('prism',0));
   watch((g,d)=>{
    if(!d||c.preview||c.api.reduced())return;
    all('.t54-panels>div').forEach((wall,i)=>wall.animate([{transform:'rotateY('+(d>0?77:-77)+'deg)'},{transform:'rotateY('+(i%2?11:-11)+'deg)'}],{duration:420,delay:54*i,easing:'cubic-bezier(.17,.88,.14,1)'}));
   });
 });
})();
