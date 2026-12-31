[CmdletBinding()]
param([string]$FromFolder)
$ErrorActionPreference='Stop'
$root=Join-Path $PSScriptRoot '..\src\summer'
$catalog=Get-Content -LiteralPath (Join-Path $root 'wallpapers\catalog.json') -Encoding utf8 -Raw | ConvertFrom-Json
$folder=Join-Path $root 'installer\build\App\Gallery'
New-Item -ItemType Directory -Path $folder -Force | Out-Null
foreach($item in ($catalog | Where-Object baked)){
 if($item.name -notmatch '^wall-\d{3}\.mp4$'){throw 'Bad wallpaper name'}
 $target=Join-Path $folder $item.name
 if((Test-Path -LiteralPath $target) -and (Get-FileHash -LiteralPath $target).Hash -eq $item.sha){continue}
 $temp=$target+'.'+[Guid]::NewGuid().ToString('N')+'.part'
 try {
  if($FromFolder){Copy-Item -LiteralPath (Join-Path $FromFolder $item.name) -Destination $temp}
  else{Invoke-WebRequest -UseBasicParsing -Uri ('https://github.com/xiujiayou888-xiuxiu/windbell-desktop/releases/download/walls-v1/'+$item.name) -OutFile $temp}
  if((Get-Item -LiteralPath $temp).Length -ne $item.bytes -or (Get-FileHash -LiteralPath $temp).Hash -ne $item.sha){throw "Invalid file $($item.name)"}
  Move-Item -LiteralPath $temp -Destination $target -Force
 }finally{if(Test-Path -LiteralPath $temp){Remove-Item -LiteralPath $temp}}
}
Write-Output 'Three bundled wallpapers verified.'
