(()=>{
const {register,groups,read,save,pad,seq,svg,time,app,btn,tabs,pager,tool,dots,grid,coord,dial,dayKey,find,clockFields,groupKeys,rail,roll,clamp,fx,onExit,textAt,wait,inside,stamp,clock,marks,vector,tipKey,point,escapeHtml}=Prism;

// 76. A punched train ticket with a local calendar, using calendar days rather than elapsed hours.
const locomotive=vector(64,34,`<path fill="currentColor" stroke="none" d="M3 7h34q11 0 24 17 2 4-3 4H3v-5h47l-3-4H3v-3h39l-7-5H3Z"/><path d="M6 32h50" stroke-width="2"/>`);
register(76,()=>`
 <section class="p76-ticket">
   <div class="p76-face">
    <header>${locomotive}<strong>下一站</strong>${time()}${time('week')}</header>
    <div class="p76-route">
     <div class="p76-events"><input aria-label="期待的事" placeholder="想去哪里？" maxlength="16" class="p76-event"><input aria-label="选择日期" type="date" class="p76-on" min="1900-01-01" max="9999-12-31"></div>
     <div class="p76-days"><span></span><strong></strong><em>天</em></div>
    </div>
    <footer><i></i>${time('ymd')}${tool('resetTrip','reset','回到明天')}</footer>
   </div>
   <div class="p76-stub">${groupKeys('p76-tabs',(i,g)=>`<b>${pad(i+1)}</b>${g}`)}${grid()}</div>
 </section>`,c=>{
   let data=read('nextStop',{title:'',date:''}),item=c.q('.p76-event'),field=c.q('.p76-on');
   const tomorrow=()=>dayKey(stamp(c.now(),1)),serial=date=>Date.parse(date+'T00:00:00Z')/86400000;
   field.value=data.date||tomorrow();if(!field.value)field.value=tomorrow();item.value=data.title||'';
   function refresh(){
     if(!field.value||!field.validity.valid)return;
     const days=serial(field.value)-serial(dayKey(c.now()));
     textAt(c.q('.p76-days span'),days===0?'今天':days<0?'已过':'还有');
     textAt(c.q('.p76-days strong'),days?Math.abs(days):'到站');
     c.q('.p76-days em').hidden=days===0;
     c.q('.p76-days').classList.toggle('far',Math.abs(days)>999);
   }
   function apply(){if(field.value&&field.validity.valid){save('nextStop',{title:item.value,date:field.value});refresh()}}
   c.each(refresh);
   c.on(item,'input',apply);c.on(field,'input',apply);
   c.on(field,'blur',()=>{if(!field.value||!field.validity.valid)field.value=read('nextStop',{}).date||tomorrow();refresh()});
   c.on(item,'keydown',e=>{if(!e.isComposing&&(e.key==='Enter'||e.key==='Escape'))item.blur()});
   c.custom.resetTrip=()=>{field.value=tomorrow();apply()};
 });
// 77. Gilded feather vanes rotate around one shared pin. Button labels stay upright.
const flightAngle=i=>(i-3.5)*19;
const feather=vector(119,348,`<path d="M59 343Q58 204 18 125-23 43 59 3q82 40 41 122-40 79-41 218Z" fill="var(--shade)" stroke="#b6823c" stroke-width="2.5"/>
 <path d="M59 343Q66 232 28 136L61 181 41 119 59 140 80 119 57 184 91 136Q54 217 59 343Z" fill="#e1b85a" stroke-width="1.4"/>
 <path d="M59 3v20M31 28Q8 54 21 86M87 28q23 26 10 58M44 108l15 14 15-14" stroke="#ca9950" stroke-width="2.2"/>`);
const jewel=vector(85,85,`<circle cx="42.5" cy="42.5" r="40" fill="#17333d" stroke="#b98039" stroke-width="4"/>${seq(i=>`<path transform="rotate(${i*45} 42.5 42.5)" d="M42 7Q56 17 42 37 28 17 42 7Z" stroke="#ffdf91" stroke-width="1.5" fill="#9b682e"/>`,8)}<circle cx="42.5" cy="42.5" r="10" stroke="#f4d791" stroke-width="3" fill="#31b9bd"/>`);
register(77,()=>`
 <article class="p77-plume">
  <div class="p77-open td-foldable">${seq(i=>`<div class="p77-vane" style="--vane:${flightAngle(i)}deg;--shade:${i%2?'#fff6d8':'#e7f4ed'}"><i>${feather}</i>${app(i)}</div>`)}</div>
  ${btn('fold',jewel,'收放羽扇','p77-jewel')}
  <div class="p77-trim">${groupKeys('p77-braid',(i,g)=>`<i></i>${g}`)}</div>
  <div class="p77-clock">${time('dayline')}<em></em>${time()}</div>
 </article>`,c=>{
    c.watch((g,d)=>{
      if(!d||c.folded)return;
      c.all('.p77-vane').forEach((n,i)=>fx(c,n,[{translate:'0 0'},{translate:'0 -11px',offset:.47},{translate:'0 0'}],390,'ease-in-out',{delay:(d<0?7-i:i)*44}));
    });
 });


// 78. The pommel moves with the pointer and returns under spring tension.
const saber=vector(534,97,`
 <path d="M98 34H489L532 47 493 60H98Z" fill="#e5f5ec" stroke="#578188" stroke-width="1.6"/>
 <path d="M101 44H504L525 47 499 50H103Z" fill="#699194" stroke="none"/>
 <g fill="#092732" stroke="#bbaf83" stroke-width="2"><path d="M128 30h359l36 17-36 17H128Z"/>
 <path d="M486 30v34m13-29v24m-352-28v32m13-32v32"/></g>
 <path d="M188 47H456" stroke="#c1b582" stroke-width="2"/>`);
const grip=vector(182,100,`<path d="M116 34h67v27h-67Z" stroke="none" fill="#cedddd"/><path d="M116 44h67v6h-67Z" stroke="none" fill="#65878d"/>
 <g stroke="#a8a479" stroke-width="2"><path d="M14 36h98v22H14Z" fill="#713030"/>
 ${seq(i=>`<path d="m${24+i*15} 36 8 11-8 11-8-11Z" fill="#1f2228"/>`,6)}
 <path fill="#dab578" d="M98 11q9 15 28 9l-11 22v12l11 22q-19-6-28 9l4-26V34Zm-87 21h10v32H11Z"/></g>`);
const knot=vector(49,140,`<path d="M26 2Q-2 0 12 28T24 69 19 89" stroke="#b1382a" stroke-width="5"/><circle cx="24" cy="69" r="11" stroke="#e9cb85" stroke-width="4" fill="#6f2622"/><path fill="#a92a24" d="M17 82L7 135Q25 140 42 131L31 82Z" stroke="#8a251e"/><path d="M15 84H32" stroke="#dcae66" stroke-width="7"/>`);
register(78,()=>`
 <div class="p78-house">
  <header>${time()}<div>${time('cn')}${time('week')}</div><i></i>
    ${btn('docs',I('folder',25),'最近文档','p78-scroll')}</header>
  <div class="p78-weave" data-swipe>${seq(i=>app(i,'',`<i></i>`))}</div>
  <div class="p78-sword">${saber}${groupKeys('p78-marks',(i,g)=>`<em></em><span>${g}</span>`)}
   ${btn('next',grip+`<i>${knot}</i>`,'拖剑穗或轻点剑柄换组','p78-drag','data-drag')}
  </div>
 </div>`,c=>{
   const handle=c.q('.p78-drag'),tassel=handle.querySelector('i');
   function spring(n){
     handle.style.translate='';tassel.style.rotate='';
     fx(c,handle,[{translate:n+'px 0'},{translate:'7px 0',offset:.53},{translate:'0 0'}],472,'cubic-bezier(.2,.62,.2,1)');
     fx(c,tassel,[{rotate:'-18deg'},{rotate:'21deg',offset:.34},{rotate:'-7deg',offset:.68},{rotate:'0deg'}],841,'ease-in-out');
   }
   c.drag(handle,null,d=>{
      const progress=clamp(-d.dx+d.dy*.26,0,88);
      handle.style.translate=-progress+'px 0';tassel.style.rotate=-(progress*.18)+'deg';
   },d=>{const dist=-d.dx+d.dy*.26;spring(-clamp(dist,0,88));if(Math.abs(dist)>32)c.pick(c.group+Math.sign(dist))});
   c.watch((g,d)=>{if(d&&handle.getAnimations().length===0)spring(-32)});
 });
// 79. The controller belongs to the active Windows media session.
const mediaBtn=(op,name,d)=>btn('player',`<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="${d}"/></svg>`,name,'p79-'+op,'data-mode="'+op+'"');
const equalizer=seq(i=>`<i style="--bar:${[19,26,45,48,28,54,31,40,19][i]}px;--order:${i}"></i>`,9);
register(79,()=>`
 <article class="p79-home">
  <header><div class="p79-stripe"></div>${time()}<div>${time('dayline')}</div></header>
  <div class="p79-amp">
   <div class="p79-window"><div><strong>橙子电台</strong><span>本机播放器</span></div><aside>${equalizer}</aside></div>
   <div class="p79-remote">
    ${mediaBtn('prev','上一首','M4 4h3v16H4zm15 0v16L8 12Z')}
    ${mediaBtn('play','播放','M7 4v16l13-8Z')}
    ${mediaBtn('next','下一首','M20 4h-3v16h3zM5 4v16l11-8Z')}
    ${tool('media','music','打开音乐小组件',23)}
   </div>
  </div>
  <div class="p79-tray">${tabs()}${grid()}</div>
 </article>`,c=>{
    const actions=c.all('.p79-remote [data-mode]');
    function sync(){
      const state=device.music,enabled=state.status==='ready',playing=enabled&&state.playing;
      const available=!nativeMode||!device.available.length||device.available.includes('11');
      c.q('.p79-window').classList.toggle('playing',!!playing);
      const title=enabled&&state.title?state.title:'橙子电台';
      const desc=enabled?(state.artist||'系统媒体'):!nativeMode?'Windows 媒体遥控':state.status==='loading'?'正在连接播放器…':available?'点播放键打开网易云音乐':'请先打开播放器';
      textAt(c.q('.p79-window strong'),title);textAt(c.q('.p79-window span'),desc);
      c.q('.p79-window').title=title+'　'+desc;
      for(const b of actions){
        const act=b.dataset.mode;
        b.disabled=enabled?!state[act]:act!=='play'||(nativeMode&&(!available||state.status==='loading'));
        if(act==='play'){
          b.title=enabled?(playing?'暂停':'播放'):nativeMode?'打开网易云音乐':'查看音乐控制';
          b.setAttribute('aria-label',b.title);
          b.querySelector('path').setAttribute('d',playing?'M5 4h5v16H5zm9 0h5v16h-5Z':'M7 4v16l13-8Z');
        }
      }
    }
    if(!c.preview){
       post('deck:on');onExit(c,()=>post('deck:off'));c.each(sync)
    }
    sync();
    c.custom.player=b=>{
      if(device.music.status==='ready')post('media:'+b.dataset.mode);
      else if(!nativeMode)c.q('.p79-remote [data-do=media]').click();
      else if(b.dataset.mode==='play')c.api.launch(11,b);
    };
 });


// 80. Seven days of leaves. Only intentional taps update the journal.
const moods=[['开心','#d85222'],['平静','#568252'],['期待','#d89117'],['疲惫','#895c50'],['低落','#5d7997']];
const maple=(fill,w=44)=>svg(w,w,`<path transform="scale(${w/48})" fill="${fill}" stroke="none" d="m25 1 4 11 6-3-3 16 6-7 1 5 8-2-3 9 3 2-14 5 3 5-10-3 1 8h-4l1-8-13 4 3-5-13-6 4-2-3-9 8 2 1-5 7 7-4-16 7 3Z"/><path d="m24 39 1-26m0 21L11 26m14 9 12-9" transform="scale(${w/48})" stroke="#fff2cc" opacity=".77" stroke-width="1.6"/>`);
register(80,()=>`
 <article class="p80-leaves">
  <div class="p80-week">
   <header><span></span><strong></strong>${time()}</header>
   <div class="p80-days"></div>
   <div class="p80-tone">${moods.map(([name,color],i)=>btn('mood',maple(color)+name,'记下「'+name+'」','','data-mood="'+i+'"')).join('')}</div>
  </div>
  <div class="p80-dock">${grid()}${pager()}</div>
 </article>`,c=>{
   let diary=read('maple.week',{}),index=6,base='',picked='';
   function paint(){
     const now=c.now();base=dayKey(now);
     c.q('.p80-days').innerHTML=seq(i=>{
       const date=stamp(now,i-6),m=diary[dayKey(date)];
       const f=clockFields(date);
       return btn('leafDay',`${i===6?'今':f.shortWeek}${moods[m]?maple(moods[m][1],31):'<i></i>'}`,f.dayline,'','data-date="'+i+'" aria-pressed="'+(i===index)+'"');
     },7);
     const t=stamp(now,index-6),part=clockFields(t);picked=dayKey(t);
     const chosen=diary[picked];
     textAt(c.q('.p80-week header span'),index===6?'今天的心情':part.md+' 心情');
     textAt(c.q('.p80-week header strong'),moods[chosen]?.[0]||'');
     c.all('[data-mood]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mood===chosen));
   }
   c.custom.leafDay=b=>{index=Number(b.dataset.date);paint()};
   c.custom.mood=b=>{
     const v=+b.dataset.mood;
     if(diary[picked]===v)delete diary[picked];else diary[picked]=v;
     for(const key of Object.keys(diary))if(key<dayKey(stamp(c.now(),-6)))delete diary[key];
     save('maple.week',diary);paint();
     fx(c,b.querySelector('svg'),[{rotate:'-20deg',scale:.68},{rotate:'13deg',scale:1.13},{rotate:'0deg',scale:1}],530);
   };
   c.each(t=>{if(dayKey(t)!==base){index=6;paint()}});
 });


})();

