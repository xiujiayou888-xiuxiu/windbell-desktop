using System;
using System.Linq;
using System.IO;
using System.Diagnostics;
using System.Net.NetworkInformation;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Web.Script.Serialization;
using Microsoft.Win32;

internal sealed class DeskFeeds {
  internal static object Battery(){
    var p=SystemInformation.PowerStatus;
    var present=p.BatteryChargeStatus!=BatteryChargeStatus.Unknown&&(p.BatteryChargeStatus&BatteryChargeStatus.NoSystemBattery)==0;
    return new{present,level=present?(int)Math.Round(100*p.BatteryLifePercent):-1,
       line=p.PowerLineStatus==PowerLineStatus.Online,charging=present&&(p.BatteryChargeStatus&BatteryChargeStatus.Charging)!=0,left=present?p.BatteryLifeRemaining:-1};
  }
  long lastTick;
  Dictionary<string,long[]> totals=new Dictionary<string,long[]>();
  readonly Stopwatch timer=Stopwatch.StartNew();
  internal object Network(){
    var now=timer.ElapsedMilliseconds+1;long down=0,up=0;bool any=false;
    var next=new Dictionary<string,long[]>();
    foreach(var it in NetworkInterface.GetAllNetworkInterfaces()){
      if(it.OperationalStatus!=OperationalStatus.Up||
        (it.NetworkInterfaceType!=NetworkInterfaceType.Ethernet&&it.NetworkInterfaceType!=NetworkInterfaceType.Wireless80211&&it.NetworkInterfaceType!=NetworkInterfaceType.GigabitEthernet))continue;
      try{
        var s=it.GetIPv4Statistics();var pair=new[]{s.BytesReceived,s.BytesSent};long[] prev;
        next[it.Id]=pair;
        if(totals.TryGetValue(it.Id,out prev)&&now-lastTick>250&&now-lastTick<10000){
          any=true;down+=Math.Max(0,pair[0]-prev[0]);up+=Math.Max(0,pair[1]-prev[1]);
        }
      }catch(NetworkInformationException){}
    }
    double seconds=Math.Max(.25,(now-lastTick)/1000.0);
    if(lastTick==0||now-lastTick>250){totals=next;lastTick=now;}
    return new{online=next.Count>0,down=any?Math.Round(down/seconds):-1,up=any?Math.Round(up/seconds):-1};
  }
  static string Roaming(string part){return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),part);}
  static T Read<T>(string path,int limit) where T:class {
    var f=new FileInfo(path);
    if(!f.Exists||f.Length>limit||f.Length<2||(f.Attributes&FileAttributes.ReparsePoint)!=0)return null;
    using(var stream=f.Open(FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete)){
     using(var reader=new StreamReader(stream))return new JavaScriptSerializer{MaxJsonLength=limit}.Deserialize<T>(reader.ReadToEnd());
    }
  }
  sealed class Vault {public string path{get;set;}public bool open{get;set;}public long ts{get;set;}}
  sealed class AppPrefs {public Dictionary<string,Vault> vaults{get;set;}}
  sealed class Appearance {public string theme{get;set;} public string accentColor{get;set;}public string userThemeMode{get;set;}}
  internal static bool Local(string path){
    return !String.IsNullOrWhiteSpace(path)&&path.Length>=3&&path[1]==':'&&path[2]=='\\'&&Char.IsLetter(path[0])&&
      path.IndexOf(':',2)<0&&path.IndexOf('"')<0&&new DriveInfo(path.Substring(0,3)).DriveType==DriveType.Fixed;
  }
  internal static object Colors(int mask){
    bool light=true;string ink="",tone="",claude="";
    try{light=Convert.ToInt32(Registry.GetValue(@"HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize","AppsUseLightTheme",1))!=0;}catch{}
    if((mask&1024)!=0)try{
      var prefs=Read<AppPrefs>(Roaming(@"obsidian\obsidian.json"),262144);
      if(prefs!=null&&prefs.vaults!=null){
        var v=prefs.vaults.Values.Where(x=>x!=null&&Local(x.path)).OrderByDescending(x=>x.open).ThenByDescending(x=>x.ts).FirstOrDefault();
        if(v!=null){
          var a=Read<Appearance>(Path.Combine(v.path,@".obsidian\appearance.json"),131072);
          if(a!=null){
            tone=a.theme=="moonstone"?"light":a.theme=="obsidian"?"dark":"system";
            if(System.Text.RegularExpressions.Regex.IsMatch(a.accentColor??"","^#[a-fA-F0-9]{6}$"))ink=a.accentColor;
          }
        }
      }
    }catch{}
    if((mask&2048)!=0)try{
      var a=Read<Appearance>(Roaming(@"Claude\config.json"),524288);
      if(a!=null)claude=a.userThemeMode=="dark"?"dark":a.userThemeMode=="light"?"light":"system";
    }catch{}
    return new{light,tone,ink,claude};
  }
  internal sealed class Cut {
    public string draft_name{get;set;}public string draft_fold_path{get;set;}
    public long tm_draft_modified{get;set;}public long tm_draft_removed{get;set;}public long tm_duration{get;set;}
    public bool draft_is_invisible{get;set;}
  }
  sealed class DraftIndex {public Cut[] all_draft_store{get;set;}}
  static readonly string draftRoot=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),@"JianyingPro\User Data\Projects\com.lveditor.draft");
  internal static bool ValidCut(string path){
    if(String.IsNullOrWhiteSpace(path)||!Local(path.Replace('/','\\'))||!Directory.Exists(path))return false;
    var f=new DirectoryInfo(path);
    return f.Parent!=null&&(String.Equals(f.Parent.FullName,draftRoot,StringComparison.OrdinalIgnoreCase)||String.Equals(f.Parent.Name,"JianyingPro Drafts",StringComparison.OrdinalIgnoreCase))&&(f.Attributes&FileAttributes.ReparsePoint)==0;
  }
  internal static Cut[] Clips(){
    var v=Read<DraftIndex>(Path.Combine(draftRoot,"root_meta_info.json"),8388608);
    if(v==null||v.all_draft_store==null)return new Cut[0];
    return v.all_draft_store.Where(d=>d!=null&&!d.draft_is_invisible&&d.tm_draft_removed<=0&&ValidCut(d.draft_fold_path))
       .OrderByDescending(d=>d.tm_draft_modified).Take(18).ToArray();
  }
}

