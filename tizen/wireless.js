/* Tizen controls Wi-Fi settings and Bluetooth pairing prompts. */
(function () {
  'use strict';

  var tr = window.ClearLanguage.translate;

  function adapter(name) {
    try { return window.tizen.bluetooth[name](); }
    catch (error) { return null; }
  }

  function create(options) {
    var byId = function (id) { return document.getElementById(id); };
    var title = byId('wireless-title');
    var status = byId('wireless-status');
    var path = byId('wireless-path');
    var current = byId('wireless-current');
    var list = byId('wireless-devices');
    var refresh = byId('wireless-refresh');
    var system = byId('wireless-system');
    var kind;
    var classic;
    var lowEnergy;
    var devices = new Map();
    var scanning;
    var pairing;
    var wifiRequest = 0;
    var scanVersion = 0;

    function setStatus(message) { status.textContent = tr(message); }

    function wifi() {
      var request = ++wifiRequest;
      window.TV.wifiState(function (state) {
        if (kind !== 'wifi' || request !== wifiRequest) return;
        var ssid = state && state.ssid;
        setStatus(ssid ? 'Текущая сеть' : (state && !state.enabled ? 'Wi-Fi выключен' : 'Нет данных о текущей сети.'));
        current.hidden = !ssid;
        current.textContent = ssid ? ssid + (state.signal === null ? '' : ' · ' + tr('Сигнал {percent}%', {percent: state.signal})) : '';
      });
    }

    function upsert(device, transport) {
      if (!device || typeof device.address !== 'string' || !device.address) return;
      var key = device.address.toUpperCase();
      var entry = devices.get(key);
      if (!entry) {
        var row = options.row('', ' ', 'wireless-device', key);
        entry = {row: row};
        devices.set(key, entry);
        list.appendChild(row);
      }
      entry[transport] = device;
      if (device.name) entry.name = device.name;
      updateRow(entry);
      list.hidden = false;
    }

    function updateRow(entry) {
      var connected = entry.classic && entry.classic.isConnected === true;
      if (entry.le) {
        try { connected = connected || entry.le.isConnected(); } catch (error) {}
      }
      entry.connected = connected;
      var bonded = entry.classic && entry.classic.isBonded === true;
      entry.row.firstElementChild.textContent = entry.name || entry.row.dataset.wirelessDevice;
      entry.row.lastElementChild.textContent = tr(entry === pairing ? 'Ожидание…' : connected ? 'Подключено' :
        bonded ? 'Сопряжено' : entry.classic ? 'Сопрячь' : 'Подключить');
    }

    function stopScan(after) {
      var scan = scanning;
      scanning = null;
      if (!scan) { if (after) after(); return; }
      clearTimeout(scan.timeout);
      if (scan.le) {
        try { lowEnergy.stopScan(); } catch (error) {}
      }
      if (!scan.classic) { if (after) after(); return; }
      try {
        if (after) classic.stopDiscovery(after, after);
        else classic.stopDiscovery();
      } catch (error) { if (after) after(); }
    }

    function scanBluetooth() {
      if (scanning || pairing) return;
      devices.clear();
      list.textContent = '';
      list.hidden = true;
      classic = adapter('getDefaultAdapter');
      lowEnergy = adapter('getLEAdapter');
      var classicReady = classic && classic.powered !== false && typeof classic.discoverDevices === 'function';
      var leReady = lowEnergy && typeof lowEnergy.startScan === 'function';
      if (!classicReady && !leReady) {
        setStatus(classic && classic.powered === false ? 'Bluetooth выключен' : 'Телевизор не предоставил доступ к Bluetooth.');
        return;
      }
      setStatus('Поиск устройств…');
      var scan = {classic: !!classicReady, le: !!leReady, ok: false};
      var version = ++scanVersion;
      scanning = scan;

      function finish() {
        if (scanning !== scan) return;
        var found = devices.size > 0;
        var ok = scan.ok || scan.le;
        stopScan();
        setStatus(found ? 'Устройства Bluetooth' : ok ? 'Устройства не найдены.' : 'Не удалось запустить поиск Bluetooth.');
      }

      function classicDone(ok, found) {
        if (scanning !== scan || !scan.classic) return;
        if (Array.isArray(found)) found.forEach(function (device) { upsert(device, 'classic'); });
        scan.classic = false;
        scan.ok = scan.ok || ok;
        if (!scan.le) finish();
      }

      scan.timeout = setTimeout(finish, 12000);
      if (classicReady) {
        try {
          classic.getKnownDevices(function (known) {
            if (kind !== 'bluetooth' || version !== scanVersion || !Array.isArray(known)) return;
            known.filter(function (device) { return device && (device.isBonded || device.isConnected); })
              .forEach(function (device) { upsert(device, 'classic'); });
            if (!scanning && !pairing && devices.size) setStatus('Устройства Bluetooth');
          }, function () {});
        } catch (error) {}
        try {
          classic.discoverDevices({
            ondevicefound: function (device) { if (scanning === scan) upsert(device, 'classic'); },
            ondiscoveryfinished: function (found) { classicDone(true, found); }
          }, function () { classicDone(false); });
        } catch (error) { classicDone(false); }
      }
      if (leReady) {
        try {
          lowEnergy.startScan(function (device) {
            if (scanning === scan) upsert(device, 'le');
          }, function () {
            if (scanning !== scan) return;
            scan.le = false;
            if (!scan.classic) finish();
          });
        } catch (error) {
          scan.le = false;
          if (!scan.classic) finish();
        }
      }
    }

    function connect(entry) {
      if (entry.connected || pairing) return;
      if (entry.classic && (entry.classic.isBonded || typeof classic.createBonding !== 'function')) {
        options.openSettings('bluetooth');
        return;
      }
      pairing = entry;
      updateRow(entry);
      setStatus(entry.classic ? 'Подтвердите сопряжение на телевизоре.' : 'Подключение к устройству…');

      var started = false;
      var timer = setTimeout(function () { complete(false); }, 45000);

      function complete(ok, device) {
        if (pairing !== entry) return;
        clearTimeout(timer);
        pairing = null;
        if (kind !== 'bluetooth' || devices.get(entry.row.dataset.wirelessDevice) !== entry) return;
        if (entry.classic && device) entry.classic = device;
        updateRow(entry);
        setStatus(ok ? (entry.classic ? 'Устройство сопряжено.' : 'Подключено') : 'Не удалось подключить устройство.');
      }

      function start() {
        if (started || pairing !== entry) return;
        started = true;
        if (kind !== 'bluetooth') { complete(false); return; }
        try {
          if (entry.classic) classic.createBonding(entry.classic.address, function (device) { complete(true, device); },
            function () { complete(false); });
          else entry.le.connect(function () { complete(true); }, function () { complete(false); });
        } catch (error) { complete(false); }
      }

      stopScan(start);
      setTimeout(start, 1800);
    }

    refresh.addEventListener('click', scanBluetooth);
    system.addEventListener('click', function () { options.openSettings(kind); });
    list.addEventListener('click', function (event) {
      var row = event.target.closest('[data-wireless-device]');
      if (row && devices.has(row.dataset.wirelessDevice)) connect(devices.get(row.dataset.wirelessDevice));
    });

    return {
      show: function (value) {
        kind = value;
        title.textContent = kind === 'wifi' ? 'Wi-Fi' : 'Bluetooth';
        list.hidden = kind === 'wifi' || !list.children.length;
        current.hidden = true;
        path.textContent = options.path(kind) + (kind === 'wifi' ? ' › ' + tr('Беспроводная сеть') : '');
        refresh.hidden = kind === 'wifi';
        system.textContent = tr(kind === 'wifi' ? 'Выбрать сеть' : 'Настройки Samsung');
        if (kind === 'wifi') {
          setStatus('Нет данных о текущей сети.');
          wifi();
          system.focus();
        } else {
          setStatus(pairing ? 'Ожидание…' : 'Поиск устройств…');
          scanBluetooth();
          refresh.focus();
        }
      },
      leave: function () { kind = null; scanVersion++; stopScan(); },
      resume: function () { if (kind === 'wifi') wifi(); }
    };
  }

  window.ClearWireless = {create: create};
}());
