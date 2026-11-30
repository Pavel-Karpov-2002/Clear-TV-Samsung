(function () {
  'use strict';

  function byId(id) { return document.getElementById(id); }

  var stage = byId('stage');
  var home = byId('home');
  var settings = byId('settings');
  var help = byId('app-help');
  var settingsButton = byId('settings-button');
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.tile'));
  var features = Array.prototype.slice.call(document.querySelectorAll('.feature'));
  var lastFeature = features[0];
  var storageKey = 'cleartv.appearance';
  var preferences = { light: true, motion: true };
  var activeSheet = null;
  var previousFocus = null;
  var lastTile = tiles[0];
  var request = 0;
  var storeHint = 'Нажмите «Домой» на пульте и откройте «Приложения» в Smart Hub.';

  try {
    var saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved) {
      preferences.light = saved.light === true;
      preferences.motion = saved.motion !== false;
    }
  } catch (error) {
    // A restriction on local storage should not prevent the home screen from opening.
  }

  function sizeStage() {
    var scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.left = Math.round((window.innerWidth - 1920 * scale) / 2) + 'px';
    stage.style.top = Math.round((window.innerHeight - 1080 * scale) / 2) + 'px';
    stage.style.webkitTransform = 'scale(' + scale + ')';
    stage.style.transform = 'scale(' + scale + ')';
  }

  function renderPreferences() {
    document.body.classList.toggle('light', preferences.light);
    document.body.classList.toggle('no-motion', !preferences.motion);
    byId('theme-value').textContent = preferences.light ? 'Светлое' : 'Тёмное';
    byId('motion-value').textContent = preferences.motion ? 'Включена' : 'Выключена';
  }

  function togglePreference(key) {
    preferences[key] = !preferences[key];
    renderPreferences();
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences));
    } catch (error) {
      byId('settings-status').textContent = 'Оформление сохранится до выхода из приложения.';
    }
  }

  function showSheet(sheet, button) {
    previousFocus = document.activeElement;
    activeSheet = sheet;
    home.setAttribute('aria-hidden', 'true');
    sheet.hidden = false;
    sheet.classList.add('open');
    button.focus();
  }

  function closeSheet() {
    request++;
    activeSheet.hidden = true;
    activeSheet.classList.remove('open');
    activeSheet = null;
    home.removeAttribute('aria-hidden');
    previousFocus.focus();
  }

  function openStore(status) {
    var current = ++request;
    status.textContent = '';
    window.TV.open('store', function (opened) {
      if (current === request && !opened) status.textContent = storeHint;
    });
  }

  function openApp(button) {
    var key = button.getAttribute('data-app');
    var status = byId('status');
    if (key === 'store') {
      openStore(status);
      return;
    }
    var current = ++request;
    status.textContent = '';
    window.TV.open(key, function (opened) {
      if (current !== request || opened) return;
      var browser = key === 'browser';
      var name = button.textContent || button.querySelector('img').alt;
      byId('app-help-title').textContent = browser ? 'Браузер не открылся' : 'Не удалось открыть «' + name + '»';
      byId('app-help-text').textContent = browser
        ? 'Откройте «Интернет» через Smart Hub. Доступность браузера зависит от модели.'
        : 'Если приложение ещё не установлено, найдите его по названию в магазине Samsung.';
      byId('help-status').textContent = '';
      byId('help-store').hidden = browser;
      showSheet(help, byId(browser ? 'help-close' : 'help-store'));
    });
  }

  settingsButton.addEventListener('click', function () {
    request++;
    byId('status').textContent = '';
    byId('settings-status').textContent = '';
    showSheet(settings, byId('theme'));
  });
  byId('theme').addEventListener('click', function () { togglePreference('light'); });
  byId('motion').addEventListener('click', function () { togglePreference('motion'); });
  byId('system-settings').addEventListener('click', function () {
    var current = ++request;
    byId('settings-status').textContent = '';
    window.TV.settings(function (opened) {
      if (current === request && !opened) {
        byId('settings-status').textContent = 'Откройте настройки через меню телевизора.';
      }
    });
  });
  byId('settings-close').addEventListener('click', closeSheet);
  byId('help-close').addEventListener('click', closeSheet);
  byId('help-store').addEventListener('click', function () { openStore(byId('help-status')); });
  tiles.forEach(function (tile) {
    tile.addEventListener('focus', function () { lastTile = tile; });
    tile.addEventListener('click', function () { openApp(tile); });
  });
  features.forEach(function (feature) {
    feature.addEventListener('focus', function () { lastFeature = feature; });
    feature.addEventListener('click', function () { openApp(feature); });
  });

  document.addEventListener('keydown', function (event) {
    var key = event.keyCode;
    var focused = document.activeElement;
    if (key === 10009 || key === 27) {
      event.preventDefault();
      if (activeSheet) closeSheet();
      else window.TV.back();
      return;
    }
    if (key === 13 && focused.tagName === 'BUTTON') {
      event.preventDefault();
      if (!event.repeat) focused.click();
      return;
    }
    if (activeSheet && (key === 9 || (key >= 37 && key <= 40))) {
      event.preventDefault();
      var rows = Array.prototype.slice.call(activeSheet.querySelectorAll('button:not([hidden])'));
      var index = rows.indexOf(focused);
      if (activeSheet === settings && key !== 9) {
        var offset = { 37: -1, 38: -2, 39: 1, 40: 2 }[key];
        var next = index + offset;
        if ((key === 37 && index % 2 === 0) || (key === 39 && index % 2 === 1)) return;
        if (rows[next]) rows[next].focus();
        return;
      }
      if (key === 37 || key === 39) return;
      var step = key === 38 || (key === 9 && event.shiftKey) ? -1 : 1;
      rows[(index + rows.length + step) % rows.length].focus();
      return;
    }
    if (activeSheet || key < 37 || key > 40) return;
    event.preventDefault();
    var row = features.indexOf(focused) === -1 ? tiles : features;
    if (key === 38 && focused !== settingsButton) (row === tiles ? lastFeature : settingsButton).focus();
    if (key === 40 && focused !== lastTile) (focused === settingsButton ? lastFeature : lastTile).focus();
    var position = row.indexOf(focused);
    if (position !== -1 && (key === 37 || key === 39)) {
      var target = position + (key === 37 ? -1 : 1);
      row[Math.max(0, Math.min(target, row.length - 1))].focus();
    }
  });

  window.addEventListener('resize', sizeStage);
  sizeStage();
  renderPreferences();
  lastTile.focus();
}());
