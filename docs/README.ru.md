# Clear TV Samsung

[English](../README.md) · [Türkçe](README.tr.md) · **Русский** · [简体中文](README.zh-CN.md) · [Polski](README.pl.md)

Домашний экран для Samsung Smart TV с крупными часами, пейзажем и стеклянной панелью приложений. Интерфейс рассчитан на управление стрелками, OK и «Назад» на пульте. Целевая модель — **UE65BU8000UXCE**, 2022 год, **Tizen 6.5**, прошивка **T-KSU2EBDEUC-1720.7**.

## Скриншоты

[![Главный экран](screenshots/01-home.jpg)](screenshots/01-home.jpg)

| Панель управления | Lo-Fi радио |
| :---: | :---: |
| [![Панель управления](screenshots/02-controls.jpg)](screenshots/02-controls.jpg) | [![Lo-Fi радио](screenshots/03-radio.jpg)](screenshots/03-radio.jpg) |

| Настройки | Параметры изображения |
| :---: | :---: |
| [![Настройки](screenshots/04-settings.jpg)](screenshots/04-settings.jpg) | [![Параметры изображения](screenshots/05-vetro-picture.jpg)](screenshots/05-vetro-picture.jpg) |

| Подключения | Все приложения |
| :---: | :---: |
| [![Подключения](screenshots/06-connections.jpg)](screenshots/06-connections.jpg) | [![Все приложения](screenshots/07-all-apps.jpg)](screenshots/07-all-apps.jpg) |

| Поиск | Оперативная память |
| :---: | :---: |
| [![Поиск](screenshots/08-search.jpg)](screenshots/08-search.jpg) | [![Оперативная память](screenshots/09-memory.jpg)](screenshots/09-memory.jpg) |

| Wi-Fi | Bluetooth |
| :---: | :---: |
| [![Wi-Fi](screenshots/10-wifi.jpg)](screenshots/10-wifi.jpg) | [![Bluetooth](screenshots/11-bluetooth.jpg)](screenshots/11-bluetooth.jpg) |

| Фоны главного экрана | Просмотр картинки с USB |
| :---: | :---: |
| [![Фоны главного экрана](screenshots/12-wallpapers.jpg)](screenshots/12-wallpapers.jpg) | [![Просмотр картинки с USB](screenshots/13-usb-wallpaper.jpg)](screenshots/13-usb-wallpaper.jpg) |

Скриншоты сделаны в Edge с демонстрационными данными Tizen. В браузере проверены навигация, фокус, панели, Wi-Fi и сопряжение Bluetooth с имитацией API. Для версии 0.5.1 установка и подключение устройств на телевизоре ещё не проверены.

Плитка **Wi-Fi** показывает текущую сеть и открывает системный список для смены сети и ввода пароля. **Bluetooth** показывает обнаруженные устройства и запускает сопряжение, если прошивка предоставляет API. Выход звука выбирается в настройках Samsung.

## Настройки и панель управления

Кнопка «Управление» открывает быстрые действия, а шестерёнка в панели — полноэкранные настройки Clear TV. Слева находятся разделы Samsung, включая изображение, звук, подключения, трансляция, общие настройки и приватность, специальные возможности и поддержка. Перейдите стрелкой вправо к настройкам выбранного раздела.

