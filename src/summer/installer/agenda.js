// Editing stays inside the calendar card. The task card uses the same local state.
function deskAgenda({layer,state,persist,draw,escape,glyph,message,body}){
 const root=document.createElement('section');
 root.id='wb-agenda';root.setAttribute('aria-label','行程与待办');
 const plus=glyph('M5 12h14M12 5v14',19);
 const btn=(act,label,html)=>'<button type="button" data-plan="'+act+'" aria-label="'+label+'" title="'+label+'">'+html+'</button>';
 root.innerHTML='<div class="wi-month">'+btn('back','返回月历','‹ 月历')+'<input type="date" required min="0001-01-01" max="9999-12-31" aria-label="选择日期">'+btn('today','回到今天','今天')+'</div>'+
 '<div class="wi-list"></div>'+
 '<form><div class="wi-mode">'+btn('event','添加行程','行程')+btn('task','添加待办','待办')+'<input type="time" aria-label="行程开始时间" value="10:00">'+btn('cancel','取消编辑','取消')+'</div>'+
 '<div class="wi-add"><input type="text" maxlength="70" autocomplete="off" required aria-label="事项内容"><button type="submit" aria-label="保存事项">'+plus+'</button></div></form>';
 const q=s=>root.querySelector(s),title=q('input[type=text]'),date=q('input[type=date]'),time=q('input[type=time]');
 const active=()=>root.isConnected;
 const pad=n=>String(n).padStart(2,'0');
 const key=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-');
 const from=k=>new Date(k+'T12:00:00');

 let today=key(new Date()),selected=today,mode='event',editing=null,prior=null;
 const store=()=>state('tasks');
 const rows=()=>[...(store().events||[]),...(store().items||[])];
 const dayOf=x=>x.date||today;
 const marked=k=>rows().some(x=>dayOf(x)===k&&!x.done);
 const mark=()=>{for(const b of layer.querySelectorAll('.ds-week [data-agenda-day]'))b.classList.toggle('has-plan',marked(b.dataset.agendaDay))};
 function tick(){
   const k=key(new Date());if(today!==k){today=k;changed();draw('month')}
 }
 function setMode(v){
   mode=v;time.hidden=mode==='task';time.required=!time.hidden;
   title.placeholder=mode==='task'?'写下待办事项':'安排一项行程';
   for(const t of ['task','event']){const b=q('[data-plan='+t+']');b.setAttribute('aria-pressed',String(t===mode));b.disabled=!!editing&&mode!==t}
   q('[data-plan=cancel]').hidden=!editing;
   q('.wi-add button').innerHTML=editing?glyph('M4 12l5 5L20 6',20):plus;
 }
 function render(){
   date.value=selected;
   const all=rows();prior=null;
   const list=all.filter(x=>dayOf(x)===selected).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')||Number(a.done)-Number(b.done));
   q('.wi-list').innerHTML=list.map(x=>{
     const i=all.indexOf(x);
     return '<div data-index="'+i+'" class="'+(x.done?'wi-done':'')+'">'+(x.time?'<time>'+escape(x.time)+'</time>':btn('check',x.done?'恢复待办':'完成待办',x.done?glyph('M5 12l5 5 9-10',14):''))+btn('edit','编辑事项',escape(x.text))+btn('remove','删除事项',glyph('M6 6l12 12M18 6 6 18',15))+'</div>';
   }).join('')||'<p>这一天还没有安排</p>';
   setMode(mode);
 }
 function open(day,hour){
   const container=body('month');if(!container)return;
   used();selected=day||key(new Date());if(hour&&!editing){time.value=hour;if(!title.value)mode='event'}
   container.replaceChildren(root);render();
 }
 function close(){
   root.remove();const d=from(selected),now=new Date(),s=state('month');
   s.day=d.getDate();s.month=(d.getFullYear()-now.getFullYear())*12+d.getMonth()-now.getMonth();
   reset();draw('month');
 }
 function reset(){editing=null;title.value='';setMode(mode)}
 function changed(){
   if(editing&&!rows().includes(editing))reset();
   if(active())render();mark();
 }
 function save(){
   persist('tasks');draw('tasks');draw('month');changed();
 }
 function select(day){if(!day||!Number.isFinite(+from(day))||day.length!==10)return;selected=day;render()}
 date.onchange=()=>{if(date.validity.valid)select(date.value);else date.value=selected};
 q('form').onsubmit=e=>{
   e.preventDefault();
   const text=title.value.trim();if(!text||!date.validity.valid||date.value!==selected){title.focus();return}
   const s=store(),items=mode==='task'?(s.items??=[]):(s.events??=[]);
   if(!editing&&mode==='task'&&items.length>=50){message('已记 50 项，请先移除部分待办');return}
   const value={text,date:selected};if(mode==='event')value.time=time.value;
   if(editing)Object.assign(editing,value);else items.unshift(value);
   reset();save();title.focus();
 };
 root.addEventListener('click',e=>{
   e.stopPropagation();
   const b=e.target.closest('[data-plan]');if(!b)return;
   const cmd=b.dataset.plan,x=rows()[b.closest('[data-index]')?.dataset.index];
   if(cmd==='back')close();
   else if(cmd==='today')select(today);
   else if(cmd==='event'||cmd==='task'){setMode(cmd);title.focus()}
   else if(cmd==='cancel')reset();
   else if(cmd==='edit'&&x){editing=x;title.value=x.text;if(x.time)time.value=x.time;setMode(x.time?'event':'task');title.focus()}
   else if(cmd==='check'&&x){x.done=!x.done;save()}
   else if(cmd==='remove'&&x){
     if(prior!==x){prior=x;b.textContent='确认';b.title='再次点击删除';setTimeout(()=>{if(prior===x){prior=null;if(b.isConnected)b.innerHTML=glyph('M6 6l12 12M18 6 6 18',15)}},2300);return}
     prior=null;const items=x.time?store().events:store().items;items.splice(items.indexOf(x),1);save()
   }
 });
 root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'&&!e.isComposing){close()}});
 return {tick,active,changed,open,key,mark,marked};
}

