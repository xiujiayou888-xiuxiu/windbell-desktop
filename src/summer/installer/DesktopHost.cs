using System;
using System.Text;
using System.Drawing;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using System.ComponentModel;

// Only our own window is restyled. Explorer, its list view and the system
// wallpaper are never hidden, restyled, reparented or terminated.
internal sealed class DesktopHost {
 const int Style=-16,ExStyle=-20;
 const int NoRedirect=0x00200000,Layered=0x80000,Child=0x40000000,Popup=unchecked((int)0x80000000);
 const uint Frame=32,NoActivate=16,Show=64;
 internal IntPtr Shell,Icons,Folder,Backdrop,Host;
 internal Rectangle Bounds,Work;
 internal bool Raised,Interactive;
 [StructLayout(LayoutKind.Sequential)]struct RECT{internal int L,T,R,B;}
 [DllImport("user32.dll")]static extern IntPtr GetShellWindow();
 [DllImport("user32.dll")]internal static extern IntPtr GetParent(IntPtr h);
 [DllImport("user32.dll")]internal static extern bool IsWindowVisible(IntPtr h);
 [DllImport("user32.dll")]internal static extern bool IsWindow(IntPtr h);
 [DllImport("user32.dll")]internal static extern IntPtr GetWindow(IntPtr h,uint where);
 [DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr h,out uint pid);
 [DllImport("user32.dll")]static extern bool GetWindowRect(IntPtr h,out RECT rect);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern IntPtr FindWindowEx(IntPtr parent,IntPtr after,string title,string text);
 [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr h,StringBuilder name,int length);
 [DllImport("user32.dll")]internal static extern int GetWindowLong(IntPtr h,int key);
 [DllImport("user32.dll",SetLastError=true)]static extern int SetWindowLong(IntPtr h,int key,int value);
 [DllImport("user32.dll",SetLastError=true)]static extern IntPtr SetParent(IntPtr h,IntPtr target);
 [DllImport("user32.dll",SetLastError=true)]static extern bool SetWindowPos(IntPtr h,IntPtr after,int x,int y,int width,int height,uint flags);
 [DllImport("user32.dll",SetLastError=true)]static extern bool SetLayeredWindowAttributes(IntPtr h,uint key,byte opacity,uint flags);
 [DllImport("user32.dll")]static extern bool ScreenToClient(IntPtr h,ref Point pt);
 [DllImport("user32.dll")]internal static extern IntPtr ChildWindowFromPointEx(IntPtr h,Point pt,uint flags);
 [DllImport("user32.dll",SetLastError=true)]static extern IntPtr SendMessageTimeout(IntPtr h,uint code,IntPtr w,IntPtr l,uint flags,uint ms,out IntPtr result);
 [DllImport("user32.dll")]static extern bool PostMessage(IntPtr h,uint msg,IntPtr a,IntPtr b);
 internal static string ClassName(IntPtr h){
  var name=new StringBuilder(96);GetClassName(h,name,name.Capacity);return name.ToString();
 }
 static bool IsOwned(IntPtr w,uint owner) {
  uint id;return w!=IntPtr.Zero&&GetWindowThreadProcessId(w,out id)!=0&&owner!=0&&owner==id;
 }
 internal static Rectangle Rect(IntPtr w){
   RECT r;return GetWindowRect(w,out r)?Rectangle.FromLTRB(r.L,r.T,r.R,r.B):Rectangle.Empty;
 }
 static IntPtr NextWorker(IntPtr parent,IntPtr after,uint pid,Rectangle screen){
  IntPtr w=after;
  while((w=FindWindowEx(parent,w,"WorkerW",null))!=IntPtr.Zero){
    if(IsOwned(w,pid)&&IsWindowVisible(w)&&Rect(w).Contains(screen))return w;
  }
  return IntPtr.Zero;
 }
 internal static DesktopHost Find(bool request){
  IntPtr shell=GetShellWindow();
  uint pid;
  if(shell==IntPtr.Zero||ClassName(shell)!="Progman"||GetWindowThreadProcessId(shell,out pid)==0)return null;
  var screen=Screen.PrimaryScreen;
  if(screen==null||screen.Bounds.IsEmpty)return null;
  var d=new DesktopHost {Shell=shell,Bounds=screen.Bounds,Work=screen.WorkingArea};
  d.Folder=FindWindowEx(shell,IntPtr.Zero,"SHELLDLL_DefView",null);
  d.Raised=(GetWindowLong(shell,ExStyle)&NoRedirect)!=0;
  if(d.Raised&&IsOwned(d.Folder,pid)){
    d.Host=shell;
    d.Backdrop=NextWorker(shell,IntPtr.Zero,pid,d.Bounds);
  }else if(!d.Raised){
    // Classic Explorer keeps the icon host in the top-level z order, with a
    // distinct wallpaper worker directly underneath.
    IntPtr item=IntPtr.Zero;
    while((item=NextWorker(IntPtr.Zero,item,pid,d.Bounds))!=IntPtr.Zero){
     var icons=FindWindowEx(item,IntPtr.Zero,"SHELLDLL_DefView",null);
     if(!IsOwned(icons,pid))continue;
     d.Folder=icons;
     d.Host=d.Backdrop=NextWorker(IntPtr.Zero,item,pid,d.Bounds);break;
    }
  }
  if(!IsOwned(d.Host,pid)||!IsOwned(d.Backdrop,pid)||!IsOwned(d.Folder,pid)){
   if(!request)return null;
   // Ask only the shell of the current interactive session for its wallpaper
   // surface. On the raised layout no request is made when a worker exists.
   IntPtr result;
   SendMessageTimeout(shell,0x052C,new IntPtr(13),new IntPtr(1),2,950,out result);
   return Find(false);
  }
  d.Icons=FindWindowEx(d.Folder,IntPtr.Zero,"SysListView32",null);
  // A hidden icon view leaves this layer available for direct mouse gestures.
  // If icons are re-enabled, return our layer below DefView and retain tray access.
  d.Interactive=d.Raised&&IsOwned(d.Icons,pid)&&!IsWindowVisible(d.Icons);
  return d;
 }
 internal bool Matches(DesktopHost d){
  return d!=null&&Host==d.Host&&Folder==d.Folder&&Icons==d.Icons&&Backdrop==d.Backdrop&&
   Bounds==d.Bounds&&Work==d.Work&&Interactive==d.Interactive;
 }
 internal void Position(IntPtr window){
  if(!IsWindow(window)||!IsWindow(Host)||!IsWindow(Folder))throw new InvalidOperationException("桌面容器已变化");
  var pt=Bounds.Location;
  if(!ScreenToClient(Host,ref pt))throw new Win32Exception();
  if(GetParent(window)!=Host){
   SetWindowLong(window,Style,(GetWindowLong(window,Style)&~Popup)|Child|0x06000000);
   int style=GetWindowLong(window,ExStyle);
   style=(style&~0x40000)|0x80; // tool window, never a taskbar button
   if(Raised)style|=Layered;
   SetWindowLong(window,ExStyle,style);
   SetParent(window,Host);
   if(GetParent(window)!=Host)throw new Win32Exception();
  }
  if(Raised&&!SetLayeredWindowAttributes(window,0,255,2))throw new Win32Exception();
  IntPtr after=Raised&&!Interactive?Folder:IntPtr.Zero;
  if(!SetWindowPos(window,after,pt.X,pt.Y,Bounds.Width,Bounds.Height,NoActivate|Frame|Show))throw new Win32Exception();
  if(!Attached(window))throw new InvalidOperationException("Windows 没有显示桌面图层");
 }
 internal bool Attached(IntPtr w){
  return IsWindow(w)&&GetParent(w)==Host&&IsWindowVisible(w)&&Rect(w)==Bounds&&(GetWindowLong(w,Style)&Child)!=0&&
         (!Raised||Above(w,Backdrop)&&(Interactive?Above(w,Folder):Above(Folder,w)));
 }
 static bool Above(IntPtr a,IntPtr b){
  for(int i=0;i<48&&a!=IntPtr.Zero;i++){
   a=GetWindow(a,2);
   if(a==b)return true;
  }
  return false;
 }
 internal bool Hit(IntPtr w,Point point){
  return ScreenToClient(Host,ref point)&&ChildWindowFromPointEx(Host,point,7)==w;
 }
 internal void WindowsMenu(Point p){
  if(!Interactive||!Bounds.Contains(p)||!IsWindow(Folder))return;
  PostMessage(Folder,0x7B,Folder,new IntPtr((p.X&65535)|((p.Y&65535)<<16)));
 }
}