partial class MainWindow {
 readonly DeskFeeds feeds=new DeskFeeds();
 readonly HashSet<int> feedBusy=new HashSet<int>();
 readonly Dictionary<int,long> refreshAt=new Dictionary<int,long>();
 readonly Dictionary<int,int> revisions=new Dictionary<int,int>();
 Dictionary<string,string> cutTargets=new Dictionary<string,string>();
 int cutRevision;
 void RevokeFeeds(int old,int mask){
   foreach(var id in new[]{16,32,64,256,512}){
     if((old&id)!=(mask&id)||(id==512&&((old^mask)&3072)!=0)){
       refreshAt[id]=0;revisions[id]=revisions.ContainsKey(id)?revisions[id]+1:1;
       if(id==256)cutTargets.Clear();
     }
   }
 }
 void PullWidgetFeeds(){
    ReadService(16,"volume",1450,()=>AudioLevel.Read(null,true));
    ReadService(32,"traffic",1250,()=>feeds.Network());
    ReadService(64,"battery",15000,DeskFeeds.Battery);

    ReadService(256,"clips",45000,DeskFeeds.Clips);
    var mask=cardFeeds;
    ReadService(512,"colors",18000,()=>DeskFeeds.Colors(mask));
 }
 async void ReadService(int bit,string service,int delay,Func<object> load){
   long due;if((cardFeeds&bit)==0||feedBusy.Contains(bit)||(refreshAt.TryGetValue(bit,out due)&&due>meter.ElapsedMilliseconds))return;
   int rev;revisions.TryGetValue(bit,out rev);
   feedBusy.Add(bit);refreshAt[bit]=meter.ElapsedMilliseconds+delay;
   try{
     var data=await Task.Run(load);
     if(IsDisposed||(cardFeeds&bit)==0||revisions[bit]!=rev)return;
     if(bit==256){
        var list=(DeskFeeds.Cut[])data;
        string key=(++cutRevision).ToString()+".";
        var targets=new Dictionary<string,string>();
        var rows=list.Select((d,i)=>{
          var f=new DirectoryInfo(d.draft_fold_path);
          targets[key+i]=f.FullName;
          return new{token=key+i,name=String.IsNullOrWhiteSpace(d.draft_name)?f.Name:d.draft_name,seconds=Math.Round(d.tm_duration/1000000.0)};
        }).ToArray();
        cutTargets=targets;data=rows;
     }
     if(bit==16&&changingLevel)return;
     Send(new{kind="service",service,data});
   }catch(Exception e){
     if(Entry.Test)Entry.Trace("SERVICE "+service+" "+e.GetType().Name);
     if(!IsDisposed&&(cardFeeds&bit)!=0&&revisions[bit]==rev)Send(new{kind="service",service,data=(object)null});
   }finally{feedBusy.Remove(bit);}
 }
}