// Message text is transient and opt-in. Only display preferences go into storage.
function deskIsland({layer,storeKey,storageRead,glyph,adjustFocus,toggleFeeds,timer}){
 const root=document.createElement('section'),pref=storeKey+'.island';
 root.id='wb-island';root.setAttribute('aria-label','灵动岛');layer.append(root);
 const defaults={windows:false,wechat:true,qq:true,feishu:true,other:true,preview:false,music:true,focus:true};
 const read=()=>({...defaults,...storageRead(pref)});
 let settings=read(),notices=[],status='',nextPoll=0,connected=false,last='',dismissed=0;
 const sources=['wechat','qq','feishu','other'],q=s=>root.querySelector(s);
 const bell=glyph('M5 10a7 7 0 1 1 14 0c0 4 2 5 2 6H3c0-1 2-2 2-6M9 20q3 3 6 0',19);
 const btn=(id,name,path)=>'<button data-wi="'+id+'" aria-label="'+name+'" title="'+name+'">'+glyph(path,17)+'</button>';
 const choices={windows:'Windows 通知',wechat:'微信',qq:'QQ',feishu:'飞书',other:'其他应用',preview:'显示消息正文',music:'正在播放',focus:'专注计时'};
 root.innerHTML='<button class="wi-head" aria-label="灵动岛，查看通知和显示设置" aria-expanded="false"><span class="wi-mark">'+bell+'</span><span class="wi-brief"></span><span class="wi-count"></span>'+glyph('M6 9l6 6 6-6',16)+'</button>'+
 '<div class="wi-body" hidden><div class="wi-top"><strong>通知</strong><button data-wi="clear">清空本岛</button><button data-wi="settings">显示设置</button></div>'+
 '<div class="wi-main"><div class="wi-stream"></div><div class="wi-player" hidden><b></b>'+btn('prev','上一首','M5 5v14M19 5 8 12l11 7Z')+btn('play','播放或暂停','M6 4l13 8-13 8Z')+btn('next','下一首','M19 5v14M5 5l11 7-11 7Z')+'</div>'+
 '<div class="wi-focus"><button data-wi="length">专注</button><time></time><button data-wi="start"></button>'+btn('reset','重置计时','M3 4v6h6M4 9a8.5 8.5 0 1 1 1 8')+'</div></div>'+
 '<div class="wi-prefs" hidden>'+Object.keys(choices).map(k=>'<label>'+choices[k]+'<input type="checkbox" data-setting="'+k+'"></label>').join('')+'<p>仅显示开启后收到的 Windows 通知。关闭正文只显示来源，通知不会写入磁盘。</p></div><small class="wi-status"></small></div>';
 const head=q('.wi-head'),body=q('.wi-body');
 function request(id){
   if(!nativeMode){status='请在 Windows 桌面版中开启通知';return}
   post('xw:'+JSON.stringify({op:'island',id,text:sources.filter(k=>settings[k]).join(','),option:settings.preview?'preview':''}));
   nextPoll=Date.now()+4000;
 }
 function prefs(on){
   q('.wi-main').hidden=on;q('.wi-prefs').hidden=!on;
   q('[data-wi=settings]').textContent=on?'完成':'显示设置';
   q('.wi-top strong').textContent=on?'显示设置':'通知';
   q('[data-wi=clear]').hidden=on||!notices.length;
   for(const el of root.querySelectorAll('input')){
     const k=el.dataset.setting;el.checked=!!settings[k];el.disabled=!settings.windows&&(sources.includes(k)||k==='preview');
   }
 }
 function change(old){
   notices=[];last='';status='';
   if(settings.windows){request(old?'resume':'enable');connected=true}
   else if(old){request('off');connected=false}
   refresh();prefs(true);toggleFeeds();
 }
 root.addEventListener('change',e=>{
   const k=e.target.dataset.setting;if(!Object.hasOwn(defaults,k))return;
   const old=settings.windows;settings[k]=e.target.checked;
   try{localStorage.setItem(pref,JSON.stringify(settings))}catch{status='设置未能保存'}
   if(k==='focus'||k==='music'){last='';tick();toggleFeeds();return}
   change(old);
 });
 window.addEventListener('storage',e=>{
   if(e.key!==pref)return;
   const old=settings.windows;settings=read();change(old);close();
 });
 function refresh(){
   notices=notices.filter(n=>n.stamp>dismissed&&n.stamp>Date.now()-300000&&settings[n.group]);
   const stream=q('.wi-stream');stream.replaceChildren();
   for(const n of notices){
     const item=document.createElement('div'),app=document.createElement('b'),detail=document.createElement('span');
     app.textContent=n.name||'应用';detail.textContent=settings.preview&&n.text?n.text:'有一条新通知';
     item.append(app,detail);stream.append(item);
   }
   if(!notices.length)stream.textContent=settings.windows?'暂无新通知':'在显示设置里选择要接收的消息';
   q('.wi-status').textContent=status;q('.wi-status').hidden=!status;
   q('[data-wi=clear]').hidden=!q('.wi-prefs').hidden||!notices.length;
   last='';tick();
 }
 function receive(v){
   if(!settings.windows)return;
   status=v.status==='ok'?'':v.status==='denied'?'Windows 未授权，请在系统隐私设置中允许通知访问':'系统通知暂不可用，请重新开启或检查权限';
   if(status){nextPoll=Infinity;connected=true}
   notices=v.status==='ok'&&Array.isArray(v.rows)?v.rows:[];
   refresh();
 }
 function tick(){
   const now=Date.now();
   if(settings.windows&&now>=nextPoll){
     request(connected?'poll':'resume');connected=true;nextPoll=now+4000;
   }
   if(notices.some(n=>n.stamp<=now-300000)){refresh();return}
   const t=timer(),m=device.music||{},music=settings.music&&m.status==='ready',focus=settings.focus&&(t.running||t.remaining<t.len*60);
   const id=[current,music,m.playing,m.title,m.prev,m.next,m.play,settings.focus,t.len,t.remaining,t.running,notices.length].join('|');if(id===last)return;
   last=id;
   const stamp=String(Math.floor(t.remaining/60)).padStart(2,'0')+':'+String(t.remaining%60).padStart(2,'0');
   root.style.setProperty('--wi-tone',accents[current]||'#8cc8ff');
   const n=notices[0],playing=!n&&!focus&&music&&m.playing;
   q('.wi-mark').innerHTML=playing?'<i></i><i></i><i></i><i></i>':bell;
   q('.wi-brief').textContent=n?n.name+' · '+(settings.preview&&n.text?n.text:'新消息'):focus?(t.remaining?(t.running?'专注中  ':'已暂停  ')+stamp:'专注完成'):playing?m.title:'灵动岛';
   q('.wi-count').textContent=n?String(notices.length):'';
   q('.wi-player').hidden=!music;
   if(music){
     q('.wi-player b').textContent=m.title;
     q('[data-wi=play]').innerHTML=glyph(m.playing?'M8 5v14M16 5v14':'M6 4l13 8-13 8Z',18);
     for(const k of ['prev','play','next'])q('[data-wi='+k+']').disabled=m[k]===false;
   }
   q('.wi-focus').hidden=!settings.focus;q('.wi-focus time').textContent=stamp;
   q('[data-wi=length]').textContent='专注 · '+t.len+' 分钟';q('[data-wi=length]').disabled=t.running;
   q('[data-wi=start]').textContent=t.running?'暂停':focus&&t.remaining?'继续':'开始';
 }
 function close(){body.hidden=true;head.setAttribute('aria-expanded','false')}
 head.onclick=()=>{if(!body.hidden){close();return}used();body.hidden=false;head.setAttribute('aria-expanded','true');prefs(false);refresh()};
 root.addEventListener('click',e=>{
   e.stopPropagation();const cmd=e.target.closest('[data-wi]')?.dataset.wi;
   if(cmd==='settings')prefs(q('.wi-prefs').hidden);
   if(cmd==='clear'){dismissed=Date.now();refresh()}
   if(['prev','next','play'].includes(cmd))post('media:'+cmd);
   if(['start','reset','length'].includes(cmd))adjustFocus(cmd);
 });
 root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){close();head.focus()}});
 document.addEventListener('pointerdown',e=>{if(!body.hidden&&!root.contains(e.target))close()},true);
 return {tick,receive,close,music:()=>settings.music};
}
