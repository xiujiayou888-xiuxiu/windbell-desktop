function mountStudio(root, api) {
  const specs = [
    ['视频','film',['文案与灵感','素材制作','剪辑与发布'],['pen','star','cut'],[20,22,5,35,8,16,33,27,9,4,42,6]],
    ['写作','pen',['资料收集','写作助手','编辑与协作'],['book','star','brief'],[29,32,10,35,22,20,25,5,40,6,12,37]],
    ['开发','code',['编程环境','模型与助手','部署与协作'],['code','star','flow'],['codex',18,41,28,20,25,22,19,26,29,14,6]]
  ];
  if(window.themeShelves)themeShelves.bindRows(specs);
  const folders = [
    ['画面素材','photo',[2,3,4]],
    ['竖版封面','layers',[3,2,5,4]],
    ['桌面壁纸','expand',[4,5,3]]
  ];
  const names = ['', '', '海岸来信', '星环之城', '山水长卷', '赤焰回旋'];
  const memo = mountStudio.data || (mountStudio.data = {
    mode:0, rows:specs.map(s=>s[4].slice()), history:specs.map(()=>[])
  });
  const E = (s,el=root)=>el.querySelector(s);
  const All = (s,el=root)=>Array.from(el.querySelectorAll(s));
  const on = (el,k,f,opts={})=>el.addEventListener(k,f,{...opts,signal:api.signal});
  const motion = (el,keyframes,ms=360,delay=0,easing='cubic-bezier(.18,.87,.17,1)')=>{
    if(api.reduced()) return null;
    return el.animate(keyframes,{duration:ms,delay,easing,fill:'backwards'});
  };
  const pos = k=>({x:16+111*(k%4),y:142+186*Math.floor(k/4)});
  const grip = '<svg width="17" height="18" viewBox="0 0 17 18" fill="currentColor">'+
    range(6).map(i=>'<circle cx="'+(5+6*(i%2))+'" cy="'+(3+6*Math.floor(i/2))+'" r="1.5"/>').join('')+'</svg>';
  const cabinet = ([label,glyph,ids],i)=>`
    <button type="button" class="st-folder" data-dir="${i}" aria-expanded="false" aria-label="展开${label}">
      <span class="st-file">
        <span class="st-rear"></span>
        ${ids.slice(0,3).map(n=>`<img src="${wall(n)}" alt="" draggable="false">`).join('')}
        <span class="st-front">${I(glyph,24)}</span>
      </span><span>${label}</span>
    </button>`;
  root.innerHTML=`
    <section class="st-console" aria-label="工作台">
      <div class="st-base"></div>
      <div class="st-head">
        <span class="st-tabplate"></span>
        ${specs.map(([t,g],i)=>`<button type="button" class="st-tab" data-mode="${i}">${I(g,20)}${t}</button>`).join('')}
      </div>
      <div class="st-cells">
        ${range(3).map(i=>`<div class="st-band" style="top:${104+i*186}px"><div class="st-caption"></div><span></span></div>`).join('')}
        <div class="st-insert"></div>
      </div>
      <div class="st-foot"><span aria-live="polite" class="st-advice"></span><button type="button" class="st-undo" title="撤销上次换位">${I('reset',17)}撤销</button></div>
    </section>
    <div class="st-veil"></div>
    <section class="st-folders" aria-label="素材示例">${folders.map(cabinet).join('')}</section>
    <div class="st-fan"></div>
    <div class="st-preview" hidden></div>`;
  const board=E('.st-console'), cells=E('.st-cells'), insert=E('.st-insert');
  const tabs=All('.st-tab'), dirButtons=All('.st-folder'), fan=E('.st-fan'), viewer=E('.st-preview');
  const previewOn=()=>!viewer.hidden;
  let tiles=[], drag=null, dir=-1, current=0, frame=0, lastFocus=null;
  const row=()=>memo.rows[memo.mode], history=()=>memo.history[memo.mode];
  const advise=text=>{
    E('.st-advice').innerHTML=grip+'<span>'+(text||'拖动图标交换位置')+'</span>';
    E('.st-undo').disabled=!history().length || !!drag;
  };
  function slot(node,i) {
    const q=pos(i);
    node.style.left=q.x+'px'; node.style.top=q.y+'px';
    node.dataset.slot=i;
  }
  function render(shift=0){
    const [,,labels,glyphs] = specs[memo.mode];
    board.style.setProperty('--mode',memo.mode);
    tabs.forEach((t,i)=>t.setAttribute('aria-pressed',i===memo.mode));
    All('.st-caption').forEach((el,i)=>{
      el.innerHTML=I(glyphs[i],19)+labels[i];
      if(shift)motion(el,[{opacity:0,transform:'translateX('+14*shift+'px)'},{opacity:1,transform:'none'}],240,22*i);
    });
    const old=tiles;
    old.forEach(b=>{
      b.getAnimations().forEach(a=>a.cancel());
      if(row().includes(b.stId)) return;
      if(!shift||api.reduced()){b.remove();return;}
      b.className='st-depart';b.inert=true;
      const flight=motion(b,[{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(-35*shift)+'px) scale(.72) rotateY('+45*shift+'deg)'}],180);
      if(flight)flight.onfinish=()=>b.remove();else b.remove();
    });
    tiles=row().map((id,i)=>{
      const existing=old.find(b=>b.stId===id), from=existing && pos(+existing.dataset.slot), to=pos(i);
      const b=existing||document.createElement('button');
      if(!existing){
        b.type='button';b.className='st-tile';b.stId=id;b.dataset.app=id;
        b.setAttribute('aria-label',nicks[id]);b.title=nicks[id]+' · 拖动换位';
        b.innerHTML=ico(id)+'<span class="st-name">'+nicks[id]+'</span>';
      }
      slot(b,i); cells.append(b);
      if(from){
        const dx=from.x-to.x,dy=from.y-to.y;
        if(dx||dy)motion(b,[{transform:`translate(${dx}px,${dy}px)`},
          {transform:`translate(${dx*.43}px,${dy*.48-20}px) scale(.85)`,offset:.35},{transform:'none'}],420);
      } else {
        motion(b,[{opacity:0,transform:`translate3d(${shift*64}px,18px,0) rotateY(${shift*-54}deg) scale(.76)`},{opacity:1,transform:'none'}],
          380, (shift?52:70)+12*(i%4)+23*Math.floor(i/4));
      }
      return b;
    });
    advise();
  }
  function swap(a,b,record=true,drop=false){
    if(a===b||a<0||b<0||a>=12||b>=12)return;
    if(record){history().push([a,b]);if(history().length>60)history().shift();}
    const ids=row();
    [ids[a],ids[b]]=[ids[b],ids[a]];
    [tiles[a],tiles[b]]=[tiles[b],tiles[a]];
    for(const k of [a,b]){
      const target=tiles[k],p=pos(k),q=pos(k===a?b:a);
      target.getAnimations().forEach(f=>f.cancel());
      slot(target,k);
      if(!drop)motion(target,[{transform:`translate(${q.x-p.x}px,${q.y-p.y}px)`},{transform:'none'}],300);
    }
    const focus=document.activeElement;
    tiles.forEach(node=>cells.append(node));
    if(tiles.includes(focus))focus.focus({preventScroll:true});
    advise();
  }
  // Convert local pointer position to a row and column. Keep the hit field
  // independent of the icon that slides out of its slot while hovering.
  function at(p){
    const x=p.x-board.offsetLeft, y=p.y-board.offsetTop;
    const col=Math.floor((x-16)/111), line=Math.round((y-201)/186);
    if(col<0||col>3||line<0||line>2||Math.abs(y-201-line*186)>79)return -1;
    return line*4+col;
  }
  function aim(k){
    const g=drag;
    if(g.over===k)return;
    const src=pos(g.idx);
    if(g.over>=0 && g.over!==g.idx){
      const b=tiles[g.over]; b.classList.remove('st-displaced'); b.style.transform='';
    }
    g.over=k;
    const dest=pos(k<0?g.idx:k);
    insert.style.transform=`translate(${dest.x}px,${dest.y}px)`;
    if(k>=0&&k!==g.idx){
      const b=tiles[k];
      b.classList.add('st-displaced');
      b.style.transform=`translate(${src.x-dest.x}px,${src.y-dest.y}px) scale(.96)`;
      advise('松开与「'+nicks[b.stId]+'」交换');
    }else advise('拖到另一个图标上方');
  }
  function paint(){
    const g=drag;
    if(!g||!g.lift)return;
    const dx=g.p.x-g.start.x,dy=g.p.y-g.start.y;
    const x=g.cx+dx,y=g.cy+dy;
    const t=performance.now();
    g.ghost.style.transform=`translate3d(${x-55}px,${y-58}px,0) rotate(${api.reduced()?0:Math.max(-7,Math.min(7,(x-g.lastX)*.22))}deg)`;
    g.lastX=x;
    if(g.trail){
      const pts=g.pts;
      pts.push([x,y-9,t]);while(pts.length>2&&pts[0][2]<t-170)pts.shift();
      g.trail.firstElementChild.setAttribute('d','M'+pts.map(p=>p[0]+' '+p[1]).join(' L'));
      frame=requestAnimationFrame(paint);
    }
  }
  function beginDrag(e){
    const b=e.target.closest('.st-tile');
    if(!b||drag||e.button!==0||e.isPrimary===false)return;
    closeFiles();api.used();
    const idx=tiles.indexOf(b),p=api.point(e),q=pos(idx);
    const cx=board.offsetLeft+q.x+55,cy=board.offsetTop+q.y+58;
    drag={b,idx,start:p,p,over:-2,pid:e.pointerId,cx,cy,lastX:cx,lift:false,pts:[]};
    b.setPointerCapture(e.pointerId);
  }
  function move(e){
    const g=drag;
    if(!g||e.pointerId!==g.pid)return;
    g.p=api.point(e);
    if(!g.lift){
      if(Math.hypot(g.p.x-g.start.x,g.p.y-g.start.y)<7)return;
      g.lift=true;
      tiles.forEach(b=>b.getAnimations().forEach(a=>a.cancel()));
      board.classList.add('st-dragging');
      const ghost=document.createElement('div');
      ghost.className='st-ghost';ghost.innerHTML=g.b.innerHTML;ghost.setAttribute('aria-hidden','true');
      g.ghost=ghost;g.b.classList.add('st-vacant');
      if(!api.reduced()){
        g.trail=document.createElementNS('http://www.w3.org/2000/svg','svg');
        g.trail.setAttribute('class','st-trail');g.trail.setAttribute('viewBox','0 0 1600 1000');
        g.trail.innerHTML='<path fill="none" stroke="#ff9055" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>';
        root.append(g.trail);
      }
      root.append(ghost);paint();
    }else if(!g.trail)paint();
    aim(at(g.p));
  }
  function finish(e,cancel=false){
    const g=drag;
    if(!g||(e&&e.pointerId!=null&&e.pointerId!==g.pid))return;
    if(g.lift&&!cancel&&e){g.p=api.point(e);aim(at(g.p));}
    drag=null;
    if(g.b.hasPointerCapture(g.pid))g.b.releasePointerCapture(g.pid);
    if(!g.lift){
      if(!cancel)api.launch(g.b.stId,g.b);
      return;
    }
    cancelAnimationFrame(frame);g.trail?.remove();
    const drop=!cancel&&g.over>=0&&g.over!==g.idx;
    const dest=pos(drop?g.over:g.idx);
    const dx=g.cx+g.p.x-g.start.x-(board.offsetLeft+dest.x+55);
    const dy=g.cy+g.p.y-g.start.y-(board.offsetTop+dest.y+58);
    g.ghost.remove();g.b.classList.remove('st-vacant');
    const displaced=E('.st-displaced');
    if(displaced){
      displaced.classList.remove('st-displaced');displaced.style.transform='';
      if(!drop){
        const initial=pos(g.idx),over=pos(g.over);
        motion(displaced,[{transform:`translate(${initial.x-over.x}px,${initial.y-over.y}px)`},{transform:'none'}],200);
      }
    }
    board.classList.remove('st-dragging');
    if(drop)swap(g.idx,g.over,true,true);else advise();
    motion(g.b,[{transform:`translate(${dx}px,${dy}px) scale(1.13)`},{transform:'none'}],235);
  }
  function closePreview(){
    if(!previewOn())return;
    viewer.hidden=true;viewer.replaceChildren();fan.inert=false;
    if(lastFocus&&lastFocus.isConnected)lastFocus.focus({preventScroll:true});
    lastFocus=null;
  }
  function closeFiles(){
    closePreview();
    if(dir<0)return;
    const old=dir;dir=-1;
    root.classList.remove('st-browsing');
    dirButtons[old].setAttribute('aria-expanded','false');
    for(const node of All('.st-photo',fan)){
      node.classList.add('st-vanish');node.inert=true;
      if(api.reduced())node.remove();
      else node.addEventListener('transitionend',()=>node.remove(),{once:true});
    }
  }
  function browse(i){
    api.used();
    const toggled=dir===i;
    closeFiles();fan.replaceChildren();
    if(toggled)return;
    dir=i;const [, ,ids]=folders[i];
    dirButtons[i].setAttribute('aria-expanded','true');
    root.classList.add('st-browsing');
    const portrait=i===1;
    fan.style.top=(240+i*237)+'px';
    fan.innerHTML=ids.map((n,j)=>{
      const k=j-(ids.length-1)/2;
      const x=-214-(ids.length-1-j)*(portrait?183:242);
      const y=12*k*k-24;
      return `<button type="button" class="st-photo ${portrait?'st-portrait':''}" data-photo="${j}" aria-label="预览${names[n]}"
        style="--sx:${x}px;--sy:${y}px;--tilt:${k*6}deg;--delay:${40*j}ms">
        <span class="st-print"><img draggable="false" src="${wall(n)}" alt=""><span>${names[n]}</span></span>
      </button>`;
    }).join('');
    // Reading the first card separates the folded and open poses.
    fan.offsetWidth;
    fan.classList.add('st-spread');
    All('.st-photo',fan).forEach(el=>el.classList.add('st-unfolded'));
  }
  function preview(i){
    const [category,,ids]=folders[dir];
    current=(i+ids.length)%ids.length;
    const id=ids[current];
    const src=All('.st-photo',fan)[current];
    lastFocus=src;
    const first=viewer.hidden;
    fan.inert=true;viewer.hidden=false;
    viewer.innerHTML=`<div class="st-lightbox${dir===1?' st-vertical':''}">
      <div class="st-picture"><img src="${wall(id)}" alt="${names[id]}" draggable="false">${dir===1?'<span>'+names[id]+'</span>':''}</div>
      <div class="st-detail"><strong>${names[id]}</strong><span>${category} · 示例</span>
      <button type="button" class="st-prev" aria-label="上一张">${I('left',21)}</button>
      <small>${current+1} / ${ids.length}</small>
      <button type="button" class="st-next" aria-label="下一张">${I('right',21)}</button>
      <button type="button" class="st-close" aria-label="关闭预览">${I('close',18)}</button></div></div>`;
    if(first)motion(E('.st-lightbox'),[{opacity:0,transform:`translate(110px,${(dir-1)*180}px) scale(.48) rotate(5deg)`},{opacity:1,transform:'none'}],320);
    else motion(E('.st-picture'),[{opacity:.35,transform:'scale(.976)'},{opacity:1,transform:'none'}],190);
    E('.st-close').focus({preventScroll:true});
  }
  on(board,'pointerdown',beginDrag); on(board,'pointermove',move);
  on(board,'pointerup',e=>finish(e));on(board,'pointercancel',e=>finish(e,true));
  on(board,'lostpointercapture',e=>finish(e,true));
  on(window,'blur',()=>finish(null,true));
  on(board,'dragstart',e=>e.preventDefault());
  on(root,'click',e=>{
    const el=e.target.closest('button');
    if(!el){if(!e.target.closest('.st-lightbox'))closeFiles();return;}
    if(el.matches('.st-tile')){if(!e.detail){api.used();api.launch(el.stId,el);}return;}
    if(drag)return;
    if(el.matches('.st-tab')){
      api.used();closeFiles();const i=+el.dataset.mode;
      if(i===memo.mode)return;
      const d=Math.sign(i-memo.mode);memo.mode=i;render(d);
    }else if(el.matches('.st-undo')){
      if(history().length)swap(...history().pop(),false);
    }else if(el.matches('.st-folder'))browse(+el.dataset.dir);
    else if(el.matches('.st-photo'))preview(+el.dataset.photo);
    else if(el.matches('.st-close'))closePreview();
    else if(el.matches('.st-prev'))preview(current-1);
    else if(el.matches('.st-next'))preview(current+1);
  });
  on(root,'keydown',e=>{
    const k=e.key;
    if(previewOn()&&['ArrowLeft','ArrowRight'].includes(k))preview(current+(k==='ArrowRight'?1:-1));
    else if(k==='Escape'&&(drag||dir>=0)){if(drag)finish(null,true);else if(previewOn())closePreview();else closeFiles();}
    else if(e.shiftKey&&e.target.matches('.st-tile')&&k.startsWith('Arrow')){
      const i=tiles.indexOf(e.target),delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[k];
      swap(i,i+delta);
    }else return;
    e.stopPropagation();e.preventDefault();
  });
  render();
  return ()=>{cancelAnimationFrame(frame);root.classList.remove('st-browsing');};
}
