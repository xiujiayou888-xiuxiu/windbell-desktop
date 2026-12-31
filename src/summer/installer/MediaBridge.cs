using System;
using System.Diagnostics;
using System.Threading.Tasks;
using Windows.Media.Control;

partial class MainWindow {
 // One snapshot is shared by the desktop and the optional controller. Avoid walking
 // the player's accessibility tree on the UI thread, or twice for a single tick.
 static readonly object transportLock=new object();
 static readonly Stopwatch mediaClock=Stopwatch.StartNew();
 static long cloudUntil;
 static MusicBar.State lastCloud;
 volatile int activeCloud;
 GlobalSystemMediaTransportControlsSession selectedSession;
 bool changingTransport;
 static MusicBar.State ReadCloud(string command=null,int pid=0){
   lock(transportLock){
     if(command==null&&mediaClock.ElapsedMilliseconds<cloudUntil)return lastCloud;
     if(command!=null){
       cloudUntil=0;
       return MusicBar.Read(command,Entry.Test,pid);
     }
     var before=lastCloud;lastCloud=MusicBar.Read();
     if(lastCloud!=null)lastCloud.Started=before!=null&&before.Title==lastCloud.Title&&before.Artist==lastCloud.Artist?before.Started:DateTime.UtcNow;
     cloudUntil=mediaClock.ElapsedMilliseconds+420;return lastCloud;
   }
 }
 async Task<object> ReadPlaying(){
   nextArtwork=null;
   GlobalSystemMediaTransportControlsSession session=null;
   try{
     if(manager==null)manager=await GlobalSystemMediaTransportControlsSessionManager.RequestAsync();
     session=manager.GetCurrentSession();
     // Prefer a playing music app over an abandoned, paused browser session.
     if(session==null||session.GetPlaybackInfo().PlaybackStatus!=GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing){
       foreach(var s in manager.GetSessions()){
         if(s.GetPlaybackInfo().PlaybackStatus==GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing){session=s;break;}
       }
     }
   }catch(Exception){manager=null;session=null;}
   var bar=ReadCloud();
   var active=session;
   var remembered=selectedSession;
   if(active!=null)try{
     var info=active.GetPlaybackInfo();
     bool running=info.PlaybackStatus==GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing;
     string player=PlayerLink(active.SourceAppUserModelId);
     // A paused session that was just controlling this card remains selected until
     // something else really starts. Stale paused tabs never outrank a playing song.
     bool lastSource=remembered!=null&&remembered.SourceAppUserModelId==active.SourceAppUserModelId;
     bool useSystem=bar==null||player=="11"||(!bar.Playing&&(running||lastSource||!bar.Ready));
     if(useSystem){
       var details=await active.TryGetMediaPropertiesAsync();
       var c=info.Controls;
       if(!String.IsNullOrWhiteSpace(details.Title)&&!(player=="11"&&bar!=null&&bar.Ready&&!running&&bar.Playing)){
        var t=active.GetTimelineProperties();
        double duration=(t.EndTime-t.StartTime).TotalSeconds,pos=(t.Position-t.StartTime).TotalSeconds;
        double elapsed=(DateTimeOffset.Now-t.LastUpdatedTime).TotalSeconds,rate=info.PlaybackRate??1;
        if(!Double.IsInfinity(rate)&&!Double.IsNaN(rate)&&running&&elapsed>0&&elapsed<86400)pos+=elapsed*rate;
        if(duration<=0||duration>604800){duration=0;pos=0;}
        pos=Math.Max(0,Math.Min(pos,duration));
        selectedSession=active;activeCloud=(player=="11"&&bar!=null)?bar.ProcessId:0;
        nextArtwork=new Artwork{source="system",player=player,title=details.Title,artist=details.Artist,album=details.AlbumTitle,thumbnail=details.Thumbnail};
        return new{kind="music",status="ready",title=details.Title,artist=details.Artist,album=details.AlbumTitle,player,source="system",playing=running,transport=true,
           prev=c.IsPreviousEnabled,next=c.IsNextEnabled,play=c.IsPlayPauseToggleEnabled||(running?c.IsPauseEnabled:c.IsPlayEnabled),
           position=pos,duration,fraction=duration>0?pos/duration:-1,nativeWords=activeCloud!=0&&bar.Words,wordsVisible=activeCloud!=0&&bar.Showing};
       }
     }
   }catch(Exception){}
   selectedSession=null;activeCloud=bar==null?0:bar.ProcessId;
   if(bar!=null){nextArtwork=new Artwork{source="cloud",player="11",title=bar.Title,artist=bar.Artist};return bar.View();}
   return new{kind="music",status="idle"};
 }
 async Task ChangePlayer(string command){
   if(!WantsMusic||changingTransport)return;
   changingTransport=true;
   try{
     bool sent=false,words=command=="words"||command=="showWords";
     int pid=activeCloud;
     var session=selectedSession;
     if(pid!=0&&(session==null||words)){
       var state=await Task.Run(()=>ReadCloud(command,pid));
       sent=state!=null&&state.Invoked;
     }else if(session!=null&&!words){
       var info=session.GetPlaybackInfo();var c=info.Controls;
       if(Entry.Test)sent=true;
       else if(command=="play"){
         if(c.IsPlayPauseToggleEnabled)sent=await session.TryTogglePlayPauseAsync();
         else if(info.PlaybackStatus==GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing&&c.IsPauseEnabled)sent=await session.TryPauseAsync();
         else if(c.IsPlayEnabled)sent=await session.TryPlayAsync();
       }else if(command=="prev"&&c.IsPreviousEnabled)sent=await session.TrySkipPreviousAsync();
       else if(command=="next"&&c.IsNextEnabled)sent=await session.TrySkipNextAsync();
     }
     if(Entry.Test)Entry.Trace("DRY MEDIA "+command+" "+sent);
     if(!sent)Send(new{kind="fail",text=words?"请在网易云音乐中开启桌面歌词":"播放状态已变化，请再试一次"});
     await Task.Delay(220);
   }finally{changingTransport=false;if(!IsDisposed)RefreshPlayer();}
 }
}
