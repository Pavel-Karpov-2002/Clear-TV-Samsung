/* Samsung app discovery and launch adapted from FreeTV's home/tv.js (MIT). */
(function () {
  'use strict';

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

  function smartHub(done) {
    launchIds(['com.samsung.tv.home.media', 'com.samsung.tv.csfs'], done);
  }

  function inputs(done) {
    if (!tizen || !tizen.systeminfo || !tizen.tvwindow) { done([]); return; }
    try {
      tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (sources) {
        done(sources.connected.filter(function (source) { return source.type === 'HDMI'; }));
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

  function wifi(done) {
    if (!tizen || !tizen.systeminfo) { done(null); return; }
    try {
      tizen.systeminfo.getPropertyValue('WIFI_NETWORK', function (network) {
        try {
          done(network.status === 'ON' ? (network.ssid || 'Wi-Fi включён') : 'Wi-Fi выключен');
        } catch (error) { done(null); }
      }, function () { done(null); });
    } catch (error) { done(null); }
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
    available: !!application, open: open, settings: settings, smartHub: smartHub,
    wifi: wifi, audio: audio, inputs: inputs, showInput: showInput, hideInput: hideInput, back: back
  };
}());
