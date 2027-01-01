using System;
using System.IO;
using System.Windows.Forms;
using System.Drawing;
using System.Linq;
using System.Text;
using System.Reflection;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;

static class DesktopApp {
 public const string Instance=@"Local\ShanhaiStudio.Desktop.59738C39";
 public static EventWaitHandle Wake;
 public static bool UiOnly,PlaneTest,VerifyInstall,PaceTest;
 public static string PathFor(string item){return Path.Combine(AppDomain.CurrentDomain.BaseDirectory,item);}
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)]
 static extern IntPtr LoadLibraryEx(string path,IntPtr file,uint flags);
 [DllImport("shell32.dll",CharSet=CharSet.Unicode)]
 static extern int SetCurrentProcessExplicitAppUserModelID(string appid);
 public static int Start(string[] args,Func<int> run){
  // The testing process and its activation signal have their own namespace.
  bool signal=args.Length==1&&args[0]=="--check-signal";
  string name=Instance+(Entry.Test||signal?".QA":"");
  using(Wake=new EventWaitHandle(false,EventResetMode.AutoReset,name+".Wake")){
   bool first;
   using(var mutex=new Mutex(true,name,out first)){
    if(!first){Wake.Set();return 0;}
    if(signal)return 3;
    var path=PathFor("WebView2Loader.dll");
    if(!File.Exists(path)||LoadLibraryEx(path,IntPtr.Zero,0x1100)==IntPtr.Zero)
      throw new FileNotFoundException("缺少应用组件 WebView2Loader.dll。");
    foreach(string s in new[]{"Microsoft.Web.WebView2.Core.dll","Microsoft.Web.WebView2.WinForms.dll"}){
      if(!File.Exists(PathFor(s)))throw new FileNotFoundException("缺少应用组件 "+s);
    }
    SetCurrentProcessExplicitAppUserModelID("ShanhaiStudio.ShanhaiDesktop");
    return run();
   }
  }
 }
}

// Pure geometric part of the dwell test. No hook and no tracking while a mode is off.
static class EdgeDwell {
 public static int Side(Rectangle area,Point p,bool desktop,bool down){
  if(!desktop||down||!area.Contains(p)||area.Width<4)return 0;
  int inset=Math.Max(24,area.Height/12);
  if(p.Y<area.Top+inset||p.Y>=area.Bottom-inset)return 0;
  if(p.X<area.Left+2)return -1;
  if(p.X>=area.Right-2)return 1;
  return 0;
 }
 [DllImport("user32.dll")]static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")]static extern IntPtr WindowFromPoint(Point point);
 [DllImport("user32.dll")]static extern IntPtr GetAncestor(IntPtr h,uint flag);
 [DllImport("user32.dll")]static extern IntPtr GetShellWindow();
 [DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr h,out uint owner);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr h,StringBuilder name,int count);
 static bool RootIsDesktop(IntPtr window,IntPtr shell,uint pid){
  IntPtr root=GetAncestor(window,2);
  if(root==IntPtr.Zero)return false;
  if(root==shell)return true;
  uint owner;
  var name=new StringBuilder(80);
  if(GetWindowThreadProcessId(root,out owner)==0||owner!=pid||GetClassName(root,name,name.Capacity)==0)return false;
  return name.ToString()=="WorkerW"||name.ToString()=="Progman";
 }
 public static bool AtDesktop(Point p){
  uint pid;IntPtr shell=GetShellWindow();
  if(shell==IntPtr.Zero||GetWindowThreadProcessId(shell,out pid)==0)return false;
  return RootIsDesktop(GetForegroundWindow(),shell,pid)&&RootIsDesktop(WindowFromPoint(p),shell,pid);
 }
}

