// The player controls stay independent from the title (details) and artwork (open).
function listeningPanel({message,layout,go,find,nodes,icon,name,target,glyph}){
 let expanded=false,key='',lines=[],offset=0,lengthHint=0,currentLine=-2;
 const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
 const panel=()=>nodes.get('music')?.querySelector('.lp-inner');
 const pic=glyph('M5 9V5h14v14H9M5 15h6M5 19h2M9 9h6',16);
 const wordsHtml=()=>`<button class="lp-word" data-listen="words" title="桌面歌词" aria-label="桌面歌词">词</button>`;
 const markup=()=>`<span class="lp-rail" hidden><i></i></span><div class="lp-inner" hidden>
  <div class="lp-position"><span></span><span></span></div>
  <div class="lp-verses" aria-live="off"><small></small><b></b><small></small></div>
  <div class="lp-row"><button data-listen="native">桌面歌词</button><button data-listen="import">${pic} 导入 LRC</button><button data-listen="fold">收起</button></div>
  <div class="lp-sync" hidden><button data-listen="earlier" title="歌词提前半秒">提前</button><span></span><button data-listen="later" title="歌词延后半秒">延后</button><button data-listen="clear">移除歌词</button></div>
  <input type="file" accept=".lrc,.txt" hidden>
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
   post('xw:'+JSON.stringify({op:'lyrics',id:String(++gen),text:m.title,option:m.artist||''}));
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
 function clear(){resetAuto();lines=[];lengthHint=0;offset=0;currentLine=-2;
   const q=panel()?.querySelector('.lp-verses');
   if(q?.querySelector('input'))q.innerHTML='<small></small><b></b><small></small>';
 }
 function fold(on){expanded=on;clearTimeout(tick);if(on){retryAfter=0;tries=0} const c=nodes.get('music');if(!c)return;const p=panel();
   c.classList.toggle('lp-open',on);p.hidden=!on;
   c.querySelector('.ds-track').setAttribute('aria-expanded',String(on));
   c.classList.toggle('ds-mini',!on&&find('music').small);
   layout();
 }
 function refresh(){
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
   const p=panel(),status=p.querySelector('.lp-position'),ctl=p.querySelector('[data-listen=native]');
   ctl.hidden=!official;ctl.textContent=vis?'关桌面歌词':'开桌面歌词';
   p.querySelector('[data-listen=import]').disabled=!ready;
   status.firstChild.textContent=!ready?'等待播放器':m.transport===false?'已识别曲目':m.playing?'正在播放':'已暂停';
   status.lastChild.textContent=m.duration>0?time(m.position)+' / '+time(m.duration):f>=0?Math.round(f*100)+'%':'';
   const q=p.querySelector('.lp-verses'),sync=p.querySelector('.lp-sync');sync.hidden=!lines.length||automatic;
   p.dataset.source=automatic?'netease':lines.length?'local':'waiting';
   if(automatic){status.firstChild.textContent='网易云同步 · '+(m.playing?'播放中':'已暂停');
     p.querySelector('[data-listen=import]').title='使用自己的歌词文件代替自动同步';
   }
   function say(prev,line,after){if(q.querySelector('input'))q.innerHTML='<small></small><b></b><small></small>';q.firstChild.textContent=prev;q.children[1].textContent=line;q.lastChild.textContent=after}
   let pos=m.duration>0?m.position:lengthHint>0&&f>=0?lengthHint*f:-1;
   if(pos>=0&&automatic){
     if(m.playing){pos+=Math.min(.95,(performance.now()-anchor)/1000);tick=setTimeout(refresh,150)}
     status.lastChild.textContent=time(Math.min(pos,lengthHint))+' / '+time(lengthHint);
   }
   if(!lines.length){
     const cloud=String(m.player)==='11';
     say('',!ready?'先在播放器里选一首歌':cloud?(received?'暂未匹配到这首歌的歌词':'正在同步网易云歌词…'):'导入这首歌的 LRC 文件',
         !ready?'切歌后会自动更新':cloud?(received?(vis?'等待网易云更新歌词':'可开启桌面歌词后重试'):''):'仅在本次播放期间显示');
   }else{
     sync.querySelector('span').textContent=(offset>0?'+':'')+offset.toFixed(1)+' 秒';
     sync.querySelectorAll('button:not([data-listen=clear])').forEach(b=>b.disabled=pos<0);
     if(pos<0){
       if(currentLine!==-3){say('缺少时长，请点这里填写',lines[0][1],lines[1]?.[1]||'');currentLine=-3}
       q.dataset.manual='yes';q.title='填写歌曲总时长，配合播放器进度同步';return;
     }
     const t=pos-offset;let i=-1;
     for(let j=0;j<lines.length&&lines[j][0]<=t;j++)i=j;
     if(currentLine!==i){
       const forward=i>currentLine;
       say(lines[i-1]?.[1]||'',lines[i]?.[1]||'前奏',lines[i+1]?.[1]||'');
       if(currentLine>=-1&&!reduced())for(const child of q.children)child.animate([{transform:'translateY('+(forward?20:-20)+'px)',opacity:.35},{transform:'translateY(0px)',opacity:1}],{duration:285,easing:'cubic-bezier(.2,.8,.2,1)'});
       currentLine=i
     }
   }
   delete q.dataset.manual;q.title='';
 }
 function choose(c,p){
    const input=p.querySelector('input[type=file]'),before=key;
    input.onchange=async()=>{
      const file=input.files?.[0];input.value='';if(!file)return;
      if(!/\.(lrc|txt)$/i.test(file.name)||file.size>262144){message('请选择 256 KB 以内的 LRC 或带时间标签的 TXT');return}
      try{
       const buf=await file.arrayBuffer();if(before!==key||!p.isConnected)return;
       let lrc=new TextDecoder().decode(buf);
       if(lrc.includes('\ufffd'))lrc=new TextDecoder('gb18030').decode(buf);
       const pack=parseLyrics(lrc),data=pack.data;
       if(!data.length){message('文件里没有 [00:00.00] 这样的歌词时间标签');return}
       clear();lines=data;lengthHint=pack.length;
       refresh();
      }catch{message('无法读取这个歌词文件')}
    };
    input.click();
 }
 function click(c,e){
   const cmd=e.target.closest('[data-listen]')?.dataset.listen;
   if(c.kind!=='music'||!cmd&&!e.target.closest('.lp-inner'))return false;
   const p=panel(),m=device.music;
   if(cmd==='words'||cmd==='native'){
     if(m.nativeWords){retryAfter=Date.now()+1200;tries=0;post('media:words')}else if(m.status==='ready')fold(!expanded);else go(c);
   }else if(cmd==='fold')fold(false);
   else if(cmd==='track'){if(m.status==='ready'||expanded)fold(!expanded);else go(c)}
   else if(cmd==='import'){choose(c,p);return true}
   else if(cmd==='earlier'||cmd==='later')offset=Math.min(45,Math.max(-45,offset+(cmd==='earlier'?-0.5:0.5)));
   else if(cmd==='clear')clear();
   else if(cmd!=='duration'&&e.target.closest('[data-manual=yes]')){
     const q=p.querySelector('.lp-verses');
     if(q.querySelector('input'))return true;
     q.innerHTML='<small>歌曲总时长</small><div><input type="text" maxlength="6" placeholder="例如 04:15" aria-label="歌曲总时长"><button data-listen="duration">确定</button></div><small>用于同步本地歌词</small>';
     const inp=q.querySelector('input');inp.focus();inp.onkeydown=ev=>{if(ev.key==='Enter')q.querySelector('button').click()};return true;
   }
   if(cmd==='duration'){
     const v=p.querySelector('.lp-verses input')?.value?.trim().match(/^(\d{1,3}):([0-5]\d)$/);
     if(!v||!(+v[1]||+v[2])){message('时长请填 分:秒');return true}
     lengthHint=Number(v[1])*60+Number(v[2]);currentLine=-2;
     p.querySelector('.lp-verses').innerHTML='<small></small><b></b><small></small>';
   }
   refresh();return true;
 }
 return {markup,wordsHtml,click,refresh,isOpen:()=>expanded,collapse:()=>{expanded=false;clearTimeout(tick)}};
}
