using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Windows.UI.Notifications;
using Windows.UI.Notifications.Management;

partial class MainWindow {
 // The view opts in explicitly. Never save, log or clear Windows notifications.
 bool readingNotices;
 DateTimeOffset noticesSince;
 int noticeEpoch;
 async Task ReadNotices(string action,string sources,bool preview){
  if(Entry.Test)return;
  if(action=="off"){noticeEpoch++;noticesSince=default(DateTimeOffset);return;}
  if(action!="enable"&&action!="poll"&&action!="resume")return;
  if(action!="poll"){noticeEpoch++;noticesSince=DateTimeOffset.UtcNow;}
  if(readingNotices||noticesSince==default(DateTimeOffset)||IsDisposed)return;
  int epoch=noticeEpoch;
  readingNotices=true;
  try{
   var listener=UserNotificationListener.Current;
   var status=listener.GetAccessStatus();
   if(action=="enable"&&status==UserNotificationListenerAccessStatus.Unspecified)
    status=await listener.RequestAccessAsync();
   if(IsDisposed||epoch!=noticeEpoch)return;
   if(status!=UserNotificationListenerAccessStatus.Allowed){
    noticesSince=default(DateTimeOffset);Send(new{kind="island",status="denied"});return;
   }
   var now=DateTimeOffset.UtcNow;
   var all=await listener.GetNotificationsAsync(NotificationKinds.Toast);
   if(IsDisposed||epoch!=noticeEpoch)return;
   var rows=new List<object>();
   var enabled=sources.Split(',');
   foreach(var n in all.Where(x=>x.CreationTime>=noticesSince&&x.CreationTime>now.AddMinutes(-5)).OrderByDescending(x=>x.CreationTime).Take(60)){
    try{
     string name=n.AppInfo.DisplayInfo.DisplayName??"";
     string ident=(name+" "+n.AppInfo.AppUserModelId).ToLowerInvariant();
     string group=ident.Contains("wechat")||ident.Contains("weixin")||ident.Contains("微信")?"wechat":
        ident.Contains("qq")?"qq":ident.Contains("feishu")||ident.Contains("lark")||ident.Contains("飞书")?"feishu":"other";
     if(!enabled.Contains(group))continue;
     string text="";
     if(preview){
      var binding=n.Notification.Visual.GetBinding(KnownNotificationBindings.ToastGeneric);
      if(binding!=null)text=String.Join(" · ",binding.GetTextElements().Take(2).Select(t=>t.Text??""));
     }
     rows.Add(new{id=n.Id,stamp=n.CreationTime.ToUnixTimeMilliseconds(),group,name=name.Substring(0,Math.Min(name.Length,48)),text=text.Substring(0,Math.Min(100,text.Length))});
     if(rows.Count>=8)break;
    }catch{}
   }
   Send(new{kind="island",status="ok",rows});
  }catch{
   if(!IsDisposed&&epoch==noticeEpoch)Send(new{kind="island",status="unavailable"});
  }finally{readingNotices=false;}
 }
}
