(function () {
  'use strict';

  function byId(id) { return document.getElementById(id); }

  var TV = window.TV;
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
    byId('scene-value').textContent = warm ? 'Тёплый закат' : 'Синие сумерки';
  }

  function toggleScene() {
    warm = !warm;
    renderScene();
    try { localStorage.setItem('cleartv.warm-scene', String(warm)); } catch (error) {}
  }

  function currentSheet() {
    return frames.length ? frames[frames.length - 1].sheet : null;
  }

  function buttonsWithin(container) {
    return Array.from(container.querySelectorAll('button:not(:disabled)')).filter(function (button) {
      return !!button.getClientRects().length;
    });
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
    buttonsWithin(sheet)[0].focus();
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
    if (previous) previous.hidden = false;
    else {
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
    byId('panel-radio').textContent = activeStation ? stations[activeStation].name : 'Музыка и фон';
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
    scene: toggleScene,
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
    if (data.action) actions[data.action]();
    if (data.station) playRadio(data.station);
    if (data.app) {
      requestLaunch(function (done) { TV.open(data.app, done); }, button.getAttribute('aria-label') || button.textContent.trim(), appErrors[data.app]);
    }
  });

  var dock = Array.from(home.querySelectorAll('.tile'));
  var panel = byId('panel-button');
  home.addEventListener('focusin', function (event) {
    if (dock.indexOf(event.target) !== -1) lastTile = event.target;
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
    if (currentSheet()) { moveOnSheet(key); return; }
    if (key === 38) { panel.focus(); return; }
    if (focused === panel) { if (key === 40) lastTile.focus(); return; }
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
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });
  resize();
  tick();
  setInterval(tick, 1000 * 15);
  renderScene();
  lastTile.focus();
}());
