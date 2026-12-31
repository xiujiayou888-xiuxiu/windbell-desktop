using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using System.Diagnostics;
using System.Drawing;
using System.Windows.Forms;
partial class MainWindow {
 static readonly string PaceScript=@"(()=>{
   window.panelRows=null;
   const runs=[],frame=()=>new Promise(r=>requestAnimationFrame(r)),nap=ms=>new Promise(r=>setTimeout(r,ms));
   const stats=()=>{const v=deskMovie?.node;if(v?.tagName!=='VIDEO')return [0,0,deskMovie?.position];
    const a=picture===1?[...scene.querySelectorAll('video')]:[v];
    return a.reduce((p,x)=>{const q=x.getVideoPlaybackQuality();p[0]+=q.totalVideoFrames;p[1]+=q.droppedVideoFrames;return p},[0,0,v.currentTime])};
   (async()=>{
    for(let n=0;n<7;n++){
     await nap(225);await frame();
     const pre=stats(),at=performance.now();wkey.click();
     const called=performance.now()-at,drifts=[];let last=at,first=null,firstClear=null;
     do{
        await frame();let t=performance.now();
        drifts.push(t-last);last=t;
        const op=+getComputedStyle(wg).opacity;
        if(first===null&&op>=.1)first=t-at;
        if(firstClear===null&&op>=.95)firstClear=t-at;
     }while(last-at<485);
     const after=stats();
     runs.push({n,called,first,firstClear,gap:Math.max(...drifts),long:drifts.filter(v=>v>40).length,frames:drifts.length,
       decoded:after[0]-pre[0],dropped:after[1]-pre[1],elapsed:after[2]-pre[2],visible:!wg.hidden});
     closeLayers();await frame();
    }
    window.panelRows=runs;
   })();
 })()";
 async Task CheckCardsOnDesktop(MainWindow page){
   Verify(Entry.Test&&DesktopApp.PlaneTest&&page.host.Attached(page.Handle),"only test the attached QA desktop");
   await page.core.ExecuteScriptAsync(@"window.cardOpens=[];chrome.webview.addEventListener('message',e=>{if(e.data.kind==='launch')cardOpens.push([e.data.id,e.data.ok])});used()");
   await page.RequirePage("box('.ds-card[data-tile=music] .ds-art')?.offsetWidth>0&&!box('#ds-layer').inert&&device.available.includes('11')","初始音乐插件");
   // The controller and the desktop share a profile but never an HTML document.
   await core.ExecuteScriptAsync("showWidgets();wq('#wg-add').click();wq('[data-put=stats]').click()");
   await page.RequirePage("box('.ds-card[data-kind=stats] [data-meter=ram] strong')?.textContent.endsWith('%')","控制台添加的状态组件没有在桌面收到数据");
   await page.core.ExecuteScriptAsync("showWidgets();wq('#wg-add').click();wq('[data-put=clock]').click()");
   await RequirePage("box('.ds-card[data-kind=clock] time')!==null","桌面添加的时钟没有回传");
   await page.core.ExecuteScriptAsync("showWidgets();wq('#wg-add').click();wq('[data-put=drive]').click()");
   await page.RequirePage("box('.ds-card[data-kind=drive] .ds-vols b')?.textContent.length>=2","磁盘组件没有读取到本地空间");
   await Task.Delay(1800);
   await page.Picture("desktop-cards");
   Verify(ReadLayer(page,"native-cards"),"real composition with four desktop cards");
   await page.core.ExecuteScriptAsync("showWidgets();wq('#wg-add').click();wq('[data-choose=music]').click();wq('[data-pick-app=\"12\"]').click();wq('#wg-close').click();used()");
   await RequirePage("box('.ds-card[data-kind=music] .ds-chip')?.dataset.app==='12'","重绑未传回控制台");
   await page.RequirePage("!locked&&!box('#ds-layer').inert&&box('.ds-chip').dataset.app==='12'","解绑后未恢复点击");
   await Task.Delay(350);
   string[] selectors=new[]{".ds-art","[data-kind=stats] .ds-chip","[data-kind=drive] .ds-chip","[data-kind=clock] .ds-chip"};
   string[] ids=new[]{"12","3","pc","6"};
   for(int i=0;i<ids.Length;i++){
     var selector=".ds-card"+(i==0?" ":"")+selectors[i];
     if(page.host.Interactive)Verify(await NativeClick(page,selector),"native card "+ids[i]);
     else await page.core.ExecuteScriptAsync("box("+json.Serialize(selector)+").click()");
     await page.RequirePage("cardOpens.length==="+(i+1)+"&&cardOpens["+i+"][0]==='"+ids[i]+"'&&cardOpens["+i+"][1]","组件目标没有通过本机核验 "+ids[i]);
   }
   Entry.Trace("CARD REQUESTS "+await page.core.ExecuteScriptAsync("cardOpens"));
   await page.core.ExecuteScriptAsync("showWidgets();wq('#wg-add').click();wq('[data-choose=music]').click();wq('[data-pick-app=auto]').click();wq('[data-put=group]').click()");
   await page.RequirePage("!locked&&box('.ds-pins')?.querySelectorAll('button').length===8&&new Set([...box('.ds-pins').children].map(x=>x.offsetTop)).size===2","两排应用插件");
   await page.core.ExecuteScriptAsync("showWidgets();wq('#wg-add').click();wq('[data-put=stats]').click();wq('[data-put=clock]').click();wq('[data-put=drive]').click();wq('#wg-close').click()");
   await RequirePage("document.querySelectorAll('.ds-card').length===2&&!!box('.ds-pins')","插件移除未同步");
   Entry.Trace("CARDS placement, live stats, disk, open, rebind, sync and remove OK");
 }
 async Task CheckVideoStream(){
  await core.ExecuteScriptAsync("closeLayers();motionActive=true");
  var tm=Stopwatch.StartNew();
  foreach(int n in new[]{48,53,77,53,48,31}){
   long t=tm.ElapsedMilliseconds;
   await core.ExecuteScriptAsync("remembered["+n+"]="+(n+55)+";changeTheme("+n+");used()");
   await RequirePage("deskMovie?.node.currentTime>.12&&deskMovie.node.readyState>=2&&!deskMovie.node.paused","首帧",14000);
   Entry.Trace("START FRAME "+n+" "+(tm.ElapsedMilliseconds-t));
   for(int r=0;r<2;r++){
     t=tm.ElapsedMilliseconds;
     await core.ExecuteScriptAsync(@"(()=>{
       const v=deskMovie.node,at=performance.now();let e=[],start=0;
       const record=kind=>{e.push([kind,Math.round(performance.now()-at),v.readyState,+v.currentTime.toFixed(3)])};
       const names=['waiting','seeking','seeked','playing','stalled','loadstart','error'];
       function listen(z){record(z.type);if(z.type==='seeked'&&v.currentTime>v.duration-.8)start=1}
       for(let name of names)v.addEventListener(name,listen);
       window.checkEnd=()=>{for(let name of names)v.removeEventListener(name,listen);record('return');return e};
       window.checkStart=()=>start===1&&v.currentTime>.03&&v.currentTime<5&&!v.paused&&v.readyState>=2;
       v.currentTime=v.duration-.38;
     })()");
     await RequirePage("checkStart()","大文件视频首尾测试",16000);
     Entry.Trace("TIMING "+n+"/"+r+" "+(tm.ElapsedMilliseconds-t)+" "+await core.ExecuteScriptAsync("checkEnd()"));
   }
  }
  await core.ExecuteScriptAsync(@"(()=>{
     changeTheme(53,108);used();
     let v=deskMovie.node,last=-1,wall=0,frames=0,dropped=0,ready=0,mis=0;
     const slow=[],rows=[];window.natural=null;
     function frame(t,m){
       if(deskMovie.node!==v||window.natural)return;
       if(last>=0&&t-wall>70)slow.push([+last.toFixed(2),Math.round(t-wall)]);
       if(last>19&&m.mediaTime<1)mis++;
       wall=t;last=m.mediaTime;
       v.requestVideoFrameCallback(frame);
     }
     function track(t){
       if(window.natural)return;
       if(v!==deskMovie.node){
         const q=v.getVideoPlaybackQuality(),next=deskMovie.node;
         frames+=q.totalVideoFrames;dropped+=q.droppedVideoFrames;
         rows.push([+last.toFixed(3),Math.round(t-wall),next.readyState,next.currentTime,parseFloat(getComputedStyle(next).opacity),q.totalVideoFrames]);
         if(next.readyState>=2&&!next.paused&&+getComputedStyle(next).opacity>=.99)ready++;
         last=-1;v=next;
         if(rows.length>=2){
           window.natural={frames,dropped,ready,missed:mis,rows,long:slow.slice(0,10)};return;
         }
         v.requestVideoFrameCallback(frame);
       }
       requestAnimationFrame(track);
     }
     v.requestVideoFrameCallback(frame);requestAnimationFrame(track);
   })()");
  await RequirePage("!!window.natural","两次完整自然循环",52500);
  Entry.Trace("NATURAL "+await core.ExecuteScriptAsync("natural"));
  await RequirePage("natural.frames>2200&&natural.missed===0&&natural.ready===2&&natural.rows.every(r=>r[0]>19.92&&r[3]<.075)","换帧时序错误",200);
  await RequirePage("scene.querySelectorAll('video[src]').length===1&&deskMovie.node.currentTime>.42","释放备用播放器");
  await core.ExecuteScriptAsync("deskMovie.node.currentTime=18.55");
  await RequirePage("scene.querySelectorAll('video[src]').length===2&&deskMovie.node.currentTime>18.63","备用首帧未载入",10700);
  await core.ExecuteScriptAsync("flipMotion();window.pauseTime=deskMovie.node.currentTime");
  await Task.Delay(430);
  await RequirePage("deskMovie.node.paused&&deskMovie.node.currentTime===pauseTime&&scene.querySelectorAll('video[src]').length===1","用户暂停期间备用帧未释放");
  await core.ExecuteScriptAsync("flipMotion()");
  await RequirePage("deskMovie.node.currentTime<1&&!deskMovie.node.paused","恢复播放未跨过接缝");
  await core.ExecuteScriptAsync("changeTheme(7,7)");
  await RequirePage("document.querySelectorAll('video').length===0&&deskMovie?.running","离开后释放解码器");
  Entry.Trace("RELEASE AFTER SEAM OK");
 }
 async Task PanelPace(){
   ClientSize=new Size(2560,1600);
   await Task.Delay(800);
   foreach(int id in new int[]{1,7,77}){
    await core.ExecuteScriptAsync("closeLayers();motionActive=true;remembered["+id+"]="+(id==77?132:id)+";changeTheme("+id+");used();home.classList.remove('first');");
    await RequirePage("!locked&&deskMovie?.running&&deskMovie.position>.4","测量需要播放中的壁纸",10500);
    await Task.Delay(780);
    Entry.Trace("PACING "+id+" "+await core.ExecuteScriptAsync("[innerWidth,innerHeight,devicePixelRatio,document.visibilityState,deskMovie.node.tagName]"));
    await core.ExecuteScriptAsync(PaceScript);
    await RequirePage("window.panelRows?.length===7&&panelRows.every(r=>r.visible===true)","面板计时",30000);
    File.WriteAllText("panel-"+id+".json",await core.ExecuteScriptAsync("panelRows"));
   }
 }
}