Громкость и отключение звука меняются через API телевизора. Если API доступен на устройстве, панель показывает подключение Wi-Fi. Пункты, которым нужен системный экран Samsung, показывают путь в «Все настройки» и предлагают открыть меню телевизора. Доступность прямого открытия меню зависит от прошивки. [TV Audio Control](https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/tvaudiocontrol-api.html) · [Руководство для UE65BU8000UXCE](https://www.samsung.com/kz_ru/support/model/UE65BU8000UXCE/)

В разделе «Панель управления» можно настроить действия Wi-Fi, Bluetooth, звука и источников, скрыть плитку HDMI и вернуть стандартные действия. Выбранное действие «Источники» используется в панели управления и в нижнем доке.

## ОЗУ, HDMI и телефоны

- **ОЗУ** в панели показывает процент занятой памяти. По OK открываются занятый, доступный и общий объём. Источник данных — Tizen SystemInfo. [API Tizen](https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/systeminfo-api.html)
- Лупа рядом с «Управлением» ищет приложения и передаёт запросы в YouTube и Кинопоиск. Для YouTube сначала запускается TizenTube, а Кинопоиск открывается в браузере. Кнопка микрофона открывает клавиатуру Samsung для диктовки, если её поддерживает телевизор.
- **Левый док** выводит до трёх активных или сохранённых HDMI-входов. Подключённые входы идут первыми. Значок становится размытым, когда телевизор сообщает об отключении или отсутствии сигнала. Если прошивка видит подключённый кабель и не сообщает состояние сигнала, плитка остаётся чёткой. «Подключения» или «Ещё» открывает общий список. В этом списке можно задать своё название порта.
- **Samsung Galaxy** передаёт экран через Smart View, **iPhone** через AirPlay 2. Подключите телефон и ТВ к одной сети и начните трансляцию на телефоне. Карточки в «Подключениях» показывают шаги. [Демонстрация экрана Samsung](https://www.samsung.com/kz_ru/tvs/smart-tv/connect-your-phone/)
- **Все приложения** содержит быстрые плитки Clear TV и видимые приложения, которые Tizen сообщает как установленные.

## Прямые параметры изображения и таймер сна

Без Vetro Clear TV регулирует громкость и отключение звука штатным API. Адаптер [для Vetro 0.7.3](../vetro/README.md) добавляет режим изображения, яркость подсветки, контрастность, чёткость, цвет и проверяемые прошивкой дополнительные параметры, а также системный таймер сна. Clear TV показывает параметры, которые удалось прочитать с телевизора. Смена Wi-Fi и выбор Bluetooth-устройства доступны в штатном меню Samsung.

## Что открывает лаунчер

- В разделе **Оформление Clear TV → Фон главного экрана** доступно шесть встроенных фонов. Подключённая флешка появляется в левой панели как плитка **USB**. Можно открыть папку, посмотреть JPG, PNG или WebP до 12 МБ и сохранить картинку как фон. Фон остаётся после извлечения флешки. Для видео и музыки откройте **Samsung Home → Подключённые устройства → Источники → USB**.
- В разделе **Lo-Fi радио** семь станций, включая пять потоков [SomaFM](https://somafm.com/listen/).
- **YouTube + SponsorBlock** открывает установленный [TizenTube Cobalt](https://github.com/reisxd/TizenTube/blob/main/docs/README.md). Пакет TizenTube устанавливается отдельно.
- **Lo-Fi радио** включает Chillhop Beats или Peaceful Piano. Музыка продолжает играть при закрытии панели в Clear TV. «Чёрный экран» скрывает интерфейс плеера, следующая кнопка возвращает изображение.
- **Horizon**, **Кинопоиск**, **Иви** и **Samsung Apps** открываются через Tizen. Установите нужные приложения для своего региона. [Horizon для Samsung](https://github.com/Pavel-Karpov-2002/Samsung-TV-Browser)
- **HDMI** показывает подключённые входы через TVWindow. «Назад» возвращает лаунчер. Если прошивка ограничивает TVWindow, используйте выбор источника в Smart Hub. [Описание TVWindow](https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/tvwindow-api.html)
- **DNS-фильтр** содержит сведения о сетевой фильтрации. Для Pi-hole используйте файл [pihole-blocklist.txt](../tizen/blocklists/pihole-blocklist.txt). В исходном списке есть домены Samsung OTN, поэтому его применение может повлиять на обновления. Проверяйте список в своём DNS-фильтре перед включением. [CleanYourTV Samsung](https://github.com/smartjaganrao/cleanyourtv-samsung/tree/4b16007e7af75db153aff06c3ec8a73368660039/blocklists)

## Загрузка, сборка и просмотр

Скачайте `.wgt` со [страницы релизов](https://github.com/Pavel-Karpov-2002/Clear-TV-Samsung/releases). Публичные пакеты без подписи. Для установки подпишите пакет профилем Samsung с DUID телевизора.

Язык меняется в **Управление → Настройки → Язык оболочки**. Доступны английский, турецкий, русский, упрощённый китайский и польский. Выбор сохраняется.

Откройте [tizen/index.html](../tizen/index.html) в браузере для предпросмотра. Стрелки перемещают фокус, Enter открывает выбранный пункт, Escape возвращает назад.

```powershell
python tizen/build.py
python tizen/build.py --sign ИМЯ_ПРОФИЛЯ
```

Первая команда собирает `out/Clear-TV-Samsung-unsigned.wgt`. Вторая создаёт `out/Clear-TV-Samsung.wgt` с профилем подписи в Tizen Studio. Для установки используйте Samsung TV Certificate с DUID телевизора и Developer Mode. [Подключение телевизора](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/tv-device.html) · [Подпись и установка с Tizen Studio](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/command-line-interface.html)

## Кнопка Home и Vetro

Clear TV можно запускать из списка приложений. Если на телевизоре уже работает Vetro с поддержкой переназначения Home, выберите **Clear TV** в разделе **Launcher → Custom launcher**. Чтобы вернуть обычное действие кнопки, выключите этот режим в Vetro. Оставьте Samsung Home включённым в Vetro.

Пункт **Samsung Home** в Clear TV пытается открыть штатный экран Samsung через API приложений. Если прошивка отклоняет запуск, выключение Custom launcher возвращает вызов Smart Hub кнопкой Home. Работа переназначения подтверждена пользователями на близких моделях, включая BU8002. Для UE65BU8000UXCE она пока не подтверждена. [Режим Custom launcher](https://github.com/andrearicci93/vetro/blob/main/CHANGELOG.md) · [Таблица совместимости](https://github.com/andrearicci93/vetro#reports-by-model)

## Источники и лицензии

- Визуальный референс — режим Night Scenes в [tvOS Launcher](https://github.com/techgenius1/tvOS-Launcher). В Clear TV собственная реализация интерфейса для Tizen.
- Обои [night-lake.jpg](../tizen/night-lake.jpg) созданы встроенным ImageGen по запросу «Фотореалистичный пейзаж Доломитовых Альп в синий час для телеэкрана 16:9. Горный гребень справа, спокойное небо слева, отражение гор в озере, серо-синие и приглушённые лавандовые тона, лёгкий розово-золотой свет у горизонта».
- Значки настроек и панели взяты из [Material Symbols Rounded](https://github.com/google/material-design-icons) под [Apache 2.0](../licenses/LICENSE-material-symbols.txt).
- Списки DNS и адрес потока Lofi Chillhop Beats взяты из [CleanYourTV Samsung](https://github.com/smartjaganrao/cleanyourtv-samsung/tree/4b16007e7af75db153aff06c3ec8a73368660039) под [MIT](../licenses/CleanYourTV-MIT.txt).
- Поиск и запуск приложений опираются на код предыдущей версии Clear TV и [FreeTV](https://github.com/PharmaJava/FreeTV/tree/2938b09f1f781c2636c13ba9a5babbb6d4204fd0). Условия MIT сохранены в [LICENSE](../LICENSE).
- Документация предыдущего интерфейса и скрипта Free My TV доступна в [версии a0f6f91](https://github.com/Pavel-Karpov-2002/Clear-TV-Samsung/tree/a0f6f91e5d6b18a13657d8c6d8c359201c9e8fe5).
