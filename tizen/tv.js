/* Samsung app discovery and launch adapted from FreeTV's home/tv.js (MIT). */
(function () {
  'use strict';
  var tr = window.ClearLanguage.translate;

  var tizen = window.tizen;
  var application = tizen && tizen.application;
  var apps = {
    youtube: {
      ids: ['xvvl3S1TT1.TizenTubeStandalone'],
      label: /^tizen\s*(tube)/i
    },
    kinopoisk: { ids: ['LuOVXzgX7A.kpTizen'], label: /^(кинопоиск|kinopoisk)\b|^кинопоиск/i },
    ivi: { ids: ['FD7JrMU4L1.ivi'], label: /^(иви|ivi)(\s|:|$)/i },
    browser: { ids: ['org.horizon.tvbrowser'], label: /^(horizon|горизонт)$/i },
    store: { ids: ['com.samsung.tv.store', 'org.volt.apps'] }
  };

  function launchIds(ids, done) {
    var index = 0;
    function next() {
      if (!application || index === ids.length) { done(false); return; }
      try { application.launch(ids[index++], function () { done(true); }, next); }
      catch (error) { next(); }
    }
    next();
  }

  function open(key, done) {
    var app = apps[key];
    if (!application || !app) { done(false); return; }
    function launch(list) {
      var ids = app.ids.slice();
      list.forEach(function (installed) {
        if (installed.id && installed.show !== false && app.label.test((installed.name || '').trim())) {
          if (ids.indexOf(installed.id) < 0) ids.push(installed.id);
        }
      });
      launchIds(ids, done);
    }
    if (!app.label) { launchIds(app.ids, done); return; }
    try { application.getAppsInfo(launch, function () { launch([]); }); }
    catch (error) { launch([]); }
  }

  function settings(done) {
    if (!application) { done(false); return; }
    function fallback() { launchIds(['org.tizen.menu'], done); }
    try {
      var control = new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/setting');
      application.launchAppControl(control, null, function () { done(true); }, fallback);
    } catch (error) { fallback(); }
  }

  function wifiSettings(done) {
    if (!application) { done(false); return; }
    function fallback() { settings(done); }
    try {
      var control = new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/setting/wifi');
      application.launchAppControl(control, null, function () { done(true); }, fallback);
    } catch (error) { fallback(); }
  }

  function smartHub(done) {
    launchIds(['com.samsung.tv.home.media', 'com.samsung.tv.csfs'], done);
  }

  function openSearchUrl(url, target, done) {
    if (!application) { done(false); return; }
    try {
      var control = new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/view', url);
      application.launchAppControl(control, target === 'youtube' ? apps.youtube.ids[0] : null,
        function () { done(true); }, function () { done(false); });
    } catch (error) { done(false); }
  }

  function inputs(done) {
    var system = tizen && tizen.systeminfo;
    if (!system) { done(null); return; }
    try {
      system.getPropertyValue('VIDEOSOURCE', function (sources) {
        try {
          var current = null;
          try { current = tizen.tvwindow.getSource(); } catch (error) {}
          function map(list, connected) {
            return (list || []).filter(function (source) {
              return source && source.type === 'HDMI' && Number.isInteger(source.number);
            }).map(function (source) {
              var signal = current && current.type === 'HDMI' && current.number === source.number
                ? current.signal : source.signal;
              return {
                number: source.number,
                name: typeof source.name === 'string' ? source.name.trim() : '',
                connected: connected,
                signal: typeof signal === 'boolean' ? signal : null,
                source: source
              };
            });
          }
          done(map(sources.connected, true).concat(map(sources.disconnected, false)));
        } catch (error) { done(null); }
      }, function () { done(null); });
    } catch (error) { done(null); }
  }

  function memory() {
    var system = tizen && tizen.systeminfo;
    if (!system) return null;
    try {
      var total = system.getTotalMemory();
      var available = system.getAvailableMemory();
      if (!Number.isFinite(total) || !Number.isFinite(available) || total <= 0 || available < 0 || available > total) return null;
      return {total: total, available: available, used: total - available};
    } catch (error) { return null; }
  }

  function installedApps(done) {
    if (!application) { done([]); return; }
    var own = '';
    try { own = application.getCurrentApplication().appInfo.id; } catch (error) {}
    try {
      application.getAppsInfo(function (items) {
        done(items.filter(function (item) {
          if (!item.id || item.id === own || item.id === 'ClearTVSam.ClearTV' || item.show !== true || !item.name) return false;
          return !Object.keys(apps).some(function (key) {
            var preset = apps[key];
            return preset.ids.indexOf(item.id) >= 0 || (preset.label && preset.label.test(item.name.trim()));
          });
        }).sort(function (a, b) { return a.name.localeCompare(b.name, 'ru'); }));
      }, function () { done([]); });
    } catch (error) { done([]); }
  }
  function showInput(source, done) {
    function fail() { done(false); }
    function show() {
      try {
        tizen.tvwindow.show(function () { done(true); }, fail, ['0%', '0%', '100%', '100%'], 'MAIN', 'BEHIND');
      } catch (error) { fail(); }
    }
    try { tizen.tvwindow.setSource(source, show, fail, 'MAIN'); }
    catch (error) { fail(); }
  }

  function hideInput() {
    try { tizen.tvwindow.hide(function () {}, function () {}, 'MAIN'); } catch (error) {}
  }

  function wifiState(done) {
    if (!tizen || !tizen.systeminfo) { done(null); return; }
    try {
      tizen.systeminfo.getPropertyValue('WIFI_NETWORK', function (network) {
        try {
          if (network.status !== 'ON' && network.status !== 'OFF') { done(null); return; }
          var signal = network.signalStrength;
          done({
            enabled: network.status === 'ON',
            ssid: network.status === 'ON' && typeof network.ssid === 'string' ? network.ssid : '',
            signal: Number.isFinite(signal) && signal >= 0 && signal <= 1 ? Math.round(signal * 100) : null
          });
        } catch (error) { done(null); }
      }, function () { done(null); });
    } catch (error) { done(null); }
  }

  function wifi(done) {
    wifiState(function (state) {
      done(state ? (state.enabled ? (state.ssid || tr('Wi-Fi включён')) : tr('Wi-Fi выключен')) : null);
    });
  }

  function systemLanguage(done) {
    var system = tizen && tizen.systeminfo;
    function fallback() { done(navigator.language || 'en'); }
    if (!system) { fallback(); return; }
    try {
      system.getPropertyValue('LOCALE', function (locale) {
        if (locale && typeof locale.language === 'string' && locale.language) done(locale.language);
        else fallback();
      }, fallback);
    } catch (error) { fallback(); }
  }

  function audio(change) {
    var control = tizen && tizen.tvaudiocontrol;
    if (!control) return null;
    try {
      var volume = control.getVolume();
      var muted = control.isMute();
      if (change === 'mute') control.setMute(!muted);
      if (change === 'up' || change === 'down') {
        control.setVolume(Math.max(0, Math.min(100, volume + (change === 'up' ? 1 : -1))));
      }
      return { volume: control.getVolume(), muted: control.isMute() };
    } catch (error) { return null; }
  }

  function back() {
    if (!application) return;
    try { application.getCurrentApplication().exit(); } catch (error) {}
  }

  window.TV = {
    available: !!application, open: open, settings: settings, smartHub: smartHub, openSearchUrl: openSearchUrl,
    wifi: wifi, wifiState: wifiState, wifiSettings: wifiSettings, systemLanguage: systemLanguage, audio: audio, memory: memory,
    inputs: inputs, installedApps: installedApps, launchId: function (id, done) { launchIds([id], done); },
    showInput: showInput, hideInput: hideInput, back: back
  };
}());
