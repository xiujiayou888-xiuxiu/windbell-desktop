using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Windows.Forms;
using System.Diagnostics;
using System.Globalization;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using Microsoft.Win32;

internal static class DeskApps {
 [DllImport("shell32.dll",CharSet=CharSet.Unicode)]static extern int SHParseDisplayName(string name,IntPtr ctx,out IntPtr pidl,uint mask,out uint attrs);
 static string Executable(string file){
   foreach(var h in new[]{"HKEY_LOCAL_MACHINE","HKEY_CURRENT_USER"})try{
     string p=((string)Registry.GetValue(h+@"\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\"+file+".exe","",null)??"").Trim('"');
     if(DeskFeeds.Local(p)&&Path.GetFileName(p).Equals(file+".exe",StringComparison.OrdinalIgnoreCase)&&File.Exists(p))return p;
   }catch{}
   return "";
 }
 internal static void Add(Dictionary<string,string> targets){
   foreach(var p in new Dictionary<string,string>{{"todo","Microsoft.Todos_8wekyb3d8bbwe!App"},{"alarms","Microsoft.WindowsAlarms_8wekyb3d8bbwe!App"},
      {"photos","Microsoft.OneDrive.Photos_8wekyb3d8bbwe!OneDrive.App"},{"paint","Microsoft.Paint_8wekyb3d8bbwe!App"},
      {"calc","Microsoft.WindowsCalculator_8wekyb3d8bbwe!App"},{"voice","Microsoft.WindowsSoundRecorder_8wekyb3d8bbwe!App"}}){
     string id=@"shell:AppsFolder\"+p.Value;IntPtr pidl;uint attr;
     if(SHParseDisplayName(id,IntPtr.Zero,out pidl,0,out attr)==0&&pidl!=IntPtr.Zero){
       Marshal.FreeCoTaskMem(pidl);targets[p.Key]=id;
     }
   }
   foreach(var p in new Dictionary<string,string>{{"word","WINWORD"},{"excel","EXCEL"},{"ppt","POWERPNT"},{"edge","msedge"}}){
     var path=Executable(p.Value);if(path.Length>0)targets[p.Key]=path;
   }
   foreach(var f in new[]{Environment.SpecialFolder.Programs,Environment.SpecialFolder.CommonPrograms}){
     var path=Path.Combine(Environment.GetFolderPath(f),"Blender 4.5 LTS.lnk");if(File.Exists(path)){targets["blender"]=path;break;}
   }
   targets["explorer"]=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows),"explorer.exe");
   targets["audio"]="ms-settings:sound";targets["network"]="ms-settings:network-status";targets["power"]="ms-settings:powersleep";
 }
 internal static bool Call(string path,string arg=""){
   if(Entry.Test)return true;
   Process.Start(new ProcessStartInfo(path,arg){UseShellExecute=arg==""});return true;
 }
 internal static bool Search(string source,string engine,string q){
    if(String.IsNullOrWhiteSpace(q)||q.Length>240||q.Any(Char.IsControl))return false;
    string path=source=="29"?Executable("chrome"):source=="edge"?Executable("msedge"):"";
    if(path=="")return false;
    string prefix=engine=="bing"?"https://www.bing.com/search?q=":engine=="baidu"?"https://www.baidu.com/s?wd=":engine=="google"?"https://www.google.com/search?q=":"";
    return prefix!=""&&Call(path,prefix+Uri.EscapeDataString(q));
 }
 internal static bool Folder(string key){
   if(key=="download")return Call(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows),"explorer.exe"),"shell:Downloads");
   var paths=new Dictionary<string,Environment.SpecialFolder>{{"desktop",Environment.SpecialFolder.DesktopDirectory},{"pictures",Environment.SpecialFolder.MyPictures},{"docs",Environment.SpecialFolder.MyDocuments},{"video",Environment.SpecialFolder.MyVideos},{"music",Environment.SpecialFolder.MyMusic}};
   if(!paths.ContainsKey(key))return false;
   var path=Environment.GetFolderPath(paths[key]);return Directory.Exists(path)&&Call(path);
 }
 internal static bool Copy(string content){
   if(String.IsNullOrWhiteSpace(content)||content.Length>8000||content.IndexOf('\0')>=0)return false;
   if(!Entry.Test)Clipboard.SetText(content,TextDataFormat.UnicodeText);
   return true;
 }
 internal static bool Schedule(string when){
    long t;if(!Int64.TryParse(when,NumberStyles.None,CultureInfo.InvariantCulture,out t)||t<946684800L||t>4102444800L)return false;
    return Call("https://applink.feishu.cn/client/calendar/event/create?startTime="+t+"&endTime="+(t+3600));
 }
}

