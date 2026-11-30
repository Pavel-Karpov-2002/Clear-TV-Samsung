/* Samsung app discovery, launch and settings, adapted from FreeTV's home/tv.js (MIT). */
(function () {
  'use strict';

  var tizen = window.tizen;
  var application = tizen && tizen.application;
  var sources = {
    youtube: { ids: ['9Ur5IzDKqV.TizenYouTube', '111299001912'], label: /^youtube$/i },
    kinopoisk: {
      ids: ['LuOVXzgX7A.kpTizen'],
      label: /^(кинопоиск|kinopoisk)([ .-]*(hd|онлайн-кинотеатр)|:\s*кино и сериалы)?$/i
    },
    ivi: { ids: ['FD7JrMU4L1.ivi'], label: /^(иви|ivi)([ .-]*(ru|онлайн-кинотеатр))?$/i },
    browser: { ids: ['org.apps2samsung.overscan', 'org.tizen.browser'] },
    store: { ids: ['org.volt.apps', 'com.samsung.tv.store'] }
  };

  function launchIds(ids, done) {
    var index = 0;
    function next() {
      if (!application || index === ids.length) {
        done(false);
        return;
      }
      var id = ids[index++];
      try {
        application.launch(id, function () { done(true); }, next);
      } catch (error) {
        next();
      }
    }
    next();
  }

  function open(key, done) {
    var source = sources[key];
    if (!application || !source) {
      done(false);
      return;
    }
    function launch(list) {
      var ids = [];
      list.forEach(function (app) {
        if (!app.id || app.show === false) return;
        if (source.ids.indexOf(app.id) !== -1 || (source.label && source.label.test((app.name || '').trim()))) {
          if (ids.indexOf(app.id) === -1) ids.push(app.id);
        }
      });
      launchIds(ids.concat(source.ids.filter(function (id) { return ids.indexOf(id) === -1; })), done);
    }
    if (!source.label) {
      launchIds(source.ids, done);
      return;
    }
    try {
      application.getAppsInfo(launch, function () { launch([]); });
    } catch (error) {
      launch([]);
    }
  }

  function settings(done) {
    if (!application) {
      done(false);
      return;
    }
    function menu() { launchIds(['org.tizen.menu'], done); }
    try {
      var control = new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/setting');
      application.launchAppControl(control, null, function () { done(true); }, menu);
    } catch (error) {
      menu();
    }
  }

  function back() {
    if (!application) return;
    try {
      application.getCurrentApplication().exit();
    } catch (error) {
      // Samsung's Home button is still available.
    }
  }

  window.TV = { available: !!application, open: open, settings: settings, back: back };
}());
