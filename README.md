# Clear TV Samsung

**English** · [Türkçe](docs/README.tr.md) · [Русский](docs/README.ru.md) · [简体中文](docs/README.zh-CN.md) · [Polski](docs/README.pl.md)

A remote-first launcher for Samsung Smart TV with a glass home screen, a control panel, a dock for HDMI devices and an app library. Target hardware is the 2022 **Samsung UE65BU8000UXCE** running **Tizen 6.5**, firmware **T-KSU2EBDEUC-1720.7**. The launcher offers English, Turkish, Russian, Simplified Chinese and Polish.

## Screenshots

[![Home screen](docs/screenshots/01-home.jpg)](docs/screenshots/01-home.jpg)

| Control panel | Lo-Fi radio |
| :---: | :---: |
| [![Control panel](docs/screenshots/02-controls.jpg)](docs/screenshots/02-controls.jpg) | [![Lo-Fi radio](docs/screenshots/03-radio.jpg)](docs/screenshots/03-radio.jpg) |

| Settings | Picture controls |
| :---: | :---: |
| [![Settings](docs/screenshots/04-settings.jpg)](docs/screenshots/04-settings.jpg) | [![Picture controls](docs/screenshots/05-vetro-picture.jpg)](docs/screenshots/05-vetro-picture.jpg) |

| Connections | All Apps |
| :---: | :---: |
| [![Connections](docs/screenshots/06-connections.jpg)](docs/screenshots/06-connections.jpg) | [![All Apps](docs/screenshots/07-all-apps.jpg)](docs/screenshots/07-all-apps.jpg) |

| Search | System memory |
| :---: | :---: |
| [![Search](docs/screenshots/08-search.jpg)](docs/screenshots/08-search.jpg) | [![System memory](docs/screenshots/09-memory.jpg)](docs/screenshots/09-memory.jpg) |

| Wi-Fi | Bluetooth |
| :---: | :---: |
| [![Wi-Fi](docs/screenshots/10-wifi.jpg)](docs/screenshots/10-wifi.jpg) | [![Bluetooth](docs/screenshots/11-bluetooth.jpg)](docs/screenshots/11-bluetooth.jpg) |

| Home screen wallpapers | USB photo preview |
| :---: | :---: |
| [![Home screen wallpapers](docs/screenshots/12-wallpapers.jpg)](docs/screenshots/12-wallpapers.jpg) | [![USB photo preview](docs/screenshots/13-usb-wallpaper.jpg)](docs/screenshots/13-usb-wallpaper.jpg) |

## Using the launcher

- Use the remote arrows to move, **OK** to open and **Back** to return. Open **Controls → Settings → Launcher Language** to switch languages. Clear TV remembers the selection.
- **Clear TV Appearance → Home screen wallpaper** offers six built-in scenes. When Tizen mounts a USB drive, a USB tile appears on the left. Open it to browse folders, preview JPG, PNG or WebP images up to 12 MB, and save one as the wallpaper. The saved wallpaper stays after unplugging. For video and music, open **Samsung Home → Connected Devices → Sources → USB**.
- **Lo-Fi Radio** includes seven streams. [SomaFM](https://somafm.com/listen/) · [YourClassical Peaceful Piano](https://www.yourclassical.org/playlist/peaceful-piano-stream)
- Use the magnifying glass next to Controls to find apps or send a content query to YouTube or Kinopoisk. YouTube tries TizenTube first and offers a browser shortcut. Kinopoisk opens in the browser. The microphone button opens the Samsung keyboard for dictation where the TV supports it.
- The left dock shows up to three connected or saved HDMI inputs. A known missing signal dims and blurs the icon. **Connections** lists all inputs and lets you save custom names. If firmware reports only a connected cable, the tile stays clear.
- The control panel shows RAM usage and offers volume, mute and HDMI controls through Tizen. Samsung-only options show the path in **All Settings**.
- **Wi-Fi** shows the current network and opens Samsung's wireless settings for choosing another network and entering its password. **Bluetooth** scans and pairs devices when the TV exposes the optional API. Use Samsung's sound output settings to select a Bluetooth speaker.
- **All Apps** includes Clear TV shortcuts and the visible apps reported by Tizen. **YouTube + SponsorBlock** opens [TizenTube Cobalt](https://github.com/reisxd/TizenTube/blob/main/docs/README.md), which is installed separately. Lo-Fi radio plays inside Clear TV. [Horizon](https://github.com/Pavel-Karpov-2002/Samsung-TV-Browser), Kinopoisk, Ivi and Samsung Apps open as separate apps where available.
- Galaxy phones use **Smart View** and iPhones use **AirPlay 2**. Start mirroring from the phone while it is on the same network as the TV. [Samsung guide](https://www.samsung.com/kz_ru/tvs/smart-tv/connect-your-phone/)
- To filter Samsung domains, import the [Pi-hole list](tizen/blocklists/pihole-blocklist.txt) on your DNS server. Review the Samsung OTN entries if you want firmware updates to remain reachable.

## Download and installation

Download a `.wgt` from [Releases](https://github.com/Pavel-Karpov-2002/Clear-TV-Samsung/releases). Public packages are unsigned. Sign the package with a Samsung TV certificate profile that includes your TV's DUID, enable Developer Mode, then sideload with Tizen Studio. [Samsung installation guide](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/command-line-interface.html)

To build from source:

```powershell
python tizen/build.py
python tizen/build.py --sign YOUR_PROFILE
```

For a desktop preview, open [tizen/index.html](tizen/index.html) in a browser. Use arrow keys, Enter and Escape. Screenshots use simulated device data. The current build was checked in a browser with simulated Tizen APIs. Installation, the physical remote and system controls on the target TV remain unverified.

## Vetro and the Home button

Clear TV runs as a standalone Tizen app. If Vetro is already working on your TV, choose **Clear TV** in **Launcher → Custom launcher** to assign the Home button. Disable Custom launcher to return the button to Samsung Home. The [optional Vetro 0.7.3 adapter](vetro/README.md) enables supported picture controls and the system sleep timer. Wi-Fi setup and Bluetooth output selection use Samsung Settings. [Vetro compatibility reports](https://github.com/andrearicci93/vetro#reports-by-model)

## Credits and licenses

Inspired by [tvOS Launcher](https://github.com/techgenius1/tvOS-Launcher). App launching uses work from [FreeTV](https://github.com/PharmaJava/FreeTV). The DNS lists and Lofi Chillhop Beats stream come from [CleanYourTV](https://github.com/smartjaganrao/cleanyourtv-samsung). The built-in wallpapers were generated with ImageGen. Icons use [Material Symbols](licenses/LICENSE-material-symbols.txt). The included Simplified Chinese font subset uses [Noto Sans SC](licenses/OFL-Noto-Sans-SC.txt). [Project license](LICENSE) · [Earlier Free My TV documentation](https://github.com/Pavel-Karpov-2002/Clear-TV-Samsung/tree/a0f6f91e5d6b18a13657d8c6d8c359201c9e8fe5)
