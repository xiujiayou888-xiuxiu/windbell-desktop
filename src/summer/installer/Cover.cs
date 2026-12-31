using System;
using System.IO;
using System.Net;
using System.Drawing;
using System.Drawing.Imaging;
using System.Threading.Tasks;
using System.Text.RegularExpressions;
using Windows.Storage.Streams;

// Resolve a thumbnail only after the playback snapshot has reached the page.
// No file writes or login requests. Both views share the current image in memory.
partial class MainWindow {
 sealed class Artwork {
   internal string source,player,title,artist,album;
   internal IRandomAccessStreamReference thumbnail;
   internal string Key {get{return String.Join("\n",source,player,title,artist,album);}}
 }
 Artwork nextArtwork;
 string sentArt="";
 int coverRevision;
 DateTime checkCover;
 static readonly object artLock=new object();
 static string loadingKey="";
 static Task<string> loadingArt;
 static DateTime retryCover;
 static readonly System.Threading.SemaphoreSlim artGate=new System.Threading.SemaphoreSlim(2);
 const int maxCoverBytes=4194304;
 static string CompactCover(byte[] bytes){
   if(bytes==null||bytes.Length<32||bytes.Length>maxCoverBytes)return null;
   using(var stream=new MemoryStream(bytes,false))
   using(var source=Image.FromStream(stream,false,true)){
     if(source.Width<32||source.Height<32||source.Width>4096||source.Height>4096)return null;
     int size=Math.Min(440,Math.Min(source.Width,source.Height));
     using(var bitmap=new Bitmap(size,size,PixelFormat.Format24bppRgb))
     using(var dst=new MemoryStream()){
       using(var g=Graphics.FromImage(bitmap)){
         g.InterpolationMode=System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
         int side=Math.Min(source.Width,source.Height);
         g.DrawImage(source,new Rectangle(0,0,size,size),(source.Width-side)/2,(source.Height-side)/2,side,side,GraphicsUnit.Pixel);
       }
       bitmap.Save(dst,ImageFormat.Jpeg);
       return "data:image/jpeg;base64,"+Convert.ToBase64String(dst.ToArray());
     }
   }
 }
 static async Task<string> Thumbnail(Artwork a){
   using(var stream=await a.thumbnail.OpenReadAsync()){
     if(stream.Size==0||stream.Size>maxCoverBytes)return null;
     using(var reader=new DataReader(stream.GetInputStreamAt(0))){
       var count=await reader.LoadAsync((uint)stream.Size);
       var bytes=new byte[count];reader.ReadBytes(bytes);return CompactCover(bytes);
     }
   }
 }
 static string CloudPicture(Artwork a){
   var url=LocalLyrics.Picture(a.title,a.artist);
   if(String.IsNullOrEmpty(url)||url.Length>400)return null;
   var match=Regex.Match(url,@"\Ahttps?://(p[0-9]{1,3}\.music\.126\.net/[a-zA-Z0-9_=\-]+/[0-9]+\.(?:jpg|jpeg|png))\z",RegexOptions.IgnoreCase);
   if(!match.Success)return null;
   if(ServicePointManager.SecurityProtocol!=0)ServicePointManager.SecurityProtocol=SecurityProtocolType.Tls12;
   var req=(HttpWebRequest)WebRequest.Create("https://"+match.Groups[1].Value+"?param=400y400");
   req.AllowAutoRedirect=false;req.UseDefaultCredentials=false;req.Timeout=12000;req.ReadWriteTimeout=4500;
   req.Accept="image/jpeg,image/png";
   using(var response=(HttpWebResponse)req.GetResponse()){
     if(response.StatusCode!=HttpStatusCode.OK||response.ContentLength>maxCoverBytes||!response.ContentType.StartsWith("image/",StringComparison.OrdinalIgnoreCase))return null;
     using(var input=response.GetResponseStream())
     using(var mem=new MemoryStream()){
       byte[] buf=new byte[16384];int n;
       while((n=input.Read(buf,0,buf.Length))>0){if(mem.Length+n>maxCoverBytes)return null;mem.Write(buf,0,n);}
       return CompactCover(mem.ToArray());
     }
   }
 }
 static async Task<string> ResolveArt(Artwork a){
   if(!await artGate.WaitAsync(1800))return null;
   try{
     if(a.thumbnail!=null)try{
       var read=Thumbnail(a);
       if(await Task.WhenAny(read,Task.Delay(3800))==read){var thumb=await read;if(thumb!=null)return thumb;}
     }catch{}
     if(a.player=="11"&&!String.IsNullOrWhiteSpace(a.artist))return CloudPicture(a);
     return null;
   }catch(Exception e){if(Entry.Test)Entry.Trace("ARTWORK failed "+e.GetType().Name);return null;}finally{artGate.Release();}
 }
 async void SyncArtwork(){
   var a=nextArtwork;
   var key=a==null?"":a.Key;
   if(sentArt==key&&(a==null||DateTime.UtcNow<checkCover))return;
   sentArt=key;var rev=++coverRevision;checkCover=DateTime.UtcNow.AddSeconds(18);
   if(a==null||String.IsNullOrWhiteSpace(a.title))return;
   try{
     Task<string> pending;
     lock(artLock){
       if(key!=loadingKey||loadingArt==null||loadingArt.IsFaulted||loadingArt.IsCanceled||(loadingArt.IsCompleted&&loadingArt.Result==null&&DateTime.UtcNow>=retryCover)){
          loadingKey=key;retryCover=DateTime.UtcNow.AddSeconds(16);
          loadingArt=Task.Run(()=>ResolveArt(a));
       }
       pending=loadingArt;
     }
     var img=await pending;
     if(rev!=coverRevision||IsDisposed||img==null)return;
     Send(new{kind="artwork",a.source,a.player,a.title,a.artist,a.album,img});
     checkCover=DateTime.MaxValue;
     if(Entry.Test)Entry.Trace("ARTWORK OK "+a.source+" "+img.Length);
   }catch{}
 }
}

