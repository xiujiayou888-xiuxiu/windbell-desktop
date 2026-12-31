using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

// Only plain application launches may reuse a window. Keep shell verbs, documents,
// profile-specific links and URLs on the original ShellExecute path.
internal static class AppWindows {
 const string Apps=@"shell:AppsFolder\";
 const string ParsingPath="System.Link.TargetParsingPath";
 sealed class Link { internal long stamp; internal string identity; }
 static readonly Dictionary<string,Link> cache=new Dictionary<string,Link>(StringComparer.OrdinalIgnoreCase);
 static readonly Queue<string> pending=new Queue<string>();
 static bool busy;

 static void Release(object o){
  if(o!=null&&Marshal.IsComObject(o))Marshal.ReleaseComObject(o);
 }
 static string ProgramPath(string path){
  if(String.IsNullOrEmpty(path)||path.Length<4||path[1]!=':'||path[2]!='\\'||!path.EndsWith(".exe",StringComparison.OrdinalIgnoreCase))return null;
  var name=Path.GetFileNameWithoutExtension(path).ToLowerInvariant();
  switch(name){
   case "explorer":case "cmd":case "powershell":case "pwsh":case "wscript":case "cscript":case "rundll32":case "msiexec":case "conhost":case "applicationframehost":return null;
  }
  return path;
 }
 static string Resolve(string file){
  dynamic shell=null,folder=null,item=null,link=null,apps=null,app=null,ws=null;
  try{
   ws=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
   link=ws.CreateShortcut(file);
   string path=link.TargetPath,args=(link.Arguments??"").Trim();
   if(args.Length>0){
    bool shortcutSource=String.Equals(Path.GetFileName(path),"chrome.exe",StringComparison.OrdinalIgnoreCase)
      &&System.Text.RegularExpressions.Regex.IsMatch(args,@"^--source-shortcut-location=\w+$");
    bool editor=String.Equals(Path.GetFileName(path),"JianyingPro.exe",StringComparison.OrdinalIgnoreCase)&&args=="--src1";
    if(!shortcutSource&&!editor)return null;
   }
   if(!String.IsNullOrEmpty(path))return ProgramPath(path);
   shell=Activator.CreateInstance(Type.GetTypeFromProgID("Shell.Application"));
   folder=shell.NameSpace(Path.GetDirectoryName(file));item=folder.ParseName(Path.GetFileName(file));
   string id=item.ExtendedProperty(ParsingPath);
   if(String.IsNullOrEmpty(id))return null;
   id=Path.GetFileName(id);
   apps=shell.NameSpace("shell:AppsFolder");app=apps.ParseName(id);
   if(app==null)return null;
   if(id.Contains("!"))return Apps+id;
   return ProgramPath((string)app.ExtendedProperty(ParsingPath));
  }finally{Release(app);Release(apps);Release(link);Release(item);Release(folder);Release(shell);Release(ws);}
 }
 static string ReadLink(string file,bool prepare=false){
  long stamp=File.GetLastWriteTimeUtc(file).Ticks;
  Link old;
  lock(cache)if(cache.TryGetValue(file,out old)&&old.stamp==stamp)return old.identity;
  if(!prepare)return null;
  string identity=Resolve(file);
  lock(cache)cache[file]=new Link{stamp=stamp,identity=identity};
  return identity;
 }
 // Pre-resolve local shortcuts away from the WebView thread. Never cache HWNDs.
 internal static void Warm(IEnumerable<string> files){
  lock(pending){
   foreach(string file in files)if(file.EndsWith(".lnk",StringComparison.OrdinalIgnoreCase))pending.Enqueue(file);
   if(busy||pending.Count==0)return;
   var worker=new Thread(delegate(){
    while(true){
     string file;
     lock(pending){
      if(pending.Count==0){busy=false;return;}
      file=pending.Dequeue();
     }
     try{ReadLink(file,true);}catch{}
    }
   });
   worker.IsBackground=true;worker.SetApartmentState(ApartmentState.STA);worker.Start();busy=true;
  }
 }

