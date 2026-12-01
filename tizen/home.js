(function () {
  'use strict';

  function byId(id) { return document.getElementById(id); }

  var TV = window.TV;
  var catalog = window.SettingsCatalog;
  var assignments = {};
  var showHdmi = true;
  var selectedSection = 'control';
  var stage = byId('stage');
  var home = byId('home');
  var overlay = byId('overlay');
  var blackout = byId('blackout');
  var audio = byId('audio');
  var stationButtons = Array.from(byId('radio').querySelectorAll('[data-station]'));
  var frames = [];
  var lastTile = byId('first-tile');
  var activeStation = null;
  var audioAttempt = 0;
  var inputBusy = false;
  var watchingInput = false;
  var launchPending = false;
  var warm = false;
  var dateFormatter = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', month: 'long', day: 'numeric' });
  var clockFormatter = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' });
  var stations = {
    lofi: { name: 'Lofi Chillhop Beats', url: 'https://play.streamafrica.net/lofiradio' },
    piano: { name: 'Peaceful Piano', url: 'https://stream.zeno.fm/0r0xa792kwzuv' }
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

  function renderScene() {
    document.body.classList.toggle('warm', warm);
  }

  function toggleScene() {
    warm = !warm;
    renderScene();
    try { localStorage.setItem('cleartv.warm-scene', String(warm)); } catch (error) {}
  }


  function setupTabs() {
    var tabs = byId('settings-tabs');
    Object.keys(catalog.groups).forEach(function (key) {
      var tab = settingRow(catalog.groups[key][0], '', 'tab', key);
      var icon = document.createElement('i');
      tab.className = 'settings-tab';
      icon.className = 'symbol';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = catalog.groups[key][1];
      tab.insertBefore(icon, tab.firstChild);
      tabs.appendChild(tab);
    });
    tabs.addEventListener('focusin', function (event) {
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
    byId('settings-title').textContent = catalog.groups[selectedSection][0];
    byId('settings-audio').hidden = selectedSection !== 'sound';

    function group(label) { settingsText(rows, 'h3', 'settings-group', label); }
    function row(label, value, attribute, key) { rows.appendChild(settingRow(label, value, attribute, key)); }
    function hdmiRow() { row('Показывать плитку HDMI', showHdmi ? 'Включено' : 'Выключено', 'action', 'toggleHdmi'); }

    if (selectedSection === 'control') {
      group('Действия быстрых кнопок');
      Object.keys(catalog.shortcuts).forEach(function (key) {
        var shortcut = catalog.shortcuts[key];
        row(shortcut[0], assignments[key] ? shortcut[1][assignments[key]] : 'По умолчанию', 'edit-shortcut', key);
      });
      group('Нижняя панель');
      hdmiRow();
      group('Сброс');
      row('Вернуть стандартные действия', '', 'action', 'resetControls');
      settingsText(rows, 'p', 'settings-tip', 'Выберите, какое действие откроет каждая кнопка панели управления.');
    } else if (selectedSection === 'appearance') {
      group('Главный экран');
      row('Пейзаж', warm ? 'Тёплый закат' : 'Синие сумерки', 'action', 'scene');
      hdmiRow();
    } else {
      group('Настройки Samsung');
      catalog.sections[selectedSection].forEach(function (key) {
        row(catalog.nativeTitle(key), 'В меню Samsung  ›', 'native', key);
      });
      if (selectedSection === 'general') row('DNS-фильтр', 'Сведения', 'open', 'privacy');
    }
    if (selectedSection === 'sound') refreshAudio();
  }

  function rerenderAt(attribute, value) {
    renderSettings();
    byId('settings-rows').querySelector('[data-' + attribute + '="' + value + '"]').focus();
  }

  function showNative(key) {
    byId('detail-title').textContent = catalog.nativeTitle(key);
    byId('detail-path').textContent = catalog.nativePath(key);
    openSheet('setting-detail');
  }

  function callShortcut(key) {
    var target = assignments[key] || Object.keys(catalog.shortcuts[key][1])[0];
    if (target === 'inputs') {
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
    byId('shortcut-title').textContent = shortcut[0];
    ['default'].concat(Object.keys(shortcut[1])).forEach(function (value) {
      var choice = settingRow(value === 'default' ? 'По умолчанию' : shortcut[1][value], '', 'shortcut-value', value);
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
    mute.textContent = state && state.muted ? 'Включить звук' : 'Без звука';
    byId('audio-status').textContent = state
      ? (state.muted ? 'Звук выключен.' : '')
      : (TV.available ? 'Прошивка не предоставила доступ к громкости. Используйте пульт.' : 'Регулировка громкости доступна на телевизоре.');
    byId('audio-summary').textContent = state
      ? (state.muted ? 'Без звука' : 'Громкость ' + state.volume)
      : 'Громкость и выход';
  }

  function refreshPanel() {
    refreshAudio();
    TV.wifi(function (name) { byId('wifi-summary').textContent = name || 'Подключение'; });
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
    if (id === 'settings-screen') {
      renderSettings();
      activeTab().focus();
    } else {
      buttonsWithin(sheet)[0].focus();
    }
    if (id === 'panel') refreshPanel();
    if (id === 'inputs') refreshInputs(sheet);
  }

  function refreshInputs(sheet) {
    var status = byId('input-status');
    var list = byId('input-list');
    list.textContent = '';
    status.textContent = 'Поиск подключённых входов…';
    TV.inputs(function (sources) {
      if (currentSheet() !== sheet) return;
      var hint = !TV.available ? 'Входы доступны в приложении на телевизоре.' : 'Подключите устройство или выберите вход через Smart Hub.';
      status.textContent = sources.length ? 'Выберите вход' : hint;
      sources.forEach(function (source) {
        var button = document.createElement('button');
        button.type = 'button';
        button.className = 'card';
        button.textContent = 'HDMI ' + source.number;
        button.addEventListener('click', function () { showInput(source); });
        list.appendChild(button);
      });
      if (sources.length) list.firstElementChild.focus();
    });
  }

  function showInput(source) {
    if (inputBusy || watchingInput) return;
    inputBusy = true;
    byId('input-status').textContent = 'Открываем HDMI ' + source.number + '…';
    TV.showInput(source, function (opened) {
      inputBusy = false;
      if (!opened) {
        byId('input-status').textContent = 'Выберите HDMI через штатный Smart Hub.';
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
    byId('input-status').textContent = 'Выберите вход';
    buttonsWithin(currentSheet())[0].focus();
  }

  function closeSheet() {
    if (!frames.length || inputBusy) return;
    var frame = frames.pop();
    frame.sheet.hidden = true;
    var previous = currentSheet();
    if (previous) {
      previous.hidden = false;
      setOverlay(previous.id);
      if (previous.id === 'panel') refreshPanel();
    } else {
      setOverlay(null);
      overlay.hidden = true;
      home.removeAttribute('aria-hidden');
      home.inert = false;
    }
    if (!frame.focus.disabled) frame.focus.focus();
    else buttonsWithin(previous || home)[0].focus();
  }

  function message(title, details) {
    byId('message-title').textContent = title;
    byId('message-text').textContent = details;
    openSheet('message');
  }

  function requestLaunch(start, label, details) {
    if (launchPending) return;
    if (!TV.available) {
      message(label, 'В браузере показан интерфейс. Это действие доступно на телевизоре.');
      return;
    }
    launchPending = true;
    var origin = currentSheet();
    start(function (opened) {
      launchPending = false;
      if (!opened && currentSheet() === origin) message(label, details);
    });
  }

  function renderRadio(status) {
    byId('radio-status').textContent = status;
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
    blackout: toggleBlackout,
    scene: function () { toggleScene(); rerenderAt('action', 'scene'); },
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
      requestLaunch(TV.settings, 'Настройки ТВ', 'Откройте настройки через меню Samsung.');
    },
    home: function () {
      requestLaunch(TV.smartHub, 'Samsung Home', 'Используйте кнопку Home. Если она переназначена, штатный экран можно открыть из меню Vetro.');
    }
  };

  stage.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button || inputBusy) return;
    var data = button.dataset;
    if (data.open) openSheet(data.open);
    if (data.native) showNative(data.native);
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
    if (data.shortcutValue) selectShortcut(data.shortcutKey, data.shortcutValue);
    if (data.audio) refreshAudio(data.audio);
    if (data.action) actions[data.action]();
    if (data.station) playRadio(data.station);
    if (data.app) {
      requestLaunch(function (done) { TV.open(data.app, done); }, button.getAttribute('aria-label') || button.textContent.trim(), appErrors[data.app]);
    }
  });

  byId('panel').addEventListener('focusin', function (event) {
    byId('quick-caption').textContent = event.target.classList.contains('quick-tool')
      ? event.target.getAttribute('aria-label') : '';
  });
  var panel = byId('panel-button');
  home.addEventListener('focusin', function (event) {
    if (event.target.classList.contains('tile')) lastTile = event.target;
  });
  document.addEventListener('keydown', function (event) {
    var key = event.keyCode;
    var focused = document.activeElement;
    if (!blackout.hidden) { event.preventDefault(); if (!event.repeat) toggleBlackout(); return; }
    if (key === 27 || key === 10009) {
      event.preventDefault();
      if (event.repeat) return;
      if (watchingInput) leaveInput();
      else if (currentSheet()) closeSheet();
      else TV.back();
      return;
    }
    if (inputBusy || watchingInput) return;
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
    if (key === 38) { panel.focus(); return; }
    if (focused === panel) { if (key === 40) lastTile.focus(); return; }
    var dock = buttonsWithin(home.querySelector('.dock'));
    var index = dock.indexOf(focused);
    var next = index + (key === 37 ? -1 : 1);
    if ((key === 37 || key === 39) && dock[next]) dock[next].focus();
  });

  audio.addEventListener('playing', function () {
    if (activeStation && !audio.paused) renderRadio('В эфире · ' + stations[activeStation].name);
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

  try { warm = localStorage.getItem('cleartv.warm-scene') === 'true'; } catch (error) {}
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
  setupTabs();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    tick();
    if (currentSheet() === byId('panel')) refreshPanel();
    if (currentSheet() === byId('settings-screen') && selectedSection === 'sound') refreshAudio();
  });
  resize();
  tick();
  setInterval(tick, 1000 * 15);
  renderScene();
  lastTile.focus();
}());
