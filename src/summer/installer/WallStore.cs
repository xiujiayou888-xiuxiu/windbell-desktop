using System;
using System.IO;
using System.Linq;
using System.Net;
using System.Threading;
using System.Threading.Tasks;
using System.Reflection;
using System.Security.Cryptography;
using System.Collections.Generic;
using System.Web.Script.Serialization;

// Only the signed-off build catalogue supplies a filename, size and digest.
// No network lookup on startup, on theme change, or while browsing previews.
internal sealed class WallEntry {
 public int id {get;set;}
 public string name {get;set;}
 public string sha {get;set;}
 public long bytes {get;set;}
 public bool baked {get;set;}
 public bool Movie {get{return name.EndsWith(".mp4",StringComparison.Ordinal);}}
 public bool EntryForGalleryTest;
 public string Local {get{return Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Gallery",name);}}
 public string Cached {get{
  if(EntryForGalleryTest)return Path.Combine(Environment.CurrentDirectory,"testprofile","Gallery",name);
  return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"WindbellDesktop","Wallpapers","v1",sha+Path.GetExtension(name));}}
 public const string BaseUrl="https://github.com/xiujiayou888-xiuxiu/windbell-desktop/releases/download/walls-v1/";
 public string State="cloud";
 public string PathOnDisk;
 public int Progress;
 public CancellationTokenSource Job;
 public static bool Allowed(Uri uri){
  return uri.Scheme=="https" && uri.IsDefaultPort && uri.UserInfo=="" &&
    (uri.Host=="github.com"||uri.Host=="release-assets.githubusercontent.com"||uri.Host=="objects.githubusercontent.com"||uri.Host=="github-releases.githubusercontent.com");
 }
 public void Fetch(CancellationToken token,Action<int> report){
  // Legacy Framework defaults can omit TLS 1.2 until another widget connects.
  if(ServicePointManager.SecurityProtocol!=0)ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;
  Uri uri=new Uri(BaseUrl+name);
  for(int hop=0;hop<5&&Allowed(uri);hop++){
   token.ThrowIfCancellationRequested();
   var req=(HttpWebRequest)WebRequest.Create(uri);
   req.AllowAutoRedirect=false;req.Timeout=30000;req.ReadWriteTimeout=30000;
   req.UserAgent="WindbellDesktop/1.6.1";req.UseDefaultCredentials=false;
   using(token.Register(req.Abort))
   using(var response=(HttpWebResponse)req.GetResponse()){
    int code=(int)response.StatusCode;
    if(code>=300&&code<=399){uri=new Uri(uri,response.Headers["Location"]);continue;}
    if(code!=200||response.ContentLength>=0&&response.ContentLength!=bytes)throw new InvalidDataException();
    using(var src=response.GetResponseStream())Store(src,Cached,token,report);
    return;
   }
  }
  throw new WebException();
 }
 public void Store(Stream source,string file,CancellationToken token,Action<int> report){
  Directory.CreateDirectory(Path.GetDirectoryName(file));
  string tmp=file+"."+Guid.NewGuid().ToString("N")+".part";
  try{
   long total=0;int prev=0;
   using(var hash=SHA256.Create())
   using(var dest=new FileStream(tmp,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
    var buf=new byte[65536];int n;
    while((n=source.Read(buf,0,buf.Length))>0){
     token.ThrowIfCancellationRequested();
     total+=n;if(total>bytes)throw new InvalidDataException();
     dest.Write(buf,0,n);hash.TransformBlock(buf,0,n,buf,0);
     int value=(int)(total*100/bytes);
     if(value>prev&&value<100){report(value);prev=value;}
    }
    hash.TransformFinalBlock(new byte[0],0,0);
    if(total!=bytes||!Matches(hash.Hash))throw new InvalidDataException();
   }
   token.ThrowIfCancellationRequested();
   if(File.Exists(file))File.Replace(tmp,file,null);else File.Move(tmp,file);
   // An unchanged cache entry need not be read in full on each startup.
   try{File.WriteAllText(file+".verified",File.GetLastWriteTimeUtc(file).Ticks.ToString());}
   catch(IOException){}catch(UnauthorizedAccessException){}
  }finally{if(File.Exists(tmp))File.Delete(tmp);}
 }
 bool Matches(byte[] digest){return String.Equals(BitConverter.ToString(digest).Replace("-",""),sha,StringComparison.OrdinalIgnoreCase);}
 public bool Valid(string file){
  try{
   if(!File.Exists(file)||new FileInfo(file).Length!=bytes)return false;
   if(File.Exists(file+".verified")&&new FileInfo(file+".verified").Length<32&&
      File.ReadAllText(file+".verified")==File.GetLastWriteTimeUtc(file).Ticks.ToString())return true;
   using(var src=File.OpenRead(file))using(var hash=SHA256.Create())return Matches(hash.ComputeHash(src));
  }catch(IOException){return false;}catch(UnauthorizedAccessException){return false;}
 }
 public object Info(){return new{id,state=State,progress=Progress};}
}

partial class MainWindow {
 readonly Dictionary<int,WallEntry> library=new Dictionary<int,WallEntry>();
 readonly Dictionary<string,WallEntry> localWalls=new Dictionary<string,WallEntry>();
 void WallInit(){
  using(var reader=new StreamReader(Assembly.GetExecutingAssembly().GetManifestResourceStream("walls"))){
   foreach(var x in new JavaScriptSerializer().Deserialize<WallEntry[]>(reader.ReadToEnd())){
    x.EntryForGalleryTest=Entry.GalleryTest;
    if(x.id<1||x.id>148||x.bytes<1||x.bytes>160000000||x.name!="wall-"+x.id.ToString("000",System.Globalization.CultureInfo.InvariantCulture)+(x.Movie?".mp4":".webp")||
       !System.Text.RegularExpressions.Regex.IsMatch(x.sha,@"^[0-9a-f]{64}$"))throw new InvalidDataException();
    string key=Home+(x.Movie?(x.id==1?"loop.mp4":"gallery/"+x.id+".mp4"):"still/"+x.id+".webp");
    string legacy;
    if(x.Movie&&films.TryGetValue(key,out legacy)&&File.Exists(legacy)){
     x.PathOnDisk=legacy;x.State="local";
    }else if(!x.Movie&&BuiltInStills)x.State="local";
    else if(x.baked&&File.Exists(x.Local)&&new FileInfo(x.Local).Length==x.bytes){
     x.State="built";x.PathOnDisk=x.Local;
    }
    library.Add(x.id,x);localWalls.Add(key,x);
   }
  }
  FormClosed+=(s,e)=>{foreach(var x in library.Values)if(x.Job!=null)x.Job.Cancel();};
 }
#if PERSONAL
 static readonly bool BuiltInStills=true;
#else
 static readonly bool BuiltInStills=false;
#endif
 MainWindow WallOwner{get{return console??this;}}
 async void WallHello(){
  var owner=WallOwner;
  Send(new{kind="walls",items=owner.library.Values.Select(x=>x.Info()).ToArray()});
  if(owner!=this)return;
  foreach(var x in library.Values){
   if(closing||IsDisposed)return;
   if(x.State!="cloud"||!File.Exists(x.Cached))continue;
   x.State="checking";Announce(x);
   bool valid=await Task.Run(()=>x.Valid(x.Cached));
   if(valid){x.PathOnDisk=x.Cached;x.State="saved";}else x.State="cloud";
   Announce(x);
  }
 }
 void Announce(WallEntry x){
  if(closing||IsDisposed)return;
  var data=new{kind="walls",items=new[]{x.Info()}};
  Send(data);
  if(surface!=null&&!surface.IsDisposed&&!surface.closing)surface.Send(data);
 }
 async void WallRequest(string cmd){
  int id;WallEntry x;
  if(cmd.Length>20||!Int32.TryParse(cmd.Substring(5),out id)||id < -148||id>148||!library.TryGetValue(Math.Abs(id),out x))return;
  if(id<0){if(x.Job!=null)x.Job.Cancel();return;}
  if(x.Job!=null||x.State=="checking"||x.PathOnDisk!=null||x.State=="local")return;
  if(library.Values.Any(y=>y.Job!=null)){x.State="busy";Announce(x);return;}
  var job=new CancellationTokenSource();x.Job=job;
  x.Progress=0;x.State="fetching";Announce(x);
  var ui=SynchronizationContext.Current;
  try{
   await Task.Run(()=>x.Fetch(job.Token,v=>ui.Post(o=>{
    if(x.Job==job&&x.Progress<v){x.Progress=v;Announce(x);}
   },null)));
   x.State="saved";x.PathOnDisk=x.Cached;
  }catch(InvalidDataException){x.State="invalid";}
   catch(UnauthorizedAccessException){x.State="disk";}
   catch(IOException){x.State="disk";}
   catch(Exception ex){if(Entry.GalleryTest)Entry.Trace("DOWNLOAD "+x.id+" "+ex.GetType().Name+" "+ex.Message);x.State="failed";}
  finally{
   if(job.IsCancellationRequested&&x.PathOnDisk==null)x.State="cloud";
   x.Job=null;job.Dispose();Announce(x);
   foreach(var waiting in library.Values.Where(r=>r.State=="busy")){waiting.State="cloud";Announce(waiting);}
  }
 }
 bool WallPath(string key,out string path){
  WallEntry x;path=null;
  if(!WallOwner.localWalls.TryGetValue(key,out x)||x.PathOnDisk==null)return false;
  path=x.PathOnDisk;return true;
 }
}
