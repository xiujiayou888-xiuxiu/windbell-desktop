using System;
using System.Collections.Generic;
using System.IO;
using System.Text;
using System.Linq;
using System.Reflection;
using System.Diagnostics;
using System.Drawing;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using Windows.Media.Control;

static class Entry {

 [DllImport("kernel32.dll",CharSet=CharSet.Unicode,SetLastError=true)]static extern IntPtr LoadLibraryEx(string path,IntPtr file,uint flags);
 public static bool Test,SeekTest,GalleryTest;
 public static string TracePath=Path.Combine(Environment.CurrentDirectory,"atlas-test.log");
 public static void Trace(string text){if(Test)File.AppendAllText(TracePath,text+Environment.NewLine);}
 [STAThread] static int Main(string[] args) {
  Test=args.Length==1&&args[0]=="--check";
  DesktopApp.PaceTest=args.Length==1&&args[0]=="--check-pace";
  DesktopApp.UiOnly=args.Length==1&&args[0]=="--check-ui";
  DesktopApp.PlaneTest=args.Length==1&&args[0]=="--check-desktop";
  DesktopApp.VerifyInstall=args.Length==1&&args[0]=="--verify-live";
  SeekTest=args.Length==1&&args[0]=="--check-seek";
  GalleryTest=args.Length==1&&args[0]=="--check-gallery";
  Test=Test||GalleryTest||SeekTest||DesktopApp.UiOnly||DesktopApp.PlaneTest||DesktopApp.PaceTest;

  try{
   if(Test)File.WriteAllText(TracePath,"");
   return DesktopApp.Start(args,Run);

  } catch(Exception e){Fail(e);return 1;}
 }
 static int Run(){
  Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
  Application.SetUnhandledExceptionMode(UnhandledExceptionMode.CatchException);
  using(MainWindow desktop=new MainWindow()){
   bool failing=false;
   Application.ThreadException+=(s,e)=>{
     if(failing)return;
     failing=true;
     // Leave the native callback first. Closing the controller also disposes
     // its wallpaper, which invalidates Application.Exit's window enumerator.
     Action stop=()=>{Fail(e.Exception);desktop.Result=1;
       desktop.StopAfterError();

     };
     if(desktop.IsHandleCreated&&!desktop.IsDisposed)desktop.BeginInvoke(stop);else Application.ExitThread();
   };
   Application.Run(desktop);return desktop.Result;
  }
 }
 public static void Fail(Exception e){
  if(Test){Trace("FAIL "+e.ToString());return;}
  MessageBox.Show("风铃岛桌面暂时无法运行。请检查 Microsoft Edge WebView2 运行时，或重新运行安装程序修复。"+Environment.NewLine+e.Message,"风铃岛桌面",MessageBoxButtons.OK,MessageBoxIcon.Warning);

 }
}

