# 打包 Windows 社区版

使用干净的仓库副本，不添加本地 assets。需要根目录 README 所列的构建环境、Inno Setup 6.7.4 和[简体中文语言文件](https://github.com/kira-96/Inno-Setup-Chinese-Simplified-Translation)。在仓库根目录运行下列命令，按本机位置修改两个路径。

```powershell
powershell.exe -NoProfile -STA -File .\build.ps1
if ($LASTEXITCODE) { throw 'Build failed' }
$messages = (Resolve-Path '.\ChineseSimplified.isl').Path
& 'C:\Program Files (x86)\Inno Setup 6\ISCC.exe' "/DChineseMessages=$messages" .\packaging\community.iss
```

安装包输出到 `build/release/Windbell-Desktop-Setup-x64.exe`。打包脚本只收录列出的程序、依赖和许可，发行前也要检查编译时嵌入的本地资源。社区版独立安装，保留原有桌面版本及个人配置。
