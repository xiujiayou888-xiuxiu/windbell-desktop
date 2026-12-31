// Clockwork and weather cards share the active theme, but not its app bindings.
function cardStudio({storageRead,storeKey,nodes,find,post,message,pop,hideMenu,move,cardRect,cap}){
 const locationKey=storeKey+'.forecast',mode=()=>storageRead(locationKey)||{place:'当前位置',point:'auto'};
 let busy='',report=null,fail='',last=0,refresh,timeout,searchToken='',visible=false;
 const el=()=>nodes.get('weather'),esc=t=>String(t||'').replace(/[&<>"']/g,k=>'&#'+k.charCodeAt(0)+';');
 const token=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
 const lines=(s,w=2)=>'<path d="'+s+'" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="'+w+'"/>';
 function sky(code,day=true){
    const wet=code>=51,snow=code>=71&&code<=77||code===85||code===86,storm=code>=95;
    const label=code===0?'晴':code<3?'多云':code===3?'阴':code<51?'雾':storm?'雷雨':snow?'雪':code<60?'毛毛雨':code>=80?'阵雨':'雨';
    const sun=day?'<circle cx="46" cy="34" r="19" fill="#ffba57"/><circle cx="42" cy="29" r="13" fill="#ffdb83"/>'+Array.from({length:8},(_,i)=>'<path d="M46 4v4" stroke="#f8b249" stroke-width="3.5" stroke-linecap="round" transform="rotate('+45*i+' 46 34)"/>').join(''):'<path d="M50 9a23 23 0 1 0 18 34A26 26 0 0 1 50 9" fill="#ffdf9a"/><path fill="#fff" d="M61 11l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z"/>';
    const cloud='<path d="M18 61a13 13 0 0 1 0-26 18 18 0 0 1 35 4 11 11 0 0 1 1 22Z" fill="'+(wet?'#9ab2d3':'#c9e6ff')+'"/><path d="M18 56a8 8 0 1 1 2-16 16 16 0 0 1 31 4 7 7 0 1 1 2 12Z" fill="#f2f8ff"/>';
    return ['<svg viewBox="0 0 80 80" aria-hidden="true">'+(code<3?sun:'')+(code?cloud:'')+(storm?'<path d="M38 56 28 69h7l-1 10 12-16h-8l4-7Z" fill="#ffd366"/>':snow?'<g fill="#b4daff"><circle cx="21" cy="68" r="3"/><circle cx="33" cy="74" r="3"/><circle cx="47" cy="68" r="3"/></g>':wet?'<g color="#65afff">'+lines('M22 66l-4 7m18-7-4 7m18-7-4 7',4)+'</g>':code>=45?lines('M16 66h34m-20 6h26',3):'')+'</svg>',label];
 }
 function weather(node=el(),sample=false){
   if(!node)return;
   const data=sample?{current:{temperature_2m:22,weather_code:2,is_day:1,relative_humidity_2m:62,wind_speed_10m:9,time:'T09:40'},daily:{temperature_2m_min:[16,18,19],temperature_2m_max:[24,25,28],weather_code:[2,61,0]}}:report;
   const city=sample?'天气示例':mode().place;
   const h=node.querySelector('.sky-title');h.innerHTML='<span>⌖</span> '+esc(city);h.title=(mode().region?mode().region+' · ':'')+'切换城市或自动定位';
   const b=node.querySelector('.sky-view');
   if(!data){b.innerHTML='<button data-sky="place" class="sky-empty">'+(busy?'正在获取天气…':esc(fail||'点击选择城市'))+'</button>';return}
   const c=data.current,d=data.daily,[icon,desc]=sky(c.weather_code,c.is_day);
   const range=i=>Math.round(d.temperature_2m_min[i])+'° / '+Math.round(d.temperature_2m_max[i])+'°';
   b.innerHTML='<div class="sky-now">'+icon+'<strong>'+Math.round(c.temperature_2m)+'°</strong><span>'+desc+'<small>'+range(0)+'</small></span></div>'+
   '<div class="sky-days">'+[1,2].map(i=>'<div>'+(i===1?'明天':'后天')+sky(d.weather_code[i])[0]+range(i)+'</div>').join('')+'</div>'+
   '<button data-sky="refresh" class="sky-foot" title="湿度 '+c.relative_humidity_2m+'% · 风速 '+Math.round(c.wind_speed_10m)+' km/h · 点击刷新">'+(busy?'更新中…':fail?'更新失败 · 缓存':c.time.slice(11,16)+' 更新')+' · Open-Meteo ↻</button>';
 }
 function request(op,id,text){post('xw:'+JSON.stringify({op,id,text}))}
 function load(force=false){
   if(!visible||!el()||busy||!force&&Date.now()-last<(fail?300000:1200000))return;
   if(!nativeMode){fail='请在风铃岛桌面中查看天气';weather();return}
   busy=token();last=Date.now();weather();request('weather',busy,mode().point);
   clearTimeout(timeout);timeout=setTimeout(()=>receive({id:busy,error:'天气超时，点此重选城市'}),28500)
 }
 function toggle(on){
   visible=on&&!!find('weather');clearInterval(refresh);
   if(visible){load();refresh=setInterval(()=>load(),60000)}
 }
 function reset(){busy='';report=null;last=0;fail='';clearTimeout(timeout);weather();load()}
 function select(city){try{localStorage.setItem(locationKey,JSON.stringify(city))}catch{return message('保存城市失败')}hideMenu();reset()}
 function picker(){
   hideMenu();const rc=cardRect(find('weather'));
   pop.classList.add('sky-pop');
   pop.innerHTML='<strong>天气位置</strong><button data-here>自动定位 <span>⌖</span></button><form><input placeholder="城市或区县，如遵义、汇川" maxlength="40" aria-label="城市或区县"><button>搜索</button></form><div class="sky-list"></div><small>自动定位使用 Windows 位置。天气由 Open-Meteo 提供，地名来自 GeoNames。</small>';
   pop.hidden=false;move(pop,cap(rc.x,18,1290),cap(rc.y+42,15,590));
   pop.querySelector('[data-here]').onclick=()=>select({place:'当前位置',point:'auto'});
   const input=pop.querySelector('input'),list=pop.querySelector('.sky-list');
   list.textContent='当前 · '+mode().place;
   input.onkeydown=e=>{if(e.key!=='Escape')e.stopPropagation()};
   pop.querySelector('form').onsubmit=e=>{
     e.preventDefault();const query=input.value.trim();
     if(query.length<2){list.textContent='至少输入两个字';return}
     list.textContent='正在查询…';searchToken=token();request('cities',searchToken,query);
   };
   input.focus()
 }
 function receive(v){
   if(searchToken&&v.id===searchToken){
     searchToken='';const list=pop.querySelector('.sky-list');if(!list)return;
     list.textContent=v.error||(!v.cities?.length?'没找到，请试试附近城市':'');
     for(const city of v.cities||[]){
       const button=document.createElement('button');button.textContent=city.place+' · '+city.region;
       button.onclick=()=>select({place:city.place,region:city.region,point:city.point});list.append(button)
     }
   }else if(busy&&v.id===busy){
     clearTimeout(timeout);busy='';fail=v.error||'';if(v.forecast)report=v.forecast;weather()
   }
 }
 window.addEventListener('storage',e=>{if(e.key===locationKey)reset()});
 function clock(node,dt){
   const t=node.querySelector('time'),hh=('0'+dt.getHours()).slice(-2),mm=('0'+dt.getMinutes()).slice(-2);
   t.innerHTML='<i>'+hh+'</i><em>:</em><i>'+mm+'</i>';
   const dial=node.querySelector('.face-art');
   const h=30*(dt.getHours()%12)+dt.getMinutes()/2,m=dt.getMinutes()*6;
   dial.innerHTML='<svg viewBox="0 0 120 120" aria-hidden="true">'+Array.from({length:60},(_,i)=>'<path d="M60 4v'+(i%5?2:7)+'" stroke="currentColor" stroke-opacity="'+(i%5?.28:.9)+'" stroke-width="'+(i%5?1:2.5)+'" transform="rotate('+i*6+' 60 60)"/>').join('')+'<g transform="rotate('+h+' 60 60)">'+lines('M60 60V31',6)+'</g><g transform="rotate('+m+' 60 60)" style="color:var(--accent)">'+lines('M60 66V19',3.6)+'</g><circle cx="60" cy="60" r="3.4" fill="currentColor"/></svg>';
 }
 return {clock,weather,receive,toggle,picker,click:b=>{if(b?.dataset.sky==='refresh')load(true);else picker()},icon:sky(2)[0]}
}
