const TideStation=(()=>{
 const {register,kit}=Tide;
 const {seq,dial,btn,time,tabs,grid,svg,app,tool,pager,save,read,coord,dots}=kit;
 const {ring}=TideTools;
 function slideFold(c,selector,axis=1){
    const control=typeof selector==='string'?c.q(selector):selector;
    c.drag(control,null,d=>{let v=Math.max(-26,Math.min(36,(axis?d.dx:d.dy)*.16));control.style.translate=axis?v+'px 0':'0 '+v+'px'},d=>{
     control.style.translate='';if(Math.abs(axis?d.dx:d.dy)>16)c.fold((axis?d.dx:d.dy)<0);
    });
 }
 function noteBox(id,limit,place){
   return '<div class="ts-note" data-jot="'+id+'"><textarea maxlength="'+limit+'" autocomplete="off" spellcheck="false" placeholder="'+place+'" aria-label="'+place+'"></textarea><footer><small role="status"></small>'+btn('saveNote',I('tick',16)+' 收好','保存到本机并收起')+'</footer></div>';
 }
 function notes(c,key,callback=()=>{}){
    const {q,on,custom,preview}=c,box=q('.ts-note'),area=q('.ts-note textarea'),hint=q('.ts-note small');
    let value='';
    const limit=area.maxLength;
    function readDay(){
      value=preview?'':read('entry.'+key(),'');
      if(typeof value!=='string')value='';
      area.value=value.slice(0,limit);hint.textContent=value?'已存本机':'仅保存在本机';
    }
    function store(){
      if(preview)return;
      value=area.value;
      const ok=save('entry.'+key(),value);
      hint.textContent=ok?'已存本机　'+value.length+' / '+limit:'保存失败，请检查本机空间';
      return ok;
    }
    readDay();
    if(!preview){on(area,'input',store);custom.saveNote=()=>{if(store()){area.blur();callback()}}}
    return {readDay,area,store,box};
 }
 const changeClock=(c,prefix)=>{
    let digits=!!read(prefix+'.digital',false);
    const update=()=>{c.main.classList.toggle('is-numeral',digits)};
    c.custom.clock=()=>{digits=!digits;save(prefix+'.digital',digits);update()};update();
 };
 // 37 | bound by a jade clasp at the screen edge.
 register(37,()=>{
   const knot=svg(57,115,'<path d="M28 0V41M28 56V94M20 68Q22 92 18 109M36 68Q34 92 38 109" stroke-width="2"/><path stroke-width="3" d="M29 14 46 37 29 61 11 37ZM29 24 38 37 29 50 20 37Z"/><circle cx="29" cy="37" r="4" fill="currentColor"/><path d="M23 106V71H34V106" stroke-width="4"/>');
   return '<div class="t37-hold"><div class="t37-album td-foldable">'+
    '<div class="t37-chapters">'+tabs()+'</div><div class="t37-paper">'+
    '<div class="t37-caption"><b>'+time()+'</b><span>'+time('cn')+'<i></i>'+time('shortWeek')+'</span></div>'+
    grid()+'<div class="t37-foot">'+tool('docs','folder','最近文档')+tool('apps','grid9','全部应用')+tool('widgets','four','小组件')+'</div></div></div>'+
    btn('fold',knot,'拖动玉扣收放书签','t37-clasp','data-drag')+'</div>';
 },c=>slideFold(c,'.t37-clasp'));
 // 38 | the pendulum is a weighted page selector.
 register(38,()=>{
   return '<div class="t38-case"><div class="t38-shell">'+btn('clock',dial(103)+'<span>'+time()+time('week')+'</span>','切换数字和指针','t38-face')+
     '<div class="t38-plank">'+grid()+'</div><div class="t38-strip">'+tabs()+'</div></div>'+
     btn('next','<i></i><b></b>','拨动钟摆换组','t38-bob','data-drag')+'</div>';
 },c=>{
   changeClock(c,'cabin');const pend=c.q('.t38-bob');
   let start=0,angle=0,release;
   c.drag(pend,()=>{start=parseFloat(getComputedStyle(pend).rotate)||0},d=>{
    release?.cancel();release=null;pend.style.animation='none';
    angle=Math.max(-43,Math.min(43,start-d.dx*.45));pend.style.rotate=angle+'deg';
   },d=>{
    if(Math.abs(d.dx)>17)c.pick(c.group+Math.sign(d.dx));
    function home(){pend.style.rotate='';pend.style.animation='';release=null}
    if(c.api.reduced()){home();return}
    // End at the same left extremum as the regular swing, with zero angular speed.
    const direction=angle<0?-1:1,periods=angle<0?1:1.5;
    const samples=Array.from({length:65},(_,i)=>{
      const t=i/64,m=21+(Math.abs(angle)-21)*(1+5*t)*Math.exp(-5*t)*(1-t*t);
      return {rotate:direction*m*Math.cos(Math.PI*2*periods*t)+'deg'};
    });
    pend.style.rotate='-21deg';
    release=pend.animate(samples,{duration:1780*periods,easing:'linear'});
    release.onfinish=home;
   });
 });
 // 39 | interlocking hexagonal launch bays.
 register(39,()=>{
   const points=[[0,0],[126,0],[252,0],[-63,109],[315,109],[0,218],[126,218],[252,218]];
   const frame=svg(124,142,'<path d="M62 3L121 37V105L62 139 3 105V37Z" stroke-width="1.2" stroke="#9debff83" fill="#0a2b42c7"/><path d="M5 61V39L25 27M119 81V103L99 115" stroke-width="3" stroke="currentColor"/><path d="M50 128H74" stroke-width="2"/>');
   return '<div class="t39-base"><header>'+I('net',32)+time()+'<small>'+time('ymd')+'</small></header>'+
    '<div class="t39-hangar">'+points.map(([x,y],i)=>app(i,'left:'+(x+63)+'px;top:'+y+'px;',frame)).join('')+
     btn('next',I('star4',18)+'<span data-cat></span>'+I('right',19),'跃迁到下一组','t39-warp')+'</div>'+
    '<footer>'+dots()+(window.themeShelves?'<button data-inline="apps">＋ 应用</button><button data-inline="new">＋ 分类</button>':tool('apps','grid9','全部应用',21)+tool('widgets','four','小组件',21))+'</footer></div>';
 },c=>{
   c.watch((g,d)=>{if(c.preview||!d||c.api.reduced())return;c.q('.t39-warp').animate([{filter:'brightness(2.8)'},{filter:'brightness(1)'}],{duration:547})});
 });
 // 40 | eight silk lanterns retract behind the beam.
 register(40,()=>{
   const light=svg(92,133,'<path d="M46 99V131M42 117V132M50 117V132" stroke="#ffb559" stroke-width="2"/><rect x="27" y="6" width="38" height="9" rx="3" fill="#fac275" stroke="#7d3515"/><rect x="27" y="97" width="38" height="10" rx="3" fill="#fac275" stroke="#7d3515"/><rect x="2" y="13" width="88" height="87" rx="36" fill="currentColor" stroke="#ffd490" stroke-width="1.4"/><path d="M28 15Q2 58 28 98M64 15Q90 58 64 98M17 21H75M17 92H75" stroke="#ffc768" stroke-width="1" opacity=".59"/><circle cx="46" cy="113" r="4.5" fill="#ffbd5f" stroke="#d57a34"/>');
   const beam=svg(1020,91,'<path d="M11 15Q31 37 105 37H401Q446 36 510 8Q574 36 619 37H915Q989 37 1009 15L977 56H43Z" stroke="#e5a55b" stroke-width="2" fill="#192336"/><path d="M42 48H978M93 60H927M109 67H911" stroke-width="3" stroke="#c47642"/><path d="M0 12Q44 35 95 34H394Q443 34 510 3Q577 34 626 34H925Q976 35 1020 12" stroke="#ffd183" stroke-width="3"/>','t40-beam');
   return '<div class="t40-gate"><div class="t40-festive td-foldable">'+seq(i=>app(i,'--hang:'+([23,48,71,81,81,71,48,23][i])+'px;',light))+'</div>'+
    '<div class="t40-roof">'+beam+tool('back','left','上一组',25,'t40-back')+btn('fold','<span data-cat></span>'+I('down',15),'收放灯牌','t40-plaque')+tool('next','right','下一组',25,'t40-next')+'</div></div>';
 });
 // 41 | a vertical ink inscription, date and seals.
 register(41,()=>{
   let stamp=svg(24,34,'<path d="M2 2H22V32H2Z M11 4V30 M5 11H19 M16 5V16 M6 20H19V26H14 M6 30V16H9" stroke-width="1.8"/>');
   return '<div class="t41-wash"><div class="t41-scripts">'+btn('fold',stamp,'收放应用','t41-seal')+
    '<div class="t41-time">'+time('hour')+'<i></i>'+time('minute')+'</div><div class="t41-day"></div></div>'+
    '<div class="t41-sets td-foldable">'+grid()+tabs()+'</div></div>';
 },c=>{
   const digits=['零','一','二','三','四','五','六','七','八','九','十'];
   const chinese=n=>n<=10?digits[n]:(n<20?'':digits[Math.floor(n/10)])+'十'+(n%10?digits[n%10]:'');
   c.each(d=>{let day=chinese(d.getMonth()+1)+'月'+chinese(d.getDate())+'日';if(c.q('.t41-day').textContent!==day)c.q('.t41-day').textContent=day});
 });
 // 42 | a small local journal anchored to the star chart.
 register(42,()=>{
   const points=[[24,133],[140,61],[254,106],[369,32],[479,81],[450,220],[311,262],[155,224]];
   const chart=svg(593,363,'<path d="M'+points.map(p=>(p[0]+45)+' '+(p[1]+45)).join(' L')+' L69 178 M299 151 356 307" stroke-width="1.55" opacity=".73"/>'+seq(i=>'<circle cx="'+(25+(i*199)%548)+'" cy="'+(30+(i*269)%306)+'" r="'+(i%3+1)+'" fill="currentColor" opacity=".72"/>',20),'t42-stars');
   return '<div class="t42-night"><div class="t42-chart">'+chart+points.map(([x,y],i)=>app(i,'left:'+x+'px;top:'+y+'px;')).join('')+'</div><footer>'+pager()+btn('wish',I('star4',20)+'<b>写个心愿</b>','打开星愿便笺','t42-wish')+'</footer>'+noteBox('wish',128,'把这颗流星送给未来的自己')+'</div>';
 },c=>{
   const {custom,q}=c,mark=q('.t42-wish b');
   function close(){q('.ts-note').hidden=true;mark.textContent=!c.preview&&q('.ts-note textarea').value?'我的心愿':'写个心愿';q('.t42-wish').setAttribute('aria-expanded','false')}
   const data=notes(c,()=>42,close);close();
   custom.wish=()=>{data.box.hidden=!data.box.hidden;if(!data.box.hidden){q('.t42-wish').setAttribute('aria-expanded','true');mark.textContent='收起心愿';data.area.focus()}else close()};
   custom.dismiss=()=>{if(data.box.hidden)return false;close();return true};
 });
 return {notes,changeClock,noteBox,slideFold};
})();
