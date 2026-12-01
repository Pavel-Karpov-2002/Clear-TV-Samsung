(function () {
  'use strict';
  var tr = window.ClearLanguage.translate;

  var storageKey = 'cleartv.hdmi-connections';

  function create(tv) {
    var saved = {};
    var live = [];
    var reading = false;
    var ready = false;
    try {
      var data = JSON.parse(localStorage.getItem(storageKey));
      Object.keys(data || {}).forEach(function (number) {
        if (/^\d+$/.test(number) && typeof data[number] === 'string') saved[number] = data[number].slice(0, 28);
      });
    } catch (error) {}

    function remember(number, name) {
      saved[number] = name.slice(0, 28);
      try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch (error) {}
    }

    function label(number, value) {
      return value || 'HDMI ' + number;
    }

    function refresh(done) {
      if (reading) return;
      reading = true;
      tv.inputs(function (sources) {
        reading = false;
        if (sources) {
          ready = true;
          live = sources;
          var dirty = false;
          sources.forEach(function (item) {
            if (item.connected && !Object.prototype.hasOwnProperty.call(saved, item.number)) {
              saved[item.number] = item.name.slice(0, 28);
              dirty = true;
            }
          });
          if (dirty) {
            try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch (error) {}
          }
        }
        done();
      });
    }

    function all() {
      var entries = {};
      Object.keys(saved).forEach(function (number) {
        entries[number] = {number: Number(number), name: label(number, saved[number]), saved: true};
      });
      live.forEach(function (source) {
        var recorded = Object.prototype.hasOwnProperty.call(saved, source.number);
        entries[source.number] = {
          number: source.number,
          name: label(source.number, saved[source.number] || source.name),
          saved: recorded,
          connected: source.connected,
          signal: source.signal,
          source: source.source
        };
      });
      return Object.keys(entries).map(function (number) { return entries[number]; }).sort(function (a, b) {
        return a.number - b.number;
      });
    }

    function active(item) { return item.connected === true && item.signal !== false; }

    function status(item) {
      if (active(item)) return item.signal ? tr('Есть сигнал') : tr('Подключено');
      if (item.connected || item.connected === false) return item.connected ? tr('Нет сигнала') : tr('Не подключено');
      return tr('Сохранено');
    }

    function dock() {
      return all().filter(function (item) { return item.saved || item.connected; }).sort(function (a, b) {
        return Number(active(b)) - Number(active(a)) || a.number - b.number;
      });
    }

    return {
      all: all, dock: dock, remember: remember, refresh: refresh, active: active, status: status,
      ready: function () { return ready; },
      find: function (number) { return all().find(function (entry) { return entry.number === number; }); }
    };
  }

  window.HdmiConnections = {create: create};
}());
