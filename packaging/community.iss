#define Name "风铃岛桌面 · 社区版"
#define Version "1.6.2"
#define Program "风铃岛桌面.exe"
#define Stage "..\src\summer\installer\build"
#define App Stage + "\App"
#define Mark "WindbellDesktop.Community.3DA37AF7"
#define Repo "https://github.com/xiujiayou888-xiuxiu/windbell-desktop"

[Setup]
AppId={{3DA37AF7-0C69-4AF6-BAB9-6B04F8D2A1DB}
AppName={#Name}
AppVersion={#Version}
LicenseFile=..\LICENSE
AppPublisher=Windbell Desktop
AppPublisherURL={#Repo}
AppUpdatesURL={#Repo}/releases
AppSupportURL={#Repo}/issues
VersionInfoVersion={#Version}.0
VersionInfoProductName={#Name}
VersionInfoDescription={#Name} 安装程序
DefaultDirName={userpf}\WindbellDesktopCommunity
DefaultGroupName={#Name}
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0.17763
AllowNetworkDrive=no
AllowUNCPath=no
SetupMutex=Local\WindbellCommunitySetup.3DA37AF7
CloseApplications=no
RestartApplications=no
AllowNoIcons=yes
DisableProgramGroupPage=yes
DisableWelcomePage=no
DisableDirPage=auto
DisableReadyPage=yes
ShowLanguageDialog=no
ShowTasksTreeLines=no
UninstallDisplayIcon={app}\{#Program}
SetupIconFile={#Stage}\Windbell.ico
WizardStyle=modern
WizardSmallImageFile={#Stage}\logo.png
WizardImageAlphaFormat=defined
OutputDir=..\build\release
OutputBaseFilename=Windbell-Desktop-Setup-x64
Compression=lzma2
SolidCompression=yes

[Languages]
Name: "zhcn"; MessagesFile: "{#ChineseMessages}"

[Messages]
WelcomeLabel1=安装风铃岛桌面
WelcomeLabel2=社区版 {#Version}　·　Windows x64%n%n个人非商业使用免费，未经书面授权禁止商用。%n%n内含 90 套桌面布局和 33 类组件，内置 3 张精选动态壁纸。按 B 离线预览全部 148 张，喜欢再从 GitHub 下载。%n%n打开软件后将自动应用到桌面。右键任务栏托盘的风铃图标，选择「恢复系统桌面」即可还原。%n%n仅为当前用户安装。
FinishedHeadingLabel=风铃岛桌面已安装
FinishedLabel=按 Q 切换主题，按 G 管理应用分类。要退出，请右键任务栏托盘里的风铃图标，选择「退出风铃岛桌面」。
SelectTasksLabel2=开始菜单会自动添加风铃岛桌面。你也可以把它放在桌面上。

[Tasks]
Name: "desktopicon"; Description: "创建桌面快捷方式"; Flags: checkedonce

[Files]
Source: "{#App}\{#Program}"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#App}\{#Program}.config"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#App}\Microsoft.Web.WebView2.Core.dll"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#App}\Microsoft.Web.WebView2.WinForms.dll"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#App}\WebView2Loader.dll"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#App}\WebView2-LICENSE.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "{#App}\WebView2-NOTICE.txt"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\LICENSE"; DestDir: "{app}"; DestName: "LICENSE.txt"; Flags: ignoreversion
Source: "community.id"; DestDir: "{app}"; Flags: ignoreversion

Source: "{#App}\Gallery\wall-086.mp4"; DestDir: "{app}\Gallery"; Flags: ignoreversion nocompression
Source: "{#App}\Gallery\wall-097.mp4"; DestDir: "{app}\Gallery"; Flags: ignoreversion nocompression
Source: "{#App}\Gallery\wall-130.mp4"; DestDir: "{app}\Gallery"; Flags: ignoreversion nocompression

[Icons]
Name: "{userprograms}\风铃岛桌面（社区版）"; Filename: "{app}\{#Program}"; WorkingDir: "{app}"; Check: not WizardNoIcons
Name: "{userdesktop}\风铃岛桌面（社区版）"; Filename: "{app}\{#Program}"; WorkingDir: "{app}"; Tasks: desktopicon; Check: not WizardNoIcons

[Run]
Filename: "{app}\{#Program}"; WorkingDir: "{app}"; Description: "打开风铃岛桌面"; Flags: nowait postinstall skipifsilent; Check: CanStart

[Code]
function HasRuntime(Root: Integer): Boolean;
var
  V: String;
begin
  Result := RegQueryStringValue(Root, 'Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', V) and (V <> '') and (V <> '0.0.0.0');
end;

function InitializeSetup(): Boolean;
var
  Code: Integer;
begin
  Result := False;
  if not IsDotNetInstalled(net48, 0) then begin
    if SuppressibleMsgBox('需要 .NET Framework 4.8。打开微软下载页吗？安装完成后请重新运行本安装程序。', mbInformation, MB_YESNO, IDNO) = IDYES then
      ShellExec('open', 'https://dotnet.microsoft.com/download/dotnet-framework/net48', '', '', SW_SHOWNORMAL, ewNoWait, Code);
    Exit;
  end;
  if not (HasRuntime(HKLM32) or HasRuntime(HKLM64) or HasRuntime(HKCU)) then begin
    if SuppressibleMsgBox('需要 Microsoft Edge WebView2 运行时。打开微软下载页吗？安装完成后请重新运行本安装程序。', mbInformation, MB_YESNO, IDNO) = IDYES then
      ShellExec('open', 'https://developer.microsoft.com/microsoft-edge/webview2/', '', '', SW_SHOWNORMAL, ewNoWait, Code);
    Exit;
  end;
  Result := True;
end;

function CanStart(): Boolean;
begin
  Result := not CheckForMutexes('Local\ShanhaiStudio.Desktop.59738C39');
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  Dir: String;
  Marker: AnsiString;
  F: TFindRec;
begin
  Result := '';
  Dir := AddBackslash(ExpandConstant('{app}'));
  if not DirExists(Dir) then Exit;
  if LoadStringFromFile(Dir + 'community.id', Marker) and (Trim(String(Marker)) = '{#Mark}') then begin
    if not CanStart() then Result := '请先从托盘退出风铃岛桌面，再继续更新。';
    Exit;
  end;
  if FindFirst(Dir + '*', F) then
  try
    repeat
      if (F.Name <> '.') and (F.Name <> '..') then begin
        Result := '该文件夹已有其他内容，请为社区版选择一个空文件夹。';
        Exit;
      end;
    until not FindNext(F);
  finally
    FindClose(F);
  end;
end;
