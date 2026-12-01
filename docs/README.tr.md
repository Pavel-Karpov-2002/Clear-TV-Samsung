# Clear TV Samsung

[English](../README.md) · **Türkçe** · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · [Polski](README.pl.md)

Cam görünümlü ana ekranı, denetim paneli, HDMI yuvası ve uygulama kitaplığı olan, kumandayla kullanılmak üzere tasarlanmış bir Samsung Smart TV başlatıcısı. Hedef cihaz, **Tizen 6.5** ve **T-KSU2EBDEUC-1720.7** yazılımlı 2022 model **Samsung UE65BU8000UXCE**. Arayüz İngilizce, Türkçe, Rusça, Basitleştirilmiş Çince ve Lehçe sunar.

## Ekran görüntüleri

[![Ana ekran](screenshots/01-home.jpg)](screenshots/01-home.jpg)

| Denetim paneli | Lo-Fi radyo |
| :---: | :---: |
| [![Denetim paneli](screenshots/02-controls.jpg)](screenshots/02-controls.jpg) | [![Lo-Fi radyo](screenshots/03-radio.jpg)](screenshots/03-radio.jpg) |

| Ayarlar | Görüntü ayarları |
| :---: | :---: |
| [![Ayarlar](screenshots/04-settings.jpg)](screenshots/04-settings.jpg) | [![Görüntü ayarları](screenshots/05-vetro-picture.jpg)](screenshots/05-vetro-picture.jpg) |

| Bağlantılar | Tüm uygulamalar |
| :---: | :---: |
| [![Bağlantılar](screenshots/06-connections.jpg)](screenshots/06-connections.jpg) | [![Tüm uygulamalar](screenshots/07-all-apps.jpg)](screenshots/07-all-apps.jpg) |

| Arama | Sistem belleği |
| :---: | :---: |
| [![Arama](screenshots/08-search.jpg)](screenshots/08-search.jpg) | [![Sistem belleği](screenshots/09-memory.jpg)](screenshots/09-memory.jpg) |

| Wi-Fi | Bluetooth |
| :---: | :---: |
| [![Wi-Fi](screenshots/10-wifi.jpg)](screenshots/10-wifi.jpg) | [![Bluetooth](screenshots/11-bluetooth.jpg)](screenshots/11-bluetooth.jpg) |

| Ana ekran duvar kâğıtları | USB fotoğraf önizlemesi |
| :---: | :---: |
| [![Ana ekran duvar kâğıtları](screenshots/12-wallpapers.jpg)](screenshots/12-wallpapers.jpg) | [![USB fotoğraf önizlemesi](screenshots/13-usb-wallpaper.jpg)](screenshots/13-usb-wallpaper.jpg) |

## Başlatıcıyı kullanma

