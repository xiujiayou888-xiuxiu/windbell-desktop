using System;
using System.IO;
using System.Drawing;
using System.Windows.Forms;
using System.Diagnostics;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;

// The controller and the desktop each have one WebView in the same local
// profile. Closing previews, entering the edge drawer or minimizing the
// controller never suspends the Windows desktop.
partial class MainWindow {
 MainWindow console,surface;
 DesktopHost host;
 ToolStripMenuItem applyItem,restoreItem;
 readonly Timer watcher=new Timer {Interval=1800};
 bool foldWhenReady,parkingAfter,stoppingPlane,starting,desired,primed;
 int lost,waited;
 bool HasPlane {get{return surface!=null&&!surface.IsDisposed&&surface.ready&&surface.host!=null;}}
 protected override bool ShowWithoutActivation {get{return console!=null||Opacity<.01||Entry.Test;}}
 void InstallSurface(){
   StartPosition=FormStartPosition.Manual;
   WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;
   MaximizeBox=false;MinimizeBox=false;ShowInTaskbar=false;
   Bounds=new Rectangle(-24330,-20280,960,600);
   Text="风铃岛桌面 · 壁纸层";
   FormClosed+=(s,e)=>{
     if(console!=null&&!console.closing&&!console.stoppingPlane&&console.surface==this){
       console.surface=null;console.starting=false;
       console.UpdateBadge();
     }
     watcher.Dispose();
   };
 }
 System.Threading.EventWaitHandle themeSide;
 void AddLiveMenu(){
   if(!Entry.Test){
     themeSide=new System.Threading.EventWaitHandle(false,System.Threading.EventResetMode.ManualReset,@"Local\ShanhaiThemeSide_140");
     FormClosed+=(s,e)=>{themeSide.Reset();themeSide.Dispose();};
   }
   applyItem=AddMenu("应用到桌面",()=>ApplyDesktop(true));
   restoreItem=AddMenu("恢复系统桌面",RestoreWindows);
   restoreItem.Enabled=false;
   watcher.Tick+=(s,e)=>MaintainPlane();
 }
 void UpdateBadge(){
   if(closing||console!=null)return;
   bool on=HasPlane;
   if(themeSide!=null){if(on&&surface.host.Interactive)themeSide.Set();else themeSide.Reset();}
   applyItem.Text=on?"回到桌面":"应用到桌面";
   applyItem.Enabled=!starting;
   restoreItem.Enabled=on||starting||desired;
   tray.Text=on?"风铃岛桌面 · 已应用到桌面":(edgeMode?"风铃岛桌面 · 触边模式":"风铃岛桌面 · 时光版");
   if(ready)Send(new{kind="binding",applied=on,layer=false});
   if(on){
     var v=surface.host;var a=v.Work;var b=v.Bounds;
     surface.Send(new{kind="binding",applied=true,layer=true,input=v.Interactive,
       gap=new[]{a.Left-b.Left,a.Top-b.Top,b.Right-a.Right,b.Bottom-a.Bottom}});
   }
 }
 void FoldConsole(){
   if(!ready||closing)return;
   if(edgeMode){if(edgeSide!=0)Retract();return;}
   changing=true;
   try{
     if(fullscreen)ToggleFull();
     if(compact)SizeMode(false);
     if(WindowState==FormWindowState.Minimized)WindowState=FormWindowState.Normal;
     Dispatch("fold");Hide();Opacity=1;
   }finally{changing=false;}
 }
 void ApplyDesktop(bool fold){
   if(closing||console!=null||Entry.Test&&!DesktopApp.PlaneTest)return;
   desired=true;foldWhenReady=fold;
   if(starting)return;
   if(HasPlane){
    try{
     surface.host.Position(surface.Handle);
     surface.Dispatch("resume");UpdateBadge();
     if(fold)FoldConsole();
     if(parkingAfter){parkingAfter=false;Park();}
     return;
    }catch(Exception){DropPlane();}
   }
   starting=true;waited=0;UpdateBadge();
   if(!watcher.Enabled)watcher.Start();
   try{
     surface=new MainWindow(this);surface.Show();
   }catch(Exception ex){PlaneFailed(ex);}
 }
 void SurfaceReady(){
   ready=true;
   if(console==null||console.closing||console.surface!=this)return;
   // Finish handling the incoming WebView event before changing native parents.
   BeginInvoke(new Action(()=>{if(!IsDisposed&&!console.closing&&console.surface==this)console.BindSurface();}));
 }
 void BindSurface(){
   if(!desired||!starting||surface==null||!surface.ready)return;
   try{
     var plane=DesktopHost.Find(lost==0);
     if(plane==null){lost++;if(lost>=6)throw new InvalidOperationException("暂时找不到 Windows 桌面");return;}
     plane.Position(surface.Handle);
     surface.host=plane;
     surface.view.Bounds=surface.ClientRectangle;
     starting=false;lost=0;UpdateBadge();
     surface.Dispatch("resume");
     if(parkingAfter){parkingAfter=false;Park();}
     else if(foldWhenReady)FoldConsole();
     Entry.Trace("ATTACHED "+plane.Host+" view="+plane.Folder+" wallpaper="+surface.Handle+" icons="+plane.Icons+" backdrop="+plane.Backdrop+" interactive="+plane.Interactive+" bounds="+plane.Bounds);
     if(!Entry.Test&&!primed){
       primed=true;
       if(DesktopApp.VerifyInstall)CheckActual(surface);
       tray.ShowBalloonTip(2800,"已应用到 Windows 桌面","右上角可切换风格。右键托盘里的风铃岛图标，可打开控制台或恢复系统桌面。",ToolTipIcon.Info);
     }
   }catch(Exception ex){PlaneFailed(ex);}
 }
 void MaintainPlane(){
   if(!desired||closing||stoppingPlane)return;
   if(starting){
    if(surface!=null&&surface.ready)BindSurface();
    else if(++waited>=18)PlaneFailed(new TimeoutException("壁纸没有载入"));
    return;
   }
   if(!HasPlane||!surface.IsHandleCreated||!DesktopHost.IsWindow(surface.Handle)){
    if(++lost>6){PlaneFailed(new InvalidOperationException("桌面容器已关闭"));return;}
    DropPlane();ApplyDesktop(false);return;
   }
   try{
    var next=DesktopHost.Find(false);
    if(next==null){if(++lost>=6)PlaneFailed(new InvalidOperationException("Windows 正在重建桌面"));return;}
    if(!surface.host.Matches(next)||!next.Attached(surface.Handle)){
      next.Position(surface.Handle);surface.host=next;UpdateBadge();surface.Dispatch("resume");
    }
    lost=0;
   }catch(Exception ex){if(++lost>=4)PlaneFailed(ex);}
 }
 void DropPlane(){
   var child=surface;surface=null;starting=false;
   if(child==null||child.IsDisposed)return;
   stoppingPlane=true;
   try{child.closing=true;child.Hide();child.Close();if(!child.IsDisposed)child.Dispose();}
   finally{stoppingPlane=false;}
 }
 void EndDesktop(){desired=false;parkingAfter=false;watcher.Stop();DropPlane();lost=0;}
 void RestoreWindows(){
   if(edgeMode){StopEdge();FoldConsole();}
   EndDesktop();UpdateBadge();
   if(!Entry.Test)tray.ShowBalloonTip(1650,"已恢复系统桌面","壁纸和图标设置已保留。可以从托盘再次应用。",ToolTipIcon.Info);
 }
 void PlaneFailed(Exception error){
   Entry.Trace("ATTACH ERROR "+error.Message);
   EndDesktop();UpdateBadge();
   if(!Entry.Test){
    OpenMain("show");
    Send(new{kind="bindFailed"});
    tray.ShowBalloonTip(3900,"暂时无法应用到桌面","系统桌面保持原样。请在控制台的右上角菜单里选择“应用到桌面”重试。",ToolTipIcon.Warning);
   }
 }
 bool HandlePlaneMessage(string m){
   var main=console??this;
   if(m=="cards:apply"){
     if(!Entry.Test&&!main.HasPlane)main.ApplyDesktop(false);return true;
   }
   if(m=="desktop:apply"){
    main.BeginInvoke(new Action(()=>{if(!main.closing){if(console!=null)main.OpenMain("show");else ApplyDesktop(true);}}));
    return true;
   }
   if(m=="desktop:restore"){
    main.BeginInvoke(new Action(main.RestoreWindows));return true;
   }
   if(m=="desktop:menu"&&console!=null){
    if(host!=null)host.WindowsMenu(Cursor.Position);return true;
   }
   if(m=="edge:start"&&(!Entry.Test||DesktopApp.PlaneTest)){
    if(main.edgeMode){main.OpenMain("show");return true;}
    if(!main.HasPlane){main.parkingAfter=true;main.ApplyDesktop(true);}else main.Park();
    return true;
   }
   if(console==null)return false;
   if(m=="compact:on"){
     var owner=console;
     owner.BeginInvoke(new Action(()=>{if(!owner.closing&&owner.surface==this)owner.OpenMain("mini");}));
     return true;
   }
   if(m=="full"){console.OpenMain("show");if(!console.fullscreen)console.ToggleFull();return true;}
   return m=="compact:off"||m=="pin"||m.StartsWith("edge:",StringComparison.Ordinal);
 }
}
