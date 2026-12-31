// The player controls stay independent from the title (details) and artwork (open).
function listeningPanel({message,layout,go,find,nodes,icon,name,target,glyph}){
 let expanded=false,key='',lines=[],lengthHint=0,currentLine=-2;
 const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
 const panel=()=>nodes.get('music')?.querySelector('.lp-inner');
 const wordsHtml=()=>`<button class="lp-word" data-listen="words" title="桌面歌词" aria-label="桌面歌词">词</button>`;
 const markup=()=>`<span class="lp-rail" hidden><i></i></span><div class="lp-inner" hidden>
  <div class="lp-position"><span></span><span></span></div>
  <div class="lp-verses" aria-live="off"><small></small><b></b><small></small></div>
 </div>`;
 const tray=document.createElement('button');tray.type='button';tray.className='lp-tray';tray.textContent='词';tray.hidden=true;
 wq('.wg-music').append(tray);
 tray.onclick=e=>{e.stopPropagation();if(device.music.nativeWords)post('media:words')};
 let gen=0,received=false,tries=0,retryAfter=0,automatic=false,mark=0,tick=0,anchor=0;
 function parseLyrics(lrc){
       const shift=(Number(lrc.match(/\[offset:([+-]?\d+)\]/i)?.[1])||0)/1000;
       const length=lrc.match(/\[length:\s*(\d+):([0-5]\d(?:\.\d+)?)\]/i);
       const data=[];
       for(const row of lrc.split(/\r?\n/)){
         const words=row.replace(/\[[^\]\r\n]{0,40}\]/g,'').trim().slice(0,110);
         if(!words)continue;
         for(const t of row.matchAll(/\[(\d{1,3}):([0-5]\d(?:[.:]\d{1,3})?)\]/g)){
           data.push([+t[1]*60+Number(t[2].replace(':','.'))-shift,words]);if(data.length>=3000)break;
         }
         if(data.length>=3000)break;
       }
       return {data:data.sort((a,b)=>a[0]-b[0]),length:length?+length[1]*60+Number(length[2]):0};
 }
 function loadLocal(m){
   if(!nativeMode||!expanded||lines.length||!m.title||String(m.player)!=='11'||Date.now()<retryAfter)return;
   tries++;retryAfter=Date.now()+(tries===1?1900:tries===2?5500:30000);
   post('xw:'+JSON.stringify({op:'lyrics',id:String(++gen),text:m.title,option:m.artist||'',seconds:m.duration||0}));
 }
 if(nativeMode)window.chrome.webview.addEventListener('message',e=>{
   const d=e.data,m=device.music;
   if(d.kind!=='localLyrics'||d.token!==String(gen)||d.title!==m.title||d.artist!==(m.artist||'')||lines.length||!expanded)return;
   received=true;
   if(d.data?.words&&d.data.seconds>0){
      const pack=parseLyrics(d.data.words);lines=pack.data;lengthHint=d.data.seconds;automatic=!!lines.length;currentLine=-2;
   }
   refresh();
 });
 function resetAuto(){gen++;tries=0;retryAfter=0;automatic=false;received=false;clearTimeout(tick)}
 function clear(){resetAuto();lines=[];lengthHint=0;currentLine=-2}
 function fold(on){expanded=on;if(!on)gen++;clearTimeout(tick);if(on){retryAfter=0;tries=0} const c=nodes.get('music');if(!c)return;const p=panel();
   c.classList.toggle('lp-open',on);p.hidden=!on;
   c.querySelector('.ds-track').setAttribute('aria-expanded',String(on));
   c.classList.toggle('ds-mini',!on&&find('music').small);
   layout();
 }
 function refresh(){
   if(document.documentElement.hasAttribute('data-obscured')){clearTimeout(tick);return}
   const m=device.music,ready=m.status==='ready',official=ready&&!!m.nativeWords,vis=official&&m.wordsVisible;
   const unit=nodes.get('music'),next=ready?(m.player+' / '+m.title+' / '+m.artist):'';
   if(key!==next){clear();key=next}
   const wordsLabel=official?(vis?'关闭':'开启')+'网易云桌面歌词':'展开歌词面板';
   tray.hidden=!official;tray.title=wordsLabel;tray.setAttribute('aria-pressed',String(!!vis));
   if(!unit){expanded=false;clear();return}
   const b=unit.querySelector('[data-listen=words]'),track=unit.querySelector('.ds-track');
   b.setAttribute('aria-pressed',String(!!(vis||expanded&&!official)));b.title=wordsLabel;b.setAttribute('aria-label',wordsLabel);
   const f=Number.isFinite(m.fraction)&&m.fraction>=0?Math.min(1,m.fraction):-1;
   const rail=unit.querySelector('.lp-rail');rail.hidden=f<0;
   if(f>=0)rail.firstChild.style.transform='scaleX('+f+')';
   track.title=ready?[m.title,m.artist].filter(Boolean).join(' · ')+'　'+(expanded?'收起':'展开')+'歌词面板':'打开'+name(target(find('music')));
   track.setAttribute('aria-label',track.title);
   clearTimeout(tick);
   if(!expanded)return;
   loadLocal(m);
   if(mark!==m){mark=m;anchor=performance.now()}
   const p=panel(),status=p.querySelector('.lp-position');
   status.firstChild.textContent=!ready?'等待播放器':m.transport===false?'已识别曲目':m.playing?'正在播放':'已暂停';
   status.lastChild.textContent=m.duration>0?time(m.position)+' / '+time(m.duration):f>=0?Math.round(f*100)+'%':'';
   const q=p.querySelector('.lp-verses');
   p.dataset.source=automatic?'netease':'waiting';
   if(automatic)status.firstChild.textContent='网易云同步 · '+(m.playing?'播放中':'已暂停');
   for(const row of q.children){
     if(official){
       row.dataset.listen='showWords';row.title='打开网易云桌面歌词';
       if(row.tagName==='B'){row.setAttribute('role','button');row.tabIndex=0}
     }else{
       delete row.dataset.listen;row.title='';row.removeAttribute('role');row.removeAttribute('tabindex');
     }
   }
   function say(prev,line,after){q.firstChild.textContent=prev;q.children[1].textContent=line;q.lastChild.textContent=after}
   let pos=m.duration>0?m.position:lengthHint>0&&f>=0?lengthHint*f:-1;
   if(pos>=0&&automatic){
     if(m.playing){pos+=Math.min(.95,(performance.now()-anchor)/1000);tick=setTimeout(refresh,150)}
     status.lastChild.textContent=time(Math.min(pos,lengthHint))+' / '+time(lengthHint);
   }
   if(!lines.length){
     say('',!ready?'等待播放':official?(vis?'网易云桌面歌词已开启':received?'点击开启桌面歌词':'正在同步歌词…'):'暂无同步歌词','');
   }else{
     if(pos<0){say('',lines[0][1],lines[1]?.[1]||'');currentLine=-2;return}
     const t=pos;let i=-1;
     for(let j=0;j<lines.length&&lines[j][0]<=t;j++)i=j;
     if(currentLine!==i){
       const forward=i>currentLine;
       say(lines[i-1]?.[1]||'',lines[i]?.[1]||'前奏',lines[i+1]?.[1]||'');
       if(currentLine>=-1&&!reduced())for(const child of q.children)child.animate([{transform:'translateY('+(forward?20:-20)+'px)',opacity:.35},{transform:'translateY(0px)',opacity:1}],{duration:285,easing:'cubic-bezier(.2,.8,.2,1)'});
       currentLine=i
     }
   }
 }
 function openWords(){
   if(!device.music.nativeWords)return;
   retryAfter=Date.now()+900;tries=0;
   if(!device.music.wordsVisible)post('media:showWords');
   clearTimeout(tick);tick=setTimeout(refresh,1000);
 }
 document.addEventListener('click',e=>{
   if(!expanded||e.target.closest('button,input,textarea,select,a,[role=button],[data-slot],[data-listen],#ds-pop,.ds-card'))return;
   fold(false);
 },true);
 document.addEventListener('keydown',e=>{
   if(!expanded||!e.target.closest('.lp-verses b[data-listen]')||!['Enter',' '].includes(e.key))return;
   e.preventDefault();e.stopPropagation();openWords();
 },true);
 function click(c,e){
   if(c.kind!=='music')return false;
   const cmd=e.target.closest('[data-listen]')?.dataset.listen,m=device.music;
   if(cmd==='words'){
     if(m.nativeWords){retryAfter=Date.now()+900;tries=0;post('media:words')}else if(m.status==='ready')fold(!expanded);else go(c);
   }else if(cmd==='track'){if(m.status==='ready'||expanded)fold(!expanded);else go(c)}
   else if(cmd==='showWords'){openWords();return true}
   else if(expanded&&!e.target.closest('button,[data-act],input,a'))fold(false);
   else return false;
   refresh();return true;
 }
 return {markup,wordsHtml,click,refresh,isOpen:()=>expanded,collapse:()=>{expanded=false;clearTimeout(tick)}};
}
