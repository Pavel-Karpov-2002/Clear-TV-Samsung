/* Built-in wallpapers and read-only access to removable Tizen volumes. */
(function () {
  'use strict';

  var tr = window.ClearLanguage.translate;
  var imageLimit = 12 * 1024 * 1024;
  var scenes = {
    lake: ['Синие сумерки', 'night-lake.jpg'],
    torii: ['Рассвет в Японии', 'wallpapers/torii.jpg'],
    coast: ['Северное побережье', 'wallpapers/coast.jpg'],
    cabin: ['Зимний домик', 'wallpapers/cabin.jpg'],
    dunes: ['Песчаные дюны', 'wallpapers/dunes.jpg'],
    aurora: ['Северное сияние', 'wallpapers/aurora.jpg']
  };
  var mimeTypes = {jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp'};

  function imageType(name) {
    var match = /\.(jpe?g|png|webp)$/i.exec(name);
    return match && mimeTypes[match[1].toLowerCase()];
  }

  function store(mode, blob) {
    return new Promise(function (resolve, reject) {
      var open = indexedDB.open('clear-tv-wallpaper', 1);
      open.onupgradeneeded = function () { open.result.createObjectStore('photos'); };
      open.onerror = function () { reject(open.error); };
      open.onsuccess = function () {
        var db = open.result;
        var transaction = db.transaction('photos', mode);
        var photos = transaction.objectStore('photos');
        var request = blob ? photos.put(blob, 'usb') : photos.get('usb');
        transaction.oncomplete = function () { db.close(); resolve(request.result); };
        transaction.onabort = function () { db.close(); reject(transaction.error); };
      };
    });
  }

  function compressedPhoto(image) {
    return new Promise(function (resolve, reject) {
      var scale = Math.min(1, 1920 / image.naturalWidth, 1920 / image.naturalHeight);
      var canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      var context = canvas.getContext('2d', {alpha: false});
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(function (blob) {
        if (blob) resolve(blob);
        else reject(new Error('Invalid image'));
      }, 'image/jpeg', .88);
    });
  }

  function create(options) {
    var byId = function (id) { return document.getElementById(id); };
    var files = window.tizen && window.tizen.filesystem;
    var home = byId('home');
    var mountButton = byId('usb-rail');
    var inputButton = byId('usb-inputs');
    var list = byId('usb-files');
    var status = byId('usb-status');
    var upButton = byId('usb-up');
    var preview = byId('usb-photo-preview');
    var previewStatus = byId('usb-photo-status');
    var apply = byId('usb-apply');
    var volumes = [];
    var folderStack = [];
    var volumeLabel = '';
    var previewUrl = '';
    var homeUrl = '';
    var selection = 'lake';
    var warm = false;
    var browsingRequest = 0;
    var volumesRequest = 0;
    var selectionVersion = 0;
    var building = byId('wallpaper-choices');

    try {
      var saved = localStorage.getItem('cleartv.wallpaper');
      if (saved === 'usb' || Object.prototype.hasOwnProperty.call(scenes, saved)) selection = saved;
      else warm = localStorage.getItem('cleartv.warm-scene') === 'true';
    } catch (error) {}

    function paint() {
      var url = selection === 'usb' ? homeUrl : scenes[selection][1];
      home.style.setProperty('--home-photo', 'url("' + (url || scenes.lake[1]) + '")');
      document.body.classList.toggle('warm', warm);
    }

    function setWallpaper(id, blob) {
      if (homeUrl) URL.revokeObjectURL(homeUrl);
      homeUrl = blob ? URL.createObjectURL(blob) : '';
      selection = id;
      warm = false;
      try { localStorage.setItem('cleartv.wallpaper', id); } catch (error) {}
      paint();
      updateSelection();
    }

    function updateSelection() {
      Array.from(building.querySelectorAll('button')).forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.wallpaper === selection));
      });
    }

    function showChoices() {
      building.textContent = '';
      Object.keys(scenes).forEach(function (id) {
        var scene = scenes[id];
        var button = document.createElement('button');
        var image = document.createElement('img');
        var label = document.createElement('span');
        button.type = 'button';
        button.className = 'wallpaper-choice';
        button.dataset.wallpaper = id;
        image.src = scene[1];
        image.alt = '';
        label.textContent = tr(scene[0]);
        button.appendChild(image);
        button.appendChild(label);
        building.appendChild(button);
      });
      updateSelection();
    }

    function renderDriveList(focus) {
      browsingRequest++;
      volumeLabel = '';
      folderStack = [];
      list.textContent = '';
      upButton.hidden = true;
      status.textContent = tr(volumes.length ? 'Выберите накопитель' : 'Подключите USB-накопитель к телевизору.');
      volumes.forEach(function (volume, index) {
        var row = options.row('USB ' + (index + 1), '', 'usb-volume', volume.label);
        row.addEventListener('click', function () { openVolume(volume); });
        list.appendChild(row);
      });
      if (focus) (list.firstElementChild || byId('usb-picker').querySelector('[data-action=home]')).focus();
    }

    function refreshVolumes() {
      if (!files) return;
      var request = ++volumesRequest;
      try {
        files.listStorages(function (storages) {
          if (request !== volumesRequest) return;
          var mounted = storages.filter(function (volume) {
            return volume.state === 'MOUNTED' && /^removable(?:_|\d)/.test(volume.label);
          }).sort(function (a, b) { return a.label.localeCompare(b.label); });
          var changed = mounted.map(function (item) { return item.label; }).join('|') !==
            volumes.map(function (item) { return item.label; }).join('|');
          volumes = mounted;
          if (!mounted.length && document.activeElement === mountButton) byId('all-connections').focus();
          if (!mounted.length && document.activeElement === inputButton) byId('usb-inputs').nextElementSibling.querySelector('button').focus();
          mountButton.hidden = inputButton.hidden = !mounted.length;
          byId('usb-input-count').textContent = String(mounted.length);
          if (changed && options.current('usb-picker') && (!volumeLabel || !mounted.some(function (item) { return item.label === volumeLabel; }))) {
            renderDriveList(list.contains(document.activeElement) || document.activeElement === upButton);
          }
        }, function () {});
      } catch (error) {}
    }

    function openVolume(volume) {
      var request = ++browsingRequest;
      volumeLabel = volume.label;
      status.textContent = tr('Чтение накопителя…');
      try {
        files.resolve(volume.label, function (root) {
          if (request !== browsingRequest || !options.current('usb-picker')) return;
          folderStack = [root];
          showFolder();
        }, function () { if (request === browsingRequest) status.textContent = tr('Не удалось прочитать накопитель.'); }, 'r');
      } catch (error) { status.textContent = tr('Не удалось прочитать накопитель.'); }
    }

    function showFolder() {
      var folder = folderStack[folderStack.length - 1];
      var request = ++browsingRequest;
      status.textContent = tr('Чтение накопителя…');
      list.textContent = '';
      upButton.hidden = false;
      upButton.focus();
      function fail() { if (request === browsingRequest) status.textContent = tr('Не удалось прочитать накопитель.'); }
      try {
        folder.listFiles(function (entries) {
          if (request !== browsingRequest || !options.current('usb-picker')) return;
          var visible = entries.filter(function (entry) {
            return entry.isDirectory || (entry.isFile && imageType(entry.name));
          }).sort(function (a, b) {
            return Number(b.isDirectory) - Number(a.isDirectory) || a.name.localeCompare(b.name);
          });
          status.textContent = visible.length ? tr('Выберите изображение JPG, PNG или WebP.') : tr('В этой папке нет изображений.');
          visible.forEach(function (entry) {
            var row = options.row(entry.name, entry.isDirectory ? tr('Папка') : '', 'usb-entry', entry.name);
            row.addEventListener('click', function () {
              if (entry.isDirectory) { folderStack.push(entry); showFolder(); }
              else openPhoto(entry);
            });
            list.appendChild(row);
          });
          if (document.activeElement === upButton && list.firstElementChild) list.firstElementChild.focus();
        }, fail);
      } catch (error) { fail(); }
    }

    function goUp() {
      if (!volumeLabel) return false;
      if (folderStack.length > 1) {
        folderStack.pop();
        showFolder();
      } else renderDriveList(true);
      return true;
    }

    function openPhoto(entry) {
      if (entry.fileSize > imageLimit) {
        status.textContent = tr('Выберите изображение размером до 12 МБ.');
        return;
      }
      var request = ++browsingRequest;
      var handle;
      function close() {
        if (handle) { try { handle.close(); } catch (error) {} }
        handle = null;
      }
      function fail() {
        close();
        if (request === browsingRequest) status.textContent = tr('Не удалось открыть изображение.');
      }
      function ready(data) {
        close();
        if (request !== browsingRequest || !options.current('usb-picker')) return;
        if (!data || !data.size) { fail(); return; }
        if (data.size > imageLimit) {
          status.textContent = tr('Выберите изображение размером до 12 МБ.');
          return;
        }
        status.textContent = tr('Выберите изображение JPG, PNG или WebP.');
        try { previewPhoto(entry.name, data); } catch (error) { fail(); }
      }
      status.textContent = tr('Чтение накопителя…');
      try {
        handle = files.openFile(entry.fullPath, 'r');
        if (typeof handle.readBlobNonBlocking === 'function') handle.readBlobNonBlocking(ready, fail, imageLimit + 1);
        else ready(handle.readBlob(imageLimit + 1));
      } catch (error) { fail(); }
    }

    function previewPhoto(name, data) {
      previewUrl = URL.createObjectURL(new Blob([data], {type: imageType(name)}));
      previewStatus.textContent = '';
      preview.alt = name;
      byId('usb-photo-title').textContent = name;
      apply.disabled = true;
      preview.onload = function () {
        apply.disabled = false;
        if (options.current('usb-photo')) apply.focus();
      };
      preview.onerror = function () { previewStatus.textContent = tr('Не удалось открыть изображение.'); };
      preview.src = previewUrl;
      options.open('usb-photo');
    }

    function closePhoto() {
      preview.onload = preview.onerror = null;
      preview.removeAttribute('src');
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = '';
    }

    apply.addEventListener('click', function () {
      var version = ++selectionVersion;
      var url = previewUrl;
      apply.disabled = true;
      previewStatus.textContent = tr('Сохраняем изображение…');
      compressedPhoto(preview).then(function (blob) {
        if (version !== selectionVersion) return;
        return store('readwrite', blob).then(function () {
          if (version !== selectionVersion) return;
          setWallpaper('usb', blob);
          if (previewUrl === url) previewStatus.textContent = tr('Фон сохранён на телевизоре.');
        });
      }).catch(function () {
        if (previewUrl === url) previewStatus.textContent = tr('Не удалось сохранить фон.');
      }).finally(function () {
        if (previewUrl !== url) return;
        apply.disabled = false;
        if (options.current('usb-photo') && document.activeElement === document.body) apply.focus();
      });
    });

    building.addEventListener('click', function (event) {
      var selected = event.target.closest('[data-wallpaper]');
      if (!selected) return;
      selectionVersion++;
      setWallpaper(selected.dataset.wallpaper);
    });
    upButton.addEventListener('click', goUp);

    function start() {
      paint();
      if (selection === 'usb') store('readonly').then(function (blob) {
        if (selection !== 'usb' || selectionVersion) return;
        setWallpaper(blob ? 'usb' : 'lake', blob);
      }).catch(function () { if (selection === 'usb' && !selectionVersion) setWallpaper('lake'); });
      refreshVolumes();
      if (files) {
        try { files.addStorageStateChangeListener(refreshVolumes); } catch (error) {}
      }
    }

    return {
      start: start,
      name: function () { return tr(selection === 'usb' ? 'Изображение с USB' : warm ? 'Тёплый закат' : scenes[selection][0]); },
      showChoices: showChoices,
      showUsb: function () { renderDriveList(true); refreshVolumes(); },
      refresh: refreshVolumes,
      goUp: goUp,
      closeUsb: function () { browsingRequest++; },
      resumeUsb: function () {
        if (volumeLabel && !volumes.some(function (item) { return item.label === volumeLabel; })) renderDriveList(false);
      },
      closePhoto: closePhoto
    };
  }

  window.ClearWallpapers = {create: create};
}());
