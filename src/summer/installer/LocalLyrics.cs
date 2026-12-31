using System;
using System.Text;
using System.Linq;
using System.IO;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text.RegularExpressions;
using System.Web.Script.Serialization;
using System.Threading.Tasks;

internal static class LocalLyrics {
 // Query only current song metadata. Never lock or modify CloudMusic's library.
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern int sqlite3_open_v2(byte[] f,out IntPtr db,int flags,IntPtr v);
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern int sqlite3_prepare16_v2(IntPtr db,[MarshalAs(UnmanagedType.LPWStr)]string query,int n,out IntPtr s,IntPtr tail);
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern int sqlite3_bind_text16(IntPtr s,int idx,[MarshalAs(UnmanagedType.LPWStr)]string val,int bytes,IntPtr cleanup);
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern int sqlite3_step(IntPtr s);
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern IntPtr sqlite3_column_text16(IntPtr s,int i);
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern int sqlite3_finalize(IntPtr s);
 [DllImport("winsqlite3.dll",CallingConvention=CallingConvention.Cdecl)]static extern int sqlite3_close(IntPtr db);
 static readonly string home=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"NetEase","CloudMusic");
 static string Tight(string s){return Regex.Replace((s??"").Normalize().ToLowerInvariant(),@"[^\p{L}\p{Nd}]","");}
 internal static bool SameTrack(string a,string b,string title,string artist){
   if(Tight(a).Length==0||Tight(a)!=Tight(title))return false;
   var people=artist.Split('/','&','、',',','，').Select(Tight).Where(n=>n.Length>=2);
   return Tight(b)==Tight(artist)||b.Split('/','&','、',',','，').Select(Tight).Intersect(people).Any();
 }
 static bool Real(string f){return (File.GetAttributes(f)&FileAttributes.ReparsePoint)==0;}
 internal static string Picture(string title,string artist){
   string pic;Lookup(title,artist,out pic);return pic;
 }
 internal static double Duration(string title,string artist){
   string ignored;return Lookup(title,artist,out ignored);
 }
 static double Lookup(string title,string artist,out string pic){
   pic=null;string match=null;
   if(String.IsNullOrWhiteSpace(title)||title.Length>240||String.IsNullOrWhiteSpace(artist)||artist.Length>240)return 0;
   IntPtr db=IntPtr.Zero,cmd=IntPtr.Zero;
   try{
    string f=Path.Combine(home,"Library","webdb.dat");
    if(!File.Exists(f)||!Real(f)||!Real(Path.GetDirectoryName(f)))return 0;
    var uri=Encoding.UTF8.GetBytes(new Uri(f).AbsoluteUri+"?mode=ro&immutable=1\0");
    if(sqlite3_open_v2(uri,out db,65,IntPtr.Zero)!=0)return 0;
    const string sql="SELECT jsonStr FROM dbTrack WHERE instr(lower(jsonStr),lower(?1))>0 LIMIT 50";
    if(sqlite3_prepare16_v2(db,sql,-1,out cmd,IntPtr.Zero)!=0||sqlite3_bind_text16(cmd,1,title,-1,new IntPtr(-1))!=0)return 0;
    var json=new JavaScriptSerializer();double duration=0;
    while(sqlite3_step(cmd)==100){
     var doc=json.Deserialize<Track>(Marshal.PtrToStringUni(sqlite3_column_text16(cmd,0)));
     if(doc==null||Tight(doc.name)!=Tight(title)||doc.artists==null||!doc.artists.Any(a=>a!=null&&!String.IsNullOrEmpty(a.name)&&Tight(artist).Contains(Tight(a.name))))continue;
     if(duration>0&&Math.Abs(duration-doc.duration*.001)>1)return 0;
     if(doc.album!=null&&!String.IsNullOrEmpty(doc.album.picUrl)){
       if(match!=null&&match!=doc.album.picUrl)match="";
       else match=doc.album.picUrl;
     }
     duration=doc.duration*.001;
    }
    pic=match;
    return duration>2&&duration<86400?duration:0;
   }catch{return 0;}finally{if(cmd!=IntPtr.Zero)sqlite3_finalize(cmd);if(db!=IntPtr.Zero)sqlite3_close(db);}
 }
 class Album{public string picUrl{get;set;}}
 class Track{public Album album{get;set;}public string name{get;set;}public double duration{get;set;}public Singer[] artists{get;set;}}
 class Singer{public string name{get;set;}}
 class Data{public Lrc lrc{get;set;}}
 class Lrc{public string lyric{get;set;}}
 static readonly Regex stamp=new Regex(@"^\[(\d{1,3}):([0-5]\d)(?:[.:]\d{1,3})?\]",RegexOptions.Multiline);
 internal static string Select(string title,string artist,double length,DateTime started){
   string dir=Path.Combine(home,"Temp");
   if(!Directory.Exists(dir)||!Real(dir)||String.IsNullOrEmpty(artist)||length<=0)return "";
   string track=Tight(Regex.Replace(title,@"[\(（].*?[\)）]",""));
   var people=artist.Split('/','&','、',',').Select(Tight).Where(v=>v.Length>=2).ToArray();
   string best="";int high=0;
   var json=new JavaScriptSerializer();
   foreach(var file in new DirectoryInfo(dir).EnumerateFiles().Where(fi=>Regex.IsMatch(fi.Name,"^[a-fA-F0-9]{32}$")).OrderByDescending(fi=>fi.LastWriteTimeUtc).Take(350)){
    try{
      if(file.Length>420000||file.Length<48||!Real(file.FullName))continue;
      string raw=File.ReadAllText(file.FullName,Encoding.UTF8);
      if(!raw.StartsWith("{")||!raw.Contains("\"lrc\"")||!raw.Contains("\"lyric\""))continue;
      var d=json.Deserialize<Data>(raw);if(d==null||d.lrc==null||String.IsNullOrWhiteSpace(d.lrc.lyric))continue;
      string lyrics=d.lrc.lyric;
      var tag=Regex.Match(lyrics,@"(?im)^\[ti:([^\]]+)\]");
      if(tag.Success&&Tight(tag.Groups[1].Value)!=Tight(title))continue;
      var times=stamp.Matches(lyrics).Cast<Match>().Select(m=>60*int.Parse(m.Groups[1].Value)+int.Parse(m.Groups[2].Value)).ToArray();
      if(times.Length<2||times.Last()>length+4||times.Last()<length*.50)continue;
      string symbols=Tight(lyrics);
      bool artistOK=people.Any(n=>symbols.Contains(n)),titleOK=track.Length>=2&&symbols.Contains(track);
      bool justWritten=started!=DateTime.MinValue&&file.LastWriteTimeUtc>=started.AddSeconds(-2)&&file.LastWriteTimeUtc<=started.AddSeconds(12);
      // Some cached tracks have artist credits and a final timestamp but no title.
      // Require a unique close match. A tie between different texts remains unresolved.
      bool nearEnd=times.Length>=10&&length>=60&&Math.Abs(length-times.Last())<=2;
      int score=artistOK&&titleOK?6:artistOK&&nearEnd?5:justWritten&&(artistOK||titleOK)&&Math.Abs(length-times.Last())<34?4:0;
      if(score==0||score<high)continue;
      if(score==high&&lyrics!=best){best="";continue;}
      best=lyrics;high=score;
    }catch{}
   }
   return String.Join("\n",best.Split('\n').Where(s=>stamp.IsMatch(s)).Take(2000));
 }
}
partial class MainWindow {
 int lyricRequest;
 async Task SyncWords(string title,string artist,string token,double duration){
  if(!WantsMusic||title.Length>240||artist.Length>230||!System.Text.RegularExpressions.Regex.IsMatch(token,@"^\d{1,16}$"))return;
  int seq=++lyricRequest;
  var value=await Task.Run(()=>{
   var s=ReadCloud();
   if(s==null||!LocalLyrics.SameTrack(s.Title,s.Artist,title,artist))return null;
   double seconds=duration>2&&duration<86400?duration:LocalLyrics.Duration(title,artist);
   var words=LocalLyrics.Select(title,artist,seconds,s.Started);
   return new {seconds,words};
  });
  if(!IsDisposed&&seq==lyricRequest&&WantsMusic)Send(new{kind="localLyrics",title,artist,token,data=value});
 }
}