- Kumandanın ok tuşlarıyla ilerleyin, **OK** ile açın ve **Geri** ile dönün. Dil seçimi **Kontroller → Ayarlar → Başlatıcı Dili** bölümündedir. Seçim kaydedilir.
- **Clear TV Görünümü → Ana ekran duvar kâğıdı** bölümünde altı arka plan vardır. USB sürücüsü bağlanınca solda bir **USB** kutucuğu görünür. Klasörleri açabilir, 12 MB’a kadar JPG, PNG veya WebP görüntülerini önizleyip duvar kâğıdı yapabilirsiniz. USB çıkarıldığında kaydedilen arka plan kalır. Video ve müzik için **Samsung Home → Bağlı Cihazlar → Kaynaklar → USB** yolunu kullanın.
- **Lo-Fi Radyo** bölümünde beşi [SomaFM](https://somafm.com/listen/) yayını olmak üzere yedi istasyon vardır.
- Denetimler yanındaki büyüteçle uygulamaları bulun veya YouTube ve Kinopoisk'te içerik arayın. YouTube önce TizenTube'u dener, Kinopoisk tarayıcıda açılır. Mikrofon düğmesi, TV destekliyorsa dikte için Samsung klavyesini açar.
- Sol yuvada en fazla üç bağlı veya kayıtlı HDMI girişi görünür. TV sinyal olmadığını bildirirse simge soluk ve bulanık görünür. **Bağlantılar** tüm girişleri listeler ve özel ad kaydetmenizi sağlar. TV yalnızca kablonun bağlı olduğunu bildiriyorsa kutucuk net kalır.
- Denetim paneli RAM kullanımını gösterir. Ses seviyesi, sesi kapatma ve HDMI seçimi Tizen üzerinden çalışır. Samsung'a özgü ayarların **Tüm Ayarlar** menüsündeki yolu gösterilir.
- **Tüm Uygulamalar**, Clear TV kısayollarını ve Tizen'in bildirdiği görünür uygulamaları gösterir. **YouTube + SponsorBlock**, ayrıca yüklenen [TizenTube Cobalt](https://github.com/reisxd/TizenTube/blob/main/docs/README.md) uygulamasını açar. Lo-Fi radyo Clear TV içinde çalışır. [Horizon](https://github.com/Pavel-Karpov-2002/Samsung-TV-Browser), Kinopoisk, Ivi ve Samsung Apps, mevcutsa ayrı uygulama olarak açılır.
- Galaxy telefonlar **Smart View**, iPhone'lar **AirPlay 2** kullanır. Telefon ile TV aynı ağdayken yansıtmayı telefondan başlatın. [Samsung kılavuzu](https://www.samsung.com/kz_ru/tvs/smart-tv/connect-your-phone/)
- Samsung alan adlarını filtrelemek için [Pi-hole listesini](../tizen/blocklists/pihole-blocklist.txt) DNS sunucunuza aktarın. Yazılım güncellemelerine erişmek istiyorsanız Samsung OTN girdilerini gözden geçirin.

## İndirme ve kurulum

[Releases](https://github.com/Pavel-Karpov-2002/Clear-TV-Samsung/releases) sayfasından `.wgt` paketini indirin. Genel paketler imzasızdır. TV'nizin DUID'sini içeren bir Samsung TV sertifika profiliyle imzalayın, Geliştirici Modu'nu açın ve Tizen Studio ile yükleyin. [Samsung kurulum kılavuzu](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/command-line-interface.html)

```powershell
python tizen/build.py
python tizen/build.py --sign PROFIL_ADI
```

Bilgisayarda [tizen/index.html](../tizen/index.html) dosyasını açın. Ok, Enter ve Escape tuşlarını kullanın. Ekran görüntülerinde örnek cihaz verileri kullanılmıştır. Bu sürüm tarayıcıda simüle edilmiş Tizen API'leriyle kontrol edildi. Hedef TV'de kurulum, fiziksel kumanda ve sistem denetimleri henüz doğrulanmadı.

## Vetro ve Home düğmesi

Clear TV bağımsız bir Tizen uygulaması olarak çalışır. TV'de Vetro çalışıyorsa **Launcher → Custom launcher** bölümünden **Clear TV**'yi seçerek Home düğmesini atayın. Samsung Home'a dönmek için Custom launcher'ı kapatın. [İsteğe bağlı Vetro 0.7.3 adaptörü](../vetro/README.md), desteklenen görüntü ayarlarını ve sistem uyku zamanlayıcısını açar. Wi-Fi ve Bluetooth çıkışı Samsung Ayarları'ndan değiştirilir. [Vetro uyumluluk raporları](https://github.com/andrearicci93/vetro#reports-by-model)

## Kaynaklar ve lisanslar

Tasarım [tvOS Launcher](https://github.com/techgenius1/tvOS-Launcher) projesinden esinlendi. Uygulama başlatma kodu [FreeTV](https://github.com/PharmaJava/FreeTV) projesinden yararlanır. DNS listeleri ve Lofi Chillhop Beats yayın adresi [CleanYourTV](https://github.com/smartjaganrao/cleanyourtv-samsung) projesindendir. Arka plan ImageGen ile oluşturuldu. [Material Symbols lisansı](../licenses/LICENSE-material-symbols.txt) · [Noto Sans SC lisansı](../licenses/OFL-Noto-Sans-SC.txt) · [Proje lisansı](../LICENSE)