partial class MainWindow {
 NotifyIcon tray;
 ContextMenuStrip trayList;
 ToolStripMenuItem trayEdge;
 RegisteredWaitHandle wakeRegistration;
 readonly System.Windows.Forms.Timer dwell=new System.Windows.Forms.Timer(){Interval=50};
 bool ready,edgeMode,edgePinned,configured,changing,closing;
 bool wantExit;
 int edgeSide,over,held,activateCount,paintWait;
 long entered,departed,shownAt;
 Rectangle normalBounds;
 FormWindowState normalState;
 readonly Stopwatch clock=Stopwatch.StartNew();
 string pending="";
 ToolStripMenuItem AddMenu(string text,Action action){
  var item=new ToolStripMenuItem(text);
  item.Click+=(o,e)=>action();
  trayList.Items.Add(item);return item;
 }
 internal void StopAfterError(){wantExit=true;Close();}
 void InstallShell(){
  // Never change ShowInTaskbar after WebView2 initializes. The WinForms setter
  // recreates the native parent even when the controller is hidden.
  if(!Entry.Test)Opacity=0;
  trayList=new ContextMenuStrip(){ShowImageMargin=false,Font=new Font("Microsoft YaHei UI",10)};
  AddMenu("打开风铃岛控制台",()=>OpenMain("show"));
  AddMenu("快速切换",()=>OpenMain("quick"));
  AddMenu("壁纸库",()=>OpenMain("walls"));
  AddMenu("桌面小窗",()=>OpenMain("mini"));
  trayList.Items.Add(new ToolStripSeparator());
  AddLiveMenu();
  trayEdge=AddMenu("桌面触边模式",()=>{if(edgeMode)OpenMain("show");else Park();});
  AddMenu("此电脑",()=>apps.Launch("pc"));
  AddMenu("回收站",()=>apps.Launch("bin"));
  AddMenu("使用说明",()=>OpenMain("help"));
  AddMenu("使用许可",()=>MessageBox.Show("个人非商业使用免费。未经权利人书面授权，禁止商用、转卖、收费代装和商业捆绑。\n\n完整条款见安装目录中的 LICENSE.txt。","风铃岛桌面 · 非商业使用许可",MessageBoxButtons.OK,MessageBoxIcon.Information));
  trayList.Items.Add(new ToolStripSeparator());
  AddMenu("退出风铃岛桌面",()=>{wantExit=true;Close();});
  tray=new NotifyIcon(){Text="风铃岛桌面 · 时光版",Icon=Icon,ContextMenuStrip=trayList};
  tray.MouseDoubleClick+=(s,e)=>{if(e.Button==MouseButtons.Left)OpenMain("show");};
  dwell.Tick+=(s,e)=>PollDesktop();
  Shown+=(s,e)=>{
   tray.Visible=!Entry.Test;
   wakeRegistration=ThreadPool.RegisterWaitForSingleObject(DesktopApp.Wake,delegate(object o,bool timeout){
     if(!closing&&IsHandleCreated){
      try{BeginInvoke(new Action(()=>{if(!closing){activateCount++;if(Entry.Test)OpenMain("show");else if(ready)ApplyDesktop(true);}}));}
      catch(InvalidOperationException){}
     }
   },null,Timeout.Infinite,false);
  };
  Resize+=(s,e)=>{
   if(!ready||edgeMode||changing||closing)return;
   Dispatch(WindowState==FormWindowState.Minimized?"suspend":"resume");
  };
  FormClosing+=(s,e)=>{
   if(!Entry.Test&&!wantExit&&edgeMode&&edgeSide!=0&&e.CloseReason==CloseReason.UserClosing){
    e.Cancel=true;Retract();return;
   }
   if(!Entry.Test&&!wantExit&&HasPlane&&e.CloseReason==CloseReason.UserClosing){
    e.Cancel=true;FoldConsole();return;
   }
   closing=true;
   EndDesktop();
  };
  FormClosed+=(s,e)=>{
    watcher.Stop();watcher.Dispose();
    dwell.Stop();dwell.Dispose();
    if(wakeRegistration!=null)wakeRegistration.Unregister(null);
    tray.Visible=false;tray.Dispose();trayList.Dispose();
  };
 }
 void ShellReady(){
    ready=true;
    Entry.Trace("RUNTIME LOCAL "+(AppDomain.CurrentDomain.GetAssemblies().Where(a=>a.GetName().Name.StartsWith("Microsoft.Web.WebView2.")).All(a=>string.Equals(Path.GetDirectoryName(a.Location),AppDomain.CurrentDomain.BaseDirectory.TrimEnd('\\'),StringComparison.OrdinalIgnoreCase))));
    var command=pending;pending="";
    if(!Entry.Test)BeginInvoke(new Action(()=>{if(!closing)ApplyDesktop(command=="");}));
    if(command=="park")Park();else if(command!="")OpenMain(command);
 }
 void Dispatch(string command){if(ready&&!closing)Send(new{kind="desktop",action=command});}
 void OpenMain(string command){
   if(closing)return;
   if(!ready){pending=command;return;}
   changing=true;
   try{
    bool wasEdge=edgeMode;
    if(wasEdge)StopEdge();
    if(compact)SizeMode(false);
    if(WindowState==FormWindowState.Minimized)WindowState=FormWindowState.Normal;
    if(command!="show"||wasEdge)Dispatch(command);else Dispatch("resume");
    if(!Entry.Test)Opacity=1.0;
    if(!Visible)Show();
    if(!Entry.Test){Activate();BringToFront();view.Focus();}
   }finally{changing=false;}
 }
 [DllImport("user32.dll",EntryPoint="GetWindowLongW")]static extern int ReadFrameStyle(IntPtr window,int index);
 [DllImport("user32.dll",EntryPoint="SetWindowLongW")]static extern int WriteFrameStyle(IntPtr window,int index,int style);
 int savedFrameBits;
 void SetDrawerStyle(bool drawer){
   const int mask=0x40080;
   var bits=ReadFrameStyle(Handle,-20);
   if(drawer)savedFrameBits=bits&mask;
   WriteFrameStyle(Handle,-20,(bits&~mask)|(drawer?0x80:savedFrameBits));
 }
 void StopEdge(){
   if(!edgeMode)return;
   edgeMode=false;edgeSide=0;edgePinned=false;paintWait=0;
   trayEdge.Checked=false;tray.Text=HasPlane?"风铃岛桌面 · 已应用到桌面":"风铃岛桌面 · 时光版";dwell.Stop();TopMost=false;
   if(configured){
    Hide();FormBorderStyle=FormBorderStyle.Sizable;MaximizeBox=true;
    SetDrawerStyle(false);Bounds=normalBounds;
    WindowState=normalState;
    configured=false;
   }
   Text="风铃岛桌面   ·   时光";
 }
 void Park(){
  if(!ready){pending="park";return;}
  if(edgeMode||closing)return;
  changing=true;
  try{
   if(fullscreen)ToggleFull();
   if(compact)SizeMode(false);
   if(WindowState==FormWindowState.Minimized)WindowState=FormWindowState.Normal;
   normalBounds=WindowState==FormWindowState.Normal?Bounds:RestoreBounds;
   normalState=WindowState;
   edgeMode=true;trayEdge.Checked=true;edgePinned=false;edgeSide=0;
   tray.Text=HasPlane?"风铃岛桌面 · 已应用 · 触边":"风铃岛桌面 · 触边模式";
   Hide();if(!Entry.Test)Opacity=1.0;Dispatch("park");dwell.Stop();
   held=over=0;entered=departed=0;
   if(!Entry.Test){
     dwell.Start();
     tray.ShowBalloonTip(3200,"已开启桌面触边","点击 Windows 桌面空白处，鼠标停在左边打开应用，右边打开小组件。双击托盘图标返回。",ToolTipIcon.Info);
   }
  }finally{changing=false;}
 }
 void PollDesktop(){
  if(!edgeMode||closing||changing||trayList.Visible)return;
  var p=Cursor.Position;
  long ms=clock.ElapsedMilliseconds;
  if(edgeSide!=0){
    if(!Visible){if(ms-shownAt>3000){Retract();}return;}
    if(edgePinned||Control.MouseButtons!=MouseButtons.None||Bounds.Contains(p)){departed=0;return;}
    if(departed==0)departed=ms;
    if(ms-departed>=480&&ms-shownAt>600)Retract();
    return;
  }
  Rectangle work=Screen.FromPoint(p).WorkingArea;
  int side=EdgeDwell.Side(work,p,true,Control.MouseButtons!=MouseButtons.None);
  if(side==0){over=held=0;return;}
  if(side==held||!EdgeDwell.AtDesktop(p)){over=0;return;}
  if(side!=over){over=side;entered=ms;return;}
  if(ms-entered>=146){over=0;Reveal(side,work,p);}
 }
 void Reveal(int side,Rectangle work,Point p){
  if(!edgeMode||edgeSide!=0||Math.Abs(side)!=1)return;
  edgeSide=side;edgePinned=false;departed=0;shownAt=clock.ElapsedMilliseconds;
  if(!configured){
    SetDrawerStyle(true);
    WindowState=FormWindowState.Normal;MaximizeBox=false;FormBorderStyle=FormBorderStyle.None;
    configured=true;
  }
  int logical=side<0?472:824;
  double factor;
  using(var g=CreateGraphics())factor=Math.Min(g.DpiX/96.0,Math.Min((work.Height-24.0)/logical,(work.Width-12.0)/454.0));
  int w=(int)Math.Round(454.0*factor),h=(int)Math.Round(logical*factor);
  int x=side<0?work.Left:work.Right-w,y=Math.Max(work.Top+10,Math.Min(work.Bottom-h-10,p.Y-h/2));
  Bounds=Entry.Test?new Rectangle(-26000,-21000,w,h):new Rectangle(x,y,w,h);
  Text=side<0?"风铃岛 · 应用抽屉":"风铃岛 · 小组件";
  paintWait=side;
  Dispatch(side<0?"left":"right");
 }
 void Retract(){
  if(!edgeMode||edgeSide==0)return;
  held=edgeSide;edgeSide=paintWait=0;over=0;edgePinned=false;TopMost=false;
  Hide();Dispatch("park");
 }
 bool HandleShellMessage(string command){
  if(command=="edge:start"){Park();return true;}
  if(!edgeMode){
   if(command=="compact:on"||command=="compact:off"){
     BeginInvoke(new Action(()=>{
       if(closing||edgeMode)return;
       changing=true;
       try{SizeMode(command=="compact:on");}
       finally{changing=false;}
     }));
     return true;
   }
   return false;
  }
  if(command=="edge:dismiss"){Retract();return true;}
  if(command=="compact:off"){OpenMain("show");return true;}
  if(command=="pin"&&edgeSide!=0){
   edgePinned=!edgePinned;TopMost=edgePinned;Send(new{kind="pin",on=edgePinned});return true;
  }
  if(command=="edge:painted:left"||command=="edge:painted:right"){
    int which=command.EndsWith("left")?-1:1;
    if(edgeSide==which&&paintWait==which){
     if(Entry.Test)Entry.Trace("EDGE RESPONSE "+which+" "+(clock.ElapsedMilliseconds-shownAt)+" ms");
     paintWait=0;shownAt=clock.ElapsedMilliseconds;
     Show();
    }
    return true;
  }
  return command=="full"||command=="compact:on";
 }
}

