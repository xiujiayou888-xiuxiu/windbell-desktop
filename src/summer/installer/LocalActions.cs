using System;
using System.IO;
using System.Collections.Generic;
using System.Linq;
using System.Drawing;
using System.Diagnostics;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Runtime.InteropServices;

// The file picker, not the web page, provides executable paths. Only a
// random launch id and sanitized text/icon are returned to the view.
partial class MainWindow {
 readonly Dictionary<string,string> extras=new Dictionary<string,string>();
 string LinksFolder {get{return Path.Combine(profile,"PinnedApps");}}
 static bool ValidTarget(string path){
  if(String.IsNullOrWhiteSpace(path)||path.Length>500||!Path.IsPathRooted(path)||path.StartsWith("\\")||!File.Exists(path))return false;
  return new[]{".lnk",".exe"}.Contains(Path.GetExtension(path).ToLowerInvariant())&&new DriveInfo(Path.GetPathRoot(path)).DriveType==DriveType.Fixed;
 }
 void ReadExtras(string selected=""){
   if(!Directory.Exists(LinksFolder))return;
   var entries=new List<object>();
   foreach(var path in Directory.EnumerateFiles(LinksFolder,"*.txt").Take(80))try{
     var key=Path.GetFileNameWithoutExtension(path);
     if(!System.Text.RegularExpressions.Regex.IsMatch(key,"^local_[a-f0-9]{20}$")||new FileInfo(path).Length>2048)continue;
     var f=File.ReadAllText(path);
     if(!ValidTarget(f))continue;
     extras[key]=f;apps.targets[key]=f;
     var label=System.Text.RegularExpressions.Regex.Replace(Path.GetFileNameWithoutExtension(f),@"[<>&""'`\p{C}]","").Trim();
     string icon="";
     try{using(var ico=System.Drawing.Icon.ExtractAssociatedIcon(f))using(var bm=ico.ToBitmap())using(var mem=new MemoryStream()){
       bm.Save(mem,System.Drawing.Imaging.ImageFormat.Png);icon=Convert.ToBase64String(mem.ToArray());
     }}catch{}
     entries.Add(new{id=key,label,icon});
   }catch{}
   if(!Entry.Test)AppWindows.Warm(extras.Values);
   Send(new{kind="extras",entries,selected});
 }
 void SelectApp(){
   if(pathDialog||Entry.Test)return;
   pathDialog=true;
   try{
    using(var box=new OpenFileDialog{Title="把本机应用添加到分类",Filter="应用和快捷方式|*.exe;*.lnk",DereferenceLinks=false,Multiselect=false,CheckFileExists=true}){
     if(box.ShowDialog(this)!=DialogResult.OK)return;
     var path=box.FileName;
     if(!ValidTarget(path))throw new InvalidOperationException();
     string id=apps.targets.FirstOrDefault(p=>String.Equals(p.Value,path,StringComparison.OrdinalIgnoreCase)).Key;
     if(id==null){
       if(extras.Count>=80){Send(new{kind="notice",text="本机应用列表已满"});return;}
       id="local_"+Guid.NewGuid().ToString("N").Substring(0,20);
       Directory.CreateDirectory(LinksFolder);
       File.WriteAllText(Path.Combine(LinksFolder,id+".txt"),path,Encoding.UTF8);
       ReadExtras(id);
       var other=console??surface;if(other!=null&&!other.IsDisposed)other.ReadExtras();
     }else Send(new{kind="extras",entries=new object[0],selected=id});
    }
   }catch{Send(new{kind="notice",text="请选择本机磁盘上的程序或快捷方式"});}
   finally{pathDialog=false;}
 }
}
