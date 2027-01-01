using System;
using System.IO;
using System.Net;
using System.Linq;
using System.Text;
using System.Globalization;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using Windows.Devices.Geolocation;

// Only explicitly requested city names or coarse coordinates leave the PC.
internal static class Sky {
 #pragma warning disable 0649 // Public DTO fields populated by JavaScriptSerializer.
 public sealed class City { public string name,admin1,country;public double latitude,longitude; }
 public sealed class Matches {public City[] results;}
 public sealed class Now {public double temperature_2m,wind_speed_10m;public int relative_humidity_2m,weather_code,is_day;public string time;}
 public sealed class Days {public double[] temperature_2m_max,temperature_2m_min; public int[] weather_code;public string[] time;}
 public sealed class Report {public Now current; public Days daily;}
 #pragma warning restore 0649
 static T Fetch<T>(string url){
   if(ServicePointManager.SecurityProtocol!=0)ServicePointManager.SecurityProtocol|=SecurityProtocolType.Tls12;
   var req=(HttpWebRequest)WebRequest.Create(url);
   req.Timeout=11500;req.ReadWriteTimeout=11500;req.AllowAutoRedirect=false;
   req.UserAgent="WindbellDesktop/1.6.1";req.AutomaticDecompression=DecompressionMethods.GZip;
   using(var r=req.GetResponse())using(var s=new StreamReader(r.GetResponseStream(),Encoding.UTF8)){
    var b=new char[65000];int n=s.ReadBlock(b,0,b.Length);
    if(n==b.Length)throw new IOException();
    return new JavaScriptSerializer().Deserialize<T>(new string(b,0,n));
   }
 }
 static string Point(double lat,double lon){
   if(Math.Abs(lat)>90||Math.Abs(lon)>180||Double.IsNaN(lat)||Double.IsNaN(lon))throw new ArgumentException();
   return lat.ToString("F2",CultureInfo.InvariantCulture)+","+lon.ToString("F2",CultureInfo.InvariantCulture);
 }
 static readonly Lazy<string[][]> Places=new Lazy<string[][]>(()=>{
   using(var stream=typeof(Sky).Assembly.GetManifestResourceStream("towns")){
     if(stream==null)return new string[0][];
     using(var reader=new StreamReader(stream,Encoding.UTF8))
      return reader.ReadToEnd().Split('\n').Select(l=>l.TrimEnd('\r').Split('\t')).Where(a=>a.Length==5).ToArray();
   }
 });
 static string Stem(string name){
   if(name.Length<3)return name;
   if(name.EndsWith("地区"))return name.Substring(0,name.Length-2);
   return "省市区县旗盟".Contains(name[name.Length-1])?name.Substring(0,name.Length-1):name;
 }
 static int Rank(string[] r,string q){
   var city=Stem(r[2]);var district=Stem(r[0]);var key=Stem(q);
   if(q==r[0])return 0;
   if(key==district)return r[2]==""&&r[0].EndsWith("市")?1:2;
   if(city!=""&&(city+district==key||r[2]+district==key))return 2;
   if(Stem(r[1])+city+district==key||r[1]+r[2]+r[0]==q)return 2;
   if(city==key)return r[0].EndsWith("区")?3:5;
   if(r[0].StartsWith(q))return 4;
   return 99;
 }
 static object[] LocalSearch(string query){
   return Places.Value.Select(r=>new{r,score=Rank(r,query)}).Where(v=>v.score<99)
   .OrderBy(v=>v.score).ThenBy(v=>v.r[0].Length).Take(36)
   .Select(v=>(object)new{place=v.r[0],region=String.Join(" · ",v.r.Skip(1).Take(2).Where(x=>x!="")),point=Point(Double.Parse(v.r[3],CultureInfo.InvariantCulture),Double.Parse(v.r[4],CultureInfo.InvariantCulture))}).ToArray();
 }
 public static object[] Search(string query){
   query=query.Trim();
   if(query.Length<2||query.Length>48||query.Any(Char.IsControl))return new object[0];
   var local=LocalSearch(query.Replace(" ",""));if(local.Length>0)return local;
   var data=Fetch<Matches>("https://geocoding-api.open-meteo.com/v1/search?language=zh&count=8&format=json&name="+Uri.EscapeDataString(query));
   return (data.results??new City[0]).Where(x=>x!=null&&!String.IsNullOrEmpty(x.name)).Select(x=>(object)new{
     place=x.name,region=String.Join(" · ",new[]{x.admin1,x.country}.Where(i=>!String.IsNullOrEmpty(i))),point=Point(x.latitude,x.longitude)
   }).ToArray();
 }
 public static async Task<string> Locate(){
   var geo=new Geolocator{DesiredAccuracy=PositionAccuracy.Default};
   var p=await geo.GetGeopositionAsync(TimeSpan.FromMinutes(15),TimeSpan.FromSeconds(10));
   var loc=p.Coordinate.Point.Position;
   return Point(loc.Latitude,loc.Longitude);
 }
 public static Report Forecast(string point){
   var p=point.Split(',');if(p.Length!=2)throw new ArgumentException();
   var a=Point(Double.Parse(p[0],CultureInfo.InvariantCulture),Double.Parse(p[1],CultureInfo.InvariantCulture)).Split(',');
   var data=Fetch<Report>("https://api.open-meteo.com/v1/forecast?latitude="+a[0]+"&longitude="+a[1]+"&current=temperature_2m,relative_humidity_2m,weather_code,is_day,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=3");
   if(data.current==null||String.IsNullOrEmpty(data.current.time)||data.daily==null||data.daily.time.Length!=3||data.daily.temperature_2m_max.Length!=3||data.daily.temperature_2m_min.Length!=3||data.daily.weather_code.Length!=3)throw new IOException();
   return data;
 }
}
partial class MainWindow {
 async Task SkyRequest(string op,string id,string input){
   if(Entry.Test){Entry.Trace("DRY WEATHER "+op);return;}
   bool search=op=="cities";
   try{
     if(search){
       var cities=await Task.Run(()=>Sky.Search(input));
       Send(new{kind="sky",id,cities});return;
     }
     var point=input;
     if(input=="auto"){
       try{point=await Sky.Locate();}
       catch{Send(new{kind="sky",id,error="定位不可用，请开启系统定位或选城市"});return;}
     }
     var forecast=await Task.Run(()=>Sky.Forecast(point));
     Send(new{kind="sky",id,forecast});
   }catch{if(!IsDisposed)Send(new{kind="sky",id,error=search?"查询失败，请检查网络":"天气服务暂不可用"});}
 }
}
