# Clear TV Samsung

[English](../README.md) · [Türkçe](README.tr.md) · [Русский](README.ru.md) · **简体中文** · [Polski](README.pl.md)

面向遥控器操作的三星智能电视启动器，提供玻璃质感主屏幕、控制面板、HDMI 侧栏和应用库。目标设备为 2022 年款 **Samsung UE65BU8000UXCE**，系统为 **Tizen 6.5**，固件为 **T-KSU2EBDEUC-1720.7**。界面支持英语、土耳其语、俄语、简体中文和波兰语。

## 界面截图

[![主屏幕](screenshots/01-home.jpg)](screenshots/01-home.jpg)

| 控制面板 | Lo-Fi 电台 |
| :---: | :---: |
| [![控制面板](screenshots/02-controls.jpg)](screenshots/02-controls.jpg) | [![Lo-Fi 电台](screenshots/03-radio.jpg)](screenshots/03-radio.jpg) |

| 设置 | 图像控制 |
| :---: | :---: |
| [![设置](screenshots/04-settings.jpg)](screenshots/04-settings.jpg) | [![图像控制](screenshots/05-vetro-picture.jpg)](screenshots/05-vetro-picture.jpg) |

| 连接 | 所有应用 |
| :---: | :---: |
| [![连接](screenshots/06-connections.jpg)](screenshots/06-connections.jpg) | [![所有应用](screenshots/07-all-apps.jpg)](screenshots/07-all-apps.jpg) |

| 搜索 | 系统内存 |
| :---: | :---: |
| [![搜索](screenshots/08-search.jpg)](screenshots/08-search.jpg) | [![系统内存](screenshots/09-memory.jpg)](screenshots/09-memory.jpg) |

| Wi-Fi | 蓝牙 |
| :---: | :---: |
| [![Wi-Fi](screenshots/10-wifi.jpg)](screenshots/10-wifi.jpg) | [![蓝牙](screenshots/11-bluetooth.jpg)](screenshots/11-bluetooth.jpg) |

| 主屏幕壁纸 | USB 照片预览 |
| :---: | :---: |
| [![主屏幕壁纸](screenshots/12-wallpapers.jpg)](screenshots/12-wallpapers.jpg) | [![USB 照片预览](screenshots/13-usb-wallpaper.jpg)](screenshots/13-usb-wallpaper.jpg) |

## 使用方法

- 用遥控器方向键移动焦点，按 **OK** 打开，按 **返回** 返回上一级。通过 **控制 → 设置 → 启动器语言** 切换语言，选择会自动保存。
- **Clear TV 外观 → 主屏幕壁纸**提供六张内置壁纸。连接 USB 存储设备后，左侧会出现 **USB** 磁贴。可以打开文件夹，预览不超过 12 MB 的 JPG、PNG 或 WebP 图片并设为壁纸。拔出 USB 后壁纸仍会保留。播放视频或音乐请打开 **Samsung Home → 已连接设备 → 信号源 → USB**。
- **Lo-Fi 电台**提供七个频道，其中五个来自 [SomaFM](https://somafm.com/listen/)。
- 使用控制按钮旁的放大镜查找应用，或在 YouTube 和 Kinopoisk 上搜索内容。YouTube 优先通过 TizenTube 打开，Kinopoisk 在浏览器中打开。在支持语音输入的电视上，麦克风按钮会打开 Samsung 键盘。
- 左侧栏最多显示三个已连接或已保存的 HDMI 输入。电视报告无信号时，图标会变暗并模糊。通过「连接」查看所有输入并保存自定义名称。若固件只报告已插线，磁贴会保持清晰。
- 控制面板显示内存使用情况，并通过 Tizen 控制音量、静音和 HDMI。三星专属项目会显示其在「所有设置」中的路径。
- 「所有应用」包含 Clear TV 快捷方式和 Tizen 报告的可见应用。「YouTube + SponsorBlock」打开另行安装的 [TizenTube Cobalt](https://github.com/reisxd/TizenTube/blob/main/docs/README.md)。Lo-Fi 电台在 Clear TV 中播放。[Horizon](https://github.com/Pavel-Karpov-2002/Samsung-TV-Browser)、Kinopoisk、Ivi 与 Samsung Apps 在可用时作为独立应用打开。
- Galaxy 手机使用 **Smart View**，iPhone 使用 **AirPlay 2**。手机与电视连入同一网络后，在手机上开始投屏。 [三星投屏指南](https://www.samsung.com/kz_ru/tvs/smart-tv/connect-your-phone/)
- 如需过滤三星域名，请将 [Pi-hole 列表](../tizen/blocklists/pihole-blocklist.txt) 导入 DNS 服务器。如需保留固件更新，请检查 Samsung OTN 条目。

## 下载与安装

从 [Releases](https://github.com/Pavel-Karpov-2002/Clear-TV-Samsung/releases) 下载 `.wgt`。公开发布的安装包未签名。使用包含电视 DUID 的三星电视证书配置进行签名，开启开发者模式，再使用 Tizen Studio 侧载。 [三星安装指南](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/command-line-interface.html)

```powershell
python tizen/build.py
python tizen/build.py --sign YOUR_PROFILE
```

在电脑浏览器中打开 [tizen/index.html](../tizen/index.html) 预览，使用方向键、Enter 和 Escape。截图使用模拟设备数据，当前版本已在浏览器中使用模拟 Tizen API 进行验证。目标电视上的安装、实体遥控器和系统控制尚未验证。

## Vetro 与 Home 键

Clear TV 可以作为独立的 Tizen 应用运行。若电视上的 Vetro 已正常工作，可在 **Launcher → Custom launcher** 中选择 **Clear TV** 绑定 Home 键。关闭该功能即可恢复三星主屏幕。 [可选的 Vetro 0.7.3 适配器](../vetro/README.md) 提供设备支持的图像控制和系统睡眠定时器。更改 Wi-Fi 和蓝牙输出请使用三星设置。 [Vetro 兼容性报告](https://github.com/andrearicci93/vetro#reports-by-model)

## 来源与许可证

界面设计参考 [tvOS Launcher](https://github.com/techgenius1/tvOS-Launcher)，应用启动使用了 [FreeTV](https://github.com/PharmaJava/FreeTV) 的成果，DNS 列表和 Lofi Chillhop Beats 的播放地址来自 [CleanYourTV](https://github.com/smartjaganrao/cleanyourtv-samsung)。壁纸由 ImageGen 生成。 [Material Symbols 许可证](../licenses/LICENSE-material-symbols.txt) · [Noto Sans SC 许可证](../licenses/OFL-Noto-Sans-SC.txt) · [项目许可证](../LICENSE)