class LocalApps {
 public class Link {public int id{get;set;} public string name{get;set;}}
 public Dictionary<string,string> targets=new Dictionary<string,string>();
 public List<string> Documents=new List<string>();
 public LocalApps(){
  using(StreamReader s=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("apps"),Encoding.UTF8)){
   var shortcuts=new JavaScriptSerializer().Deserialize<Link[]>(s.ReadToEnd());
   foreach(Link link in shortcuts) {
    if(link.id==7||link.id==23||!link.name.EndsWith(".lnk")||Path.GetFileName(link.name)!=link.name)continue;
    foreach(var folder in new[]{Environment.SpecialFolder.DesktopDirectory,Environment.SpecialFolder.CommonDesktopDirectory}){
     string dir=Environment.GetFolderPath(folder);if(dir=="")continue;
     var path=Path.Combine(dir,link.name);
     if(File.Exists(path)){targets.Add(link.id.ToString(),path);break;}
    }
   }
  }
  Entry.Trace("SHORTCUTS "+targets.Count+" no restore="+(!targets.ContainsKey("7")&&!targets.ContainsKey("23")));
  targets.Add("files",Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory));
  targets.Add("folder",Environment.GetFolderPath(Environment.SpecialFolder.MyPictures));
  targets.Add("pc","shell:MyComputerFolder");
  DeskApps.Add(targets);

  targets.Add("bin","shell:RecycleBinFolder");
  targets.Add("codex",@"shell:AppsFolder\OpenAI.Codex_2p2nqsd0c76g0!App");
  if(!Entry.Test)AppWindows.Warm(targets.Values);
 }
 static readonly string[] allowed={".docx",".xlsx",".pptx",".txt",".pdf",".md"};
 static bool SafeDoc(string path) {
  return !String.IsNullOrEmpty(path)&&path.Length>=4&&path[1]==':'&&path[2]=='\\'&&
   Char.IsLetter(path[0])&&path.IndexOf(':',2)<0&&allowed.Contains(Path.GetExtension(path).ToLowerInvariant())&&
   new DriveInfo(path.Substring(0,3)).DriveType==DriveType.Fixed&&File.Exists(path);
 }
 public static List<string> ReadRecent(){
  var Documents=new List<string>();dynamic ws=Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
  try {
   var info=new DirectoryInfo(Environment.GetFolderPath(Environment.SpecialFolder.Recent));
   foreach(FileInfo f in info.EnumerateFiles("*.lnk").OrderByDescending(i=>i.LastWriteTimeUtc).Take(140)){
    try{
     dynamic link=ws.CreateShortcut(f.FullName);
     string path;try{path=link.TargetPath;}finally{Marshal.FinalReleaseComObject(link);}
     if(SafeDoc(path)&&!Documents.Contains(path))Documents.Add(path);
     if(Documents.Count==12)break;
    }catch{}
   }
  }finally{Marshal.FinalReleaseComObject(ws);}
  return Documents;
 }
 public readonly Dictionary<string,string> PinnedFiles=new Dictionary<string,string>();
 public bool Launch(string id){
  string target;int i;
  if(id.StartsWith("doc.")&&Int32.TryParse(id.Substring(4),out i)&&i>=0&&i<Documents.Count){
   target=Documents[i];if(!SafeDoc(target))return false;
  } else if(id.StartsWith("recent.")){
   if(!PinnedFiles.TryGetValue(id,out target)||!SafeDoc(target))return false;
  } else if(!targets.TryGetValue(id,out target))return false;
  bool explorer=target.StartsWith("shell:");
  if(!explorer&&target!="ms-settings:sound"&&target!="ms-settings:network-status"&&target!="ms-settings:powersleep"&&!File.Exists(target)&&!Directory.Exists(target))return false;
  if(Entry.Test){Entry.Trace("DRY OPEN "+id);return true;}
  if(AppWindows.Activate(target))return true;
  ProcessStartInfo psi=explorer?new ProcessStartInfo(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows),"explorer.exe"),target):new ProcessStartInfo(target);
  psi.UseShellExecute=true;Process.Start(psi);return true;
 }
}
class Stats {
 [StructLayout(LayoutKind.Sequential)]
 struct Mem {public uint length,load;public ulong total,available,c,d,e,f,g;}
 [DllImport("kernel32.dll")]static extern bool GlobalMemoryStatusEx(ref Mem mem);
 [DllImport("kernel32.dll")]static extern bool GetSystemTimes(out long idle,out long kernel,out long user);
 long lastTotal,lastIdle;
 public object Get(){
  Mem mem=new Mem();mem.length=(uint)Marshal.SizeOf(mem);
  long idle,k,u;bool r=GetSystemTimes(out idle,out k,out u);
  long delta=(u+k)-lastTotal;int cpu=-1;
  if(r&&lastTotal>0&&delta>0)cpu=Math.Min(100,Math.Max(0,(int)Math.Round((1-(idle-lastIdle)/(double)delta)*100)));
  lastTotal=u+k;lastIdle=idle;
  int ram=GlobalMemoryStatusEx(ref mem)?(int)mem.load:-1;
  return new{kind="stats",cpu,ram};
 }
}
// WebView reads and seeks within one bounded range. No copy of a complete
// 120 MB film on the window thread when the user moves to another theme.
sealed class MovieBytes:Stream {
 readonly FileStream src;
 readonly long start,length;
 readonly object sync=new object();
 public MovieBytes(string path,long offset,long count) {
  src=new FileStream(path,FileMode.Open,FileAccess.Read,FileShare.Read|FileShare.Delete,65536,FileOptions.SequentialScan);
  start=offset;length=count;
  if(offset<0||count<1||src.Length<offset+count){src.Dispose();throw new InvalidDataException();}
  src.Position=offset;
 }
 public override long Length{get{return length;}}
 public override bool CanRead{get{return true;}}
 public override bool CanWrite{get{return false;}}
 public override bool CanSeek{get{return true;}}
 public override long Position{get{lock(sync)return src.Position-start;}set{Seek(value,SeekOrigin.Begin);}}
 public override int Read(byte[] buffer,int offset,int count){
  lock(sync){return src.Read(buffer,offset,(int)Math.Min(count,length-Position));}
 }
 public override long Seek(long offset,SeekOrigin from){
  lock(sync){
   long next=checked((from==SeekOrigin.End?length:from==SeekOrigin.Current?Position:0)+offset);
   if(next<0||next>length)throw new IOException("Outside video range");
   src.Position=start+next;return next;
  }
 }
 public override void Flush(){}
 public override void SetLength(long size){throw new NotSupportedException();}
 public override void Write(byte[] buffer,int offset,int count){throw new NotSupportedException();}
 protected override void Dispose(bool disposing){if(disposing)src.Dispose();base.Dispose(disposing);}
}
partial class MainWindow:Form {
 const string Home="https://shanhai.invalid/";
 static readonly string Original=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"动态壁纸","紫月.mp4");

 readonly Dictionary<string,string> films=new Dictionary<string,string>(StringComparer.Ordinal);
 void LoadClips(){
  films.Add(Home+"loop.mp4",Original);
  string dir=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"动态壁纸");
  films.Add(Home+"gallery/57.mp4",Path.Combine(dir,"赤霞临风.mp4"));
  films.Add(Home+"gallery/58.mp4",Path.Combine(dir,"红伞夜雨.mp4"));
  films.Add(Home+"gallery/59.mp4",Path.Combine(dir,"银发月潮.mp4"));
  films.Add(Home+"gallery/85.mp4",Path.Combine(dir,"海风回眸.mp4"));
  using(var s=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("reels"),Encoding.UTF8)){
   var table=new JavaScriptSerializer().Deserialize<Dictionary<string,string>>(s.ReadToEnd());
   for(int i=86;i<=145;i++){
    string name=table[i.ToString()];
    if(name!=Path.GetFileName(name)||name.Contains(":")||!name.EndsWith(".mp4",StringComparison.Ordinal))throw new InvalidDataException("本机视频目录错误");
    films.Add(Home+"gallery/"+i+".mp4",Path.Combine(dir,i>=116?"万象新作":"流光新作",name));
   }
  }
 }
 CoreWebView2WebResourceResponse OriginalLoop(CoreWebView2Environment env,CoreWebView2WebResourceRequest req,string path){
  try{
   var f=new FileInfo(path);
   if(!f.Exists||f.Length>160000000||f.Length<1)throw new FileNotFoundException();
   int size=(int)f.Length,first=0,last=size-1;
   string range=req.Headers.Contains("Range")?req.Headers.GetHeader("Range"):"";
   bool partial=range.StartsWith("bytes=");
   if(partial){
    string[] ends=range.Substring(6).Split('-');
    if(ends.Length!=2)throw new FormatException();
    if(ends[0].Length==0)first=Math.Max(0,size-int.Parse(ends[1]));
    else{
     first=int.Parse(ends[0]);
     if(ends[1].Length>0)last=Math.Min(last,int.Parse(ends[1]));
    }
    if(first<0||first>last)return env.CreateWebResourceResponse(null,416,"Range Not Satisfiable","Content-Range: bytes */"+size);
   }
   // Bound each open-ended WebView range. A lengthless bytes=N- request
   // otherwise has to pass the entire remaining film over the host bridge.
   if(partial&&range.EndsWith("-",StringComparison.Ordinal))last=Math.Min(last,first+4*1024*1024-1);
   if(Entry.SeekTest)File.AppendAllText("read.csv",meter.ElapsedMilliseconds+","+size+","+first+","+last+","+range+Environment.NewLine);
   string headers="Content-Type: video/mp4\r\nAccept-Ranges: bytes\r\nCache-Control: no-store\r\nContent-Length: "+(last-first+1);
   if(partial)headers+="\r\nContent-Range: bytes "+first+"-"+last+"/"+size;
   return env.CreateWebResourceResponse(new MovieBytes(path,first,last-first+1),partial?206:200,partial?"Partial Content":"OK",headers);
  }catch{return env.CreateWebResourceResponse(null,404,"Missing","");}
 }
 WebView2 view; CoreWebView2 core;
 LocalApps apps=new LocalApps();Stats stats=new Stats();
 JavaScriptSerializer json=new JavaScriptSerializer();
 GlobalSystemMediaTransportControlsSessionManager manager;
 bool busy,showPanel,showDeck,showStats,compact,fullscreen,checking;
 System.Windows.Forms.Timer ticker=new System.Windows.Forms.Timer(){Interval=2200};
 FormWindowState previous; Rectangle oldBounds;
 public int Result=1;
 string profile;
 public MainWindow(MainWindow controller=null){
  console=controller;

  LoadClips();
#if PACKAGED
   if(console==null)WallInit();
#endif
   Text="风铃岛桌面   ·   时光";BackColor=Color.FromArgb(22,24,36);StartPosition=FormStartPosition.CenterScreen;
  Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
  if(Entry.Test){StartPosition=FormStartPosition.Manual;Location=new Point(-26000,-21000);ShowInTaskbar=false;ClientSize=new Size(1440,900);}
  else {Size=new Size(1350,875);WindowState=FormWindowState.Maximized;}
  profile=Entry.Test?Path.Combine(Environment.CurrentDirectory,"testprofile"):Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"WindbellDesktop","Community");
  view=new WebView2(){Dock=DockStyle.Fill,DefaultBackgroundColor=BackColor};
  Controls.Add(view);Shown+=Start;
  if(console!=null)InstallSurface();else InstallShell();

  ticker.Tick+=delegate{if(Visible&&WindowState!=FormWindowState.Minimized)PullData();};
  FormClosed+=(s,e)=>{ticker.Stop();ticker.Dispose();view.Dispose();};
 }
 async void Start(object sender,EventArgs e){
  try{
   var env=await CoreWebView2Environment.CreateAsync(null,profile,new CoreWebView2EnvironmentOptions("--disable-background-networking --disable-sync --disable-extensions --no-first-run"));
   await view.EnsureCoreWebView2Async(env);
   core=view.CoreWebView2;
#if PACKAGED
   StartEconomy();
#endif
   var settings=core.Settings;
   settings.AreDefaultContextMenusEnabled=false;settings.AreDevToolsEnabled=false;
   settings.AreHostObjectsAllowed=false;settings.IsWebMessageEnabled=true;settings.IsZoomControlEnabled=false;
   settings.AreBrowserAcceleratorKeysEnabled=false;settings.IsStatusBarEnabled=false;
   core.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
   core.WebResourceRequested+=(s,a)=>{
    string allowedPath;
    if(a.Request.Uri==Home&&a.ResourceContext==CoreWebView2WebResourceContext.Document)
     a.Response=env.CreateWebResourceResponse(Assembly.GetExecutingAssembly().GetManifestResourceStream("index"),200,"OK","Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nContent-Security-Policy: default-src 'none'; img-src 'self' data:; media-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'");
    else if(a.Request.Method=="GET"&&a.Request.Uri.StartsWith(Home+"pictures/",StringComparison.Ordinal)){
     string id=a.Request.Uri.Substring(Home.Length+9);
     var image=System.Text.RegularExpressions.Regex.IsMatch(id,@"^[a-f0-9]{64}\.(png|jpeg|webp)$")?
      Assembly.GetExecutingAssembly().GetManifestResourceStream("picture."+id):null;
     a.Response=image==null?env.CreateWebResourceResponse(null,404,"Missing",""):
      env.CreateWebResourceResponse(image,200,"OK","Content-Type: image/"+Path.GetExtension(id).Substring(1)+"\r\nCache-Control: private, max-age=86400, immutable\r\nX-Content-Type-Options: nosniff");
    }
#if PACKAGED
    else if(a.Request.Method=="GET"&&WallPath(a.Request.Uri,out allowedPath)){
     if(allowedPath.EndsWith(".mp4",StringComparison.OrdinalIgnoreCase))a.Response=OriginalLoop(env,a.Request,allowedPath);
     else try{
      a.Response=env.CreateWebResourceResponse(File.OpenRead(allowedPath),200,"OK","Content-Type: image/webp\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff");
     }catch(IOException){a.Response=env.CreateWebResourceResponse(null,404,"Missing","");}
    }
#endif
    else if(a.Request.Method=="GET"&&films.TryGetValue(a.Request.Uri,out allowedPath))a.Response=OriginalLoop(env,a.Request,allowedPath);
    else a.Response=env.CreateWebResourceResponse(null,403,"Forbidden","");
   };
   core.NavigationStarting+=(s,a)=>{a.Cancel=a.Uri!=Home;};
   core.NewWindowRequested+=(s,a)=>{a.Handled=true;};
   core.PermissionRequested+=(s,a)=>{a.State=CoreWebView2PermissionState.Deny;};
   core.DownloadStarting+=(s,a)=>{a.Cancel=true;};
   core.WebMessageReceived+=Receive;
   core.NavigationCompleted+=(s,a)=>{Entry.Trace("NAV "+a.IsSuccess+" "+a.WebErrorStatus);if(!a.IsSuccess){Entry.Fail(new Exception("本机界面载入失败。"));Close();}};
   if(Entry.Test)TimeoutCheck();else Result=0;
   core.Navigate(Home);
  }catch(Exception ex){Entry.Fail(ex);Close();}
 }
 async void TimeoutCheck(){await Task.Delay(420000);if(!IsDisposed&&Result!=0){Entry.Trace("TIMEOUT");Close();}}
 void Send(object data){if(!IsDisposed&&core!=null&&!view.IsDisposed)core.PostWebMessageAsJson(json.Serialize(data));}
 void SizeMode(bool shrink){
  if(shrink==compact)return;
  if(fullscreen)ToggleFull();
  if(shrink){
   previous=WindowState;oldBounds=previous==FormWindowState.Normal?Bounds:RestoreBounds;
   Rectangle work=Screen.FromControl(this).WorkingArea;
   WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.FixedSingle;
   MaximizeBox=false;
   var factor=Math.Min(1.0,(work.Height-100)/824.0);
   ClientSize=new Size((int)(454*factor),(int)(824*factor));
   if(!Entry.Test)Location=new Point(work.Right-Width-18,work.Top+(work.Height-Height)/2);
   Text="风铃岛小窗";compact=true;
  }else{
   TopMost=false;MaximizeBox=true;FormBorderStyle=FormBorderStyle.Sizable;Bounds=oldBounds;
   WindowState=previous;Text="风铃岛桌面   ·   时光";compact=false;
  }
  Send(new{kind="compact",on=compact});
 }
 void ToggleFull(){
  if(compact)return;
  if(!fullscreen){previous=WindowState;oldBounds=previous==FormWindowState.Normal?Bounds:RestoreBounds;var sc=Screen.FromControl(this).Bounds;
   WindowState=FormWindowState.Normal;FormBorderStyle=FormBorderStyle.None;Bounds=sc;fullscreen=true;
  } else {FormBorderStyle=FormBorderStyle.Sizable;Bounds=oldBounds;WindowState=previous;fullscreen=false;}
  Send(new{kind="fullscreen",on=fullscreen});
 }
 async void Receive(object sender,CoreWebView2WebMessageReceivedEventArgs e){
  if(e.Source!=Home)return;
  try{
   string m=e.TryGetWebMessageAsString();if(m==null)return;
   if(m.StartsWith("xw:",StringComparison.Ordinal)){if(m.Length<=17000)await RequestWidget(m.Substring(3));return;}

#if PACKAGED
   if(m.StartsWith("wall:",StringComparison.Ordinal)){WallOwner.WallRequest(m);return;}
   if(m=="ready")WallHello();
#endif
   if(m.Length>40)return;
   if(m=="ready"){
    Send(new{kind="hello",available=apps.targets.Keys.ToArray()});stats.Get();
    ReadExtras();
    if(console!=null){SurfaceReady();return;}
    ShellReady();

    if(Entry.Test&&!checking){checking=true;await Check();}return;
   }
   if(HandlePlaneMessage(m))return;
   if(console==null&&HandleShellMessage(m))return;

   if(ReceiveSubscription(m))return;
   if(m=="compact:on"||m=="compact:off")SizeMode(m=="compact:on");
   if(m=="pin"&&compact){TopMost=!TopMost;Send(new{kind="pin",on=TopMost});}
   if(m=="full")ToggleFull();
   if(m=="docs"){
    ReadPanelFiles();
   }
   if(m.StartsWith("open:")){
    string id=m.Substring(5);bool ok=apps.Launch(id);Send(new{kind="launch",ok,id});
    if(ok&&edgeSide!=0&&!edgePinned)Retract();

   }
      if(m=="media:next"||m=="media:prev"||m=="media:play"||m=="media:words"||m=="media:showWords")await ChangePlayer(m.Substring(6));

  }catch(Exception ex){if(Entry.Test)Entry.Trace("MESSAGE ERROR "+ex.Message);Send(new{kind="fail",text="未能完成，请检查应用或文件是否仍在原位"});}
 }
 // One subscription per view. A tray window and the desktop never cancel
 // each other's feeds. File enumeration and media metadata stay off the UI thread.
 int cardFeeds;
 int fileRevision,requestSerial,shelfSerial;
 long nextDrive,nextFile;
 readonly Stopwatch meter=Stopwatch.StartNew();
 bool driveBusy,fileBusy;
 bool WantsMusic { get{return showPanel||showDeck||(cardFeeds&1)!=0;} }
 bool WantsStats { get{return showPanel||showStats||(cardFeeds&2)!=0;} }
 bool ReceiveSubscription(string m){
   if(m.StartsWith("feeds:",StringComparison.Ordinal)){
     int k;if(!Int32.TryParse(m.Substring(6),out k)||k<0||k>4095)return true;
     if(cardFeeds==k)return true;
     int old=cardFeeds;cardFeeds=k;
     RevokeFeeds(old,k);

     if((k&4)==0&&((old&4)!=0)){nextDrive=0;}
     if((k&8)==0&&((old&8)!=0)){nextFile=0;shelfSerial++;apps.PinnedFiles.Clear();}
   }else{
    switch(m){
     case "panel:on":showPanel=true;break;
     case "panel:off":showPanel=false;requestSerial++;apps.Documents.Clear();break;
     case "deck:on":showDeck=true;break;
     case "deck:off":showDeck=false;break;
     case "stats:on":showStats=true;break;
     case "stats:off":showStats=false;break;
     default:return false;
    }
   }
   if(ticker.Interval!=(WantsMusic?900:2200))ticker.Interval=WantsMusic?900:2200;
   ticker.Enabled=showPanel||showDeck||showStats||cardFeeds!=0;
   if(ticker.Enabled&&!m.EndsWith(":off",StringComparison.Ordinal))PullData();
   return true;
 }
 void PullData(){
   if(cardFeeds>=16)PullWidgetFeeds();

   if(WantsStats)Send(stats.Get());
   if(WantsMusic)RefreshPlayer();
   if((cardFeeds&4)!=0&&!driveBusy&&meter.ElapsedMilliseconds>=nextDrive)ReadDisk();
   if((cardFeeds&8)!=0&&!fileBusy&&meter.ElapsedMilliseconds>=nextFile)ReadDeskFiles();
 }
 async void ReadDisk(){
   driveBusy=true;nextDrive=meter.ElapsedMilliseconds+20000;
   try{
     var volumes=await Task.Run(()=>new[]{Environment.SystemDirectory,AppDomain.CurrentDomain.BaseDirectory}
       .Select(d=>Path.GetPathRoot(d)).Distinct(StringComparer.OrdinalIgnoreCase).Select(p=>new DriveInfo(p))
       .Where(d=>d.DriveType==DriveType.Fixed&&d.IsReady)
       .Select(d=>new{name=d.Name.Substring(0,2),free=d.AvailableFreeSpace,total=d.TotalSize}).ToArray());
     if(!IsDisposed&&(cardFeeds&4)!=0)Send(new{kind="volumes",volumes});
   }catch(Exception){if(!IsDisposed)Send(new{kind="volumes",volumes=new object[0]});}
   finally{driveBusy=false;}
 }
 async void ReadPanelFiles(){
   if(!showPanel)return;
   var token=++requestSerial;
   try{
    var list=(await Task.Run(()=>LocalApps.ReadRecent())).Take(6).ToList();
    if(IsDisposed||!showPanel||token!=requestSerial)return;
    apps.Documents=list;
    Send(new{kind="docs",files=list.Select(Path.GetFileName).ToArray()});
   }catch(Exception){if(!IsDisposed&&token==requestSerial)Send(new{kind="docs",files=new string[0]});}
 }
 async void ReadDeskFiles(){
   fileBusy=true;nextFile=meter.ElapsedMilliseconds+45000;
   int token=++shelfSerial;
   try{
     var list=(await Task.Run(()=>LocalApps.ReadRecent())).ToArray();
     if(IsDisposed||token!=shelfSerial||(cardFeeds&8)==0)return;
     // Use revisioned keys so a click on a stale row never opens a different file.
     if(list.Length>0&&list.SequenceEqual(apps.PinnedFiles.Values))return;
     fileRevision++;apps.PinnedFiles.Clear();
     for(int i=0;i<list.Length;i++)apps.PinnedFiles.Add("recent."+fileRevision+"."+i,list[i]);
     Send(new{kind="recents",rows=apps.PinnedFiles.Select(pair=>new{id=pair.Key,name=Path.GetFileName(pair.Value)}).ToArray()});
   }catch(Exception){if(!IsDisposed&&token==shelfSerial)Send(new{kind="recents",rows=new object[0]});}
   finally{fileBusy=false;}
 }
 // A media session may suggest an existing launcher, never a command or a path.
 static string PlayerLink(string aumid){
    string a=(aumid??"").ToLowerInvariant();
    if(a.Contains("cloudmusic")||a.Contains("neteasemusic"))return "11";
    if(a.Contains("bilibili"))return "42";
    if(a.Contains("douyin"))return "4";
    if(a.Contains("iqiyi"))return "1";
    if(a.Contains("msedge")||a.Contains("microsoftedge"))return "edge";
    if(a.Contains("chrome"))return "29";
    if(a.Contains("qqlive"))return "44";
    return "";
 }
 async Task<object> MediaSnapshot(){
   if(manager==null)manager=await GlobalSystemMediaTransportControlsSessionManager.RequestAsync();
   var session=manager.GetCurrentSession();
   if(session==null)return new{kind="music",status="idle"};
   var details=await session.TryGetMediaPropertiesAsync();
   var info=session.GetPlaybackInfo();var c=info.Controls;
   return new{kind="music",status="ready",title=details.Title,artist=details.Artist,player=PlayerLink(session.SourceAppUserModelId),
       playing=info.PlaybackStatus==GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing,prev=c.IsPreviousEnabled,next=c.IsNextEnabled,
       play=c.IsPlayPauseToggleEnabled||c.IsPlayEnabled||c.IsPauseEnabled};
 }
 async void RefreshPlayer(){
   if(busy||!WantsMusic)return;busy=true;
   try{
          if(changingTransport)return;
     var value=await Task.Run(()=>ReadPlaying());
     if(changingTransport)return;

     if(!IsDisposed&&WantsMusic){
       Send(value);
              SyncArtwork();
       
     }
   }catch(Exception ex){
          nextArtwork=null;SyncArtwork();
     
     if(Entry.Test)Entry.Trace("MEDIA ERROR "+ex.GetType().Name);
     if(!IsDisposed&&WantsMusic)Send(new{kind="music",status="unavailable"});
   }finally{busy=false;}
 }

 async Task RequirePage(string condition,string title,int limit=6000) {
  var timer=Stopwatch.StartNew();
  do {
   if(await core.ExecuteScriptAsync("(()=>{try{return !!("+condition+")}catch(e){return false}})()")=="true")return;
   await Task.Delay(100);
  } while(timer.ElapsedMilliseconds<limit);
  Entry.Trace("STATE "+await core.ExecuteScriptAsync("(()=>{let v=deskMovie?.node;return [current,picture,v?.readyState,v?.currentTime,v?.paused,v?.error?.code,v?.duration,v?.dataset.crossed]})()"));
  throw new InvalidOperationException(title);
 }
 async Task CheckTides() {
  if(!Entry.Test)return;
  await RequirePage("art.length===149&&liveChoices.length===103&&kineticNames.length===91&&tideIDs.length===60&&nativeMode","目录数量校验失败");
  await core.ExecuteScriptAsync("closeLayers();motionActive=true");
  for(int n=31;n<=90;n++){
   int id=n+55;
   await core.ExecuteScriptAsync("remembered["+n+"]="+id+";changeTheme("+n+");used()");
   await RequirePage("current==="+n+"&&picture==="+id+"&&document.querySelectorAll('#scene .td-main [data-slot]:not([hidden])').length===8&&(()=>{let v=deskMovie.node;return +v.dataset.paperId===picture&&v.videoWidth===1920&&v.videoHeight===1200&&v.readyState>1&&v.classList.contains('ready')&&v.currentTime>.09&&!v.paused&&v.loop&&v.muted&&!v.error&&Math.abs(v.duration-tideMap[picture].seconds)<.05})()","无法播放新增原片 "+id);
   if(n==31||n==44||n==60||n==61||n==73||n==89||n==90) {
    await Task.Delay(540);
    using(Stream shot=File.Create("tide"+n+".png"))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,shot);
   }
   if(n==73){
    await RequirePage("['cpu','ram'].every(k=>device[k]>=0&&device[k]<=100&&scene.querySelector('.p73-meter[data-k='+k+'] b').textContent.endsWith('%'))","仪表未接入系统状态");
    if(!showStats)throw new InvalidOperationException("仪表订阅丢失");
    Entry.Trace("GAUGES online");
   }
   if(n==79){
    await RequirePage("device.music.status!=='loading'&&scene.querySelectorAll('[data-mode]').length===3","音乐控制模块未初始化");
    if(!showDeck)throw new InvalidOperationException("媒体订阅丢失");
    Entry.Trace("MEDIA DECK "+await core.ExecuteScriptAsync("device.music.status"));
   }
   if(n>=61){
    await RequirePage("(()=>{const rows=[...scene.querySelectorAll('.td-main [data-slot]:not([hidden])')];return rows.length===8&&rows.every(o=>device.available.includes(o.dataset.appId)&&o.title.length>0)})()","本机应用映射不完整 "+n);
   }
   if(n==31||n==61) {
    await core.ExecuteScriptAsync("flipMotion()");
    await RequirePage("deskMovie.node.paused","没有暂停");
    await core.ExecuteScriptAsync("flipMotion();scene.querySelector('.td-main [data-slot]').click()");
    await RequirePage("shell.dataset.launched===scene.querySelector('.td-main [data-slot]').dataset.appId","常用应用映射失败");
   }
   await core.ExecuteScriptAsync("(()=>{let v=deskMovie.node;v.addEventListener('seeked',()=>{if(v.currentTime>=v.duration-.6)v.dataset.crossed='yes'},{once:true});v.currentTime=v.duration-.38})()");
   await RequirePage("(()=>{let v=deskMovie.node;return v.dataset.crossed==='yes'&&v.currentTime>.04&&v.currentTime<3.5&&v.readyState>1&&!v.error&&!v.paused})()","原片跳转或首尾回放失败 "+id);
   Entry.Trace("LOOP "+n+" "+await core.ExecuteScriptAsync("[picture,deskMovie.node.duration,deskMovie.node.currentTime,document.querySelectorAll('#scene video').length]"));
  }
  await core.ExecuteScriptAsync("mix();menu.querySelector('[data-paper=\"116\"]').click()");
  await RequirePage("menu.querySelector('video')?.currentTime>.07&&deskMovie.node.paused&&menu.querySelector('.wm-actual .td-90')","混搭预览失败");
  await core.ExecuteScriptAsync("closeLayers()");
  await RequirePage("!deskMovie.node.paused&&picture===145","取消混搭失败");
  await core.ExecuteScriptAsync("bareWallpaper(true)");
  await RequirePage("scenery&&scene.tide.ctx.world.inert&&!deskMovie.node.paused","净景模式失败");
  await core.ExecuteScriptAsync("bareWallpaper(false);scene.tide.dockMode()");
  await RequirePage("!scenery&&scene.querySelectorAll('.td-dock [data-slot]:not([hidden])').length===8&&!scene.querySelector('.td-dock').hidden","双排底栏失败");
  await core.ExecuteScriptAsync("scene.tide.dockMode();scene.querySelector('.td-main [data-g=\"1\"]').click()");
  await RequirePage("scene.tide.ctx.group===1","切换分组失败");
  if(showDeck||showStats)throw new InvalidOperationException("桌面部件未释放");
  Entry.Trace("TIDES 30 / 30 + PRISM 30 / 30");
 }
 async Task Check(){
  try{
   if(Entry.GalleryTest){await CheckGallery();Result=0;Entry.Trace("END");Close();return;}
   if(Entry.SeekTest){await CheckVideoStream();Result=0;Entry.Trace("END");Close();return;}
   if(DesktopApp.PaceTest){await PanelPace();Result=0;Entry.Trace("END");Close();return;}
   if(DesktopApp.PlaneTest){await CheckPlane();Result=0;Entry.Trace("END");Close();return;}
   if(DesktopApp.UiOnly){
    await Task.Delay(1200);
    await CheckInstalledShell();
    Result=0;Entry.Trace("END");Close();return;
   }

   await Task.Delay(1300);
   Entry.Trace("WEB "+await core.ExecuteScriptAsync("[current,kineticNames.length,device.available.length,document.images.length]"));
   await core.ExecuteScriptAsync("document.querySelector('#widgetKey').click()");
   await Task.Delay(2700);
   Entry.Trace("WIDGET "+await core.ExecuteScriptAsync("[!document.querySelector('#widgets').hidden,device.cpu,device.ram,device.music.status]"));
   if(apps.targets.ContainsKey("12"))await core.ExecuteScriptAsync("document.querySelector('#showApps').click();document.querySelector('[data-select=\"12\"]').click();document.querySelector('#wg-back').click();");
   await core.ExecuteScriptAsync("document.querySelector('#floatMode').click()");
   await Task.Delay(2450);
   Entry.Trace("COMPACT "+compact+" "+await core.ExecuteScriptAsync("document.body.classList.contains('compact')"));
   if(compact){using(Stream file=File.Create("window.png"))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);}
   await core.ExecuteScriptAsync("document.querySelector('#wg-pin').click()");
   await Task.Delay(310);Entry.Trace("PIN "+TopMost);
   await core.ExecuteScriptAsync("document.querySelector('#floatMode').click()");
   await Task.Delay(420);
   Entry.Trace("BACK "+(!compact&&!TopMost));
   if(!Entry.Test)return;
   await Task.Delay(320);
   using(Stream file=File.Create("live.png"))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,file);
   Entry.Trace("BLOCK "+(!apps.Launch("7")&&!apps.Launch("23")&&!apps.Launch("unknown")));
   await core.ExecuteScriptAsync("document.querySelector('#showDocs').click()");
   await Task.Delay(850);
   Entry.Trace("RECENT reply "+await core.ExecuteScriptAsync("Array.isArray(device.docs)")+" count "+apps.Documents.Count);
   await core.ExecuteScriptAsync("closeLayers();motionActive=true;mix(28);document.querySelector('[data-pack=\"3\"]').click();document.querySelector('[data-paper=\"1\"]').click()");
   await Task.Delay(1800);
   Entry.Trace("LOCAL MEDIA "+await core.ExecuteScriptAsync("(()=>{const v=menu.querySelector('video');return v?[v.videoWidth,v.duration,v.currentTime,v.paused,!!v.error]:null})()"));
   await Task.Delay(670);
   Entry.Trace("MEDIA PROGRESS "+await core.ExecuteScriptAsync("menu.querySelector('video')?.currentTime"));
   foreach(int id in new[]{58,59,85,57}){
    await core.ExecuteScriptAsync("document.querySelector('[data-paper=\""+id+"\"]').click()");
    await Task.Delay(1800);
    string result=await core.ExecuteScriptAsync("(()=>{const v=menu.querySelector('video');return !!v&&v.videoWidth==="+(id==85||id==57?1600:1920)+"&&v.duration===12&&v.currentTime>0&&!v.paused&&v.loop&&v.muted&&!v.error})()");
    Entry.Trace("STUDIO VIDEO "+id+" "+result);
    if(result!="true")throw new InvalidOperationException("本机动效播放失败 "+id);
   }
   await core.ExecuteScriptAsync("document.querySelector('#tryNow').click()");
   await Task.Delay(3500);
   Entry.Trace("TURN "+await core.ExecuteScriptAsync("[picture,current,deskMovie.node.currentTime,deskMovie.node.paused]"));
   using(Stream screen=File.Create("ember57.png"))await core.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,screen);
   await core.ExecuteScriptAsync("flipMotion()");
   await Task.Delay(250);
   Entry.Trace("HOLD "+await core.ExecuteScriptAsync("deskMovie.node.paused"));
   await core.ExecuteScriptAsync("flipMotion();mix(28);menu.querySelector('[data-pack=\"4\"]').click();document.querySelector('[data-paper=\"55\"]').click();document.querySelector('#tryNow').click()");
   await Task.Delay(600);
   Entry.Trace("NATIVE LIVE "+await core.ExecuteScriptAsync("[picture,scene.querySelectorAll('canvas.live-art').length,JSON.parse(localStorage.getItem(prefKey)).mix[28]]"));
   await core.ExecuteScriptAsync("location.reload()");
   await Task.Delay(2000);
   Entry.Trace("REOPEN "+await core.ExecuteScriptAsync("[picture,current,scene.querySelectorAll('canvas.live-art').length]"));
   await core.ExecuteScriptAsync("remembered[28]=28;savePrefs()");
   await CheckTides();
   await CheckInstalledShell();

   Result=0;Entry.Trace("END");Close();
  }catch(Exception e){Entry.Fail(e);Close();}
 }
}
