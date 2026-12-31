(()=>{
const {register,groups,read,save,pad,seq,svg,time,app,btn,tabs,pager,tool,dots,grid,coord,dial,dayKey,find,clockFields,groupKeys,rail,roll,clamp,fx,onExit,textAt,wait,inside,stamp,clock,marks,vector,tipKey,point,escapeHtml}=Prism;

// 71. Highway sign with enamelled route markers.
const highway=vector(89,95,'<path d="M7 13Q18 5 29 9T45 5Q51 12 62 9T82 13Q70 29 82 45 95 71 45 89-6 71 7 45 18 28 7 13Z" stroke-width="5" fill="#ffefba"/><path d="M12 34h64" stroke-width="3"/>');
register(71,()=>`
 <div class="p71-trip">
  <div class="p71-fascia">
   <div class="p71-emblem">${highway}<small>公路</small><b>71</b></div>
   ${time()}${tool('gallery','grid9','浏览主题',29)}
  </div>
  <div class="p71-sign">
   <div data-swipe class="p71-arrows">${seq(i=>app(i,'',`<i>${I(i%2?'right':'left',25)}</i>`))}</div>
   <div class="p71-road" data-drag>
    <i></i>${groupKeys('p71-stops',(i,g)=>`<b></b>${g}`)}
    <span>${vector(57,29,'<path fill="#ffda54" stroke="#511830" stroke-width="2.3" d="M2 22V11l6-1L15 2h19l8 8 12 2v10Z"/><path fill="#4e1928" d="m12 10 5-5h6v5Zm16 0V5h5l5 5ZM7 21a6 6 0 1 1 12 0 6 6 0 1 1-12 0m29 0a6 6 0 1 1 12 0 6 6 0 1 1-12 0"/><path d="M12 21h2m27 0h2" stroke="#ffd070" stroke-width="5"/>')}</span>
   </div>
  </div>
 </div>`,c=>rail(c,'.p71-road',101));
// 72. A lift train; when the cable is pulled, the cars swing on their hangers.
const pine=vector(44,41,'<path d="m2 36 13-21 6 9 7-17 14 29Z" stroke-width="3"/><path d="m11 22 5 2 2-5m6-2 5 2 2-5" stroke-width="2"/>');
const cabins=['#d04433','#f59535','#155f98','#199382','#c22b33','#294c88','#e38826','#147890'];
const base=i=>(125.5+1099*i/7)/1350;
const hanger=vector(64,51,'<path d="M21 3h23c-9 18-16 20-16 30v15h-7V31c0-10 9-15 10-21H21Z" fill="#1c3250" stroke="none"/><g class="p72-clamp"><path d="M5 7h54" stroke="#162740" stroke-width="7"/><circle cx="14" cy="6" r="5" stroke="#182842" stroke-width="2" fill="#96b3ca"/><circle cx="50" cy="6" r="5" stroke="#182842" stroke-width="2" fill="#96b3ca"/></g>');
register(72,()=>`<article class="p72-lift">
  <header>${pine}${time()}<em></em>${time('dayline')}</header>
  <div data-drag class="p72-line">
   ${svg(1350,68,'<path d="M-370-40 0 7Q675 91 1350 7L1720-40" stroke="#192c43" stroke-width="5"/><path d="M-370-42 0 5Q675 89 1350 5L1720-42" stroke="#7695b0" stroke-width="1.4"/>')}
   <div class="p72-seats">${seq(i=>app(i,`--start:${base(i)};--paint:${cabins[i]};`,`<i>${hanger}</i><em></em>`))}</div>
  </div>
  <div class="p72-stop">${tool('back','left','上一组')}${tabs()}${tool('next','right','下一组')}</div>
 </article>`,c=>{
   const seats=c.q('.p72-seats');
   c.watch((g,d)=>{
     if(!d)return;
     const dir=Math.sign(d);
     fx(c,seats,[{'--p72-drift':String(dir*.074),opacity:.56},{'--p72-drift':'0',opacity:1}],407);
     c.all('.p72-seats .td-app').forEach((node,i)=>fx(c,node,[{'--p72-tilt':'0deg'},{'--p72-tilt':dir*7+'deg',offset:.3},{'--p72-tilt':-dir*3+'deg',offset:.65},{'--p72-tilt':'0deg'}],713,'ease-in-out',{delay:i*16}));
   });
   c.drag('.p72-line',null,d=>{
    seats.style.setProperty('--p72-drift',String(clamp(d.dx*.6,-90,90)/1350));
    seats.style.setProperty('--p72-tilt',clamp(-d.dx*.04,-7,7)+'deg');
   },d=>{
    seats.style.removeProperty('--p72-drift');seats.style.removeProperty('--p72-tilt');
    if(Math.abs(d.dx)>43)c.pick(c.group-Math.sign(d.dx),-Math.sign(d.dx));
    else fx(c,seats,[{'--p72-drift':String(clamp(d.dx*.6,-90,90)/1350)},{'--p72-drift':'0'}],285);
   });
 });


// 73. The native host samples CPU and memory only while the instruments are visible.
const throttle=vector(112,380,`${seq(i=>`<path d="M10 ${36+i*6.8}h${i%15===0?18:i%5===0?12:5}" stroke-width="${i%15===0?3:1.2}"/>`,46)}<path d="M37 23v334" stroke-width="9" stroke="#060c12"/><path d="M33 24v330" opacity=".48"/>`);
register(73,()=>`<article class="p73-panel">
 <header><div class="p73-tail">${vector(82,43,'<path fill="currentColor" stroke="none" d="M2 39 30 3h16L18 39Zm24 0L54 3h10L36 39zm18 0L72 3h7L51 39Z"/>')}</div>
 ${time('full')}
 ${['cpu','ram'].map((k,i)=>`<div class="p73-meter" data-k="${k}"><small>${i?'内存':'CPU'}</small><b>—</b><em></em></div>`).join('')}
 ${tool('widgets','tune','本机小组件',23)}
 </header>
 <div class="p73-cab">
  <aside class="p73-power" data-drag>${throttle}${groupKeys('p73-modes',(i,g)=>`<i>${pad(4-i)}</i>${g}`)}
   <b></b></aside>
  <div class="p73-banks" data-swipe="y">${seq(i=>app(i,'',`<i>${pad(i+1)}</i>`))}</div>
 </div>
 </article>`,c=>{
    rail(c,'.p73-power',102,true);
    if(c.preview)return;
    post('stats:on');onExit(c,()=>post('stats:off'));
    c.each(()=>c.all('.p73-meter').forEach(node=>{
      const usage=Number(device[node.dataset.k]);
      textAt(node.querySelector('b'),usage>=0?usage+'%':'—');
      node.style.setProperty('--fill',clamp(usage,0,100)+'%');
    }));
 });
// 74. The pearl-in-shell clasp closes the necklace.
const scallop=vector(94,83,`
 <path d="M41 73Q20 60 7 44-2 31 7 26 6 15 17 15 20 4 31 8 37-2 46 5 54-2 63 8 75 4 78 15 89 15 88 26 99 30 87 44 73 60 52 73L56 79H37Z" stroke-width="2.3" fill="#ffefdd"/>
 ${seq(i=>`<path d="M46 68Q${10+i*11} 30 ${7+i*11.4} ${8+Math.abs(i-3.5)**2*2.2}" opacity=".63" stroke-width="1.7"/>`,8)}
 <circle cx="46" cy="42" r="15" fill="#a3dfed" stroke-width="2.3"/><circle cx="42" cy="37" r="5" fill="white" stroke="none"/>`);
register(74,()=>`
 <section class="p74-lagoon">
 <div class="p74-pearls td-foldable" data-swipe>${seq(i=>app(i,'--height:'+[11,31,44,58,58,44,31,11][i]+'px;'))}</div>
 <div class="p74-lace">
   ${btn('fold',scallop,'收放珍珠串','p74-shell')}
   <div class="p74-thread" data-drag>${svg(435,53,'<path d="M4 14Q218 60 431 14" stroke-width="2"/>')}${groupKeys('p74-points',(i,g)=>`<b></b>${g}`)}<i></i></div>
   <div class="p74-dial">${time()}<small>${time('md')}　${time('shortWeek')}</small></div>
 </div></section>`,c=>rail(c,'.p74-thread',109));
// 75. A local dimmer over the wallpaper only. Native display settings are never touched.
const ring=vector(203,203,`<circle cx="101.5" cy="101.5" r="97" opacity=".33"/>${marks(101.5,101.5,91,72,6,4)}
 <g class="p75-diamond"><path d="m101 0 8 9-8 12-8-12Z" stroke="none" fill="#ffe8bd"/></g>
 <circle cx="101.5" cy="101.5" r="65" fill="#121724" stroke-width=".8"/>
 <path d="M45 133A65 65 0 0 1 145 53A58 58 0 0 0 45 133" fill="#ffe5ba" filter="none"/>`);
register(75,()=>`<div class="p75-veil"></div>
 <section class="p75-gold">
 <div class="p75-gauge">
  ${btn('light',ring+'<strong></strong>','拖动调光，双击还原','p75-eclipse','data-drag')}
  <div class="p75-side">${time()}<div>${time('dayline')}</div><nav>
  ${tool('dim','dash','调暗壁纸')}${btn('natural','原亮度','还原壁纸亮度')}${tool('bright','plus','调亮壁纸')}</nav></div>
 </div>
 <div class="p75-arch">${tabs()}${grid()}</div>
 </section>`,c=>{
    let strength=clamp(Number(read('eclipse.light',100))||100,28,100),base;
    const dial=c.q('.p75-eclipse'),value=dial.querySelector('strong');
    function set(n,write=true){
      strength=clamp(Math.round(n),28,100);
      c.main.style.setProperty('--dim',String(1-strength/100));
      c.main.style.setProperty('--angle',(-140+(strength-28)*280/72)+'deg');
      textAt(value,strength+'%');
      dial.setAttribute('aria-label','壁纸亮度 '+strength+'%　拖动调光，双击还原');
      if(write)save('eclipse.light',strength);
    }
    set(strength,false);
    c.custom.dim=()=>set(strength-8);c.custom.bright=()=>set(strength+8);c.custom.natural=()=>set(100);
    c.custom.light=(b,e)=>{if(e.detail===2)set(100);else if(e.detail===0)set(strength<=28?100:strength-8)};
    c.drag(dial,()=>{base=strength},d=>set(base+(d.dx-d.dy)*.42,false),()=>set(strength));
 });


})();

