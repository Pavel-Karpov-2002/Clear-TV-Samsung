(function () {
  'use strict';
  var display = document.getElementById('clear-tv-ram');
  var system = window.tizen && window.tizen.systeminfo;
  if (!display || !system || !system.getTotalMemory || !system.getAvailableMemory) return;

  function format(bytes) {
    return (bytes / 1073741824).toFixed(2).replace('.', ',');
  }

  function refresh() {
    if (document.hidden) return;
    try {
      var total = system.getTotalMemory();
      var available = system.getAvailableMemory();
      if (!isFinite(total) || !isFinite(available) || total <= 0 || available < 0 || available > total) return;
      display.textContent = 'ОЗУ: ' + format(total - available) + ' / ' + format(total) + ' ГиБ';
      display.hidden = false;
    } catch (error) {
      display.hidden = true;
    }
  }

  refresh();
  document.addEventListener('visibilitychange', refresh);
  setInterval(refresh, 10000);
}());
