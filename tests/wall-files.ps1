# Test the same stream writer used by the Windows app. -Online also checks
# a public static wallpaper against the fixed GitHub Release endpoint.
param([switch]$Online)
$ErrorActionPreference='Stop'
$src=Join-Path $PSScriptRoot '..\src\summer'
$work=Join-Path $PSScriptRoot ('..\qa\walls-'+[Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work -Force|Out-Null
$catalog=Get-Content -LiteralPath (Join-Path $src 'wallpapers\catalog.json') -Encoding utf8 -Raw |ConvertFrom-Json
if($catalog.Count -ne 148 -or @($catalog|Where-Object baked).Count -ne 3){throw 'wrong collection'}
foreach($id in 1..148){
 $x=$catalog[$id-1]
 if($x.id -ne $id -or $x.sha -notmatch '^[0-9a-f]{64}$' -or $x.name -notmatch '^wall-\d{3}\.(webp|mp4)$' -or !(Test-Path -LiteralPath (Join-Path $src "wallpapers\$id.webp"))){throw "bad entry $id"}
}
$cs=((Get-Content -LiteralPath (Join-Path $src 'installer\WallStore.cs') -Encoding utf8 -Raw) -split 'partial class MainWindow')[0]
$cs=$cs.Replace('using System.Web.Script.Serialization;','').Replace('Store(src,Cached,token,report)','Store(src,TestTarget,token,report)').Replace('internal sealed class WallEntry {','internal sealed class WallEntry { public string TestTarget;')
$cs+=@'
public class Check {
 public static void Main(string[] args){
  var target=Path.Combine(args[0],"sample.webp");
  var data=new byte[]{97,98,99};
  var entry=new WallEntry{sha="ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",bytes=3};
  var stop=new CancellationTokenSource();
  Action<int> noop=v=>{};
  if(WallEntry.Allowed(new Uri("https://github.com.example.org/"))||WallEntry.Allowed(new Uri("http://github.com/")))throw new Exception("bad redirect");
  entry.Store(new MemoryStream(data),target,stop.Token,noop);
  foreach(var bad in new[]{new byte[]{1,2},new byte[]{1,2,3},new byte[]{1,2,3,4}}){
   try{entry.Store(new MemoryStream(bad),target,stop.Token,noop);throw new Exception("bad file accepted");}
   catch(InvalidDataException){}
  }
  stop.Cancel();
  try{entry.Store(new MemoryStream(data),target,stop.Token,noop);throw new Exception("cancel ignored");}catch(OperationCanceledException){}
  if(File.ReadAllText(target)!="abc"||Directory.GetFiles(args[0],"*.part").Length!=0)throw new Exception("old file damaged");
  Console.WriteLine("PASS truncated, checksum, oversize, cancellation, cache, redirect host");
  if(args.Length>1){

   entry.name=args[1];entry.bytes=long.Parse(args[2]);entry.sha=args[3];entry.TestTarget=Path.Combine(args[0],entry.name);
   entry.Fetch(CancellationToken.None,noop);
   if(!entry.Valid(entry.TestTarget))throw new Exception("cache not readable");
   Console.WriteLine("PASS GitHub download: "+entry.name);
  }
 }
}
'@
[IO.File]::WriteAllText("$work\test.cs",$cs)
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /nowarn:0649 /codepage:65001 "/out:$work\test.exe" "$work\test.cs"
if($LASTEXITCODE){throw 'compile failed'}
if($Online){
 foreach($entry in $catalog[53,145,146,147]){
  & "$work\test.exe" $work $entry.name $entry.bytes $entry.sha
  if($LASTEXITCODE){throw "wall download failed: $($entry.name)"}
 }
}
else{& "$work\test.exe" $work}
if($LASTEXITCODE){throw 'wall test failed'}