partial class MainWindow {
 sealed class WidgetRequest {public double seconds{get;set;}public string op{get;set;}public string id{get;set;}public string text{get;set;}public string option{get;set;}}
 bool changingLevel;
 string repoFolder;
 bool pathDialog;
 async Task<bool> Project(string op){
    if(op=="pick"){
      if(pathDialog||Entry.Test)return false;
      pathDialog=true;
      try{using(var picker=new FolderBrowserDialog(){ShowNewFolderButton=false,Description="选择本机 Git 项目文件夹，仅查看当前分支"}){
       if(picker.ShowDialog(this)!=DialogResult.OK)return true;
       if(!ProjectOK(picker.SelectedPath))return false;
       repoFolder=picker.SelectedPath;
       File.WriteAllText(Path.Combine(profile,"local-project.txt"),repoFolder,Encoding.UTF8);
      }}finally{pathDialog=false;}
    }
    if(String.IsNullOrEmpty(repoFolder)){
      string file=Path.Combine(profile,"local-project.txt");
      if(File.Exists(file)&&new FileInfo(file).Length<2048)repoFolder=File.ReadAllText(file);
    }
    string path=repoFolder;
    if(!ProjectOK(path)){Send(new{kind="service",service="repo",data=(object)null});return op=="read";}
    if(op=="open")return DeskApps.Call(path);
    var data=await Task.Run(()=>{
      var h=Path.Combine(path,@".git\HEAD");string branch=File.ReadAllText(h).Trim();
      if(branch.StartsWith("ref: refs/heads/",StringComparison.Ordinal))branch=branch.Substring(16);
      else branch="分离 HEAD";
      return new{folder=Path.GetFileName(path),branch=branch.Substring(0,Math.Min(128,branch.Length))};
    });
    if(repoFolder==path)Send(new{kind="service",service="repo",data});return true;
 }
 static bool ProjectOK(string path){
    if(!DeskFeeds.Local(path))return false;
    var git=new DirectoryInfo(Path.Combine(path,".git"));var head=new FileInfo(Path.Combine(git.FullName,"HEAD"));
    return git.Exists&&(git.Attributes&FileAttributes.ReparsePoint)==0&&head.Exists&&head.Length<=2048&&(head.Attributes&FileAttributes.ReparsePoint)==0;
 }
 async Task RequestWidget(string body){
   var q=json.Deserialize<WidgetRequest>(body);if(q==null||q.op==null)return;
   var id=q.id??"";var val=q.text??"";var option=q.option??"";
   if(id.Length>32||option.Length>(q.op=="lyrics"?230:32)||val.Length>8000||val.IndexOf('\0')>=0)return;
   bool ok=false;string label="";
   if(q.op=="weather"||q.op=="cities"){if(val.Length<=48)await SkyRequest(q.op,id,val);return;}
   if(q.op=="selectApp"){SelectApp();return;}
   if(q.op=="island"){await ReadNotices(id,val,option=="preview");return;}
   if(q.op=="lyrics"){await SyncWords(val,option,id,q.seconds);return;}
   switch(q.op){
    case "volume":
     int volume;
     if(changingLevel||(cardFeeds&16)==0)return;
     if(!new[]{"up","down","mute"}.Contains(id)&&(!Int32.TryParse(id,out volume)||volume<0||volume>100))break;
     changingLevel=true;
     try{var data=await Task.Run(()=>AudioLevel.Read(id,Entry.Test));Send(new{kind="service",service="volume",data});ok=true;}
     finally{changingLevel=false;}break;
    case "refresh":
     int code;if(!Int32.TryParse(id,out code)||(cardFeeds&code)==0||!new[]{16,32,64,256,512}.Contains(code))break;
     refreshAt[code]=0;PullWidgetFeeds();ok=true;label="正在刷新";break;
    case "folder":ok=DeskApps.Folder(id);break;
    case "copy":ok=DeskApps.Copy(val);label="已复制";break;
    case "send":
     if(!new[]{"8","word","excel","ppt","42","1","44","4","10","28","blender","9"}.Contains(id)||!apps.targets.ContainsKey(id))break;
     ok=DeskApps.Copy(val)&&apps.Launch(id);label="已复制并请求打开应用，按 Ctrl + V 粘贴";break;
    case "jot":
     if(!apps.targets.ContainsKey("35")||!DeskApps.Copy(val))break;
     ok=DeskApps.Call("obsidian://new?name="+Uri.EscapeDataString("桌面随记 "+DateTime.Now.ToString("yyyyMMdd-HHmmss-fff"))+"&clipboard=true");label="已复制并请求在 Obsidian 新建笔记";break;
    case "search":ok=DeskApps.Search(id,option,val);break;
    case "calendar":ok=DeskApps.Schedule(val);break;
    case "clip":
     string path;if((cardFeeds&256)!=0&&cutTargets.TryGetValue(id,out path)&&DeskFeeds.ValidCut(path))ok=DeskApps.Call(path);break;
    case "repo":if(id=="pick"||id=="read"||id=="open")ok=await Project(id);break;
   }
   if(Entry.Test)Entry.Trace("DRY WIDGET "+q.op+" "+ok);
   if(!ok)Send(new{kind="fail",text=q.op=="repo"?"请选含 .git 文件夹的本机项目":"未能完成，请检查应用、文件或输入"});
   else if(label!="")Send(new{kind="notice",text=label});
 }
}
