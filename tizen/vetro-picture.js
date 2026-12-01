(function () {
  'use strict';

  var endpoint = 'http://127.0.0.1:8099/clear-tv/picture';
  var fields = {
    pictureMode: { name: 'Режим изображения' },
    sleepTimer: { name: 'Таймер сна' },
    backlight: { name: 'Яркость подсветки' },
    contrast: { name: 'Контрастность' },
    sharpness: { name: 'Чёткость' },
    color: { name: 'Цвет' },
    localDimming: { name: 'Локальное затемнение' },
    filmmakerAuto: { name: 'Авторежим Filmmaker', options: ['Выкл.', 'Вкл.'] },
    blurReduction: { name: 'Уменьшение размытия' },
    judderReduction: { name: 'Уменьшение дрожания' },
    ledClearMotion: { name: 'Чёткое изображение LED', options: ['Выкл.', 'Вкл.', 'Авто'] },
    hdmiBlackLevel: { name: 'Уровень чёрного HDMI', options: ['Нормальный', 'Низкий', 'Авто'] }
  };

  function known(id) { return Object.prototype.hasOwnProperty.call(fields, id); }

  function request(body) {
    var abort = new AbortController();
    var timeout = setTimeout(function () { abort.abort(); }, 26000);
    var options = {signal: abort.signal, credentials: 'omit', cache: 'no-store', redirect: 'error'};
    if (body) {
      options.method = 'POST';
      options.headers = {'Content-Type': 'application/json'};
      options.body = JSON.stringify(body);
    }
    return fetch(endpoint, options).then(function (response) {
      if (!response.ok) throw new Error('Vetro settings unavailable');
      return response.json();
    }).finally(function () { clearTimeout(timeout); });
  }

  function valid(item) {
    if (!item || !known(item.id) || !Number.isInteger(item.value)) return false;
    if (item.id === 'pictureMode' || item.id === 'sleepTimer') {
      return Array.isArray(item.choices) && item.choices.length <= 24
        && item.choices.every(function (choice) { return Number.isInteger(choice.value) && typeof choice.label === 'string'; })
        && item.choices.some(function (choice) { return choice.value === item.value; });
    }
    return Number.isInteger(item.min) && Number.isInteger(item.max)
      && item.min >= 0 && item.min <= item.value && item.value <= item.max && item.max <= 100;
  }

  function read() {
    return request().then(function (data) {
      if (!Array.isArray(data.items)) throw new Error('Unexpected Vetro response');
      return data.items.filter(valid);
    });
  }

  function write(item, value) {
    if (!valid(item) || !Number.isInteger(value)) return Promise.reject(new Error('Invalid setting'));
    var allowed = item.choices
      ? item.choices.some(function (choice) { return choice.value === value && !choice.currentOnly; })
      : value >= item.min && value <= item.max;
    if (!allowed) {
      return Promise.reject(new Error('Invalid setting'));
    }
    return request({id: item.id, expected: item.value, value: value}).then(function (data) {
      if (data.verified !== true || data.id !== item.id || data.value !== value) {
        throw new Error('TV readback was not verified');
      }
      return data.value;
    });
  }

  function format(item, value) {
    var tr = window.ClearLanguage.translate;
    if (item.choices) {
      var label = item.choices.find(function (choice) { return choice.value === value; }).label;
      var minutes = /^(\d+) мин$/.exec(label);
      return minutes ? tr('{minutes} мин', {minutes: minutes[1]}) : tr(label);
    }
    var options = fields[item.id].options;
    return options && options[value] ? tr(options[value]) : String(value);
  }

  window.VetroPicture = {
    read: read, write: write, format: format,
    name: function (id) { return window.ClearLanguage.translate(fields[id].name); }
  };
}());
