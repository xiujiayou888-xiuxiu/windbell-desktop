using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Runtime.InteropServices;
using System.Drawing.Imaging;
using System.Windows.Forms;
using System.Drawing;
using System.Diagnostics;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;

partial class MainWindow {
 [DllImport("user32.dll")]static extern bool PrintWindow(IntPtr h,IntPtr dc,uint options);
 [DllImport("user32.dll")]static extern bool ScreenToClient(IntPtr h,ref Point pt);
 [DllImport("user32.dll")]static extern bool IsChild(IntPtr h,IntPtr test);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern bool PostMessage(IntPtr h,uint code,IntPtr wp,IntPtr lp);
 static bool ReadLayer(MainWindow plane,string name){
   if(plane.host==null||!plane.host.Attached(plane.Handle))return false;
   using(var bmp=new Bitmap(plane.Width,plane.Height,PixelFormat.Format24bppRgb)){
     bool ok;
     using(var g=Graphics.FromImage(bmp)){
      var dc=g.GetHdc();try{ok=PrintWindow(plane.Handle,dc,2);}finally{g.ReleaseHdc(dc);}
     }
     int lo=255,hi=0;
     for(int i=7;i<plane.Width;i+=67)for(int j=6;j<plane.Height;j+=53){
      var c=bmp.GetPixel(i,j);lo=Math.Min(lo,(int)c.G);hi=Math.Max(hi,(int)c.G);
     }
     if(!ok||hi-lo<33)return false;
     bmp.Save(name+".png",ImageFormat.Png);return true;
   }
 }
 // Desktop QA only. Click through the Chromium child of the test process.
 async Task<bool> NativeClick(MainWindow page,string selector){
   if(!Entry.Test||!DesktopApp.PlaneTest||page.console!=this||!page.host.Interactive)return false;
   var xy=await page.core.ExecuteScriptAsync("(()=>{let b=document.querySelector("+json.Serialize(selector)+");let r=b.getBoundingClientRect();return [Math.round((r.x+r.width*.5)*devicePixelRatio),Math.round((r.y+r.height*.5)*devicePixelRatio)]})()");
   int[] a=json.Deserialize<int[]>(xy);
   Point pt=new Point(a[0]+page.host.Bounds.Left,a[1]+page.host.Bounds.Top);
   if(!page.host.Hit(page.Handle,pt))return false;
   var w=page.Handle;
   Point local=pt;
   for(int i=0;i<12;i++){
    local=pt;if(!ScreenToClient(w,ref local))return false;
    var ch=DesktopHost.ChildWindowFromPointEx(w,local,1);
    Entry.Trace("HIT "+DesktopHost.ClassName(w)+" child "+DesktopHost.ClassName(ch)+" style="+DesktopHost.GetWindowLong(ch,-16).ToString("x")+" ex="+DesktopHost.GetWindowLong(ch,-20).ToString("x")+" rect="+DesktopHost.Rect(ch));
    if(DesktopHost.ClassName(w).StartsWith("Chrome_RenderWidgetHostHWND",StringComparison.Ordinal)||ch==IntPtr.Zero||ch==w||!IsChild(page.Handle,ch))break;
    w=ch;
   }
   string name=DesktopHost.ClassName(w);
   Entry.Trace("NATIVE TARGET "+name+" "+xy);
   if(!name.StartsWith("Chrome_RenderWidgetHostHWND",StringComparison.Ordinal)||!IsChild(page.Handle,w)||!page.host.Attached(page.Handle))return false;
   lastTestChild=w;
   var lp=new IntPtr((local.X&65535)|(local.Y<<16));
   PostMessage(w,0x200,IntPtr.Zero,lp);
   await Task.Delay(90);
   PostMessage(w,0x201,new IntPtr(1),lp);
   await Task.Delay(78);
   PostMessage(w,0x202,IntPtr.Zero,lp);
   return true;
 }
 const string PageState="(()=>{const v=deskMovie?.node;return {theme:current,paper:picture,playing:motionActive,elapsed:deskMovie?.position,running:deskMovie?.running,layer:binding.layer,attached:binding.applied,input:binding.input,hidden:document.hidden,kind:v?.tagName,t:v?.currentTime,frames:v?.getVideoPlaybackQuality?.().totalVideoFrames,paused:v?.paused,size:[innerWidth,innerHeight,devicePixelRatio],cards:[...document.querySelectorAll('.ds-card')].filter(c=>c.offsetWidth&&c.offsetHeight).map(c=>c.dataset.kind),mediaState:device.music.status,artwork:shell.dataset.artwork||'none',slots:scene.querySelectorAll('.td-main [data-slot]:not([hidden]),.fanApp').length}})()";
 async Task<string> Geometry(){
   var p=host;
   return "shell="+p.Shell+" parent="+DesktopHost.GetParent(Handle)+" hwnd="+Handle+" icons="+p.Icons+" view="+p.Folder+" worker="+p.Backdrop+" attached="+p.Attached(Handle)+" desktopHit="+p.Hit(Handle,new Point(p.Work.Right-100,p.Work.Top+100))+" rect="+DesktopHost.Rect(Handle)+" client="+view.ClientSize+" "+await core.ExecuteScriptAsync(PageState);
 }
 // Opt-in installation verification captures only the app's own composition,
 // never the user's other windows or a screenshot of the user's screen.
 async Task ConfirmDesktopPlayback(MainWindow page){
   // Only --verify-live uses this monitor. It records no titles, paths,
   // application contents or user input. Leave playing/paused state untouched.
   if(!DesktopApp.VerifyInstall||page.IsDisposed||!HasPlane)return;
   await page.core.ExecuteScriptAsync(@"(()=>{
     const movie=deskMovie,frameTimes=[],swaps=[],begin=performance.now();
     window.wallHealth=null;
     let prev=begin,current=movie?.node,blank=0,still=0,hidden=0,changed=false,sw=0;
     const sample=()=>{
       const t=performance.now(),v=movie?.node;
       if(movie!==deskMovie||!v){changed=true;return}
       if(v!==current){swaps.push(Math.round(t-begin));current=v;sw++}
       const gap=+(t-prev).toFixed(1);prev=t;frameTimes.push(gap);
       if(!movie?.running||v.paused)still++;
       if(document.hidden)hidden++;
       if(movie.id===1&&![...scene.querySelectorAll('video.live-art')].some(b=>b.style.opacity>0&&b.readyState>=2&&b.currentTime>=3.01&&b.currentTime<=7.24&&!b.seeking))blank++;
       if(t-begin<15100)requestAnimationFrame(sample);
     };
     setTimeout(()=>{
       const sorted=frameTimes.slice().sort((a,b)=>a-b),p=q=>sorted[Math.floor(q*sorted.length)];
       window.wallHealth={theme:current===movie?.node?movie?.id:null,frames:frameTimes.length,swaps,changed,still,hidden,blank,p50:p(.5),p99:p(.99),max:sorted.at(-1),over40:sorted.filter(x=>x>40).length};
     },15500);
     requestAnimationFrame(()=>{prev=performance.now();requestAnimationFrame(sample)});
   })()");
   await Task.Delay(16200);
   if(page.IsDisposed||!HasPlane)return;
   var s=await page.core.ExecuteScriptAsync("window.wallHealth");
   if(s!="null")File.WriteAllText("desktop-playback.json",s,Encoding.UTF8);
 }
 async void CheckActual(MainWindow page){
   try{
    await Task.Delay(9300);
    if(page.IsDisposed||!HasPlane)return;
    for(int i=0;i<12&&await page.core.ExecuteScriptAsync("device.music.player==='11'&&!shell.dataset.artwork")=="true";i++)await Task.Delay(500);
    var first=await page.Geometry();
    if(await page.core.ExecuteScriptAsync("!locked&&menu.hidden&&wg.hidden")=="true")ReadLayer(page,"native-desktop");
    if(await page.core.ExecuteScriptAsync("!locked&&menu.hidden&&wg.hidden")=="true")await page.Picture("live-desktop");
    await Task.Delay(3100);
    if(page.IsDisposed||!HasPlane)return;
    File.WriteAllText("live-desktop.txt",first+Environment.NewLine+await page.Geometry(),Encoding.UTF8);
    await ConfirmDesktopPlayback(page);
   }catch(Exception ex){Entry.Trace("verify "+ex.Message);}
 }
 async Task WaitPlane(){
   var watch=Stopwatch.StartNew();
   while(!HasPlane&&desired&&watch.ElapsedMilliseconds<26000)await Task.Delay(100);
   Verify(HasPlane,"active desktop");
   await surface.RequirePage("binding.layer && !document.documentElement.hasAttribute('data-parked')","窗口没有与桌面绑定");
   Entry.Trace(await surface.Geometry());
 }
 async Task CheckPlane(){
   await Task.Delay(750);
   await core.ExecuteScriptAsync("localStorage.removeItem(prefKey+'.tides.dock.77');motionActive=true;remembered[77]=132;remembered[76]=131;changeTheme(77);used();quickSet();box('#qApply').click()");
   await Task.Delay(350);await WaitPlane();
   var page=surface;var h=page.Handle;var d=page.host;
   await page.RequirePage("current===77&&picture===132&&motionActive&&deskMovie?.node?.currentTime>.19&&!deskMovie.node.paused&&deskMovie.node.videoWidth===1920","桌面播放",13500);
   Verify(!Visible&&page.Visible&&d.Attached(h)&&d.Host==DesktopHost.GetParent(h),"placement and hidden console");
   Verify(!d.Interactive||d.Hit(h,new Point(d.Work.Right-100,d.Work.Top+100)),"Windows hit test");
   await page.core.ExecuteScriptAsync("used()");
   await page.RequirePage("['#widgetKey','#switcher'].every(s=>{let b=box(s),r=b.getBoundingClientRect();return r.top>=4&&r.right<=innerWidth-4&&b.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5))})","快捷入口不能越过顶部");
   await page.Picture("desktop");
   Entry.Trace("NATIVE IMAGE "+ReadLayer(page,"desktop-native"));
   Entry.Trace(await page.Geometry());
   if(d.Interactive){
    Verify(await NativeClick(page,"#switcher"),"native dispatch");
    await page.RequirePage("!quick.hidden","原生点击菜单");
    await page.core.ExecuteScriptAsync("closeLayers();used();");
    await Task.Delay(560);
    Verify(await NativeClick(page,".td-main [data-slot]:not([hidden])"),"native dispatch to app");
   }else await page.core.ExecuteScriptAsync("scene.querySelector('.td-main [data-slot]').click()");
   await page.RequirePage("shell.dataset.launched===scene.querySelector('.td-main [data-slot]').dataset.appId","桌面启动");
   Entry.Trace("NATIVE OPEN "+await page.core.ExecuteScriptAsync("shell.dataset.launched"));
   var originalController=Handle;var originalView=view.Handle;
   for(int i=0;i<3;i++){
      await page.core.ExecuteScriptAsync("showWidgets();wq('#floatMode').click()");
      await RequirePage("device.compact&&!wg.hidden&&!document.documentElement.hasAttribute('data-parked')","桌面转小窗");
      await page.RequirePage("wg.hidden&&!locked","桌面没有退出小组件菜单");
      Verify(compact&&Handle==originalController&&view.Handle==originalView&&d.Attached(h),"stable WebView handles in mini");
      await core.ExecuteScriptAsync("wq('#floatMode').click()");
      await RequirePage("!device.compact","小窗返回");
      Verify(!compact&&Handle==originalController&&view.Handle==originalView&&d.Attached(h),"stable WebView handles back");
      FoldConsole();await Task.Delay(200);
   }
   OpenMain("quick");
   await RequirePage("!quick.hidden&&binding.applied&&!!box('#qApply')","控制台状态");
   await RequirePage("!box('#desktopBack')&&box('#groupKey').getBoundingClientRect().right<box('#widgetKey').getBoundingClientRect().left&&!box('#label').offsetWidth&&!box('#rails').offsetWidth&&box('#widgetKey').getBoundingClientRect().right<box('#switcher').getBoundingClientRect().left","顶部按钮重复或重叠");
   await core.ExecuteScriptAsync("closeLayers();scene.tide.dockMode()");
   await page.RequirePage("scene.querySelector('.td-flat')&&scene.querySelectorAll('.td-dock [data-slot]:not([hidden])').length===8","两排图标没有同步");
   await page.Picture("desktop-two-rows");
   await core.ExecuteScriptAsync("quickSet();box('[data-pick=\"76\"]').click()");
   await page.RequirePage("current===76&&picture===131&&deskMovie?.node?.currentTime>.1&&!deskMovie.node.paused","控制台切换到桌面");
   await core.ExecuteScriptAsync("quickSet();box('#qApply').click()");
   await Task.Delay(300);
   await page.core.ExecuteScriptAsync("quickSet();");
   await page.RequirePage("!quick.hidden&&!box('#qRestore').hidden&&binding.layer","桌面快切");
   await page.Picture("desktop-switch");
   await page.core.ExecuteScriptAsync("box('[data-pick=\"77\"]').click()");
   await RequirePage("current===77&&picture===132&&binding.applied","桌面切换同步");
   await page.RequirePage("!locked&&deskMovie?.node?.currentTime>.2&&!!scene.querySelector('.td-flat')","切换后播放及双排布局记忆");
   await page.core.ExecuteScriptAsync("scene.tide.dockMode();");
   await RequirePage("!scene.querySelector('.td-flat')","控制台没有同步布局");
   Entry.Trace("TWO ROWS sync and recall OK");
   await page.core.ExecuteScriptAsync("remembered[7]=7;changeTheme(7);used();home.classList.remove('first')");
   await page.RequirePage("liveChoices.length===100&&binding.layer&&deskMovie?.node.tagName==='CANVAS'&&deskMovie.running&&deskMovie.position>.55&&scene.querySelectorAll('.fanApp').length===6","樱雨庭院播放");
   await page.RequirePage("['.wall-base','.live-art'].every(s=>{let r=scene.querySelector(s).getBoundingClientRect();return Math.abs(r.x)<1&&Math.abs(r.y)<1&&Math.abs(r.width-innerWidth)<1&&Math.abs(r.height-innerHeight)<1})","经典风格壁纸没有覆盖到桌面边缘");
   await page.Picture("garden-wide");
   await CheckCardsOnDesktop(page);
   await CheckDesktopInput(page);
   Verify(ReadLayer(page,"garden-native"),"native garden layer");
   Entry.Trace(await page.Geometry());
   await page.core.ExecuteScriptAsync("flipMotion();window.restingPetals=deskMovie.position");
   await RequirePage("current===7&&picture===7&&!motionActive","控制台同步暂停");
   await Task.Delay(390);
   await page.RequirePage("deskMovie.position===window.restingPetals&&!deskMovie.running","花瓣暂停");
   await page.core.ExecuteScriptAsync("flipMotion()");
   await page.RequirePage("deskMovie.running&&deskMovie.position!==window.restingPetals","花瓣恢复");
   await page.core.ExecuteScriptAsync("changeTheme(77);used()");
   await page.RequirePage("deskMovie.node.tagName==='VIDEO'&&deskMovie.node.currentTime>.25&&binding.applied","原片恢复");
   await RequirePage("current===77&&picture===132&&motionActive","控制台恢复");
   Entry.Trace("FULL BLEED and GARDEN OK");
   await page.core.ExecuteScriptAsync("quickSet();box('#qDesktop').click()");
   await RequirePage("document.documentElement.hasAttribute('data-parked')","控制台触边模式");
   await Task.Delay(1050);
   await page.RequirePage("binding.layer&&!locked&&!deskMovie.node.paused&&deskMovie.node.currentTime>1.0","触边期间桌面持续播放");
   Verify(edgeMode&&!Visible&&d.Attached(h),"desktop remains while parked");
   OpenMain("show");await Task.Delay(200);
   restoreItem.PerformClick();await Task.Delay(480);
   Verify(!HasPlane&&!DesktopHost.IsWindow(h)&&DesktopHost.IsWindow(d.Folder)&&DesktopHost.IsWindow(d.Backdrop),"restore native wallpaper");
   applyItem.PerformClick();await WaitPlane();
   await surface.RequirePage("current===77&&picture===132&&deskMovie?.node?.currentTime>.19","重新应用读取原选择");
   await surface.RequirePage("box('.ds-art')?.offsetWidth>0&&box('.ds-pins')?.childElementCount===8","重新应用没有恢复插件");
   await surface.core.ExecuteScriptAsync("quickSet();box('#qRestore').click()");
   await Task.Delay(760);
   Verify(!HasPlane&&DesktopHost.IsWindow(d.Shell)&&DesktopHost.IsWindowVisible(d.Backdrop),"quick restore");
 }
}