 delegate bool Visit(IntPtr hwnd,IntPtr state);
 [DllImport("user32.dll")]static extern bool EnumWindows(Visit callback,IntPtr state);
 [DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr hwnd);
 [DllImport("user32.dll")]static extern bool IsIconic(IntPtr hwnd);
 [DllImport("user32.dll")]static extern bool IsWindowEnabled(IntPtr hwnd);
 [DllImport("user32.dll")]static extern bool SetForegroundWindow(IntPtr hwnd);
 [DllImport("user32.dll")]static extern bool ShowWindowAsync(IntPtr hwnd,int command);
 [DllImport("user32.dll")]static extern IntPtr GetForegroundWindow();
 [DllImport("user32.dll")]static extern IntPtr GetLastActivePopup(IntPtr hwnd);
 [DllImport("user32.dll")]static extern IntPtr GetWindow(IntPtr hwnd,int flag);
 [DllImport("user32.dll",EntryPoint="GetWindowLongPtrW")]static extern IntPtr Style(IntPtr hwnd,int index);
 [DllImport("user32.dll")]static extern uint GetWindowThreadProcessId(IntPtr hwnd,out int pid);
 [DllImport("kernel32.dll")]static extern IntPtr OpenProcess(int access,bool inherit,int pid);
 [DllImport("kernel32.dll")]static extern bool CloseHandle(IntPtr handle);
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode)]static extern bool QueryFullProcessImageName(IntPtr handle,int flags,StringBuilder exe,ref int length);
 [DllImport("kernel32.dll",CharSet=CharSet.Unicode,ExactSpelling=true)]static extern int GetApplicationUserModelId(IntPtr handle,ref int length,StringBuilder id);
 [DllImport("dwmapi.dll")]static extern int DwmGetWindowAttribute(IntPtr hwnd,int key,out int value,int size);

 static bool Matches(int pid,string identity){
  var process=OpenProcess(0x1000,false,pid);
  if(process==IntPtr.Zero)return false;
  try{
   int count=1024;var value=new StringBuilder(count);
   if(identity.StartsWith(Apps,StringComparison.OrdinalIgnoreCase))
    return GetApplicationUserModelId(process,ref count,value)==0&&String.Equals(identity,Apps+value,StringComparison.OrdinalIgnoreCase);
   return QueryFullProcessImageName(process,0,value,ref count)&&String.Equals(identity,value.ToString(),StringComparison.OrdinalIgnoreCase);
  }finally{CloseHandle(process);}
 }
 internal static IntPtr Find(string file){
  string identity=file.StartsWith(Apps,StringComparison.OrdinalIgnoreCase)?file:
    file.EndsWith(".lnk",StringComparison.OrdinalIgnoreCase)?ReadLink(file):ProgramPath(file);
  if(String.IsNullOrEmpty(identity))return IntPtr.Zero;
  IntPtr hit=IntPtr.Zero;
  // Z order selects the most recently used eligible window, including minimized ones.
  EnumWindows(delegate(IntPtr w,IntPtr unused){
   if(!IsWindowVisible(w))return true;
   long ex=Style(w,-20).ToInt64();
   if((ex&0x08000080)!=0||((ex&0x40000)==0&&GetWindow(w,4)!=IntPtr.Zero))return true;
   int pid,cloaked;GetWindowThreadProcessId(w,out pid);
   if(!Matches(pid,identity)||DwmGetWindowAttribute(w,14,out cloaked,4)==0&&cloaked!=0)return true;
   var popup=GetLastActivePopup(w);
   hit=!IsWindowEnabled(w)&&IsWindowVisible(popup)?popup:w;
   return false;
  },IntPtr.Zero);
  return hit;
 }
 internal static bool Activate(string target){
  try{
   var hwnd=Find(target);if(hwnd==IntPtr.Zero)return false;
   bool minimized=IsIconic(hwnd);
   bool active=SetForegroundWindow(hwnd);
   if(minimized&&ShowWindowAsync(hwnd,9))return true;
   return active||GetForegroundWindow()==hwnd;
  }catch{return false;}
 }
}
