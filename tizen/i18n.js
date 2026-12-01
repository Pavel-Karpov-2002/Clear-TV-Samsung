(function () {
  'use strict';

  var translations = {
    "Панель управления": ["Control Panel","Denetim Paneli","控制面板","Panel sterowania"],
    "Управление": ["Controls","Kontroller","控制","Sterowanie"],
    "Дата и время": ["Date and time","Tarih ve saat","日期和时间","Data i godzina"],
    "Подключения": ["Connections","Bağlantılar","连接","Połączenia"],
    "Все подключения": ["All connections","Tüm bağlantılar","所有连接","Wszystkie połączenia"],
    "Избранное": ["Favorites","Favoriler","收藏夹","Ulubione"],
    "Lo-Fi радио": ["Lo-Fi Radio","Lo-Fi Radyo","Lo-Fi 电台","Radio Lo-Fi"],
    "Кинопоиск": ["Kinopoisk","Kinopoisk","Kinopoisk","Kinopoisk"],
    "К": ["K","K","K","K"],
    "Иви": ["Ivi","Ivi","Ivi","Ivi"],
    "Приложения": ["Apps","Uygulamalar","应用","Aplikacje"],
    "Подключение": ["Connection","Bağlantı","连接状态","Połączenie"],
    "Устройства и звук": ["Devices and audio","Cihazlar ve ses","设备与音频","Urządzenia i dźwięk"],
    "ОЗУ": ["RAM","Bellek","内存","RAM"],
    "Системная память": ["System memory","Sistem belleği","系统内存","Pamięć systemowa"],
    "Изображение": ["Picture","Görüntü","图像","Obraz"],
    "Настройки экрана": ["Display settings","Ekran ayarları","显示设置","Ustawienia ekranu"],
    "Звук": ["Sound","Ses","声音","Dźwięk"],
    "Громкость и выход": ["Volume and output","Ses seviyesi ve çıkış","音量与输出","Głośność i wyjście"],
    "Таймер сна": ["Sleep Timer","Uyku Zamanlayıcısı","睡眠定时器","Wyłącznik czasowy"],
    "Автоотключение ТВ": ["TV auto power off","TV'yi otomatik kapat","自动关闭电视","Automatyczne wyłączenie"],
    "Доступность": ["Accessibility","Erişilebilirlik","辅助功能","Dostępność"],
    "Зрение и слух": ["Vision and hearing","Görme ve işitme","视觉与听觉","Wzrok i słuch"],
    "Экран": ["Screen","Ekran","屏幕","Ekran"],
    "Отключение экрана": ["Turn off the screen","Ekranı kapat","关闭屏幕","Wyłącz ekran"],
    "Источники": ["Inputs","Kaynaklar","输入源","Źródła"],
    "Настройки": ["Settings","Ayarlar","设置","Ustawienia"],
    "Разделы настроек": ["Settings categories","Ayar kategorileri","设置分类","Kategorie ustawień"],
    "Громкость телевизора": ["TV volume","TV ses seviyesi","电视音量","Głośność telewizora"],
    "Уменьшить громкость": ["Decrease volume","Sesi azalt","降低音量","Zmniejsz głośność"],
    "Увеличить громкость": ["Increase volume","Sesi artır","提高音量","Zwiększ głośność"],
    "Без звука": ["Mute","Sesi kapat","静音","Wycisz"],
    "Меню Samsung": ["Samsung menu","Samsung menüsü","三星菜单","Menu Samsung"],
    "Назад": ["Back","Geri","返回","Wstecz"],
    "Уменьшить значение": ["Decrease value","Değeri azalt","减小数值","Zmniejsz wartość"],
    "Увеличить значение": ["Increase value","Değeri artır","增大数值","Zwiększ wartość"],
    "Применить": ["Apply","Uygula","应用更改","Zastosuj"],
    "Путь в меню «Все настройки»": ["Path in All Settings","Tüm Ayarlar menüsündeki yol","所有设置中的路径","Ścieżka w menu Wszystkie ustawienia"],
    "Открыть настройки Samsung": ["Open Samsung Settings","Samsung ayarlarını aç","打开三星设置","Otwórz ustawienia Samsung"],
    "Выберите станцию": ["Choose a station","Bir istasyon seçin","请选择电台","Wybierz stację"],
    "Lo-fi и downtempo": ["Lo-fi and downtempo","Lo-fi ve downtempo","Lo-fi 与慢节奏音乐","Lo-fi i downtempo"],
    "Фортепиано и классика": ["Piano and classical","Piyano ve klasik müzik","钢琴与古典音乐","Fortepian i muzyka klasyczna"],
    "Остановить": ["Stop","Durdur","停止","Zatrzymaj"],
    "Чёрный экран": ["Black screen","Siyah ekran","黑屏","Czarny ekran"],
    "Название в Clear TV": ["Name in Clear TV","Clear TV'deki ad","Clear TV 中的名称","Nazwa w Clear TV"],
    "Например, PlayStation": ["For example, PlayStation","Örneğin PlayStation","例如 PlayStation","Na przykład PlayStation"],
    "Сохранить": ["Save","Kaydet","保存","Zapisz"],
    "Открыть HDMI": ["Open HDMI","HDMI'ı aç","打开 HDMI","Otwórz HDMI"],
    "Настройки Samsung": ["Samsung Settings","Samsung Ayarları","三星设置","Ustawienia Samsung"],
    "Оперативная память": ["System memory","Sistem belleği","系统内存","Pamięć operacyjna"],
    "Занято ОЗУ": ["RAM in use","Kullanılan bellek","已用内存","Użycie pamięci RAM"],
    "Обслуживание ТВ": ["TV device care","TV cihaz bakımı","电视设备维护","Konserwacja telewizora"],
    "Все приложения": ["All Apps","Tüm Uygulamalar","所有应用","Wszystkie aplikacje"],
    "Обновить": ["Refresh","Yenile","刷新","Odśwież"],
    "Текущая сеть": ["Current network","Geçerli ağ","当前网络","Bieżąca sieć"],
    "Нет данных о текущей сети.": ["Current network information is unavailable.","Geçerli ağ bilgisi yok.","当前网络信息不可用。","Brak informacji o bieżącej sieci."],
    "Сигнал {percent}%": ["Signal {percent}%","Sinyal %{percent}","信号 {percent}%","Sygnał {percent}%"],
    "Беспроводная сеть": ["Wireless","Kablosuz","无线网络","Sieć bezprzewodowa"],
    "Выбрать сеть": ["Choose network","Ağ seç","选择网络","Wybierz sieć"],
    "Bluetooth выключен": ["Bluetooth is off","Bluetooth kapalı","蓝牙已关闭","Bluetooth wyłączony"],
    "Телевизор не предоставил доступ к Bluetooth.": ["The TV did not provide Bluetooth access.","TV, Bluetooth erişimi sağlamadı.","电视未提供蓝牙访问权限。","Telewizor nie udostępnił dostępu do Bluetooth."],
    "Поиск устройств…": ["Searching for devices…","Cihazlar aranıyor…","正在搜索设备…","Wyszukiwanie urządzeń…"],
    "Устройства Bluetooth": ["Bluetooth devices","Bluetooth cihazları","蓝牙设备","Urządzenia Bluetooth"],
    "Устройства не найдены.": ["No devices found.","Cihaz bulunamadı.","未找到设备。","Nie znaleziono urządzeń."],
    "Не удалось запустить поиск Bluetooth.": ["Bluetooth discovery could not start.","Bluetooth araması başlatılamadı.","无法启动蓝牙搜索。","Nie udało się rozpocząć wyszukiwania Bluetooth."],
    "Ожидание…": ["Waiting…","Bekleniyor…","正在等待…","Oczekiwanie…"],
    "Сопряжено": ["Paired","Eşleştirildi","已配对","Sparowano"],
    "Сопрячь": ["Pair","Eşleştir","配对","Sparuj"],
    "Подключить": ["Connect","Bağlan","连接","Połącz"],
    "Подтвердите сопряжение на телевизоре.": ["Confirm pairing on the TV.","TV'de eşleştirmeyi onaylayın.","请在电视上确认配对。","Potwierdź parowanie na telewizorze."],
    "Подключение к устройству…": ["Connecting to device…","Cihaza bağlanılıyor…","正在连接设备…","Łączenie z urządzeniem…"],
    "Устройство сопряжено.": ["Device paired.","Cihaz eşleştirildi.","设备已配对。","Urządzenie sparowane."],
    "Не удалось подключить устройство.": ["Could not connect to the device.","Cihaza bağlanılamadı.","无法连接设备。","Nie udało się połączyć z urządzeniem."],
    "Поиск": ["Search","Ara","搜索","Szukaj"],
    "Поисковый запрос": ["Search query","Arama sorgusu","搜索内容","Zapytanie"],
    "Приложения, видео, фильмы": ["Apps, videos, movies","Uygulamalar, videolar, filmler","应用、视频、电影","Aplikacje, wideo, filmy"],
    "Клавиатура Samsung": ["Samsung keyboard","Samsung klavyesi","Samsung 键盘","Klawiatura Samsung"],
    "Голосовой ввод": ["Voice input","Sesli giriş","语音输入","Wprowadzanie głosowe"],
    "Экранная клавиатура": ["On-screen keyboard","Ekran klavyesi","屏幕键盘","Klawiatura ekranowa"],
    "Раскладка": ["Keyboard layout","Klavye düzeni","键盘布局","Układ klawiatury"],
    "Регистр": ["Shift","Büyük harf","大小写","Shift"],
    "Пробел": ["Space","Boşluk","空格","Spacja"],
    "Удалить символ": ["Delete character","Karakteri sil","删除字符","Usuń znak"],
    "Очистить": ["Clear","Temizle","清空","Wyczyść"],
    "Поиск контента": ["Search content","İçerik ara","搜索内容","Szukaj treści"],
    "Введите название приложения или запрос, например «котики на YouTube».": ["Enter an app name or a query such as “cats on YouTube.”","Bir uygulama adı veya “YouTube'da kediler” gibi bir sorgu yazın.","输入应用名称或搜索内容，例如“YouTube 猫咪”。","Wpisz nazwę aplikacji lub zapytanie, np. „koty na YouTube”."],
    "Ничего не найдено": ["No results","Sonuç yok","未找到结果","Brak wyników"],
    "Комедии": ["Comedies","Komediler","喜剧","Komedie"],
    "В браузере": ["In browser","Tarayıcıda","在浏览器中","W przeglądarce"],
    "Удерживайте кнопку микрофона на пульте Samsung и произнесите запрос.": ["Hold the microphone button on the Samsung remote and say your query.","Samsung kumandasındaki mikrofon düğmesini basılı tutup sorgunuzu söyleyin.","按住 Samsung 遥控器上的麦克风按钮，说出搜索内容。","Przytrzymaj przycisk mikrofonu na pilocie Samsung i wypowiedz zapytanie."],
    "Голосовой ввод доступен через клавиатуру Samsung на телевизоре.": ["Voice input uses the Samsung keyboard on your TV.","Sesli giriş, TV'deki Samsung klavyesiyle çalışır.","语音输入使用电视上的 Samsung 键盘。","Wprowadzanie głosowe działa przez klawiaturę Samsung na telewizorze."],
    "Телевизор не смог открыть результаты.": ["The TV couldn't open the results.","TV sonuçları açamadı.","电视无法打开搜索结果。","Telewizor nie mógł otworzyć wyników."],
    "Недавние запуски": ["Recently opened","Son açılanlar","已打开的应用","Ostatnio otwierane"],
    "Здесь появятся приложения, которые вы откроете.": ["Apps you open will appear here.","Açtığınız uygulamalar burada görünür.","打开的应用会在此显示。","Tutaj pojawią się otwarte aplikacje."],
    "На телевизоре": ["Installed on the TV","TV'de yüklü","电视上已安装","Zainstalowane na telewizorze"],
    "Реклама и телеметрия": ["Advertising and telemetry","Reklam ve telemetri","广告与遥测","Reklamy i telemetria"],
    "DNS-фильтр настраивается на роутере или DNS-сервере. После настройки телевизор использует его в фоне.": ["Set up DNS filtering on your router or DNS server. The TV uses it in the background once configured.","DNS filtresini yönlendiricide veya DNS sunucusunda ayarlayın. TV, ayarlandıktan sonra filtreyi arka planda kullanır.","请在路由器或 DNS 服务器上配置过滤。配置完成后，电视会在后台使用该过滤规则。","Skonfiguruj filtr DNS na routerze lub serwerze DNS. Telewizor będzie go używać w tle."],
    "Список Samsung для Pi-hole": ["Samsung blocklist for Pi-hole","Pi-hole için Samsung engelleme listesi","适用于 Pi-hole 的三星屏蔽列表","Lista blokad Samsung dla Pi-hole"],
    "23 домена рекламы и телеметрии. Файл и инструкция есть в репозитории Clear TV Samsung.": ["23 advertising and telemetry domains. The file and instructions are in the Clear TV Samsung repository.","23 reklam ve telemetri alan adı. Dosya ve talimatlar Clear TV Samsung deposunda.","共 23 个广告和遥测域名。文件和说明位于 Clear TV Samsung 代码仓库。","23 domeny reklamowe i telemetryczne. Plik i instrukcja są w repozytorium Clear TV Samsung."],
    "Вернуться к плееру": ["Return to the player","Oynatıcıya dön","返回播放器","Wróć do odtwarzacza"],
    "Установите TizenTube Cobalt. Плитка открывает именно клиент с SponsorBlock.": ["Install TizenTube Cobalt to open YouTube with SponsorBlock.","YouTube'u SponsorBlock ile açmak için TizenTube Cobalt'ı yükleyin.","请安装 TizenTube Cobalt，以使用带 SponsorBlock 的 YouTube。","Zainstaluj TizenTube Cobalt, aby otwierać YouTube z SponsorBlockiem."],
    "Установите Horizon для Samsung Tizen 6.5.": ["Install Horizon for Samsung Tizen 6.5.","Samsung Tizen 6.5 için Horizon'u yükleyin.","请安装适用于三星 Tizen 6.5 的 Horizon。","Zainstaluj Horizon dla Samsung Tizen 6.5."],
    "Проверьте, установлен ли Кинопоиск из магазина Samsung.": ["Check whether Kinopoisk is installed from Samsung Apps.","Kinopoisk'in Samsung Apps'ten yüklü olup olmadığını kontrol edin.","请检查是否已通过 Samsung Apps 安装 Kinopoisk。","Sprawdź, czy Kinopoisk jest zainstalowany z Samsung Apps."],
    "Проверьте, установлено ли Иви из магазина Samsung.": ["Check whether Ivi is installed from Samsung Apps.","Ivi'nin Samsung Apps'ten yüklü olup olmadığını kontrol edin.","请检查是否已通过 Samsung Apps 安装 Ivi。","Sprawdź, czy Ivi jest zainstalowane z Samsung Apps."],
    "Откройте раздел «Приложения» в штатном Smart Hub.": ["Open Apps from Samsung Smart Hub.","Samsung Smart Hub'da Uygulamalar'ı açın.","请在三星 Smart Hub 中打开「应用」。","Otwórz Aplikacje w Samsung Smart Hub."],
    "Показывать плитку HDMI": ["Show the HDMI tile","HDMI kutucuğunu göster","显示 HDMI 磁贴","Pokaż kafelek HDMI"],
    "Включено": ["On","Açık","开","Włączone"],
    "Выключено": ["Off","Kapalı","关","Wyłączone"],
    "Действия быстрых кнопок": ["Quick button actions","Hızlı düğme eylemleri","快捷按钮操作","Działania przycisków szybkich"],
    "По умолчанию": ["Default","Varsayılan","默认","Domyślnie"],
    "Нижняя панель": ["Bottom dock","Alt yuva","底部栏","Dolny pasek"],
    "Сброс": ["Reset","Sıfırla","重置","Resetowanie"],
    "Вернуть стандартные действия": ["Restore default actions","Varsayılan eylemleri geri yükle","恢复默认操作","Przywróć domyślne działania"],
    "Выберите, какое действие откроет каждая кнопка панели управления.": ["Choose what each button in the Control Panel opens.","Denetim Paneli'ndeki her düğmenin ne açacağını seçin.","选择控制面板中每个按钮打开的内容。","Wybierz, co otwiera każdy przycisk w Panelu sterowania."],
    "Главный экран": ["Home Screen","Ana Ekran","主屏幕","Ekran główny"],
    "Пейзаж": ["Landscape","Manzara","风景","Krajobraz"],
    "Тёплый закат": ["Warm sunset","Sıcak gün batımı","暖色日落","Ciepły zachód słońca"],
    "Синие сумерки": ["Blue twilight","Mavi alacakaranlık","蓝色暮光","Niebieski zmierzch"],
    "Прямое управление": ["Direct controls","Doğrudan denetimler","直接控制","Sterowanie bezpośrednie"],
    "Параметры изображения": ["Picture controls","Görüntü denetimleri","图像控制","Regulacja obrazu"],
    "В меню Samsung  ›": ["In Samsung Settings  ›","Samsung Ayarları'nda  ›","在三星设置中  ›","W ustawieniach Samsung  ›"],
    "DNS-фильтр": ["DNS filter","DNS filtresi","DNS 过滤","Filtr DNS"],
    "Сведения": ["Details","Ayrıntılar","详情","Szczegóły"],
    "Прямое управление доступно на телевизоре с модулем Vetro.": ["Direct controls are available on a TV with the Vetro adapter.","Doğrudan denetimler Vetro adaptörü olan TV'de kullanılabilir.","直接控制需要电视安装 Vetro 适配器。","Sterowanie bezpośrednie jest dostępne na telewizorze z adapterem Vetro."],
    "Читаем параметры телевизора…": ["Reading TV settings…","TV ayarları okunuyor…","正在读取电视设置…","Odczytywanie ustawień telewizora…"],
    "Управление системным таймером Samsung.": ["Samsung system sleep timer.","Samsung sistem uyku zamanlayıcısı.","三星系统睡眠定时器。","Systemowy wyłącznik czasowy Samsung."],
    "Параметры текущего источника изображения.": ["Settings for the current video source.","Geçerli görüntü kaynağının ayarları.","当前视频源的设置。","Ustawienia bieżącego źródła obrazu."],
    "Vetro не сообщил параметров, доступных для изменения.": ["Vetro reported no settings that can be changed.","Vetro değiştirilebilecek ayar bildirmedi.","Vetro 未报告可修改的设置。","Vetro nie zgłosiło ustawień, które można zmienić."],
    "Связь с модулем Vetro недоступна. Настройки Samsung можно открыть ниже.": ["The Vetro adapter is unavailable. You can open Samsung Settings below.","Vetro adaptörü kullanılamıyor. Aşağıdan Samsung Ayarları'nı açabilirsiniz.","Vetro 适配器不可用。可在下方打开三星设置。","Adapter Vetro jest niedostępny. Poniżej możesz otworzyć ustawienia Samsung."],
    "Применяем и проверяем значение…": ["Applying and verifying…","Uygulanıyor ve doğrulanıyor…","正在应用并验证…","Stosowanie i sprawdzanie…"],
    "Изменение подтверждено телевизором.": ["The TV confirmed the change.","TV değişikliği onayladı.","电视已确认更改。","Telewizor potwierdził zmianę."],
    "Телевизор не подтвердил изменение. Показаны текущие значения.": ["The TV did not confirm the change. Current values are shown.","TV değişikliği onaylamadı. Geçerli değerler gösteriliyor.","电视未确认更改。现显示当前数值。","Telewizor nie potwierdził zmiany. Wyświetlono bieżące wartości."],
    "Включить звук": ["Unmute","Sesi aç","取消静音","Włącz dźwięk"],
    "Звук выключен.": ["Sound is muted.","Ses kapalı.","声音已静音。","Dźwięk jest wyciszony."],
    "Прошивка не предоставила доступ к громкости. Используйте пульт.": ["Volume control is unavailable on this firmware. Use the remote.","Bu yazılımda ses denetimi kullanılamıyor. Kumandayı kullanın.","此固件未提供音量控制。请使用遥控器。","To oprogramowanie nie udostępnia regulacji głośności. Użyj pilota."],
    "Регулировка громкости доступна на телевизоре.": ["Volume control is available on the TV.","Ses denetimi TV'de kullanılabilir.","音量控制在电视上可用。","Regulacja głośności jest dostępna na telewizorze."],
    "HDMI и трансляция экрана телефона": ["HDMI and phone screen mirroring","HDMI ve telefon ekranı yansıtma","HDMI 与手机投屏","HDMI i przesyłanie ekranu telefonu"],
    "HDMI появится на телевизоре.": ["HDMI inputs appear on the TV.","HDMI girişleri TV'de görünür.","HDMI 输入将在电视上显示。","Wejścia HDMI pojawią się na telewizorze."],
    "Нет доступных HDMI-входов.": ["No HDMI inputs available.","Kullanılabilir HDMI girişi yok.","没有可用的 HDMI 输入。","Brak dostępnych wejść HDMI."],
    "Телевизор пока не сообщил список входов.": ["The TV hasn't reported its inputs yet.","TV henüz girişleri bildirmedi.","电视尚未报告输入源。","Telewizor nie zgłosił jeszcze wejść."],
    "Введите название подключения.": ["Enter a name for this connection.","Bu bağlantı için bir ad girin.","请输入此连接的名称。","Wpisz nazwę tego połączenia."],
    "Название сохранено.": ["Name saved.","Ad kaydedildi.","名称已保存。","Nazwa została zapisana."],
    "Подключите телефон и телевизор к одной сети. На Galaxy откройте быстрые настройки, выберите Smart View и нажмите на имя телевизора.": ["Connect your phone and TV to the same network. On your Galaxy, open Quick Settings, choose Smart View and select the TV.","Telefonu ve TV'yi aynı ağa bağlayın. Galaxy'de Hızlı Ayarlar'ı açın, Smart View'u ve ardından TV'yi seçin.","将手机和电视连接到同一网络。在 Galaxy 手机上打开快捷设置，选择 Smart View，再选择电视。","Połącz telefon i telewizor z tą samą siecią. Na Galaxy otwórz szybkie ustawienia, wybierz Smart View i wskaż telewizor."],
    "Подключите iPhone и телевизор к одной сети. На iPhone откройте Пункт управления → Повтор экрана и выберите телевизор. Если появится код, введите его на iPhone.": ["Connect your iPhone and TV to the same network. Open Control Center → Screen Mirroring and choose the TV. If a code appears, enter it on your iPhone.","iPhone'u ve TV'yi aynı ağa bağlayın. Denetim Merkezi → Ekran Yansıtma'yı açıp TV'yi seçin. Kod görünürse iPhone'a girin.","将 iPhone 和电视连接到同一网络。打开「控制中心」→「屏幕镜像」，选择电视。如显示代码，请在 iPhone 上输入。","Połącz iPhone'a i telewizor z tą samą siecią. Otwórz Centrum sterowania → Klonowanie ekranu i wybierz telewizor. Jeśli pojawi się kod, wpisz go na iPhonie."],
    "Подсказки Samsung: Smart Hub › Подключённые устройства › Руководство по подключению › Смартфон.": ["Samsung guide: Smart Hub › Connected Devices › Connection Guide › Smartphone.","Samsung kılavuzu: Smart Hub › Bağlı Cihazlar › Bağlantı Kılavuzu › Akıllı Telefon.","三星指南：Smart Hub › 已连接设备 › 连接指南 › 智能手机。","Przewodnik Samsung: Smart Hub › Połączone urządzenia › Przewodnik połączeń › Smartfon."],
    "Чтобы включить AirPlay: Все настройки › Подключения › Настройки Apple AirPlay.": ["Enable AirPlay in All Settings › Connection › Apple AirPlay Settings.","AirPlay'i Tüm Ayarlar › Bağlantı › Apple AirPlay Ayarları'ndan etkinleştirin.","在「所有设置」›「连接」›「Apple AirPlay 设置」中启用 AirPlay。","Włącz AirPlay w menu Wszystkie ustawienia › Połączenie › Ustawienia Apple AirPlay."],
    "Нет данных": ["No data","Veri yok","暂无数据","Brak danych"],
    "Устройство не предоставило данные о системной памяти.": ["The device did not report system memory.","Cihaz sistem belleğini bildirmedi.","设备未报告系统内存信息。","Urządzenie nie udostępniło informacji o pamięci systemowej."],
    "Выберите HDMI через штатный Smart Hub.": ["Choose the HDMI input in Samsung Smart Hub.","Samsung Smart Hub'da HDMI girişini seçin.","请在三星 Smart Hub 中选择 HDMI 输入。","Wybierz wejście HDMI w Samsung Smart Hub."],
    "В браузере показан интерфейс. Это действие доступно на телевизоре.": ["This action is available on the TV.","Bu işlem TV'de kullanılabilir.","此操作在电视上可用。","Ta czynność jest dostępna na telewizorze."],
    "Подключение к станции…": ["Connecting to the station…","İstasyona bağlanılıyor…","正在连接电台…","Łączenie ze stacją…"],
    "Поток недоступен. Попробуйте другую станцию.": ["The stream is unavailable. Try another station.","Yayın kullanılamıyor. Başka bir istasyon deneyin.","音频流不可用。请尝试其他电台。","Strumień jest niedostępny. Spróbuj innej stacji."],
    "Настройки ТВ": ["TV Settings","TV Ayarları","电视设置","Ustawienia telewizora"],
    "Откройте настройки через меню Samsung.": ["Open Settings from the Samsung menu.","Samsung menüsünden Ayarlar'ı açın.","请从三星菜单打开「设置」。","Otwórz Ustawienia z menu Samsung."],
    "Используйте кнопку Home. Если она переназначена, штатный экран можно открыть из меню Vetro.": ["Use the Home button. If it has been remapped, open Samsung Home from Vetro.","Home düğmesini kullanın. Yeniden eşlendiyse Samsung Home'u Vetro'dan açın.","请使用 Home 键。如果该键已重新映射，请从 Vetro 打开 Samsung Home。","Użyj przycisku Home. Jeśli zmieniono jego działanie, otwórz Samsung Home z Vetro."],
    "Откройте приложение из Smart Hub.": ["Open the app from Smart Hub.","Uygulamayı Smart Hub'dan açın.","请从 Smart Hub 打开应用。","Otwórz aplikację z poziomu Smart Hub."],
    "Буферизация…": ["Buffering…","Arabelleğe alınıyor…","正在缓冲…","Buforowanie…"],
    "Соединение прервано. Выберите станцию снова.": ["Connection lost. Choose the station again.","Bağlantı kesildi. İstasyonu yeniden seçin.","连接已断开。请重新选择电台。","Utracono połączenie. Wybierz stację ponownie."],
    "Трансляция": ["Broadcasting","Yayın","电视广播","Nadawanie"],
    "Общие и приватность": ["General & Privacy","Genel ve Gizlilik","常规与隐私","Ogólne i prywatność"],
    "Спец. возможности": ["Accessibility","Erişilebilirlik","辅助功能","Dostępność"],
    "Поддержка": ["Support","Destek","支持","Pomoc techniczna"],
    "Оформление Clear TV": ["Clear TV Appearance","Clear TV Görünümü","Clear TV 外观","Wygląd Clear TV"],
    "Режим изображения": ["Picture Mode","Görüntü Modu","图像模式","Tryb obrazu"],
    "Настройки размера изображения": ["Picture Size Settings","Resim Boyutu Ayarları","图像尺寸设置","Ustawienia rozmiaru obrazu"],
    "Дополнительные настройки": ["Expert Settings","Uzman Ayarları","专家设置","Ustawienia eksperckie"],
    "Вывод звука": ["Sound Output","Ses Çıkışı","声音输出","Wyjście dźwięku"],
    "Список динамиков Bluetooth": ["Bluetooth Speaker List","Bluetooth Hoparlör Listesi","蓝牙扬声器列表","Lista głośników Bluetooth"],
    "Режим звука": ["Sound Mode","Ses Modu","声音模式","Tryb dźwięku"],
    "Сеть": ["Network","Ağ","网络","Sieć"],
    "Открыть настройки сети": ["Open Network Settings","Ağ Ayarlarını Aç","打开网络设置","Otwórz ustawienia sieci"],
    "Состояние сети": ["Network Status","Ağ Durumu","网络状态","Stan sieci"],
    "Диспетчер внешних устройств": ["External Device Manager","Harici Cihaz Yöneticisi","外部设备管理器","Menedżer urządzeń zewnętrznych"],
    "Настройки автонастройки": ["Auto Tuning Settings","Otomatik Ayarlama Ayarları","自动调谐设置","Ustawienia automatycznego strojenia"],
    "Автонастройка": ["Auto Tuning","Otomatik Ayarlama","自动调谐","Automatyczne strojenie"],
    "Применить блокировку канала": ["Apply Channel Lock","Kanal Kilidini Uygula","应用频道锁定","Zastosuj blokadę kanałów"],
    "Диспетчер системы": ["System Manager","Sistem Yöneticisi","系统管理器","Menedżer systemu"],
    "Время": ["Time","Saat","时间","Czas"],
    "Язык": ["Language","Dil","语言","Język"],
    "Питание и энергосбережение": ["Power and Energy Saving","Güç ve Enerji Tasarrufu","电源和节能","Zasilanie i oszczędzanie energii"],
    "Условия и конфиденциальность": ["Terms & Privacy","Şartlar ve Gizlilik","条款与隐私","Warunki i prywatność"],
    "Родительские настройки": ["Parental Settings","Ebeveyn Ayarları","家长设置","Ustawienia rodzicielskie"],
    "Специальные возможности": ["Accessibility","Erişilebilirlik","辅助功能","Dostępność"],
    "Отключение изображения": ["Picture Off","Resim Kapalı","关闭图像","Wyłączenie obrazu"],
    "Настройки голосового гида": ["Voice Guide Settings","Sesli Kılavuz Ayarları","语音指南设置","Ustawienia przewodnika głosowego"],
    "Высокая контрастность": ["High Contrast","Yüksek Kontrast","高对比度","Wysoki kontrast"],
    "Обновление ПО": ["Software Update","Yazılım Güncelleme","软件更新","Aktualizacja oprogramowania"],
    "Обслуживание устройства": ["Device Care","Cihaz Bakımı","设备维护","Konserwacja urządzenia"],
    "Самодиагностика": ["Self Diagnosis","Kendi Kendine Tanılama","自诊断","Diagnostyka"],
    "Открыть e-Manual": ["Open e-Manual","e-Kılavuzu Aç","打开电子手册","Otwórz e-Manual"],
    "Об этом телевизоре": ["About This TV","Bu TV Hakkında","关于此电视","Informacje o telewizorze"],
    "Настройки сети": ["Network settings","Ağ ayarları","网络设置","Ustawienia sieci"],
    "Динамики Bluetooth": ["Bluetooth speakers","Bluetooth hoparlörler","蓝牙扬声器","Głośniki Bluetooth"],
    "Подключённые HDMI": ["Connected HDMI inputs","Bağlı HDMI girişleri","已连接的 HDMI 输入","Podłączone wejścia HDMI"],
    "Диспетчер устройств": ["Device Manager","Cihaz Yöneticisi","设备管理器","Menedżer urządzeń"],
    "Wi-Fi включён": ["Wi-Fi is on","Wi-Fi açık","Wi-Fi 已开启","Wi-Fi włączone"],
    "Wi-Fi выключен": ["Wi-Fi is off","Wi-Fi kapalı","Wi-Fi 已关闭","Wi-Fi wyłączone"],
    "Есть сигнал": ["Signal detected","Sinyal var","有信号","Wykryto sygnał"],
    "Подключено": ["Connected","Bağlı","已连接","Połączono"],
    "Нет сигнала": ["No signal","Sinyal yok","无信号","Brak sygnału"],
    "Не подключено": ["Disconnected","Bağlı değil","未连接","Rozłączono"],
    "Сохранено": ["Saved","Kaydedildi","已保存","Zapisano"],
    "Яркость подсветки": ["Backlight brightness","Arka ışık parlaklığı","背光亮度","Jasność podświetlenia"],
    "Контрастность": ["Contrast","Kontrast","对比度","Kontrast"],
    "Чёткость": ["Sharpness","Keskinlik","清晰度","Ostrość"],
    "Цвет": ["Color","Renk","色彩","Kolor"],
    "Локальное затемнение": ["Local dimming","Yerel karartma","局部调光","Lokalne wygaszanie"],
    "Авторежим Filmmaker": ["Auto Filmmaker Mode","Otomatik Filmmaker Modu","自动电影制片人模式","Automatyczny tryb Filmmaker"],
    "Выкл.": ["Off","Kapalı","关","Wył."],
    "Вкл.": ["On","Açık","开","Wł."],
    "Уменьшение размытия": ["Blur reduction","Bulanıklık azaltma","减少模糊","Redukcja rozmycia"],
    "Уменьшение дрожания": ["Judder reduction","Titreme azaltma","减少抖动","Redukcja drgań"],
    "Чёткое изображение LED": ["LED Clear Motion","LED Net Hareket","LED 清晰动态","LED Clear Motion"],
    "Авто": ["Auto","Otomatik","自动","Auto"],
    "Уровень чёрного HDMI": ["HDMI black level","HDMI siyah seviyesi","HDMI 黑色等级","Poziom czerni HDMI"],
    "Нормальный": ["Normal","Normal","正常","Normalny"],
    "Низкий": ["Low","Düşük","低","Niski"],
    "Язык оболочки": ["Launcher Language","Başlatıcı Dili","启动器语言","Język launchera"],
    "Язык интерфейса": ["Interface language","Arayüz dili","界面语言","Język interfejsu"],
    "Адаптивное изображение": ["Adaptive Picture","Uyarlanabilir Görüntü","自适应图像","Obraz adaptacyjny"],
    "Динамический": ["Dynamic","Dinamik","动态","Dynamiczny"],
    "Развлечения": ["Entertain","Eğlence","娱乐","Rozrywka"],
    "Стандартный": ["Standard","Standart","标准","Standardowy"],
    "Эко": ["Eco","Eko","节能","Eco"],
    "Обычный": ["Natural","Doğal","自然","Naturalny"],
    "Кино": ["Movie","Film","电影","Film"],
    "Калибровка (ночь)": ["Calibrated Night","Kalibre Edilmiş Gece","校准（夜间）","Kalibracja nocna"],
    "Калибровка (день)": ["Calibrated Day","Kalibre Edilmiş Gündüz","校准（日间）","Kalibracja dzienna"],
    "Текущий режим Smart Hub": ["Current Smart Hub mode","Geçerli Smart Hub modu","当前 Smart Hub 模式","Bieżący tryb Smart Hub"],
    "{minutes} мин": ["{minutes} min","{minutes} dk.","{minutes} 分钟","{minutes} min"],
    "До выключения примерно {minutes} мин.": ["TV off in about {minutes} min.","TV yaklaşık {minutes} dk. içinde kapanır.","电视将在约 {minutes} 分钟后关闭。","Telewizor wyłączy się za około {minutes} min."],
    "Громкость {volume}": ["Volume {volume}","Ses seviyesi {volume}","音量 {volume}","Głośność {volume}"],
    "Ещё {count}": ["{count} more","{count} tane daha","还有 {count} 个","Więcej ({count})"],
    "{percent}% занято": ["{percent}% used","%{percent} kullanılıyor","已用 {percent}%","Użycie {percent}%"],
    "Занято {used} из {total} ГиБ. Доступно {available} ГиБ.": ["{used} of {total} GiB used. {available} GiB available.","{total} GiB belleğin {used} GiB'ı kullanılıyor. {available} GiB kullanılabilir.","已用 {used} / {total} GiB。可用 {available} GiB。","Użyto {used} z {total} GiB. Dostępne {available} GiB."],
    "Открываем HDMI {number}…": ["Opening HDMI {number}…","HDMI {number} açılıyor…","正在打开 HDMI {number}…","Otwieranie HDMI {number}…"],
    "В эфире · {station}": ["On air · {station}","Yayında · {station}","正在播放 · {station}","Na żywo · {station}"]
  };
  var languages = {en: 'English', tr: 'Türkçe', ru: 'Русский', zh: '简体中文', pl: 'Polski'};
  var locales = {en: 'en-GB', tr: 'tr-TR', ru: 'ru-RU', zh: 'zh-CN', pl: 'pl-PL'};
  var columns = {en: 0, tr: 1, zh: 2, pl: 3};
  var language = 'ru';
  var saved;
  try { saved = localStorage.getItem('cleartv.language'); } catch (error) {}
  if (Object.prototype.hasOwnProperty.call(languages, saved)) language = saved;

  function translate(source, values) {
    var row = Object.prototype.hasOwnProperty.call(translations, source) && translations[source];
    var message = row && language !== 'ru' ? row[columns[language]] : source;
    if (!values) return message;
    return message.replace(/\{(\w+)\}/g, function (match, key) {
      return Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match;
    });
  }

  var text = [];
  var attributes = [];
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  var node;
  while ((node = walker.nextNode())) {
    var source = node.nodeValue.trim();
    if (source && Object.prototype.hasOwnProperty.call(translations, source)) {
      text.push({node: node, source: source});
    }
  }
  Array.from(document.querySelectorAll('[aria-label],[placeholder],[title]')).forEach(function (element) {
    ['aria-label', 'placeholder', 'title'].forEach(function (name) {
      var source = element.getAttribute(name);
      if (source && Object.prototype.hasOwnProperty.call(translations, source)) {
        attributes.push({element: element, name: name, source: source});
      }
    });
  });

  function apply() {
    document.documentElement.lang = language === 'zh' ? 'zh-Hans' : language;
    text.forEach(function (entry) { entry.node.nodeValue = translate(entry.source); });
    attributes.forEach(function (entry) { entry.element.setAttribute(entry.name, translate(entry.source)); });
  }

  function set(code) {
    if (!Object.prototype.hasOwnProperty.call(languages, code)) return;
    language = code;
    try { localStorage.setItem('cleartv.language', code); } catch (error) {}
    apply();
  }

  apply();
  window.ClearLanguage = {
    languages: languages, translate: translate, set: set,
    current: function () { return language; },
    locale: function () { return locales[language]; }
  };
}());
