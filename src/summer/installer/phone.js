// Interactive cards use independent, bounded local state. Strings from the host or
// local edits only enter markup through escape(). All native actions have fixed names.
function phoneCards({types,known,permitted,name,icon,find,nodes,layer,storageRead,message,commit,go,glyph,storeKey,target}){
 const defs=[
 ['tasks','待办清单','本地添加、勾选和复制任务','todo','办公',332,238,286,182],
 ['jot','灵感随记','本地草稿，可在 Obsidian 新建',35,'办公',330,202,288,158],
 ['month','日历与行程','按日期添加行程和待办，也可在飞书新建',6,'办公',325,346,294,190],
 ['search','浏览器搜索','切换搜索引擎，在浏览器中搜索',29,'日常',358,152,298,112,0,[29,'edge']],
 ['imagine','即梦灵感板','搭配画风、光线和比例，复制提示词',8,'创作',350,221,300,188],
 ['clips','剪映草稿','查看本地草稿，定位文件夹',9,'创作',342,226,292,162,256],
 ['frames','剪辑时间码','按帧率换算帧数和时间码',9,'创作',330,206,288,172],
 ['sizes','画幅换算','选择画幅比例、横竖屏与分辨率','blender','创作',313,213,286,166],
 ['marker','录制打点','秒表记录片段起点，导出时间表',27,'创作',335,208,284,160,0,[27,'voice']],
 ['palette','灵感色卡','调色、选择配色、复制色值','paint','创作',322,205,284,175],
 ['photos','桌面相框','选择本机照片，切换与轮播','photos','日常',334,264,256,207],
 ['films','想看清单','本地片单，复制片名并进视频应用',42,'日常',344,223,291,178,0,[42,4,44,1]],
 ['calc','随手算','四则运算、百分号、复制结果','calc','日常',276,346,241,298],
 ['zones','世界时钟','对照两个城市，换算当地时间','alarms','日常',312,201,281,157],
 ['writer','字数与口播','统计字数，按语速估算时长','word','办公',330,208,282,162],
 ['sheet','数字速算','粘贴一列数，求和、均值和极值','excel','办公',328,210,285,174],
 ['slides','演讲排练','设定页数与时长，查看换页节奏','ppt','办公',336,204,298,169],
 ['repo','项目分支','选择 Git 项目，查看和复制分支名',28,'创作',330,188,288,159],
 ['volume','音量控制','调节默认扬声器，静音或恢复','audio','设备',310,156,265,128,16],
 ['traffic','实时网速','切换读数单位，查看上下行曲线','network','设备',308,205,276,170,32],
 ['battery','电池与电源','查看真实电量、供电和剩余时间','power','设备',282,176,246,139,64],
 ['places','常用文件夹','直达下载、文档、图片等目录','explorer','设备',326,202,284,142],
 ['convert','单位换算','文件大小、时长、长度与重量','calc','日常',320,204,287,161],
 ['looks','风铃岛换装','切换桌面风格、壁纸和动效','brand','日常',332,228,284,174]
 ];
 const sections={music:'日常',clock:'日常',focus:'办公',recent:'办公',drive:'设备',stats:'设备',link:'日常',group:'日常'};
 for(const [key,title,desc,app,section,w,h,m,n,feed=0,choices] of defs)types[key]={title,desc,app,section,sz:[w,h],mini:[m,n],feed,choices,tone:'night',mobile:true};
 const data={},cache=new Map(),keyOf=k=>storeKey+'.local.'+k;
 const state=k=>{if(!cache.has(k)){const raw=storageRead(keyOf(k));cache.set(k,raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{})}return cache.get(k)};
 const ephemeral=new Set(['writer','sheet','imagine','search']);
 const persist=k=>{if(ephemeral.has(k))return;try{localStorage.setItem(keyOf(k),JSON.stringify(state(k)))}catch{message('本机存储空间不足，未能保存')}};
 const send=(op,id='',text='',option='')=>{if(!nativeMode){message('请在风铃岛桌面中使用');return}post('xw:'+JSON.stringify({op,id:String(id),text:String(text),option:String(option)}))};
 const copy=(text,app)=>{if(!String(text??'').trim()){message('请先输入内容');return}send(app?'send':'copy',app||'',text)};
 const escape=s=>String(s??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),pad=n=>String(n).padStart(2,'0');
 const time=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
 const number=x=>Number.isFinite(x)?String(+x.toPrecision(11)):'无法计算';
 const btn=(act,title,cls='',tip='')=>`<button data-do="${act}" class="${cls}" ${tip?'title="'+escape(tip)+'" aria-label="'+escape(tip)+'"':''}>${title}</button>`;
 const row=(...children)=>'<div class="ph-row">'+children.join('')+'</div>';
 const primary=(a,s)=>btn(a,s,'ph-primary');
 const hint=s=>'<small class="ph-hint">'+s+'</small>';
 const aux=s=>'<div class="ph-aux">'+s+'</div>';
 const input=(id,ph,value='',len=160,type='text')=>`<input type="${type}" data-field="${id}" value="${escape(value)}" maxlength="${len}" autocomplete="off" spellcheck="false" aria-label="${ph}" placeholder="${ph}">`;
 const area=(id,ph,value='',n=1500)=>`<textarea data-field="${id}" maxlength="${n}" spellcheck="false" aria-label="${ph}" placeholder="${ph}">${escape(value)}</textarea>`;
 const select=(id,values,index)=>`<select data-field="${id}" aria-label="${escape(values[index]||values[0])}">${values.map((s,i)=>`<option value="${i}" ${index===i?'selected':''}>${escape(s)}</option>`).join('')}</select>`;
 const segments=(id,arr,idx)=>'<div class="ph-seg">'+arr.map((n,i)=>btn('set:'+id+':'+i,escape(n),idx===i?'on':'')).join('')+'</div>';
 const back=glyph('M15 5l-7 7 7 7',16),next=glyph('M9 5l7 7-7 7',16),plus=glyph('M12 5v14M5 12h14',19),refresh=glyph('M4 5v6h6M4 9a8 8 0 1 1 1 8',16);
 const flip=(id,value)=>row(btn(id+':-1',back,'ph-icon','上一项'),'<b class="ph-fill">'+escape(value)+'</b>',btn(id+':1',next,'ph-icon','下一项'));
 const choose=(c)=>{const list=types[c.kind].choices.filter(permitted);return '<div class="ph-picker">'+list.map(id=>btn('app:'+id,icon(id),String(c.app)===String(id)?'on':'','切换到'+name(id))).join('')+'</div>'};
 const storeSkin={11:'#da263b',12:'#0ca969',37:'#1685ee',35:'#865adf',22:'#cf6846',20:'#10836e',5:'#3768de',25:'#467afa',32:'#28b697',codex:'#186bd9',29:'#3673da',edge:'#1288bb',8:'#934af6',9:'#15bcc7',27:'#e84951',voice:'#5268de',42:'#ed6090',4:'#28c8c2',44:'#16a465',1:'#24a83c',6:'#357dfa',40:'#da383a',28:'#7053aa',3:'#0b99be',power:'#20ae7a',calc:'#ea8031',todo:'#3c67d9',alarms:'#f28e4a',word:'#2169c1',excel:'#17804b',ppt:'#ce522f',blender:'#e98132',paint:'#b64a7e',photos:'#3079ca',audio:'#456bec',network:'#1597ad',bin:'#638ca9',explorer:'#cf9338',brand:'#9573e7'};
 const defaultDark=['9','4','11','27','28','calc','alarms','photos','blender','brand'];
 function skin(c,el){
   themeShelves.style(c,el);
   const key=String(target(c)??c.app??''),m=c.skin||'auto',sys=data.colors||{light:true};
   let dark=!themeShelves.daylight(current),color=storeSkin[key]||'#706bcc';
   if(key==='35'||key==='22'){const t=key==='35'?sys.tone:sys.claude;dark=t==='dark'||(t!=='light'&&!sys.light);if(key==='35'&&/^#[0-9a-f]{6}$/i.test(sys.ink))color=sys.ink}
   if(m==='desk'){color=accents[current]||'#a894e2';dark=!themeShelves.daylight(current)}
   if(m==='light'||m==='dark')dark=m==='dark';
   if(c.kind==='group'&&m==='auto')dark=true;
   if((m==='auto'||m==='desk')&&((c.transparency||0)>=42||themeShelves.design()==='radio'||current===39))dark=true;
   const token=key+' '+m+' '+dark+' '+color;
   if(el.dataset.palette===token)return;
   el.dataset.palette=token;el.dataset.appkey=key;el.classList.toggle('ph-night',dark);el.classList.toggle('ph-day',!dark);el.style.setProperty('--brand',color);
   el.dataset.tint=dark?'night':'paper';
 }
 function paintAll(){for(const [id,el] of nodes){const c=find(id);if(c)skin(c,el)}}
 function skinMenu(c){
   const m=c.skin||'auto';
   return '<div class="ph-style" aria-label="外观">'+[['auto','应用配色'],['desk','跟随桌面'],['light','浅色'],['dark','深色']].map(([v,t])=>'<button data-set="'+(v==='light'?'style':'skin-'+v)+'" aria-pressed="'+(m===v)+'">'+t+'</button>').join('')+'</div>';
 }
 const genres=['写实摄影','手绘动画','微缩模型','水彩插画','极简海报'],lights=['晨雾柔光','晴日逆光','蓝调夜色','霓虹剪影','金色夕照'],aspects=['16:9','9:16','1:1','3:4'];
 const rates=[24,25,30,50,60],resolutions=[720,1080,1440,2160],speeds=[180,220,260,300];
 const zones=[['北京','Asia/Shanghai'],['东京','Asia/Tokyo'],['新加坡','Asia/Singapore'],['伦敦','Europe/London'],['巴黎','Europe/Paris'],['纽约','America/New_York'],['洛杉矶','America/Los_Angeles'],['悉尼','Australia/Sydney'],['迪拜','Asia/Dubai']];
 const timerVal=s=>(s.done||0)+(s.start?Math.max(0,Date.now()-s.start)/1000:0);
 const renderers={},handlers={},patchers={};
 const body=k=>nodes.get(k)?.querySelector('.ph-body');
 function draw(k){
    if(k==='month'&&agenda.active())return;
    const c=find(k),el=body(k);if(!c||!el||!renderers[k])return;
    const old=el.querySelector('.ph-list')?.scrollTop||0;
    el.innerHTML=renderers[k](state(k),c);const list=el.querySelector('.ph-list');if(list)list.scrollTop=old;
    patch(k);
 }
 function patch(k){if(patchers[k]&&body(k))patchers[k](state(k),body(k),find(k))}
 function sync(c,el){skin(c,el);if(!types[c.kind].mobile)return;
   const token=String(c.app)+c.small;
   if(token!==el.dataset.render){el.dataset.render=token;draw(c.kind)}
 }
 const $=(el,field)=>el.querySelector('[data-field="'+field+'"]');
 const txt=(el,selector,value)=>{const e=el.querySelector(selector);if(e&&e.textContent!==String(value))e.textContent=value};
 const summary=()=>'<b class="ph-readout"></b>';
 const compose=(ph,s)=>row(input('draft',ph,s.draft||'',70),btn('add',plus,'ph-primary ph-icon','添加'));
 function list(s,k){
    return '<div class="ph-list">'+(s.items?.map((q,i)=>row(btn('check:'+i,q.done?'✓':'','ph-check'+(q.done?' done':''),q.done?'恢复':'完成'),btn('entry:'+i,escape((k==='tasks'&&q.date&&q.date!==agenda.key(new Date())?q.date.slice(5)+' · ':'')+q.text),'ph-fill ph-line'+(q.done?' done':''),k==='tasks'?'复制内容':'复制片名并打开应用'),btn('drop:'+i,'×','ph-icon ph-delete','移除'))).join('')||hint(k==='tasks'?'写下一件今天想完成的事':'记下片名，点击片名复制并打开应用'))+'</div>';
 }
 renderers.tasks=s=>{const n=s.items?.length||0,d=s.items?.filter(x=>x.done).length||0;return row('<b class="ph-fill">本地待办　'+d+' / '+n+'</b>',btn('copy','复制未完成'))+'<div class="ph-bar"><i style="width:'+(n?100*d/n:0)+'%"></i></div>'+list(s,'tasks')+compose('添加待办，回车确认',s)};
 renderers.films=(s,c)=>choose(c)+list(s,'films')+compose('添加想看的片名',s);
 handlers.tasks=handlers.films=(s,c,a,i)=>{
   const items=s.items||(s.items=[]),v=items[i];
   if(a==='add'){if(!s.draft?.trim())return false;if(items.length>=50){message('已记 50 项，请先移除部分内容');return false}items.unshift({text:s.draft.trim(),done:false,...(c.kind==='tasks'?{date:agenda.key(new Date())}:{})});s.draft=''}
   if(a==='check'&&v)v.done=!v.done;
   if(a==='drop'&&v)items.splice(i,1);
   if(a==='entry'&&v){copy(v.text,c.kind==='films'?c.app:null);return false}
   if(a==='copy'){copy(items.filter(x=>!x.done).map(x=>x.text).join('\n'));return false}
 };
 renderers.jot=s=>area('draft','写下灵感，草稿仅存本机',s.draft,2400)+row(hint('本机草稿'),btn('copy','复制'),primary('note','复制并新建笔记'));
 handlers.jot=(s,c,a)=>{if(!s.draft?.trim())message('先写下想法');else if(a==='note')send('jot','',s.draft);else copy(s.draft);return false};
 renderers.search=(s,c)=>row(choose(c),select('engine',['必应','百度','Google'],s.engine||0))+row(input('query','输入搜索词',s.query,210),primary('go','搜索'));
 handlers.search=(s,c)=>{if(s.query?.trim())send('search',c.app,s.query.trim(),['bing','baidu','google'][s.engine||0]);else $(body('search'),'query').focus();return false};
 renderers.imagine=s=>input('subject','想画什么？',s.subject,220)+row(select('genre',genres,s.genre||0),select('light',lights,s.light||0))+segments('aspect',aspects,s.aspect||0)+row(btn('random','换个组合'),primary('send','复制并打开即梦'));
 handlers.imagine=(s,c,a)=>{if(a==='random'){s.genre=((s.genre||0)+1+Math.floor(4*Math.random()))%5;s.light=((s.light||0)+2)%5;return}if(s.subject?.trim())copy([s.subject.trim(),genres[s.genre||0],lights[s.light||0],'画幅 '+aspects[s.aspect||0]].join('，'),c.app);else message('请先写下画面主体');return false};

 const agenda=deskAgenda({layer,state,persist,draw,escape,glyph,message,body});
 const monthDate=s=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth()+(s.month||0),1)};
 renderers.month=(s,c)=>{
   const d=monthDate(s),now=new Date(),start=(d.getDay()+6)%7,year=d.getFullYear(),month=d.getMonth()+1,end=new Date(year,month,0).getDate(),day=Math.min(s.day||now.getDate(),end);
   const cells=Array.from({length:c.small?7:42},(_,j)=>{
     const k=j+1-start+(c.small?Math.floor((day+start-1)/7)*7:0);
     return k<1||k>end?'<span></span>':btn('day:'+k,k,(day===k?'on ':'')+(!s.month&&k===now.getDate()?'today ':'')+(agenda.marked(agenda.key(new Date(year,month-1,k)))?'has-plan':''));
   });
   return row(btn('month:-1',back,'ph-icon','上个月'),'<b class="ph-fill">'+year+'年 '+month+'月</b>',btn('today','今天'),btn('month:1',next,'ph-icon','下个月'))+
    '<div class="ph-calendar">'+[...'一二三四五六日'].map(t=>'<span>'+t+'</span>').join('')+cells.join('')+'</div>'+
    row(input('hour','开始时间',s.hour||'10:00',5,'time'),primary('plan','＋ 安排'),btn('schedule','飞书新建'));
 };
 handlers.month=(s,c,a,i)=>{if(a==='month'){s.month=clamp((s.month||0)+Number(i),-120,120);s.day=1}if(a==='today'){s.month=0;s.day=null}if(a==='day')s.day=+i;
   if(a==='plan'||a==='day'){
     const d=monthDate(s),last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
     d.setDate(Math.min(s.day||new Date().getDate(),last));agenda.open(agenda.key(d),s.hour);
   }
   if(a==='schedule'){const d=monthDate(s),values=(s.hour||'10:00').split(':');d.setDate(s.day||new Date().getDate());d.setHours(+values[0],+values[1],0,0);send('calendar','',Math.floor(+d/1000));return false}};
 renderers.writer=s=>area('text','粘贴稿件，统计字数与口播时长',s.text,7800)+row(summary(),select('speed',speeds.map(n=>n+' 字/分'),s.speed??1))+row(btn('copy','复制统计'),primary('send','复制并打开 Word'));
 patchers.writer=(s,el)=>{const n=[...(s.text||'').replace(/\s+/g,'')].length;txt(el,'.ph-readout',n+' 字 · '+time(Math.ceil(n*60/speeds[s.speed??1])))};
 function totals(s){
    const vals=(s.cells||'').trim().split(/[\s，,、;；]+/).filter(Boolean);
    if(!vals.length)return '粘贴或输入一列数字';
    const a=vals.map(Number);if(a.some(x=>!Number.isFinite(x)))return '只支持数字，以空格或换行分隔';
    const sum=a.reduce((x,y)=>x+y,0);
    return ['合计','均值','最大','最小'][s.metric||0]+'  '+number([sum,sum/a.length,Math.max(...a),Math.min(...a)][s.metric||0]);
 }
 renderers.sheet=s=>area('cells','输入数字，用空格或换行分隔',s.cells,5000)+segments('metric',['合计','均值','最大','最小'],s.metric||0)+row(summary(),btn('copy','复制'),primary('send','转 Excel'));
 patchers.sheet=(s,el)=>txt(el,'.ph-readout',totals(s));
 handlers.writer=handlers.sheet=(s,c,a)=>{
   if(a==='send'){const value=c.kind==='writer'?s.text:(s.cells||'').split(/[\s，,、;；]+/).filter(Boolean).join('\r\n');if(c.kind==='sheet'&&(!value||!value.split('\r\n').every(x=>Number.isFinite(Number(x))))){message('请先输入一列数字');return false}copy(value,c.app)}
   else copy(body(c.kind).querySelector('.ph-readout').textContent);return false;
 };
 renderers.slides=s=>row(select('mins',[3,5,10,15,20,30].map(x=>x+' 分钟'),s.mins??2),btn('pages:-1','−','ph-icon','减少页数'),'<span>'+(s.pages||10)+' 页</span>',btn('pages:1','+','ph-icon','增加页数'))+
     row('<b class="ph-big"></b>',summary())+'<div class="ph-bar"><i></i></div>'+row(btn('reset','重置'),primary('run',s.start?'暂停排练':'开始排练'));
 patchers.slides=(s,el)=>{const n=s.pages||10,t=[3,5,10,15,20,30][s.mins??2]*60,x=timerVal(s);
    txt(el,'.ph-big',time(Math.max(0,Math.ceil(t-x))));txt(el,'.ph-readout',x>=t?'时间到':x>0?'建议第 '+(1+Math.floor(n*x/t))+' 页':'每页 '+(t/n).toFixed(1)+' 秒');el.querySelector('.ph-bar i').style.width=Math.min(100,100*x/t)+'%';
    if(x>=t&&s.start){s.done=t;s.start=0;persist('slides');txt(el,'[data-do=run]','重新排练')}};
 renderers.marker=(s,c)=>row('<b class="ph-big"></b>',choose(c))+aux(hint('本地秒表 · '+(s.marks?.length||0)+' 个标记，独立于录制'))+row(btn('reset','重置'),btn('mark','打点'),btn('export','复制'),primary('run',s.start?'暂停':'计时'));
 patchers.marker=(s,el)=>{let x=timerVal(s);txt(el,'.ph-big',time(x)+'.'+Math.floor(x*10)%10)};
 handlers.marker=handlers.slides=(s,c,a,i)=>{
   if(a==='run'){if(s.start){s.done=timerVal(s);s.start=0}else{if(c.kind==='slides'&&timerVal(s)>=[3,5,10,15,20,30][s.mins??2]*60)s.done=0;s.start=Date.now()}}
   if(a==='reset'){s.done=0;s.start=0;s.marks=[]}
   if(a==='pages')s.pages=clamp((s.pages||10)+Number(i),1,99);
   if(a==='mark'){if(!s.start){message('先启动秒表再打点');return false}const x=timerVal(s);(s.marks||=[]).push(time(x)+'.'+Math.floor(x*10)%10);if(s.marks.length>150)s.marks.shift();message('标记 '+s.marks.at(-1))}
   if(a==='export'){if(!s.marks?.length){message('先计时并打点');return false}copy(s.marks.map((t,j)=>t+'　片段 '+(j+1)).join('\n'));return false}
 };
 const fps=s=>rates[s.rate??2];
 const clockcode=s=>{const f=fps(s),v=clamp(Math.floor(Number(s.frame)||0),0,9999999);return [Math.floor(v/(3600*f)),Math.floor(v/(60*f))%60,Math.floor(v/f)%60,v%f].map(pad).join(':')};
 renderers.frames=s=>segments('rate',rates.map(x=>x+' fps'),s.rate??2)+'<b class="ph-big"></b>'+row(btn('step:-1','−','ph-icon','退一帧'),input('frame','帧数',s.frame??'0',7),hint('帧'),btn('step:1','+','ph-icon','进一帧'),primary('copy','复制'));
 patchers.frames=(s,el)=>txt(el,'.ph-big',clockcode(s));
 handlers.frames=(s,c,a,i)=>{if(a==='step')s.frame=clamp(Math.floor(Number(s.frame)||0)+ +i,0,9999999);if(a==='copy'){copy(clockcode(s));return false}};
 function sizeOf(s){const r=[[16,9],[4,3],[3,2],[1,1]][s.ratio||0],h=resolutions[s.res??1],w=Math.round(r[0]*h/r[1]);return s.portrait?[h,w]:[w,h]}
 renderers.sizes=s=>{const [w,h]=sizeOf(s);return segments('ratio',['16:9','4:3','3:2','1:1'],s.ratio||0)+row('<div class="ph-ratio"><i style="aspect-ratio:'+w+'/'+h+';'+(w>=h?'width:74px':'height:52px')+'"></i></div>','<b class="ph-readout">'+w+' × '+h+'</b>')+row(select('res',resolutions.map(n=>n+' p'),s.res??1),btn('turn',s.portrait?'转横屏':'转竖屏'),primary('copy','复制'))};
 handlers.sizes=(s,c,a)=>{if(a==='turn')s.portrait=!s.portrait;else{copy(sizeOf(s).join(' × '));return false}};
 function hueColor(h){
   const rgb=n=>{const k=(n+Number(h)/30)%12;return Math.round(255*(.6-.296*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};
   return ('#'+rgb(0)+rgb(8)+rgb(4)).toUpperCase();
 }
 renderers.palette=s=>{const hue=s.hue??268;return '<div class="ph-hues">'+[0,25,60,158,180].map(n=>btn('shade:'+n,'<span style="background:'+hueColor((+hue+n)%360)+'"></span>','','选择颜色')).join('')+'</div><input aria-label="色相" class="ph-spectrum" type="range" min="0" max="359" data-field="hue" value="'+clamp(+hue,0,359)+'">'+row(summary(),btn('rgb','复制 RGB'),primary('hex','复制 HEX'))};
 patchers.palette=(s,el)=>{txt(el,'.ph-readout',hueColor(s.hue??268));el.querySelectorAll('.ph-hues span').forEach((x,i)=>x.style.background=hueColor((Number(s.hue??268)+[0,25,60,158,180][i])%360))};
 handlers.palette=(s,c,a,i)=>{if(a==='shade'){s.hue=(Number(s.hue??268)+ +i)%360;return}const hex=hueColor(s.hue??268);copy(a==='hex'?hex:'rgb('+hex.slice(1).match(/../g).map(x=>parseInt(x,16)).join(', ')+')');return false};
 renderers.clips=s=>{const clips=data.clips;return row(hint(Array.isArray(clips)?'本地草稿 · '+clips.length:'本地草稿'),btn('reload',refresh,'ph-icon','刷新草稿'))+'<div class="ph-list">'+(clips?.map((q,i)=>btn('clip:'+i,'<i>'+pad(i+1)+'</i><span class="ph-line">'+escape(q.name)+'</span><small>'+time(q.seconds)+'</small>'+glyph('M3 6h7l2 2h9v11H3ZM3 10h18',16),'ph-clip','打开草稿所在文件夹')).join('')||hint(clips===undefined?'正在读取…':'暂未发现可定位的本地草稿'))+'</div>'};
 handlers.clips=(s,c,a,i)=>{if(a==='reload')send('refresh',256);else if(data.clips?.[i])send('clip',data.clips[i].token);return false};
 renderers.repo=()=>'<b class="ph-title ph-line">'+escape(data.repo?.folder||'连接本机 Git 项目')+'</b>'+row(glyph('M7 4v11c0 5 9 5 9 0V8m-9 8q9 0 9-8M5 4a2 2 0 1 1 4 0 2 2 0 1 1-4 0m9 2a2 2 0 1 1 4 0 2 2 0 1 1-4 0'),'<span class="ph-line ph-fill">'+escape(data.repo?.branch||'查看当前分支')+'</span>',btn('read',refresh,'ph-icon','刷新'))+row(btn('pick','选择项目'),data.repo?btn('copy','复制分支')+primary('open','文件夹'):'');
 handlers.repo=(s,c,a)=>{if(a==='copy')copy(data.repo?.branch);else send('repo',a);return false};
 renderers.zones=s=>[0,1].map(i=>row(select('zone'+i,zones.map(t=>t[0]),s['zone'+i]??(i?5:0)),'<small></small><b class="ph-city"></b>')).join('')+row(btn('offset:-1','−1 时'),btn('reset','当前时间'),btn('offset:1','+1 时'));
 patchers.zones=(s,el)=>{el.querySelectorAll('.ph-city').forEach((item,i)=>{const city=zones[s['zone'+i]??(i?5:0)],d=new Date(Date.now()+3600000*(s.diff||0)),v=new Intl.DateTimeFormat('zh-CN',{timeZone:city[1],hour:'2-digit',minute:'2-digit',hourCycle:'h23',month:'numeric',day:'numeric'}).format(d).split(' ');item.textContent=v.at(-1);item.previousElementSibling.textContent=v[0]})};
 handlers.zones=(s,c,a,i)=>s.diff=a==='reset'?0:clamp((s.diff||0)+ +i,-48,48);

 renderers.calc=s=>btn('copy','<small>'+escape((s.left??'')+' '+(s.op||''))+'</small><b>'+escape(s.value??'0')+'</b>','ph-result','复制结果')+'<div class="ph-keys">'+['C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','⌫','='].map(x=>btn('key:'+x,x,x==='='?'ph-primary':'')).join('')+'</div>';
 handlers.calc=(s,c,a,i)=>{
   if(a==='copy'){copy(s.value||'0');return false}
   let v=s.value||'0';
   if(i==='C'||!Number.isFinite(Number(v))){s.left=null;s.op=null;s.value='0';s.waiting=false;return}
   if(/^[0-9.]$/.test(i)){if(s.waiting)v='0';s.waiting=false;if(i==='.'&&v.includes('.'))return false;if(v.length<12)v=(v==='0'&&i!=='.'?'':v)+i}
   else if(i==='⌫'){v=v.slice(0,-1);if(!v||v==='-')v='0';s.waiting=false}
   else if(i==='±')v=number(-Number(v));
   else if(i==='%')v=number(Number(v)*(['+','−'].includes(s.op)?s.left:1)/100);
   else{
    if(s.op&&!s.waiting){
     const x=Number(s.left),y=Number(v);v=number(({'+':x+y,'−':x-y,'÷':x/y,'×':x*y})[s.op]);
    }
    s.left=i==='='?null:v;s.op=i==='='?null:i;s.waiting=true;
   }
   s.value=v;
 };
 const scales=[
   [['B','KB','MB','GB','TB'],[1,1024,1048576,1073741824,1099511627776]],
   [['秒','分钟','小时','天'],[1,60,3600,86400]],
   [['毫米','厘米','米','公里','英寸'],[1,10,1000,1000000,25.4]],
   [['克','千克','斤','吨'],[1,1000,500,1e6]]
 ];
 const conv=s=>{const [units,f]=scales[s.mode||0],i=s.src??2,j=s.dest??1;return number(Number(s.value??1)*f[i]/f[j])+' '+units[j]};
 renderers.convert=s=>{const [u]=scales[s.mode||0];return segments('mode',['大小','时间','长度','重量'],s.mode||0)+row(input('value','数值',s.value??1,16),select('src',u,s.src??2),btn('swap','⇄','ph-icon','交换单位'),select('dest',u,s.dest??1))+row(summary(),primary('copy','复制'))};
 patchers.convert=(s,el)=>txt(el,'.ph-readout',conv(s));
 handlers.convert=(s,c,a)=>{if(a==='copy'){copy(conv(s));return false}[s.src,s.dest]=[s.dest??1,s.src??2]};
 renderers.volume=()=>row(btn('mute',glyph('M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',23),'ph-icon','静音或恢复'),'<b class="ph-title ph-fill">—</b>',btn('down','−','ph-icon','减小音量'),btn('up','+','ph-icon','增大音量'))+'<input type="range" data-field="level" min="0" max="100" value="0" aria-label="系统音量">';
 patchers.volume=(s,el)=>{const v=data.volume,r=$(el,'level');if(r.matches(':active'))return;el.querySelectorAll('button,input').forEach(e=>e.disabled=!v);r.value=v?.level||0;r.style.setProperty('--level',r.value+'%');txt(el,'.ph-title',v?(v.muted?'静音 · ':'')+v.level+'%':v===null?'无音频设备':'读取中');el.querySelector('[data-do=mute]').setAttribute('aria-pressed',String(!!v?.muted))};
 handlers.volume=(s,c,a)=>{send('volume',a);return false};
 const speedsHistory=[];
 renderers.traffic=s=>row(hint('网卡实时速率'),btn('unit',s.bits?'Mbps':'MB/s'))+row(...['↓ 下载','↑ 上传'].map((n,i)=>'<div class="ph-flow"><small>'+n+'</small><b>—</b><svg viewBox="0 0 120 28" preserveAspectRatio="none"><polyline/></svg></div>'));
 patchers.traffic=(s,el)=>{const d=data.traffic;el.querySelectorAll('.ph-flow').forEach((e,i)=>{
   const f=i?'up':'down',v=d?.[f];txt(e,'b',v>=0?(v*(s.bits?8:1)/1e6).toFixed(2):d&&!d.online?'离线':'—');
   const arr=speedsHistory.map(t=>t[f]),m=Math.max(1,...arr);
   e.querySelector('polyline').setAttribute('points',arr.map((x,j)=>((j+20-arr.length)*120/19)+','+(26-x/m*24)).join(' '));
 })};
 handlers.traffic=s=>s.bits=!s.bits;
 renderers.battery=()=>row('<b class="ph-big"></b>',btn('reload',refresh,'ph-icon','刷新电量'))+'<div class="ph-cells">'+Array.from({length:20},()=>'<i></i>').join('')+'</div>'+hint('读取中');
 patchers.battery=(s,el)=>{const v=data.battery;txt(el,'.ph-big',v?.present?v.level+'%':'—');txt(el,'small',!v?'等待电源信息':!v.present?'无系统电池':v.line?v.charging?'正在充电':'已接通电源':'使用电池'+(v.left>0?' · 预计还剩 '+Math.ceil(v.left/60)+' 分钟':''));el.querySelectorAll('i').forEach((e,i)=>e.className=v?.level>5*i?'filled':'')};
 handlers.battery=()=>{send('refresh',64);return false};
 const placeNames={download:'下载',docs:'文档',pictures:'图片',desktop:'桌面',music:'音乐',video:'视频'};
 renderers.places=()=>'<div class="ph-places">'+Object.keys(placeNames).map((id,i)=>btn('folder:'+id,glyph(['M12 3v11m-4-4 4 4 4-4M4 15v5h16v-5','M6 3h8l4 4v14H6ZM9 12h6M9 16h5','M3 4h18v16H3ZM4 17l5-6 4 4 3-3 4 5M15 8h1','M3 4h18v13H3ZM12 17v4M8 21h8','M10 17V6l10-2v11M10 17a3 3 0 1 1-3-3h3m10 1a3 3 0 1 1-3-3h3','M3 5h18v14H3ZM10 9l5 3-5 3Z'][i],22)+placeNames[id])).join('')+'</div>';
 handlers.places=(s,c,a,i)=>{send('folder',i);return false};
 renderers.looks=s=>'<div class="ph-wall">'+btn('prev',back,'ph-icon','上一个')+'<span class="ph-line">'+escape(s.mode?paperSource[picture]:kineticNames[current])+'</span>'+btn('next',next,'ph-icon','下一个')+'</div>'+row(segments('mode',['桌面','壁纸'],s.mode||0),btn('motion',deskMovie?motionActive?'暂停':'播放':'静态'),btn('library','图库'));
 handlers.looks=(s,c,a)=>{if(a==='library')mix();else if(a==='motion'){flipMotion();draw('looks')}else{const n=a==='prev'?-1:1;if(s.mode){const wp=(picture-1+n+art.length-1)%(art.length-1)+1;remembered[current]=wp;changeTheme(current,wp)}else changeTheme(wrapTheme(current+n))}return false};
 const albumKey=storeKey+'.album',getAlbum=()=>{let a=storageRead(albumKey);return Array.isArray(a)?a.filter(x=>typeof x==='string'&&x.startsWith('data:image/jpeg;base64,')).slice(0,8):[]};
 let photos=null;
 renderers.photos=s=>{
    if(!photos)photos=getAlbum();
    const src=photos[(s.idx||0)%photos.length];
    return '<div class="ph-photo">'+(src?'<img alt="选中的本机照片" src="'+escape(src)+'">':'<span>选择 1 至 8 张本地照片</span>')+'</div><input type="file" accept="image/jpeg,image/png,image/webp" multiple hidden>'+row(btn('pick',src?'换照片':'选择照片'),src?btn('prev',back,'ph-icon','上一张')+btn('auto',s.auto?'暂停':'轮播')+btn('next',next,'ph-icon','下一张')+btn('clear','清除'):'');
 };
 async function readAlbum(input){
   const arr=[];
   for(const file of [...input.files].slice(0,8)){
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>24000000)continue;
    try{
      const src=await createImageBitmap(file),f=Math.min(1,520/Math.max(src.width,src.height)),cnv=document.createElement('canvas');
      cnv.width=Math.max(1,Math.floor(src.width*f));cnv.height=Math.max(1,Math.floor(src.height*f));
      cnv.getContext('2d').drawImage(src,0,0,cnv.width,cnv.height);src.close();arr.push(cnv.toDataURL('image/jpeg',.86));
    }catch{}
   }
   if(!arr.length){message('请选择 24 MB 以内的 JPG、PNG 或 WebP');return}
   try{localStorage.setItem(albumKey,JSON.stringify(arr));photos=arr;const s=state('photos');s.idx=0;s.auto=arr.length>1;persist('photos');draw('photos')}catch{message('相框空间不足，请减少照片数量')}
 }
 handlers.photos=(s,c,a)=>{if(a==='pick'){const inp=body(c.kind).querySelector('[type=file]');inp.onchange=()=>readAlbum(inp);inp.click();return false}
   if(a==='clear'){s.idx=0;photos=[];s.auto=false;localStorage.removeItem(albumKey)}
   else if(a==='auto')s.auto=!s.auto;else if(photos.length)s.idx=((s.idx||0)+(a==='prev'?-1:1)+photos.length)%photos.length};
 function onControl(e){
   const field=e.target.dataset.field;if(!field)return;const k=e.target.closest('.ds-card')?.dataset.kind;if(!k||!types[k].mobile)return;
   const s=state(k),v=e.target.value,sel=e.target.tagName==='SELECT';
   if(field==='level'){e.target.style.setProperty('--level',v+'%');if(e.type==='change')send('volume',v);else txt(body(k),'.ph-title',v+'%');return}
   if(sel&&e.type==='input')return;
   if(k==='frames'&&field==='frame'){s.frame=e.target.value=v.replace(/\D/g,'')}
   else s[field]=sel||field==='hue'?+v:v;
   if(field==='hour'&&e.type==='input')return;
   if(sel||field==='hour'){if(k==='slides'){s.start=0;s.done=0}persist(k);draw(k)}
   else{
      if(['jot','tasks','films','palette','frames','convert'].includes(k))persist(k);
      patch(k);
   }
 }
 layer.addEventListener('input',onControl);layer.addEventListener('change',onControl);
 layer.addEventListener('keydown',e=>{
    const k=e.target.closest('.ds-card')?.dataset.kind;
    if(!k||e.isComposing)return;
    if((e.key===' '||e.key==='Enter')&&e.target.closest('button'))e.stopPropagation();
    if(e.key==='Enter'&&e.target.tagName==='INPUT'&&['tasks','films','search'].includes(k)){
      e.preventDefault();e.stopPropagation();body(k).querySelector('[data-do='+(k==='search'?'go':'add')+']').click()
    }
 });
 function click(c,e){
   const k=c.kind;if(!types[k].mobile||!e.target.closest('.ph-body'))return false;
   const cmd=e.target.closest('[data-do]')?.dataset.do;if(!cmd)return true;
   const [a,i,v]=cmd.split(':'),s=state(k),d=types[k];
   if(a==='app'){if(d.choices?.some(q=>String(q)===i)&&permitted(i)){c.app=known(i);commit()}return true}
   if(a==='set'){s[i]=+v;if(k==='convert'){s.src=2;s.dest=1}}
   else if(handlers[k]?.(s,c,a,i)===false)return true;
   if(['tasks','films','jot','palette','zones','looks','marker','slides','photos','sizes','frames','calc','convert'].includes(k))persist(k);
   draw(k);
   if(k==='tasks'){agenda.changed();draw('month')}
   if(a==='add')$(body(k),'draft')?.focus();
   return true;
 }
 let pulse=null,albumTick=0,zoneTick=0,lastRepo=0;
 function tick(){
   const t=Date.now();
   if(find('marker')&&state('marker').start)patch('marker');
   if(find('slides')&&state('slides').start)patch('slides');
   if(t-zoneTick>10000&&find('zones')){patch('zones');zoneTick=t}
   if(find('photos')&&state('photos').auto&&photos?.length>1&&t-albumTick>=12000){if(albumTick){const s=state('photos');s.idx=((s.idx||0)+1)%photos.length;draw('photos')}albumTick=t}
   if(find('repo')&&t-lastRepo>30000){lastRepo=t;send('repo','read')}
 }
 function feeds(on,items){
   clearInterval(pulse);pulse=null;
   if(!on)return 0;
   if(items.some(c=>['slides','marker','photos','zones','repo'].includes(c.kind))){tick();pulse=setInterval(tick,find('marker')?200:1000)}
   return items.reduce((m,c)=>m|(String(c.app)==='35'?1024:String(c.app)==='22'?2048:0),items.some(c=>!c.skin||c.skin==='auto')?512:0);
 }
 function sceneChange(){paintAll();draw('looks')}
 function receive(v){
   if(v.kind==='hello'){for(const k of nodes.keys())if(types[k]?.choices)draw(k);return}
   if(v.kind==='notice'){message(v.text);return}
   if(v.kind!=='service')return;
   const k=v.service;
   if(k==='colors'){data.colors=v.data;paintAll();return}
   if(!find(k))return;
   data[k]=v.data;
   if(k==='traffic'&&v.data?.up>=0){speedsHistory.push(v.data);if(speedsHistory.length>20)speedsHistory.shift()}
   if(k==='repo'||k==='clips')draw(k);else patch(k);
 }
 window.addEventListener('storage',e=>{
    if(e.key===albumKey){photos=null;draw('photos');return}
    for(const [k] of defs)if(e.key===keyOf(k)){
      const el=body(k);if(el?.contains(document.activeElement)&&document.activeElement.matches('input,textarea'))return;
      cache.delete(k);draw(k);if(k==='tasks'){agenda.changed();draw('month')}return;
    }
 });
 function example(c,el){
   const k=c.kind,s={};let markup;
   if(k==='tasks')s.items=[{text:'确定今天的拍摄主题',done:true},{text:'整理素材',done:false}];
   if(k==='films')s.items=[{text:'周末片单',done:false}];
   if(k==='jot')s.draft='在窗边等一束光。';
   if(k==='frames')s.frame='540';
   if(k==='sheet')s.cells='18  36  42';
   if(k==='writer')s.text='给今天的片子写几句旁白。';
   if(k==='imagine')s.subject='日落时分的海边车站';
   if(k==='calc')s.value='256';
   if(k==='palette')s.hue=215;
   const slot=el.querySelector('.ph-body');
   const sample={volume:{level:54,muted:false},traffic:{online:true,down:8260000,up:869000},battery:{present:true,level:82,line:false},clips:[{name:'海边日落',seconds:58},{name:'城市漫游',seconds:134}],repo:{folder:'风铃岛桌面',branch:'main'}};
   const real=data[k];
   try{
     if(sample[k])data[k]=sample[k];
     if(k==='photos'){
       slot.innerHTML='<div class="ph-photo"><img alt="" src="'+tiny[7]+'"></div>'+row(btn('pick','换照片'),btn('prev',back,'ph-icon'),btn('auto','轮播'),btn('next',next,'ph-icon'),btn('clear','清除'));
     }else if(slot){slot.innerHTML=renderers[k](s,c);patchers[k]?.(s,slot,c)}
     else if(k==='music'){txt(el,'.ds-track strong',device.music.title||'歌曲名称');txt(el,'.ds-track span',device.music.artist||'点歌名展开歌词')}
     else if(k==='drive')el.querySelector('.ds-vols').innerHTML='<div><b>C:</b><span>本地磁盘</span><i style="--used:62%"></i></div><div><b>D:</b><span>本地磁盘</span><i style="--used:37%"></i></div>';
     else if(k==='stats')el.querySelectorAll('.ds-meters strong').forEach((x,i)=>x.textContent=i?'62%':'15%');
     else if(k==='focus'){txt(el,'time','25:00');txt(el,'.ds-count small','专注 · 25 分钟')}
     else if(k==='clock'){
       const dt=new Date();txt(el,'time',pad(dt.getHours())+':'+pad(dt.getMinutes()));txt(el,'.ds-time b',(dt.getMonth()+1)+'月'+dt.getDate()+'日');
       el.querySelector('.ds-week').innerHTML=Array.from('一二三四五六日',(n,i)=>'<span><small>'+n+'</small><b>'+new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()-(dt.getDay()+6)%7+i).getDate()+'</b></span>').join('');
     }else if(k==='recent')txt(el,'.ds-docs','添加后显示本机最近使用的文档');
     else if(k==='group')el.querySelector('.ds-pins').innerHTML=pins.map(id=>'<button>'+icon(id)+'<span>'+name(id)+'</span></button>').join('');
   }finally{if(sample[k])data[k]=real}
   skin(c,el)
 }
 return {agenda,example,sync,feeds,click,receive,skin,skinMenu,sections,sceneChange};
}

