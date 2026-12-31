function mountCoast(root,api){
  const dockIds=['apps','files',12,29,20,8,9,35,11,6,'folder','bin'];
  const groups=[
    ['常用',[12,29,20,9,35,11,8,6,22,40,5,'codex']],
    ['AI 助手',[20,22,5,32,13,25,31,2,16,8]],
    ['影音创作',[9,8,16,33,27,4,42,11,1,44]],
    ['办公协作',[12,6,40,35,10,37,29,32]],
    ['开发与工具',['codex',41,18,28,26,19,14,39,21,24,'folder','files']]
  ];
  if(window.themeShelves)themeShelves.bindRows(groups);
  const known=Object.keys(nicks).filter(id=>/^\d+$/.test(id)).map(Number);
  const all=Array.from(new Set([...groups.flatMap(g=>g[1]),...known,'bin','pc']));
  const aliases={12:'wechat wx weixin',29:'谷歌浏览器 google',20:'gpt openai',9:'剪映专业版 capcut jianying',8:'即梦 jimeng',11:'music netease',35:'笔记',6:'feishu',22:'克劳德',4:'douyin',42:'bilibili',40:'金山办公',28:'github desktop',bin:'垃圾桶',files:'资源管理器'};
  const label=id=>id==='files'?'文件资源管理器':id===9?'剪映专业版':nicks[id];
  const nine='<span class="c-nine">'+['#479af7','#84c53a','#ff9a39','#f6516c','#9e7bfb','#24c3b3','#38b8f8','#ffd652','#6364f4'].map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>';
  const tile=(id,i)=>'<button type="button" class="c-tile" data-app="'+id+'" aria-label="'+label(id)+'" '+(i===0?'aria-haspopup="dialog" aria-expanded="false"':'')+'>'+(i===0?nine:ico(id))+'</button>';
  root.innerHTML=`<time class="c-clock"></time>
    <div class="c-dock" role="group" aria-label="常用应用">
      <div class="c-glass"><i class="c-glint"></i></div>
      <div class="c-cut"></div><div class="c-cut"></div>
      ${dockIds.map(tile).join('')}
      <div class="c-tip" hidden></div>
    </div>
    <section class="c-library" role="dialog" aria-label="应用库" hidden>
      <div class="c-libbox">
        <div class="c-libhead"><h2>应用库</h2>
          <label class="c-search">${I('search',22)}<input type="search" aria-label="搜索应用" placeholder="搜索所有应用" autocomplete="off" spellcheck="false"></label>
          <button type="button" class="c-exit" aria-label="关闭应用库">${I('close',21)}</button>
        </div>
        <div class="c-groups">${groups.map(([name],i)=>'<button type="button" data-group="'+i+'">'+name+'</button>').join('')}</div>
        <div class="c-results"></div>
      </div>
    </section>`;
  const q=s=>root.querySelector(s);
  const dock=q('.c-dock'),lib=q('.c-library'),results=q('.c-results'),search=q('.c-search input'),glass=q('.c-glass'),glint=q('.c-glint'),tip=q('.c-tip'),clock=q('.c-clock');
  const cells=Array.from(dock.querySelectorAll('.c-tile')),cuts=Array.from(dock.querySelectorAll('.c-cut')),tabs=Array.from(lib.querySelectorAll('[data-group]'));
  function time(){
    const d=api.now();
    clock.textContent=(d.getMonth()+1)+'月'+d.getDate()+'日　周'+'日一二三四五六'[d.getDay()]+'　'+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  }
  time();
  const clockTick=setInterval(time,12000);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const size=66,step=82,seams=[2,10],count=cells.length;
  const base=range(count).map(i=>800+(i-(count-1)/2)*step+(i<2?-21:i>=10?21:0));
  const xs=base.slice(),ds=range(count).map(()=>0),xlast=count-1;
  let cursor=800,active=false,touch=null,selected=-1,lastTime=0,raf=0,libraryGroup=0,opened=false,closing=null,consumed=false;
  function request(){if(!raf)raf=requestAnimationFrame(render)}
  // Fix the point under the cursor while spreading the added widths to both sides.
  function render(t){
    raf=0;
    const reduce=api.reduced(),a=reduce?1:1-Math.exp(-clamp(t-lastTime,8,28)/(active?42:60));
    lastTime=t;
    let moving=false,acc=0,k=0;
    const focus=clamp(cursor,base[0],base[xlast]);
    const raw=base.map((x,i)=>{
      const add=active?(reduce?7:53)*Math.exp(-.5*((x-focus)/92)**2):0;
      ds[i]+=(add-ds[i])*a;
      if(Math.abs(ds[i]-add)<.08)ds[i]=add;else moving=true;
      if(x<=focus&&i<xlast)k=i;
      acc+=ds[i];return x+acc-ds[i]/2;
    });
    const u=(focus-base[k])/(base[k+1]-base[k]);
    const offset=(1-u)*raw[k]+u*raw[k+1]-focus;
    let next=-1,nearest=1e5;
    cells.forEach((c,i)=>{
      xs[i]=raw[i]-offset;
      const dist=Math.abs(xs[i]-cursor);
      if(dist<nearest){nearest=dist;next=i}
      const scale=1+ds[i]/size;
      const held=touch&&touch.i===i&&touch.moved;
      const lift=held?touch.lift:0,dx=held?touch.dx:0;
      c.style.transform='translate3d('+(xs[i]-size/2+dx)+'px,'+(-ds[i]*.21-lift)+'px,0) rotate('+(held?dx*.15:0)+'deg) scale('+scale+')';
      c.style.zIndex=held?'30':String(3+Math.round(ds[i]*.3));
      c.style.setProperty('--caustic',clamp(50+(cursor-xs[i])*.53,-40,140)+'%');
      c.style.setProperty('--lit',(ds[i]/53).toFixed(3));
    });
    const left=xs[0]-ds[0]/2-size/2-18,right=xs[xlast]+ds[xlast]/2+size/2+18;
    glass.style.left=left+'px';glass.style.width=(right-left)+'px';
    glint.style.transform='translate3d('+(cursor-left-126)+'px,0,0)';
    glint.style.opacity=active?'1':'0';
    cuts.forEach((c,j)=>{const i=seams[j];c.style.transform='translateX('+((xs[i-1]+xs[i])/2+(ds[i-1]-ds[i])/4)+'px)'});
    selected=(active&&nearest<size/2+ds[next]/2+10)?next:-1;
    if(touch)selected=touch.i;
    tip.hidden=selected<0;
    if(selected>=0){
      const i=selected,held=touch&&touch.moved;
      const text=(held?(touch.ready?'松手打开 · ':'向上拖动 · '):'')+label(dockIds[i]);
      if(tip.textContent!==text)tip.textContent=text;
      tip.classList.toggle('ready',!!(held&&touch.ready));
      tip.style.left=(xs[i]+(held?touch.dx:0))+'px';
      tip.style.bottom=(size+ds[i]*1.21+16+(held?touch.lift:0))+'px';
    }
    if(moving)request();
  }
  function hover(x){active=true;cursor=x;request()}
  function rest(){if(active){active=false;request()}}
  function list(){
    const key=search.value.trim().toLowerCase();
    const ids=key?all.filter(id=>(nicks[id]+' '+(aliases[id]||'')).toLowerCase().includes(key)):groups[libraryGroup][1];
    tabs.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(!key&&libraryGroup===j)));
    results.innerHTML=ids.length?ids.map(id=>'<button type="button" data-id="'+id+'" class="c-result">'+ico(id)+'<span>'+label(id)+'</span></button>').join(''):'<p>未找到应用，试试其他名称</p>';
    results.scrollTop=0;
    results.querySelectorAll('.c-result').forEach((btn,i)=>{
      const id=ids[i];
      btn.onclick=()=>{api.launch(id,btn);close(false)};
      if(!api.reduced()&&!key)btn.animate([{opacity:.2,transform:'translateY(8px) scale(.93)'},{opacity:1,transform:'none'}],{duration:215,easing:'cubic-bezier(.16,1,.3,1)',delay:(i%6)*13+Math.floor(i/6)*23,fill:'backwards'});
    });
  }
  function open(){
    if(opened)return;
    if(closing){closing.cancel();closing=null}
    api.used();opened=true;search.value='';libraryGroup=0;lib.hidden=false;dock.inert=true;
    cells[0].setAttribute('aria-expanded','true');list();
    const x=xs[0],y=925-ds[0]*.65;
    if(!api.reduced()){
      lib.animate([{clipPath:'circle(20px at '+x+'px '+y+'px)'},{clipPath:'circle(1750px at '+x+'px '+y+'px)'}],{duration:430,easing:'cubic-bezier(.24,.75,.18,1)'});
      q('.c-libbox').animate([{transform:'translate('+(x-800)+'px,'+(y-503)+'px) scale(.08)',opacity:0},{transform:'none',opacity:1}],{duration:450,easing:'cubic-bezier(.16,1,.3,1)'});
    }
    rest();search.focus({preventScroll:true});
  }
  function close(focusBack=true){
    if(!opened)return;
    opened=false;dock.inert=false;cells[0].setAttribute('aria-expanded','false');
    if(focusBack)cells[0].focus({preventScroll:true});
    if(api.reduced()){lib.hidden=true;return}
    closing=lib.animate([{opacity:1,clipPath:'circle(1750px at '+base[0]+'px 925px)'},{opacity:0,clipPath:'circle(20px at '+base[0]+'px 925px)'}],{duration:245,easing:'cubic-bezier(.53,0,.37,1)'});
    closing.onfinish=()=>{if(!opened)lib.hidden=true;closing=null};
  }
  function choose(i){
    api.used();if(i===0){open();return}
    const b=cells[i];
    if(!api.reduced())b.firstElementChild.animate([{transform:'scale(.94)'},{transform:'translateY(-19px)',offset:.48},{transform:'none'}],{duration:285,easing:'ease-out'});
    api.launch(dockIds[i],b);rest();
  }
  function moveGesture(x,y){
    touch.lift=clamp(touch.y-y,0,300);
    if(Math.hypot(x-touch.x,y-touch.y)>8)touch.moved=true;
    touch.dx=clamp((x-touch.x)*.6,-60,60);
    touch.ready=touch.lift>=82;
  }
  cells.forEach((b,i)=>{
    b.addEventListener('focus',()=>{if(b.matches(':focus-visible')&&!opened)hover(base[i])});
    b.addEventListener('blur',()=>{if(!touch)rest()});
    b.addEventListener('pointerdown',e=>{
      if(e.button!==0||!e.isPrimary||touch)return;
      const pt=api.point(e);
      consumed=false;touch={i,p:e.pointerId,x:pt.x,y:pt.y,dx:0,lift:0,ready:false,moved:false};
      b.setPointerCapture(e.pointerId);hover(pt.x);api.used();
    });
    b.addEventListener('pointerup',e=>{
      if(!touch||touch.p!==e.pointerId)return;
      const pt=api.point(e);moveGesture(pt.x,pt.y);
      const state=touch;touch=null;
      if(state.moved){
        consumed=true;
        if(state.ready)choose(i);
        else if(!api.reduced())b.firstElementChild.animate([{transform:'translate('+state.dx+'px,'+(-state.lift)+'px)'},{transform:'none'}],{duration:245,easing:'cubic-bezier(.16,1,.3,1)'});
      }
      if(e.pointerType!=='mouse'||state.moved)rest();request();
    });
    b.addEventListener('lostpointercapture',()=>{if(touch&&touch.i===i){touch=null;rest();request()}});
    b.onclick=e=>{if(consumed&&e.detail){consumed=false;return}choose(i)};
  });
  root.addEventListener('pointermove',e=>{
    if(opened||!e.isPrimary)return;
    const {x,y}=api.point(e);
    if(touch){
      if(e.pointerId!==touch.p)return;
      moveGesture(x,y);
      request();return;
    }
    if(e.pointerType!=='mouse'&&e.pointerType!=='pen')return;
    if(dock.contains(e.target)||(x>base[0]-42&&x<base[xlast]+42&&y>=889&&y<=992)){
      if(!active)api.used();
      hover(x)
    }else rest();
  });
  root.addEventListener('pointerleave',()=>{if(!touch)rest()});
  root.addEventListener('dragstart',e=>e.preventDefault());
  tabs.forEach((tab,i)=>tab.onclick=()=>{libraryGroup=i;search.value='';list()});
  search.addEventListener('input',list);
  lib.addEventListener('click',e=>{if(e.target===lib)close()});
  q('.c-exit').onclick=()=>close();
  lib.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'){e.stopPropagation();e.preventDefault();if(search.value){search.value='';list()}else close()}
    if(e.target===search&&e.key==='Enter'){e.stopPropagation();e.preventDefault();results.querySelector('button')?.click()}
    if(e.key==='Tab'){
      const activeEls=Array.from(lib.querySelectorAll('input,button'));
      if(e.target===activeEls[0]&&e.shiftKey){e.preventDefault();activeEls.at(-1).focus()}
      if(e.target===activeEls.at(-1)&&!e.shiftKey){e.preventDefault();search.focus()}
    }
  });
  render(1);
  return ()=>{clearInterval(clockTick);cancelAnimationFrame(raf);if(closing)closing.cancel()};
}
