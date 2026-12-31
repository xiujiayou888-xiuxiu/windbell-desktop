using System;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Text;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Win32;

// Check rectangular coverage in physical screen coordinates, including snapped
// windows. Do not count desktop hosts, transparent overlays or virtual desktops.
internal static class DeskCoverage {
 [StructLayout(LayoutKind.Sequential)]struct Box{internal int left,top,right,bottom;}
 delegate bool Visit(IntPtr h,IntPtr state);
 [DllImport("user32.dll")]static extern bool EnumWindows(Visit cb,IntPtr state);
 [DllImport("user32.dll")]static extern bool IsIconic(IntPtr h);
 [DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr h,StringBuilder s,int size);
 [DllImport("user32.dll",EntryPoint="GetWindowLongW")]static extern int GetStyle(IntPtr h,int index);
 [DllImport("dwmapi.dll")]static extern int DwmGetWindowAttribute(IntPtr h,int key,out Box r,int size);
 [DllImport("dwmapi.dll",EntryPoint="DwmGetWindowAttribute")]static extern int Cloak(IntPtr h,int key,out int result,int size);
 internal static bool Covered(Rectangle work){
  if(work.Width<100||work.Height<100)return false;
  var area=Rectangle.Inflate(work,-2,-2);
  var name=new StringBuilder(128);
  bool covered=false;
  using(var left=new Region(area))
  using(var matrix=new System.Drawing.Drawing2D.Matrix()){
   EnumWindows(delegate(IntPtr h,IntPtr unused){
    if(!IsWindowVisible(h)||IsIconic(h)||(GetStyle(h,-20)&0x08080020)!=0)return true;
    Box r;int hidden;
    if(DwmGetWindowAttribute(h,9,out r,16)!=0||r.left>=area.Right||r.top>=area.Bottom||r.right<=area.Left||r.bottom<=area.Top)return true;
    if(Cloak(h,14,out hidden,4)!=0||hidden!=0)return true;
    if(GetClassName(h,name,name.Capacity)==0)return true;
    switch(name.ToString()){
     case "Progman":case "WorkerW":case "Shell_TrayWnd":case "Shell_SecondaryTrayWnd":return true;
    }
    var frame=Rectangle.FromLTRB(r.left,r.top,r.right,r.bottom);
    if(frame.Contains(area)){covered=true;return false;}
    left.Exclude(frame);
    // Native shadows and tiling gutters can leave a narrow strip visible.
    double free=0;
    foreach(var piece in left.GetRegionScans(matrix))free+=piece.Width*piece.Height;
    covered=free<=area.Width*(double)area.Height*.01;
    return !covered;
   },IntPtr.Zero);
  }
  return covered;
 }
}

partial class MainWindow {
 readonly Timer economyPoll=new Timer{Interval=650};
 bool sessionLocked,screenOff,wasCovered,wasBattery,reported;
 int fullSamples;
 IntPtr monitorCookie;
 [DllImport("user32.dll")]static extern IntPtr RegisterPowerSettingNotification(IntPtr h,ref Guid setting,int flags);
 [DllImport("user32.dll")]static extern bool UnregisterPowerSettingNotification(IntPtr cookie);
 static Guid displayPower=new Guid("6fe69556-704a-47a0-8f24-c28d936fda47");
 protected override void WndProc(ref Message m){
  if(m.Msg==0x218&&m.WParam.ToInt64()==0x8013&&m.LParam!=IntPtr.Zero&&
    (Guid)Marshal.PtrToStructure(m.LParam,typeof(Guid))==displayPower&&Marshal.ReadInt32(m.LParam,16)>=4)
    screenOff=Marshal.ReadInt32(m.LParam,20)==0;
  base.WndProc(ref m);
 }
 void SessionChanged(object sender,SessionSwitchEventArgs e){
  if(e.Reason==SessionSwitchReason.SessionLock)sessionLocked=true;
  if(e.Reason==SessionSwitchReason.SessionUnlock)sessionLocked=false;
 }
 void SetBudget(bool low){
  if(core==null||IsDisposed||closing)return;
  try{core.MemoryUsageTargetLevel=low?CoreWebView2MemoryUsageTargetLevel.Low:CoreWebView2MemoryUsageTargetLevel.Normal;}catch(COMException){}catch(NotImplementedException){}
 }
 void StartEconomy(){
  if(Entry.Test)return;
  if(console==null){
   SetBudget(!Visible);
   VisibleChanged+=(s,e)=>SetBudget(!Visible);
   return;
  }
  monitorCookie=RegisterPowerSettingNotification(Handle,ref displayPower,0);
  SystemEvents.SessionSwitch+=SessionChanged;
  FormClosed+=(s,e)=>{
   SystemEvents.SessionSwitch-=SessionChanged;
   if(monitorCookie!=IntPtr.Zero)UnregisterPowerSettingNotification(monitorCookie);
   economyPoll.Dispose();
  };
  economyPoll.Tick+=(s,e)=>{
   if(host==null||closing||!ready)return;
   bool covered=false;
   try{covered=DeskCoverage.Covered(host.Work);}catch(ExternalException){}
   fullSamples=covered?Math.Min(fullSamples+1,2):0;
   bool pause=sessionLocked||screenOff||fullSamples==2;
   bool battery=SystemInformation.PowerStatus.PowerLineStatus==PowerLineStatus.Offline;
   if(reported&&pause==wasCovered&&battery==wasBattery)return;
   reported=true;wasCovered=pause;wasBattery=battery;
   economyPoll.Interval=pause?350:650;
   SetBudget(pause);
   Send(new{kind="economy",covered=pause,battery});
  };
  economyPoll.Start();
 }
}
