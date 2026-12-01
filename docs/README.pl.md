# Clear TV Samsung

[English](../README.md) · [Türkçe](README.tr.md) · [Русский](README.ru.md) · [简体中文](README.zh-CN.md) · **Polski**

Launcher dla telewizorów Samsung Smart TV, obsługiwany pilotem. Zawiera szklany ekran główny, panel sterowania, pasek wejść HDMI i bibliotekę aplikacji. Model docelowy to **Samsung UE65BU8000UXCE** z 2022 roku z systemem **Tizen 6.5** i oprogramowaniem **T-KSU2EBDEUC-1720.7**. Interfejs jest dostępny po angielsku, turecku, rosyjsku, polsku i w uproszczonym chińskim.

![Ekran główny Clear TV](screenshots/01-home.jpg)

[Panel sterowania](screenshots/02-controls.jpg) · [Ustawienia](screenshots/04-settings.jpg) · [Regulacja obrazu](screenshots/05-vetro-picture.jpg) · [Połączenia](screenshots/06-connections.jpg) · [Wszystkie aplikacje](screenshots/07-all-apps.jpg) · [Wyszukiwanie](screenshots/08-search.jpg)

## Obsługa launchera

- Strzałki pilota zmieniają zaznaczenie, **OK** otwiera wybrany element, a **Wstecz** wraca. Język zmienisz w menu **Sterowanie → Ustawienia → Język launchera**. Wybór zostaje zapisany.
- Lupa obok panelu sterowania wyszukuje aplikacje i przekazuje zapytania do YouTube i Kinopoisk. YouTube najpierw próbuje otworzyć TizenTube, a Kinopoisk otwiera się w przeglądarce. Przycisk mikrofonu otwiera klawiaturę Samsung do dyktowania na obsługiwanych telewizorach.
- Lewy pasek pokazuje do trzech podłączonych lub zapisanych wejść HDMI. Po zgłoszeniu braku sygnału przez telewizor ikona jest przyciemniona i rozmyta. **Połączenia** zawierają pełną listę oraz opcję nadania własnych nazw. Kafelek pozostaje wyraźny, gdy telewizor zgłasza wyłącznie podłączony przewód.
- Panel wyświetla użycie pamięci RAM. Głośność, wyciszenie i wybór HDMI są obsługiwane przez Tizen. Przy opcjach systemowych Samsung widoczna jest ścieżka w menu **Wszystkie ustawienia**.
- **Wszystkie aplikacje** pokazują skróty Clear TV oraz widoczne aplikacje zgłoszone przez Tizen. **YouTube + SponsorBlock** uruchamia osobno zainstalowany [TizenTube Cobalt](https://github.com/reisxd/TizenTube/blob/main/docs/README.md). Radio Lo-Fi działa w Clear TV. [Horizon](https://github.com/Pavel-Karpov-2002/Samsung-TV-Browser), Kinopoisk, Ivi i Samsung Apps otwierają się jako osobne aplikacje, jeśli są dostępne.
- Galaxy korzysta z **Smart View**, a iPhone z **AirPlay 2**. Połącz telefon i telewizor z tą samą siecią i uruchom klonowanie ekranu na telefonie. [Instrukcja Samsung](https://www.samsung.com/kz_ru/tvs/smart-tv/connect-your-phone/)
- Aby filtrować domeny Samsung, zaimportuj [listę Pi-hole](../tizen/blocklists/pihole-blocklist.txt) na swoim serwerze DNS. Sprawdź wpisy Samsung OTN, jeśli chcesz zachować dostęp do aktualizacji oprogramowania.

## Pobieranie i instalacja

Pobierz plik `.wgt` ze strony [Releases](https://github.com/Pavel-Karpov-2002/Clear-TV-Samsung/releases). Publiczne pakiety są niepodpisane. Podpisz pakiet profilem certyfikatu Samsung TV z identyfikatorem DUID swojego telewizora, włącz tryb deweloperski i zainstaluj pakiet przez Tizen Studio. [Instrukcja instalacji Samsung](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/command-line-interface.html)

```powershell
python tizen/build.py
python tizen/build.py --sign NAZWA_PROFILU
```

Na komputerze otwórz [tizen/index.html](../tizen/index.html) w przeglądarce. Używaj strzałek, Enter i Escape. Zrzuty przedstawiają przykładowe dane urządzeń. Bieżące wydanie sprawdzono w przeglądarce z symulowanym API Tizen. Instalacja, fizyczny pilot i funkcje systemowe na modelu docelowym wciąż czekają na weryfikację.

## Vetro i przycisk Home

Clear TV działa jako samodzielna aplikacja Tizen. Jeśli Vetro już działa na telewizorze, wybierz **Clear TV** w **Launcher → Custom launcher**, aby przypisać przycisk Home. Wyłącz tę opcję, aby wrócić do Samsung Home. [Opcjonalny adapter Vetro 0.7.3](../vetro/README.md) udostępnia obsługiwane ustawienia obrazu i systemowy wyłącznik czasowy. Wi-Fi i wyjście Bluetooth zmienisz w ustawieniach Samsung. [Raporty zgodności Vetro](https://github.com/andrearicci93/vetro#reports-by-model)

## Źródła i licencje

Inspiracją był [tvOS Launcher](https://github.com/techgenius1/tvOS-Launcher). Uruchamianie aplikacji wykorzystuje rozwiązania z [FreeTV](https://github.com/PharmaJava/FreeTV), a listy DNS i adresy stacji pochodzą z [CleanYourTV](https://github.com/smartjaganrao/cleanyourtv-samsung). Tapetę wygenerowano w ImageGen. [Licencja Material Symbols](../licenses/LICENSE-material-symbols.txt) · [Licencja Noto Sans SC](../licenses/OFL-Noto-Sans-SC.txt) · [Licencja projektu](../LICENSE)
