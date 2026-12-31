# The app, WebView and Windows shell all use the same vector paths.
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
Add-Type -AssemblyName WindowsBase,PresentationCore
[xml]$doc=Get-Content -LiteralPath island.svg -Raw -Encoding utf8
$brush=@{}
foreach($g in $doc.svg.defs.linearGradient){
 $b=[Windows.Media.LinearGradientBrush]::new()
 $b.StartPoint=[Windows.Point]::new([double]$g.x1,[double]$g.y1)
 $b.EndPoint=[Windows.Point]::new([double]$g.x2,[double]$g.y2)
 foreach($stop in $g.stop){
  $b.GradientStops.Add([Windows.Media.GradientStop]::new([Windows.Media.ColorConverter]::ConvertFromString($stop.'stop-color'),[double]$stop.offset))
 }
 $brush["url(#$($g.id))"]=$b
}
$images=@{}
$sizes=16,20,24,32,40,48,64,96,128,256
foreach($size in ($sizes+@(1024))){
 $v=[Windows.Media.DrawingVisual]::new()
 $c=$v.RenderOpen()
 $c.PushTransform([Windows.Media.ScaleTransform]::new($size/128.0,$size/128.0))
 foreach($path in $doc.svg.path){
   $fill=$brush[$path.fill]
   if(!$fill){$fill=[Windows.Media.SolidColorBrush]::new([Windows.Media.ColorConverter]::ConvertFromString($path.fill))}
   $c.DrawGeometry($fill,$null,[Windows.Media.Geometry]::Parse($path.d))
 }
 $c.Pop();$c.Close()
 $canvas=[Windows.Media.Imaging.RenderTargetBitmap]::new($size,$size,96,96,[Windows.Media.PixelFormats]::Pbgra32)
 $canvas.Render($v)
 $png=[Windows.Media.Imaging.PngBitmapEncoder]::new()
 $png.Frames.Add([Windows.Media.Imaging.BitmapFrame]::Create($canvas))
 $m=[IO.MemoryStream]::new();$png.Save($m)
 $images[$size]=$m.ToArray();$m.Dispose()
}
$file=[IO.File]::Create((Join-Path $PSScriptRoot 'build\Windbell.ico'))
$writer=[IO.BinaryWriter]::new($file)
try{
 $writer.Write([uint16]0);$writer.Write([uint16]1);$writer.Write([uint16]$sizes.Count)
 $offset=6+16*$sizes.Count
 foreach($n in $sizes){
  $writer.Write([byte]($n%256));$writer.Write([byte]($n%256));$writer.Write([uint16]0)
  $writer.Write([uint16]1);$writer.Write([uint16]32);$writer.Write([int]$images[$n].Length);$writer.Write([int]$offset)
  $offset+=$images[$n].Length
 }
 foreach($n in $sizes){$writer.Write([byte[]]$images[$n])}
}finally{$writer.Dispose();$file.Dispose()}
[IO.File]::WriteAllBytes((Join-Path $PSScriptRoot 'build\logo.png'),$images[128])
[IO.File]::WriteAllBytes((Join-Path $PSScriptRoot 'build\brand.png'),$images[256])


[IO.File]::WriteAllBytes((Join-Path $PSScriptRoot 'build\Windbell.png'),$images[1024])
foreach($n in 16,24,32,48){[IO.File]::WriteAllBytes((Join-Path $PSScriptRoot "build\island-$n.png"),$images[$n])}
