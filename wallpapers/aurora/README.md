# 动态初映 · 三套人像壁纸

直接使用时，打开风铃岛桌面，按 **B → 动态 → 人像**。选中壁纸后点击 **下载**，等动态预览开始播放，再点 **应用搭配**。软件运行和播放成片都不需要 Python 或 FFmpeg。

| 下载原片 | 动画设计 |
| --- | --- |
| [夜渡 · 灯雨金蝶](https://github.com/xiujiayou888-xiuxiu/windbell-desktop/releases/download/walls-v1/wall-146.mp4) | 金蝶振翅、雨点和灯笼倒影 |
| [狐火过桥 · 月下流焰](https://github.com/xiujiayou888-xiuxiu/windbell-desktop/releases/download/walls-v1/wall-147.mp4) | 风吹流苏、桥面狐火和飘落的红叶 |
| [银甲破晓 · 风起长廊](https://github.com/xiujiayou888-xiuxiu/windbell-desktop/releases/download/walls-v1/wall-148.mp4) | 发带随风翻转，日光掠过银甲 |

每段 10 秒，600 帧，静音 H.264。原画为 1672 × 941，视频按 3840 × 2160 输出。画面保留原有面部，动效由 OpenGL 绘制，适合连续循环。

## 在 Windows 上重新渲染

准备 Python 3.11 或更高版本、支持 OpenGL 4.3 的显卡驱动和带 libx264 的 FFmpeg。确保命令行能找到 ffmpeg。在仓库根目录运行下列命令。

```powershell
cd wallpapers/aurora
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe render.py 146 --width 640
.\.venv\Scripts\python.exe render.py 147
.\.venv\Scripts\python.exe render.py 148
```

编号和文件名一一对应。默认输出 4K，首次调试可用 640 宽度。支持 Intel Quick Sync 且 FFmpeg 提供 h264_qsv 时可加 `--qsv`，发布原片采用此模式。重复运行会覆盖 output 目录中的同名视频。

- `gpu.py` 创建 Windows 离屏渲染环境。
- `render.py` 处理运动轨迹、几何、光效参数和视频编码。
- `light.frag` 与 `particle.frag` 负责原画光照及动态元素着色。

成片如重新编码，文件校验值可能变化。应用使用仓库中的 [下载清单](../../src/summer/wallpapers/catalog.json) 校验发布文件。本版本制作代码按[非商业使用许可](../../LICENSE)提供。原画、预览图和视频仅供个人非商业使用，未经书面授权禁止商用。
