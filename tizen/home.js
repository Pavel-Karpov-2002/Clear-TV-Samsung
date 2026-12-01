(function () {
  'use strict';

  function byId(id) { return document.getElementById(id); }

  var language = window.ClearLanguage;
  var tr = language.translate;
  var TV = window.TV;
  var connections = window.HdmiConnections.create(TV);
  var connectionSignature = '';
  var inputsSignature = '';
  var selectedConnection = null;
  var appsRequest = 0;
  var recentAppsKey = 'cleartv.recent-apps';
  var recentAppsLimit = 6;
  var recentApps = [];
  try {
    var savedApps = JSON.parse(localStorage.getItem(recentAppsKey));
    if (Array.isArray(savedApps)) recentApps = savedApps.slice(0, recentAppsLimit);
  } catch (error) {}
  var catalog = window.SettingsCatalog;
  var pictureItems = [];
  var controlsKind = 'picture';
  var pictureRequest = 0;
  var activePicture = null;
  var draftPicture = 0;
  var pictureBusy = false;
  var assignments = {};
  var showHdmi = true;
  var selectedSection = 'control';
  var stage = byId('stage');
  var home = byId('home');
  var overlay = byId('overlay');
  var blackout = byId('blackout');
  var audio = byId('audio');
  var stationButtons = [];
  var frames = [];
  var lastTile = byId('first-tile');
  var activeStation = null;
  var audioAttempt = 0;
  var inputBusy = false;
  var watchingInput = false;
  var launchPending = false;
  var dateFormatter, clockFormatter, memoryFormatter;
  var radioStatus = 'Выберите станцию';
  var radioValues = null;
  var search = window.ClearSearch.create({
    tv: TV.available,
    systemLanguage: TV.systemLanguage,
    catalog: function () { return Array.from(byId('featured-apps').children); },
    installed: function (done) {
      TV.installedApps(function (apps) { done(installedCards(apps)); });
    },
    openUrl: openSearchResult
  });
  var wireless = window.ClearWireless.create({
    row: settingRow,
    path: catalog.nativePath,
    openSettings: function (kind) {
      requestLaunch(kind === 'wifi' ? TV.wifiSettings : TV.settings,
        kind === 'wifi' ? 'Wi-Fi' : 'Bluetooth', catalog.nativePath(kind));
    }
  });
  var wallpapers = window.ClearWallpapers.create({
    row: settingRow,
    current: function (id) { return currentSheet() === byId(id); },
    open: openSheet
  });

  function setFormatters() {
    var locale = language.locale();
    dateFormatter = new Intl.DateTimeFormat(locale, {weekday: 'long', month: 'long', day: 'numeric'});
    clockFormatter = new Intl.DateTimeFormat(locale, {hour: '2-digit', minute: '2-digit', hour12: false});
    memoryFormatter = new Intl.NumberFormat(locale, {minimumFractionDigits: 2, maximumFractionDigits: 2});
  }
  var stations = {
    lofi: { name: 'Lofi Chillhop Beats', detail: 'Lo-fi и downtempo', url: 'https://play.streamafrica.net/lofiradio' },
    piano: { name: 'Peaceful Piano', detail: 'Фортепиано и классика', url: 'https://peacefulpiano.stream.publicradio.org/peacefulpiano.mp3' },
    fluid: { name: 'SomaFM Fluid', detail: 'Инструментальный хип-хоп', url: 'https://ice.somafm.com/fluid-128-mp3' },
    groove: { name: 'SomaFM Groove Salad', detail: 'Эмбиент и chillout', url: 'https://ice.somafm.com/groovesalad-128-mp3' },
    classic: { name: 'SomaFM Groove Salad Classic', detail: 'Классический downtempo', url: 'https://ice.somafm.com/gsclassic-128-mp3' },
    blender: { name: 'SomaFM Beat Blender', detail: 'Deep house и downtempo', url: 'https://ice.somafm.com/beatblender-128-mp3' },
    lush: { name: 'SomaFM Lush', detail: 'Мягкий вокал и электроника', url: 'https://ice.somafm.com/lush-128-mp3' }
  };
  var appErrors = {
    youtube: 'Установите TizenTube Cobalt. Плитка открывает именно клиент с SponsorBlock.',
    browser: 'Установите Horizon для Samsung Tizen 6.5.',
    kinopoisk: 'Проверьте, установлен ли Кинопоиск из магазина Samsung.',
    ivi: 'Проверьте, установлено ли Иви из магазина Samsung.',
    store: 'Откройте раздел «Приложения» в штатном Smart Hub.'
  };

  function resize() {
    var scale = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.left = Math.round((innerWidth - 1920 * scale) / 2) + 'px';
    stage.style.top = Math.round((innerHeight - 1080 * scale) / 2) + 'px';
    stage.style.transform = 'scale(' + scale + ')';
  }

  function tick() {
    var now = new Date();
    byId('date').textContent = dateFormatter.format(now);
    byId('clock').textContent = clockFormatter.format(now);
  }

  function renderTabs() {
    var tabs = byId('settings-tabs');
    tabs.textContent = '';
    Object.keys(catalog.groups).forEach(function (key) {
      var tab = settingRow(tr(catalog.groups[key][0]), '', 'tab', key);
      var icon = document.createElement('i');
      tab.className = 'settings-tab';
      icon.className = 'symbol';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = catalog.groups[key][1];
      tab.insertBefore(icon, tab.firstChild);
      tabs.appendChild(tab);
    });
  }

  function setupTabs() {
    renderTabs();
    byId('settings-tabs').addEventListener('focusin', function (event) {
      var key = event.target.dataset.tab;
      if (key && key !== selectedSection) {
        selectedSection = key;
        renderSettings();
      }
    });
  }

  function settingRow(label, value, attribute, key) {
    var row = document.createElement('button');
    var title = document.createElement('span');
    row.type = 'button';
    row.className = 'settings-row';
    row.setAttribute('data-' + attribute, key);
    title.textContent = label;
    row.appendChild(title);
    if (value) {
      var detail = document.createElement('span');
      detail.textContent = value;
      row.appendChild(detail);
    }
    return row;
  }

  function settingsText(parent, tag, className, value) {
    var element = document.createElement(tag);
    element.className = className;
    element.textContent = value;
    parent.appendChild(element);
  }

  function activeTab() {
    return byId('settings-tabs').querySelector('[data-tab="' + selectedSection + '"]');
  }

  function applyPreferences() {
    var hdmi = byId('hdmi-tile');
    hdmi.hidden = !showHdmi;
    if (!showHdmi && lastTile === hdmi) lastTile = byId('first-tile');
    try {
      localStorage.setItem('cleartv.control-panel', JSON.stringify({ shortcuts: assignments, showHdmi: showHdmi }));
    } catch (error) {}
  }

  function renderSettings() {
    var rows = byId('settings-rows');
    rows.textContent = '';
    Array.from(byId('settings-tabs').children).forEach(function (tab) {
      tab.setAttribute('aria-current', String(tab.dataset.tab === selectedSection));
    });
    byId('settings-title').textContent = tr(catalog.groups[selectedSection][0]);
    byId('settings-audio').hidden = selectedSection !== 'sound';

    function group(label) { settingsText(rows, 'h3', 'settings-group', label); }
    function row(label, value, attribute, key) { rows.appendChild(settingRow(label, value, attribute, key)); }
    function hdmiRow() { row(tr('Показывать плитку HDMI'), showHdmi ? tr('Включено') : tr('Выключено'), 'action', 'toggleHdmi'); }

    if (selectedSection === 'control') {
      group(tr('Действия быстрых кнопок'));
      Object.keys(catalog.shortcuts).forEach(function (key) {
        var shortcut = catalog.shortcuts[key];
        row(tr(shortcut[0]), assignments[key] ? tr(shortcut[1][assignments[key]]) : tr('По умолчанию'), 'edit-shortcut', key);
      });
      group(tr('Нижняя панель'));
      hdmiRow();
      group(tr('Сброс'));
      row(tr('Вернуть стандартные действия'), '', 'action', 'resetControls');
      settingsText(rows, 'p', 'settings-tip', tr('Выберите, какое действие откроет каждая кнопка панели управления.'));
    } else if (selectedSection === 'language') {
      group(tr('Язык интерфейса'));
      Object.keys(language.languages).forEach(function (code) {
        var option = settingRow(language.languages[code], '', 'language', code);
        option.setAttribute('aria-pressed', String(code === language.current()));
        rows.appendChild(option);
      });
    } else if (selectedSection === 'appearance') {
      group(tr('Главный экран'));
      row(tr('Фон главного экрана'), wallpapers.name(), 'open', 'wallpaper-picker');
      hdmiRow();
    } else {
      if (selectedSection === 'picture') {
        group(tr('Прямое управление'));
        row(tr('Параметры изображения'), 'Vetro  ›', 'action', 'picture');
      }
      group(tr('Настройки Samsung'));
      catalog.sections[selectedSection].forEach(function (key) {
        if (key === 'sleep') row(tr('Таймер сна'), 'Vetro  ›', 'action', 'sleep');
        else row(catalog.nativeTitle(key), tr('В меню Samsung  ›'), 'native', key);
      });
      if (selectedSection === 'general') row(tr('DNS-фильтр'), tr('Сведения'), 'open', 'privacy');
    }
    if (selectedSection === 'sound') refreshAudio();
  }

  function changeLanguage(code) {
    language.set(code);
    setFormatters();
    tick();
    renderTabs();
    buildFeaturedApps();
    connectionSignature = '';
    inputsSignature = '';
    renderConnectionRail();
    setupStations();
    renderRadio(radioStatus, radioValues);
    rerenderAt('language', code);
  }

  function rerenderAt(attribute, value) {
    renderSettings();
    byId('settings-rows').querySelector('[data-' + attribute + '="' + value + '"]').focus();
  }

  function showVetroControls(kind) {
    controlsKind = kind;
    byId('picture-heading').textContent = kind === 'sleep' ? tr('Таймер сна') : tr('Изображение');
    byId('picture-controls').querySelector('[data-native]').dataset.native = kind === 'sleep' ? 'sleep' : 'expertPicture';
    openSheet('picture-controls');
  }

  function loadPictureControls(message) {
    var current = ++pictureRequest;
    var sheet = byId('picture-controls');
    var status = byId('picture-status');
    var rows = byId('picture-rows');
    rows.textContent = '';
    pictureItems = [];
    if (!TV.available) {
      status.textContent = tr('Прямое управление доступно на телевизоре с модулем Vetro.');
      return;
    }
    status.textContent = tr('Читаем параметры телевизора…');
    window.VetroPicture.read().then(function (items) {
      if (current !== pictureRequest || currentSheet() !== sheet) return;
      var focusMenu = document.activeElement === sheet.querySelector('[data-native]');
      pictureItems = items.filter(function (item) { return (controlsKind === 'sleep') === (item.id === 'sleepTimer'); });
      rows.textContent = '';
      pictureItems.forEach(function (item) { rows.appendChild(pictureRow(item)); });
      var timer = controlsKind === 'sleep' && pictureItems[0];
      var summary = timer && timer.value > 0 && timer.remaining > 0
        ? tr('До выключения примерно {minutes} мин.', {minutes: timer.remaining})
        : (timer ? tr('Управление системным таймером Samsung.') : tr('Параметры текущего источника изображения.'));
      status.textContent = message || (pictureItems.length
        ? summary
        : tr('Vetro не сообщил параметров, доступных для изменения.'));
      if (focusMenu && pictureItems.length) rows.firstElementChild.focus();
    }).catch(function () {
      if (current !== pictureRequest || currentSheet() !== sheet) return;
      status.textContent = tr('Связь с модулем Vetro недоступна. Настройки Samsung можно открыть ниже.');
    });
  }

  function pictureRow(item) {
    var helper = window.VetroPicture;
    return settingRow(helper.name(item.id), helper.format(item, item.value), 'picture-item', item.id);
  }

  function adjustPicture(id) {
    var item = pictureItems.find(function (row) { return row.id === id; });
    if (!item) return;
    activePicture = item;
    draftPicture = item.value;
    byId('picture-value-title').textContent = window.VetroPicture.name(id);
    byId('picture-save-status').textContent = '';
    updateDraft();
    openSheet('picture-value');
  }

  function updateDraft(direction) {
    if (pictureBusy || !activePicture) return;
    var field = activePicture;
    if (direction && field.choices) {
      var index = field.choices.findIndex(function (choice) { return choice.value === draftPicture; });
      var next = field.choices[index + direction];
      if (next && !next.currentOnly) draftPicture = next.value;
    } else if (direction) {
      draftPicture = Math.max(field.min, Math.min(field.max, draftPicture + direction));
    }
    byId('picture-draft').textContent = window.VetroPicture.format(field, draftPicture);
  }

  function savePicture() {
    if (pictureBusy || !activePicture) return;
    var item = activePicture;
    if (draftPicture === item.value) { closeSheet(); return; }
    var status = byId('picture-save-status');
    var button = byId('picture-value').querySelector('[data-action=savePicture]');
    pictureBusy = true;
    button.setAttribute('aria-busy', 'true');
    status.textContent = tr('Применяем и проверяем значение…');
    function done() {
      pictureBusy = false;
      button.removeAttribute('aria-busy');
    }
    window.VetroPicture.write(item, draftPicture).then(function (value) {
      done();
      item.value = value;
      closeSheet();
      var row = byId('picture-rows').querySelector('[data-picture-item="' + item.id + '"]');
      var replacement = pictureRow(item);
      row.parentNode.replaceChild(replacement, row);
      replacement.focus();
      byId('picture-status').textContent = tr('Изменение подтверждено телевизором.');
    }).catch(function () {
      done();
      closeSheet();
      loadPictureControls(tr('Телевизор не подтвердил изменение. Показаны текущие значения.'));
    });
  }

  function showNative(key) {
    byId('detail-title').textContent = catalog.nativeTitle(key);
    byId('detail-path').textContent = catalog.nativePath(key);
    openSheet('setting-detail');
  }

  function callShortcut(key) {
    var target = assignments[key] || Object.keys(catalog.shortcuts[key][1])[0];
    if (target === 'wifi' || target === 'bluetooth') {
      openSheet('wireless');
      wireless.show(target);
    } else if (target === 'inputs') {
      openSheet('inputs');
    } else if (target === 'audio') {
      selectedSection = 'sound';
      openSheet('settings-screen');
      byId('settings-audio').querySelector('button').focus();
    } else {
      showNative(target);
    }
  }

  function showShortcutPicker(key) {
    var shortcut = catalog.shortcuts[key];
    var options = byId('shortcut-options');
    options.textContent = '';
    byId('shortcut-title').textContent = tr(shortcut[0]);
    ['default'].concat(Object.keys(shortcut[1])).forEach(function (value) {
      var choice = settingRow(value === 'default' ? tr('По умолчанию') : tr(shortcut[1][value]), '', 'shortcut-value', value);
      choice.dataset.shortcutKey = key;
      choice.setAttribute('aria-pressed', String(value === (assignments[key] || 'default')));
      options.appendChild(choice);
    });
    openSheet('shortcut-picker');
    options.querySelector('[aria-pressed=true]').focus();
  }

  function selectShortcut(key, value) {
    if (value === 'default') delete assignments[key];
    else assignments[key] = value;
    applyPreferences();
    closeSheet();
    rerenderAt('edit-shortcut', key);
  }

  function refreshAudio(change) {
    var state = TV.audio(change);
    var mute = byId('settings-audio').querySelector('[data-audio=mute]');
    byId('volume-level').textContent = state ? String(state.volume) : '—';
    mute.setAttribute('aria-pressed', String(!!state && state.muted));
    mute.textContent = state && state.muted ? tr('Включить звук') : tr('Без звука');
    byId('audio-status').textContent = state
      ? (state.muted ? tr('Звук выключен.') : '')
      : (TV.available ? tr('Прошивка не предоставила доступ к громкости. Используйте пульт.') : tr('Регулировка громкости доступна на телевизоре.'));
    byId('audio-summary').textContent = state
      ? (state.muted ? tr('Без звука') : tr('Громкость {volume}', {volume: state.volume}))
      : tr('Громкость и выход');
  }

  function refreshPanel() {
    refreshAudio();
    refreshMemory();
    TV.wifi(function (name) { byId('wifi-summary').textContent = name || tr('Подключение'); });
  }

  function navigateSettings(key, focused) {
    var tabs = buttonsWithin(byId('settings-tabs'));
    var entries = buttonsWithin(currentSheet()).filter(function (button) { return !button.dataset.tab; });
    var group = focused.dataset.tab ? tabs : entries;
    var audioKeys = buttonsWithin(byId('settings-audio'));
    var audioIndex = audioKeys.indexOf(focused);
    if (audioIndex >= 0 && (key === 37 || key === 39)) {
      var adjacent = audioKeys[audioIndex + (key === 37 ? -1 : 1)];
      if (adjacent) adjacent.focus();
      else if (key === 37) activeTab().focus();
      return;
    }
    if (key === 39 && group === tabs) {
      if (entries.length) entries[0].focus();
    } else if (key === 37 && group === entries) {
      activeTab().focus();
    } else if (key === 38 || key === 40) {
      var next = group.indexOf(focused) + (key === 38 ? -1 : 1);
      if (group[next]) group[next].focus();
    }
  }

  function currentSheet() {
    return frames.length ? frames[frames.length - 1].sheet : null;
  }

  function buttonsWithin(container) {
    return Array.from(container.querySelectorAll('button:not(:disabled)')).filter(function (button) {
      return !!button.getClientRects().length;
    });
  }

  function setOverlay(id) {
    if (id) overlay.dataset.sheet = id;
    else delete overlay.dataset.sheet;
    home.classList.toggle('panel-background', id === 'panel');
    home.classList.toggle('apps-background', id === 'apps' || id === 'search-screen');
  }

  function openSheet(id) {
    var previous = currentSheet();
    var sheet = byId(id);
    frames.push({ sheet: sheet, focus: document.activeElement });
    if (previous) previous.hidden = true;
    home.setAttribute('aria-hidden', 'true');
    home.inert = true;
    overlay.hidden = false;
    sheet.hidden = false;
    setOverlay(id);
    if (id === 'wallpaper-picker') wallpapers.showChoices();
    if (id === 'apps') {
      sheet.querySelector('.apps-scroll').scrollTop = 0;
      refreshInstalledApps();
    }
    if (id === 'settings-screen') {
      renderSettings();
      activeTab().focus();
    } else if (id === 'search-screen') {
      search.start();
    } else {
      buttonsWithin(sheet)[0].focus();
    }
    if (id === 'panel') refreshPanel();
    if (id === 'picture-controls') loadPictureControls();
    if (id === 'inputs' && !inputBusy) {
      renderInputs(true);
      updateInputs();
    }
    if (id === 'memory') refreshMemory();
    if (id === 'usb-picker') wallpapers.showUsb();
  }

  function symbol(name) {
    var icon = document.createElement('i');
    icon.className = 'symbol';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = name;
    return icon;
  }

  function renderConnectionRail() {
    var entries = connections.dock();
    var next = entries.slice(0, 3).map(function (item) {
      return [item.number, item.name, connections.status(item)];
    });
    var signature = JSON.stringify(next);
    var allButton = byId('all-connections');
    var count = entries.length - next.length;
    allButton.querySelector('span').textContent = count > 0 ? tr('Ещё {count}', {count: count}) : tr('Подключения');
    if (signature === connectionSignature) return;
    connectionSignature = signature;
    var list = byId('connection-tiles');
    var focused = document.activeElement && document.activeElement.dataset.railPort;
    list.textContent = '';
    next.forEach(function (item) {
      var button = document.createElement('button');
      var info = connections.find(item[0]);
      var label = document.createElement('span');
      button.type = 'button';
      button.className = 'rail-tile';
      button.dataset.railPort = item[0];
      button.dataset.state = connections.active(info) ? 'active' : 'inactive';
      button.setAttribute('aria-label', item[1] + ', ' + item[2]);
      var isConsole = /playstation|xbox|switch|console|консол|ps[345]/i.test(item[1]);
      button.appendChild(symbol(isConsole ? 'sports_esports' : 'cable'));
      label.textContent = item[1];
      button.appendChild(label);
      list.appendChild(button);
    });
    if (focused && !currentSheet() && !watchingInput) {
      (list.querySelector('[data-rail-port="' + focused + '"]') || allButton).focus();
    }
  }

  function renderInputs(focusFirst) {
    var list = byId('input-list');
    var entries = connections.all();
    var signature = JSON.stringify(entries.map(function (item) {
      return [item.number, item.name, connections.status(item)];
    }));
    var hasChanged = signature !== inputsSignature;
    if (hasChanged) {
      inputsSignature = signature;
      var selected = document.activeElement && document.activeElement.dataset.inputPort;
      list.textContent = '';
      entries.forEach(function (item) {
        var row = settingRow(item.name, 'HDMI ' + item.number + ' · ' + connections.status(item), 'input-port', item.number);
        list.appendChild(row);
      });
      if (selected) {
        (list.querySelector('[data-input-port="' + selected + '"]') || byId('inputs').querySelector('[data-phone]')).focus();
      }
    }
    byId('input-status').textContent = entries.length ? tr('HDMI и трансляция экрана телефона')
      : (!TV.available ? tr('HDMI появится на телевизоре.') : (connections.ready() ? tr('Нет доступных HDMI-входов.') : tr('Телевизор пока не сообщил список входов.')));
    if (focusFirst && entries.length) list.firstElementChild.focus();
  }

  function updateInputs() {
    connections.refresh(function () {
      renderConnectionRail();
      if (currentSheet() === byId('inputs') && !inputBusy && !watchingInput) renderInputs(false);
    });
  }

  function openInputDetail(number, launch) {
    var entry = connections.find(number);
    if (!entry) return;
    if (launch && connections.active(entry) && entry.source) {
      openSheet('inputs');
      showInput(entry.source);
      return;
    }
    selectedConnection = number;
    byId('connection-title').textContent = entry.name;
    byId('connection-name').value = entry.name;
    byId('connection-status').textContent = 'HDMI ' + number + ' · ' + connections.status(entry);
    byId('open-connection').disabled = !entry.connected || !entry.source;
    byId('connection-note').textContent = '';
    openSheet('connection-detail');
  }

  function saveConnection() {
    var box = byId('connection-name');
    var name = box.value.trim();
    if (!name) {
      byId('connection-note').textContent = tr('Введите название подключения.');
      box.focus();
      return;
    }
    connections.remember(selectedConnection, name);
    byId('connection-title').textContent = name;
    byId('connection-note').textContent = tr('Название сохранено.');
    renderConnectionRail();
  }

  function showPhone(kind) {
    var galaxy = kind === 'galaxy';
    byId('phone-title').textContent = galaxy ? 'Samsung Galaxy · Smart View' : 'iPhone · AirPlay 2';
    byId('phone-instructions').textContent = galaxy
      ? tr('Подключите телефон и телевизор к одной сети. На Galaxy откройте быстрые настройки, выберите Smart View и нажмите на имя телевизора.')
      : tr('Подключите iPhone и телевизор к одной сети. На iPhone откройте Пункт управления → Повтор экрана и выберите телевизор. Если появится код, введите его на iPhone.');
    byId('phone-path').textContent = galaxy
      ? tr('Подсказки Samsung: Smart Hub › Подключённые устройства › Руководство по подключению › Смартфон.')
      : tr('Чтобы включить AirPlay: Все настройки › Подключения › Настройки Apple AirPlay.');
    openSheet('phone-help');
  }

  function refreshMemory() {
    var state = TV.memory();
    var meter = byId('memory-meter');
    var small = byId('ram-bar');
    meter.hidden = small.hidden = !state;
    if (!state) {
      byId('ram-summary').textContent = tr('Нет данных');
      byId('memory-status').textContent = tr('Устройство не предоставило данные о системной памяти.');
      return;
    }
    function gib(bytes) { return memoryFormatter.format(bytes / (1024 * 1024 * 1024)); }
    var percent = Math.round(state.used * 100 / state.total);
    byId('ram-summary').textContent = tr('{percent}% занято', {percent: percent});
    byId('memory-status').textContent = tr('Занято {used} из {total} ГиБ. Доступно {available} ГиБ.', {
      used: gib(state.used), total: gib(state.total), available: gib(state.available)
    });
    meter.setAttribute('aria-valuenow', String(percent));
    meter.firstElementChild.style.width = small.firstElementChild.style.width = percent + '%';
  }

  function appCard(label, icon, data, tile) {
    var button = document.createElement('button');
    var text = document.createElement('span');
    button.type = 'button';
    button.className = 'app-card' + (tile ? ' ' + tile.classList[1] : '');
    button.setAttribute('aria-label', label);
    Object.keys(data).forEach(function (name) { button.dataset[name] = data[name]; });
    var art = tile ? tile.querySelector('.tile-art').cloneNode(true) : document.createElement('span');
    art.setAttribute('aria-hidden', 'true');
    if (!tile) {
      art.className = 'tile-art generic-art';
      if (icon) art.appendChild(symbol(icon));
      else {
        var initials = label.trim().split(/\s+/).slice(0, 2).map(function (word) {
          return Array.from(word)[0];
        });
        art.textContent = initials.join('').toUpperCase();
        art.classList.add('app-monogram');
      }
    }
    button.appendChild(art);
    text.className = 'app-name';
    text.textContent = label;
    button.appendChild(text);
    return button;
  }

  function appKey(data) {
    if (data.installedApp) return 'installed:' + data.installedApp;
    if (data.app) return 'preset:' + data.app;
    if (data.open === 'radio') return 'radio';
  }

  function renderRecentApps() {
    var list = byId('recent-apps');
    var focused = list.contains(document.activeElement) ? appKey(document.activeElement.dataset) : null;
    var cards = byId('apps').querySelectorAll('#featured-apps .app-card, #installed-apps .app-card');
    var catalog = Object.create(null);
    Array.from(cards).forEach(function (card) { catalog[appKey(card.dataset)] = card; });
    list.textContent = '';
    recentApps.forEach(function (key) {
      if (typeof key !== 'string' || !catalog[key]) return;
      var card = catalog[key].cloneNode(true);
      list.appendChild(card);
      if (key === focused) card.focus();
    });
    byId('recent-apps-empty').hidden = !!list.children.length;
  }

  function recordApp(data) {
    var key = appKey(data);
    recentApps = [key].concat(recentApps.filter(function (entry) { return entry !== key; })).slice(0, recentAppsLimit);
    try { localStorage.setItem(recentAppsKey, JSON.stringify(recentApps)); } catch (error) {}
    if (currentSheet() === byId('apps')) renderRecentApps();
  }

  function buildFeaturedApps() {
    var grid = byId('featured-apps');
    grid.textContent = '';
    ['YouTube + SponsorBlock', tr('Lo-Fi радио'), 'Horizon', tr('Кинопоиск'), tr('Иви')].forEach(function (label, index) {
      var tile = home.querySelectorAll('.dock .tile')[index];
      grid.appendChild(appCard(label, '', Object.assign({}, tile.dataset), tile));
    });
    grid.appendChild(appCard('Samsung Apps', 'apps', {app: 'store'}));
  }

  function refreshInstalledApps() {
    var current = ++appsRequest;
    var section = byId('installed-apps-section');
    var list = byId('installed-apps');
    section.hidden = true;
    list.textContent = '';
    renderRecentApps();
    TV.installedApps(function (apps) {
      if (current !== appsRequest || currentSheet() !== byId('apps')) return;
      installedCards(apps).forEach(function (card) { list.appendChild(card); });
      section.hidden = !list.children.length;
      renderRecentApps();
    });
  }

  function installedCards(apps) {
    var seen = Object.create(null);
    return apps.filter(function (item) {
      if (seen[item.id]) return false;
      seen[item.id] = true;
      return true;
    }).map(function (item) { return appCard(item.name, '', {installedApp: item.id}); });
  }
  function showInput(source) {
    if (inputBusy || watchingInput) return;
    inputBusy = true;
    byId('input-status').textContent = tr('Открываем HDMI {number}…', {number: source.number});
    TV.showInput(source, function (opened) {
      inputBusy = false;
      if (!opened) {
        var hint = tr('Выберите HDMI через штатный Smart Hub.');
        if (currentSheet() === byId('connection-detail')) byId('connection-note').textContent = hint;
        else byId('input-status').textContent = hint;
        return;
      }
      stopRadio();
      watchingInput = true;
      document.body.classList.add('input-view');
      home.hidden = true;
      overlay.hidden = true;
    });
  }

  function leaveInput() {
    TV.hideInput();
    watchingInput = false;
    document.body.classList.remove('input-view');
    home.hidden = false;
    overlay.hidden = false;
    if (currentSheet() === byId('inputs')) renderInputs(false);
    buttonsWithin(currentSheet())[0].focus();
  }

  function closeSheet() {
    if (!frames.length || inputBusy || pictureBusy) return;
    if (currentSheet() === byId('usb-picker') && wallpapers.goUp()) return;
    var frame = frames.pop();
    if (frame.sheet.id === 'search-screen') search.leave();
    if (frame.sheet.id === 'wireless') wireless.leave();
    if (frame.sheet.id === 'usb-photo') wallpapers.closePhoto();
    if (frame.sheet.id === 'usb-picker') wallpapers.closeUsb();
    frame.sheet.hidden = true;
    var previous = currentSheet();
    if (previous) {
      previous.hidden = false;
      setOverlay(previous.id);
      if (previous.id === 'panel') refreshPanel();
      if (previous.id === 'inputs') renderInputs(false);
      if (previous.id === 'usb-picker') wallpapers.resumeUsb();
      if (previous.id === 'settings-screen' && selectedSection === 'appearance') {
        previous.querySelector('[data-open=wallpaper-picker]').lastElementChild.textContent = wallpapers.name();
      }
    } else {
      setOverlay(null);
      overlay.hidden = true;
      home.removeAttribute('aria-hidden');
      home.inert = false;
    }
    var restore = frame.focus;
    if (!restore.isConnected && restore.dataset.railPort) {
      restore = byId('connection-tiles').querySelector('[data-rail-port="' + restore.dataset.railPort + '"]') || byId('all-connections');
    }
    if (restore.isConnected && !restore.disabled && restore.getClientRects().length) restore.focus();
    else buttonsWithin(previous || home)[0].focus();
    if (previous && previous.id === 'apps') renderRecentApps();
  }

  function message(title, details) {
    byId('message-title').textContent = title;
    byId('message-text').textContent = details;
    openSheet('message');
  }

  function requestLaunch(start, label, details, data) {
    if (launchPending) return;
    if (!TV.available) {
      message(label, tr('В браузере показан интерфейс. Это действие доступно на телевизоре.'));
      return;
    }
    launchPending = true;
    var origin = currentSheet();
    start(function (opened) {
      launchPending = false;
      if (opened && data) recordApp(data);
      if (!opened && currentSheet() === origin) message(label, details);
    });
  }

  function openSearchResult(data) {
    var target = data.searchTarget;
    var webUrl = data.searchWeb || data.searchUrl;
    if (!TV.available) {
      window.open(webUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    if (launchPending) return;
    var origin = currentSheet();
    launchPending = true;
    function finish(opened) {
      launchPending = false;
      if (!opened && currentSheet() === origin) message(tr('Поиск'), tr('Телевизор не смог открыть результаты.'));
    }
    TV.openSearchUrl(data.searchUrl, target, function (opened) {
      if (target === 'youtube' && opened) recordApp({app: 'youtube'});
      if (target === 'youtube' && !opened && currentSheet() === origin) {
        TV.openSearchUrl(webUrl, 'web', finish);
      } else finish(opened);
    });
  }

  function setupStations() {
    var list = byId('radio-stations');
    list.textContent = '';
    stationButtons = Object.keys(stations).map(function (key) {
      var button = document.createElement('button');
      var name = document.createElement('strong');
      var detail = document.createElement('small');
      button.type = 'button';
      button.className = 'card';
      button.dataset.station = key;
      name.textContent = stations[key].name;
      detail.textContent = tr(stations[key].detail);
      button.appendChild(name);
      button.appendChild(detail);
      list.appendChild(button);
      return button;
    });
  }

  function renderRadio(status, values) {
    radioStatus = status;
    radioValues = values;
    byId('radio-status').textContent = tr(status, values);
    byId('radio-stop').disabled = !activeStation;
    stationButtons.forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.dataset.station === activeStation));
    });
  }

  function stopRadio(status) {
    audioAttempt++;
    activeStation = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    renderRadio(status || 'Выберите станцию');
    if (document.activeElement === byId('radio-stop')) stationButtons[0].focus();
  }

  function playRadio(key) {
    if (activeStation === key) { stopRadio(); return; }
    var attempt = ++audioAttempt;
    activeStation = key;
    audio.src = stations[key].url;
    renderRadio('Подключение к станции…');
    audio.play().catch(function () {
      if (attempt === audioAttempt) stopRadio('Поток недоступен. Попробуйте другую станцию.');
    });
  }

  function toggleBlackout() {
    if (blackout.hidden) {
      overlay.hidden = true;
      home.hidden = true;
      blackout.hidden = false;
      blackout.firstElementChild.focus();
    } else {
      blackout.hidden = true;
      home.hidden = false;
      overlay.hidden = false;
      byId('radio').querySelector('[data-action=blackout]').focus();
    }
  }

  function moveOnSheet(direction) {
    var buttons = buttonsWithin(currentSheet());
    var focused = document.activeElement;
    if (buttons.indexOf(focused) < 0) { buttons[0].focus(); return; }
    var from = focused.getBoundingClientRect();
    var horizontal = direction === 37 || direction === 39;
    var sign = direction === 37 || direction === 38 ? -1 : 1;
    var best = null;
    var bestScore = Infinity;
    buttons.forEach(function (button) {
      if (button === focused) return;
      var to = button.getBoundingClientRect();
      var dx = (to.left + to.right - from.left - from.right) / 2;
      var dy = (to.top + to.bottom - from.top - from.bottom) / 2;
      var main = (horizontal ? dx : dy) * sign;
      var cross = Math.abs(horizontal ? dy : dx);
      if (main <= 1 || (horizontal && cross > 20)) return;
      var score = main + cross * 2;
      if (score < bestScore) { bestScore = score; best = button; }
    });
    if (best) best.focus();
  }

  var actions = {
    back: closeSheet,
    stop: function () { stopRadio(); },
    savePicture: savePicture,
    rememberConnection: saveConnection,
    openConnection: function () {
      var entry = connections.find(selectedConnection);
      if (entry && entry.connected && entry.source) showInput(entry.source);
    },
    picture: function () { showVetroControls('picture'); },
    sleep: function () { showVetroControls('sleep'); },
    blackout: toggleBlackout,
    toggleHdmi: function () {
      showHdmi = !showHdmi;
      applyPreferences();
      rerenderAt('action', 'toggleHdmi');
    },
    resetControls: function () {
      assignments = {};
      showHdmi = true;
      applyPreferences();
      rerenderAt('action', 'resetControls');
    },
    settings: function () {
      requestLaunch(TV.settings, tr('Настройки ТВ'), tr('Откройте настройки через меню Samsung.'));
    },
    home: function () {
      requestLaunch(TV.smartHub, 'Samsung Home', tr('Используйте кнопку Home. Если она переназначена, штатный экран можно открыть из меню Vetro.'));
    }
  };

  stage.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button || inputBusy || pictureBusy) return;
    var data = button.dataset;
    if (data.open) {
      if (data.open === 'radio') recordApp(data);
      openSheet(data.open);
    }
    if (data.native) showNative(data.native);
    if (data.railPort) openInputDetail(Number(data.railPort), true);
    if (data.inputPort) openInputDetail(Number(data.inputPort), false);
    if (data.phone) showPhone(data.phone);
    if (data.installedApp) {
      requestLaunch(function (done) { TV.launchId(data.installedApp, done); }, button.getAttribute('aria-label'), tr('Откройте приложение из Smart Hub.'), data);
    }
    if (data.pictureItem) adjustPicture(data.pictureItem);
    if (data.pictureStep) updateDraft(Number(data.pictureStep));
    if (data.tab) {
      if (selectedSection !== data.tab) {
        selectedSection = data.tab;
        renderSettings();
      }
      var firstRow = byId('settings-rows').querySelector('button');
      if (firstRow) firstRow.focus();
    }
    if (data.quick) callShortcut(data.quick);
    if (data.editShortcut) showShortcutPicker(data.editShortcut);
    if (data.language) changeLanguage(data.language);
    if (data.shortcutValue) selectShortcut(data.shortcutKey, data.shortcutValue);
    if (data.audio) refreshAudio(data.audio);
    if (data.action) actions[data.action]();
    if (data.station) playRadio(data.station);
    if (data.app) {
      requestLaunch(function (done) { TV.open(data.app, done); }, button.getAttribute('aria-label') || button.textContent.trim(), tr(appErrors[data.app]), data);
    }
  });

  byId('panel').addEventListener('focusin', function (event) {
    byId('quick-caption').textContent = event.target.classList.contains('quick-tool')
      ? event.target.getAttribute('aria-label') : '';
  });
  var panel = byId('panel-button');
  var searchButton = byId('search-button');
  home.addEventListener('focusin', function (event) {
    if (event.target.classList.contains('tile')) lastTile = event.target;
  });
  document.addEventListener('keydown', function (event) {
    var key = event.keyCode;
    var focused = document.activeElement;
    if (!blackout.hidden) { event.preventDefault(); if (!event.repeat) toggleBlackout(); return; }
    if (currentSheet() === byId('search-screen') && search.onKey(event)) return;
    if (key === 27 || key === 10009) {
      event.preventDefault();
      if (event.repeat) return;
      if (watchingInput) leaveInput();
      else if (currentSheet()) closeSheet();
      else TV.back();
      return;
    }
    if (inputBusy || watchingInput) return;
    if (focused === byId('connection-name')) {
      if (key === 13 || key === 40) {
        event.preventDefault();
        byId('connection-detail').querySelector('[data-action=rememberConnection]').focus();
      }
      if (key !== 9) return;
    }
    if (currentSheet() === byId('connection-detail') && focused.dataset.action === 'rememberConnection' && key === 38) {
      event.preventDefault();
      byId('connection-name').focus();
      return;
    }
    if (key === 13 && focused.tagName === 'BUTTON') {
      event.preventDefault();
      if (!event.repeat) focused.click();
      return;
    }
    if (key === 9) {
      event.preventDefault();
      var buttons = buttonsWithin(currentSheet() || home);
      var step = event.shiftKey ? -1 : 1;
      buttons[(buttons.indexOf(focused) + step + buttons.length) % buttons.length].focus();
      return;
    }
    if (key < 37 || key > 40) return;
    event.preventDefault();
    if (currentSheet() === byId('settings-screen')) { navigateSettings(key, focused); return; }
    if (currentSheet()) { moveOnSheet(key); return; }
    var rail = buttonsWithin(byId('all-connections').parentNode);
    var railIndex = rail.indexOf(focused);
    if (railIndex >= 0) {
      if (key === 39) lastTile.focus();
      else if (key === 38 && railIndex === 0) panel.focus();
      else if (key === 38 && rail[railIndex - 1]) rail[railIndex - 1].focus();
      else if (key === 40 && rail[railIndex + 1]) rail[railIndex + 1].focus();
      return;
    }
    if (focused === panel || focused === searchButton) {
      if (key === 40) lastTile.focus();
      if (key === 37) searchButton.focus();
      if (key === 39) panel.focus();
      return;
    }
    if (key === 38) { panel.focus(); return; }
    var dock = buttonsWithin(home.querySelector('.dock'));
    var index = dock.indexOf(focused);
    if (key === 37 && index === 0) { rail[0].focus(); return; }
    var next = index + (key === 37 ? -1 : 1);
    if ((key === 37 || key === 39) && dock[next]) dock[next].focus();
  });

  audio.addEventListener('playing', function () {
    if (activeStation && !audio.paused) renderRadio('В эфире · {station}', {station: stations[activeStation].name});
  });
  audio.addEventListener('waiting', function () {
    if (activeStation && !audio.paused) renderRadio('Буферизация…');
  });
  audio.addEventListener('error', function () {
    if (activeStation && audio.error) stopRadio('Поток недоступен. Попробуйте другую станцию.');
  });
  audio.addEventListener('ended', function () {
    if (activeStation) stopRadio('Соединение прервано. Выберите станцию снова.');
  });

  try {
    var prefs = JSON.parse(localStorage.getItem('cleartv.control-panel'));
    if (prefs) {
      showHdmi = prefs.showHdmi !== false;
      Object.keys(catalog.shortcuts).forEach(function (key) {
        var value = prefs.shortcuts && prefs.shortcuts[key];
        if (Object.prototype.hasOwnProperty.call(catalog.shortcuts[key][1], value)) assignments[key] = value;
      });
    }
  } catch (error) {}
  byId('hdmi-tile').hidden = !showHdmi;
  setFormatters();
  setupTabs();
  setupStations();
  renderRadio(radioStatus, radioValues);
  buildFeaturedApps();
  renderConnectionRail();
  updateInputs();
  setInterval(function () {
    if (document.hidden) return;
    if (currentSheet() === byId('panel') || currentSheet() === byId('memory')) refreshMemory();
    if (!inputBusy && !watchingInput && TV.available) updateInputs();
  }, 4000);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    wallpapers.refresh();
    tick();
    if (currentSheet() === byId('panel')) refreshPanel();
    if (currentSheet() === byId('wireless')) wireless.resume();
    updateInputs();
    if (currentSheet() === byId('settings-screen') && selectedSection === 'sound') refreshAudio();
  });
  resize();
  tick();
  setInterval(tick, 1000 * 15);
  wallpapers.start();
  lastTile.focus();
}());
