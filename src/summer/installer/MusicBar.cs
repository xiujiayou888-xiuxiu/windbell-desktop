using System;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
using System.Collections.Generic;
using Accessibility;

// NetEase Music 3 exposes its transport bar via MSAA, even without an SMTC session.
// Only touch the transport controls, never a playlist, a library database or an account.
internal static class MusicBar {
  [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern IntPtr FindWindowEx(IntPtr parent,IntPtr after,string cls,string caption);
  [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetWindowText(IntPtr w,StringBuilder b,int len);
  [DllImport("user32.dll",CharSet=CharSet.Unicode)]static extern int GetClassName(IntPtr w,StringBuilder b,int len);
  [DllImport("user32.dll")]static extern int GetWindowThreadProcessId(IntPtr w,out int id);
  [DllImport("user32.dll")]static extern bool IsWindowVisible(IntPtr w);
  [DllImport("user32.dll")]static extern bool IsHungAppWindow(IntPtr w);
  delegate bool Visit(IntPtr w,IntPtr arg);
  [DllImport("user32.dll")]static extern bool EnumChildWindows(IntPtr w,Visit cb,IntPtr arg);
  [DllImport("oleacc.dll")]static extern int AccessibleObjectFromWindow(IntPtr w,int id,ref Guid g,[MarshalAs(UnmanagedType.Interface)]out IAccessible obj);
  [DllImport("oleacc.dll")]static extern int AccessibleChildren(IAccessible obj,int start,int count,[Out,MarshalAs(UnmanagedType.LPArray,SizeParamIndex=2)]object[] children,out int obtained);
  internal sealed class State {
    internal string Title="",Artist="";
    internal bool Playing,Ready,Words,Showing,Invoked,CanPrev,CanNext;
    internal DateTime Started;
    internal double Fraction=-1;
    internal int ProcessId;
    internal object View(){return new{kind="music",status="ready",player="11",title=Title,artist=Artist,playing=Playing,
       play=Ready,prev=CanPrev,next=CanNext,nativeWords=Words,wordsVisible=Showing,fraction=Fraction,source="cloud",transport=Ready};}
  }
  static int Pid(IntPtr w){int id;GetWindowThreadProcessId(w,out id);return id;}
  static IntPtr Window(string cls,int pid){
    var w=IntPtr.Zero;while((w=FindWindowEx(IntPtr.Zero,w,cls,null))!=IntPtr.Zero)if(Pid(w)==pid)return w;return IntPtr.Zero;
  }
  static string Name(IAccessible a){return a==null?"":(a.get_accName(0)??"").Trim();}
  static IAccessible Child(IAccessible a,int i){
    if(a==null||i<0||i>=a.accChildCount)return null;object[] set=new object[1];int n;
    return AccessibleChildren(a,i,1,set,out n)>=0&&n==1?set[0] as IAccessible:null;
  }
  static IAccessible[] Row(IAccessible a,int cap){
    if(a==null)return new IAccessible[0];int count=a.accChildCount;
    if(count<1||count>cap)return new IAccessible[0];object[] children=new object[count];int n;
    if(AccessibleChildren(a,0,count,children,out n)<0)return new IAccessible[0];
    var items=new IAccessible[n];for(int i=0;i<n;i++)items[i]=children[i] as IAccessible;return items;
  }
  static int Width(IAccessible a){int x,y,w,h;if(a==null)return 0;a.accLocation(out x,out y,out w,out h,0);return w;}
  static bool Button(IAccessible a){int r=Convert.ToInt32(a.get_accRole(0));return (r==43||r==57)&&(Convert.ToInt32(a.get_accState(0))&1)==0;}
  // A minimized Chromium player may remove its render HWND. The window's
  // accessible pane still owns the same document, including the transport.
  // Only follow the single-child pane chain, never other browser contents.
  static IAccessible PlayerDocument(IAccessible pane){
    for(int i=0;pane!=null&&i<=4;i++){
      int role=Convert.ToInt32(pane.get_accRole(0));
      if(role==15)return pane;
      if(role!=16||pane.accChildCount!=1)return null;
      pane=Child(pane,0);
    }
    return null;
  }
  static bool Match(IAccessible root,State song,string action,bool dry){
    var groups=Row(Child(Child(Child(root,0),0),0),32);
    // Chromium may append transient windows after the player. Deliberately do not
    // traverse document content. Check the label and sibling structure every time.
    for(int i=groups.Length-1;i>=0;i--){
      var bar=Child(groups[i],0);if(bar==null||bar.accChildCount!=3)continue;
      var slider=Child(bar,1);
      if(Name(slider)!="播放进度调节")continue;
      var controls=Row(Child(bar,2),24);if(controls.Length<5)continue;
      IAccessible toggle=null,prev=null,next=null,lyrics=null;string label="";
      foreach(var b in controls){
        if(b==null||!Button(b))continue;
        switch(Name(b)){
          case "pre":prev=b;break;case "next":next=b;break;
          case "play":case "pause":toggle=b;label=Name(b);break;
          case "lyric":case "lyric_on":lyrics=b;song.Showing=song.Showing||Name(b)=="lyric_on";break;
        }
      }
      if(next==null&&prev==null)continue;
      if(toggle==null){
        if(prev==null||next==null)continue;
        // A new player skin can rename its icon. Only the labelled center control
        // between Previous and Next is safe to treat as the transport switch.
        int center=Array.IndexOf(controls,prev)+1;
        if(center+1!=Array.IndexOf(controls,next)||controls[center]==null||!Button(controls[center]))continue;
        var mark=Child(Child(controls[center],0),0);if(mark==null)continue;
        string hint=mark.get_accDescription(0)??"";
        if(hint.StartsWith("播放（",StringComparison.Ordinal))label="play";
        else if(hint.StartsWith("暂停（",StringComparison.Ordinal))label="pause";
        else continue;
        toggle=controls[center];
      }
      song.Playing=label=="pause";song.Ready=true;song.CanPrev=prev!=null;song.CanNext=next!=null;song.Words=lyrics!=null;
      try{
        int w=Width(slider),n=Width(Child(slider,2));if(w>0&&n>=0&&n<=w&&slider.accChildCount>=3)song.Fraction=(double)n/w;
        var info=Row(controls[0],10);
        if(info.Length>=4){
          var artist=Name(Child(info[3],0));var title=Name(Child(info[1],0));
          if(title.Length>0&&title.Length<=220&&(song.Title==""||song.Title.Contains(title)))song.Title=title;
          if(artist.Length>0&&artist.Length<=160&&artist!="VIP"&&artist!="MV"&&(song.Artist==""||song.Artist.Contains(artist)))song.Artist=artist;
        }
      }catch(COMException){}
      if(action!=null){
        if(action=="showWords"&&song.Showing){song.Invoked=true;return true;}
        var hit=action=="play"?toggle:action=="prev"?prev:action=="next"?next:(action=="words"||action=="showWords")?lyrics:null;
        if(hit==null)return true;
        if(!dry)hit.accDoDefaultAction(0);
        song.Invoked=true;
      }
      return true;
    }
    return false;
  }
  internal static State Read(string action=null,bool dry=true,int onlyPid=0){
   var host=IntPtr.Zero;
   try{
    while((host=FindWindowEx(IntPtr.Zero,host,"OrpheusBrowserHost",null))!=IntPtr.Zero){
      int pid=Pid(host);if(pid<=0||(onlyPid!=0&&pid!=onlyPid)||IsHungAppWindow(host))continue;
      using(var p=Process.GetProcessById(pid))if(!String.Equals(p.ProcessName,"cloudmusic",StringComparison.OrdinalIgnoreCase))continue;
      var title=new StringBuilder(544);GetWindowText(host,title,title.Capacity);
      var text=title.ToString().Trim(' ','\u200b','\u200c','\u200e','\ufeff','\u2066','\u2069');
      int split=text.LastIndexOf(" - ",StringComparison.Ordinal);
      var song=new State{ProcessId=pid,Showing=IsWindowVisible(Window("DesktopLyrics",pid))};
      if(split>0){
        song.Title=text.Substring(0,split).Trim().Trim('\u200e','\u2066','\u2069');
        song.Artist=text.Substring(split+3).Trim().Trim('\u200e','\u2066','\u2069');
      }
      var candidates=new List<IntPtr>();var panes=new List<IntPtr>();
      EnumChildWindows(host,delegate(IntPtr w,IntPtr b){
        var cls=new StringBuilder(80);GetClassName(w,cls,80);if(Pid(w)==pid){
          if(cls.ToString()=="Chrome_RenderWidgetHostHWND")candidates.Add(w);
          else if(cls.ToString()=="Chrome_WidgetWin_0")panes.Add(w);
        }
        return true;
      },IntPtr.Zero);
      candidates.AddRange(panes);
      foreach(var w in candidates){
        try{
          Guid g=typeof(IAccessible).GUID;IAccessible obj;
          if(AccessibleObjectFromWindow(w,-4,ref g,out obj)!=0||obj==null)continue;
          var document=panes.Contains(w)?PlayerDocument(obj):obj;
          if(document!=null&&Match(document,song,action,dry))break;
        }catch(Exception){if(action!=null)break;}
      }
      if(song.Title.Length>0)return song;
    }
   }catch(Exception){}
   return null;
  }
}
