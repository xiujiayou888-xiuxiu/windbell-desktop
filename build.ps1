[CmdletBinding()]
param([string]$WebViewPackage, [string]$WindowsMetadata)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
if($WebViewPackage){$WebViewPackage=(Resolve-Path -LiteralPath $WebViewPackage).Path}
if($WindowsMetadata){$WindowsMetadata=(Resolve-Path -LiteralPath $WindowsMetadata).Path}
$PSScriptRootSource=Join-Path $PSScriptRoot 'src\summer\installer'
Push-Location -LiteralPath $PSScriptRootSource
try {
$base=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319'
$sdk=$WindowsMetadata
if(!$sdk){
 $root=Join-Path ([Environment]::GetFolderPath('ProgramFilesX86')) 'Windows Kits\10\UnionMetadata'
 $sdk=Get-ChildItem -Path "$root\10.*\Windows.winmd" | Sort-Object { [version]$_.Directory.Name } -Descending | Select-Object -First 1 -ExpandProperty FullName
}
if(!$sdk){throw 'Install the Windows SDK or pass -WindowsMetadata <Windows.winmd>'}
$app=Join-Path $PSScriptRootSource 'build\App'
$index=Join-Path $PSScriptRootSource 'build\native.html'
$output=Join-Path $app '风铃岛桌面.exe'
New-Item -ItemType Directory -Force -Path $app | Out-Null
if(!$WebViewPackage){
 $WebViewPackage=Join-Path $PSScriptRootSource 'build\webview.nupkg'
 if(!(Test-Path -LiteralPath $WebViewPackage)){
   Invoke-WebRequest -UseBasicParsing -Uri 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2365.46/microsoft.web.webview2.1.0.2365.46.nupkg' -OutFile "$WebViewPackage.download"
   Move-Item -LiteralPath "$WebViewPackage.download" -Destination $WebViewPackage
 }
}
if((Get-FileHash -LiteralPath $WebViewPackage -Algorithm SHA256).Hash -ne '1B0146D842344B8462520FB38AD8EFF46E52031C19B955376C227BEC619FAEFD'){throw 'Wrong WebView2 SDK archive. Expected Microsoft.Web.WebView2 1.0.2365.46.'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[IO.Compression.ZipFile]::OpenRead($WebViewPackage)
try {
 foreach($path in 'lib/net45/Microsoft.Web.WebView2.Core.dll','lib/net45/Microsoft.Web.WebView2.WinForms.dll','runtimes/win-x64/native/WebView2Loader.dll','NOTICE.txt','LICENSE.txt'){
  $entry=$zip.GetEntry($path)
  $file=if($path.EndsWith('.txt')){'WebView2-'+$entry.Name}else{$entry.Name}
  [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,(Join-Path $app $file),$true)
 }
} finally { $zip.Dispose() }
& "$PSScriptRootSource\identity.ps1"
node ../build.cjs
if($LASTEXITCODE){throw 'UI build failed'}
$towns=@()
if(Test-Path -LiteralPath '../../../assets/towns.tsv'){$towns=@('/resource:..\..\..\assets\towns.tsv,towns')}

node ./pack-art.cjs
if($LASTEXITCODE){throw 'Embedded image build failed'}
& "$base\csc.exe" /nologo /target:winexe /platform:x64 /define:PACKAGED /langversion:5 /optimize+ /codepage:65001 "/out:$output" "/win32manifest:..\..\native\app.manifest" "/win32icon:build\Windbell.ico" "/r:$app\Microsoft.Web.WebView2.Core.dll" "/r:$app\Microsoft.Web.WebView2.WinForms.dll" "/r:$sdk" "/r:$base\System.Runtime.dll" "/r:$base\System.Runtime.WindowsRuntime.dll" /r:System.Web.Extensions.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll /r:Microsoft.CSharp.dll /r:Accessibility.dll @towns "/resource:$index,index" '@build\pictures.rsp' "/resource:build\manifest.json,reels" "/resource:build\links.json,apps" "..\Host.cs" "Installed.cs" "DesktopHost.cs" "Resident.cs" "WallStore.cs" "/resource:..\wallpapers\catalog.json,walls" "Economy.cs" "DesktopCheck.cs" "PluginCheck.cs" "Proof.cs" "MusicBar.cs" "MediaBridge.cs" "Cover.cs" "LocalLyrics.cs" "LocalActions.cs" "AppWindows.cs" "Notifications.cs" "AppBridge.cs" "Sky.cs" "AudioLevel.cs" "DeskFeeds.cs" "WidgetProof.cs" "branding.cs"
if($LASTEXITCODE){throw '应用编译失败'}
Copy-Item -LiteralPath 'App.config' -Destination "$output.config" -Force

Write-Host "Built $output"

} finally { Pop-Location }
