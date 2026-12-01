/* Samsung BU8000 menu paths and Clear TV settings. */
(function () {
  'use strict';

  var groups = {
    picture: ['Изображение', 'palette'],
    sound: ['Звук', 'volume_up'],
    connection: ['Подключения', 'devices'],
    broadcast: ['Трансляция', 'tv'],
    general: ['Общие и приватность', 'lock'],
    access: ['Спец. возможности', 'help'],
    support: ['Поддержка', 'info'],
    control: ['Панель управления', 'tune'],
    appearance: ['Оформление Clear TV', 'slideshow'],
    language: ['Язык оболочки', 'language']
  };
  var native = {
    pictureMode: ['picture', 'Режим изображения'],
    pictureSize: ['picture', 'Настройки размера изображения'],
    expertPicture: ['picture', 'Дополнительные настройки'],
    output: ['sound', 'Вывод звука'],
    bluetooth: ['sound', 'Вывод звука', 'Список динамиков Bluetooth'],
    soundMode: ['sound', 'Режим звука'],
    expertSound: ['sound', 'Дополнительные настройки'],
    wifi: ['connection', 'Сеть', 'Открыть настройки сети'],
    networkStatus: ['connection', 'Сеть', 'Состояние сети'],
    deviceManager: ['connection', 'Диспетчер внешних устройств'],
    autoTune: ['broadcast', 'Настройки автонастройки', 'Автонастройка'],
    channelLock: ['broadcast', 'Применить блокировку канала'],
    expertBroadcast: ['broadcast', 'Дополнительные настройки'],
    sleep: ['general', 'Диспетчер системы', 'Время', 'Таймер сна'],
    language: ['general', 'Диспетчер системы', 'Язык'],
    energy: ['general', 'Питание и энергосбережение'],
    privacy: ['general', 'Условия и конфиденциальность'],
    parental: ['general', 'Родительские настройки'],
    accessibility: ['general', 'Специальные возможности'],
    screenOff: ['general', 'Специальные возможности', 'Отключение изображения'],
    voice: ['general', 'Специальные возможности', 'Настройки голосового гида'],
    contrast: ['general', 'Специальные возможности', 'Высокая контрастность'],
    update: ['support', 'Обновление ПО'],
    deviceCare: ['support', 'Обслуживание устройства'],
    diagnosis: ['support', 'Обслуживание устройства', 'Самодиагностика'],
    manual: ['support', 'Открыть e-Manual'],
    about: ['support', 'Об этом телевизоре']
  };
  var sections = {
    picture: ['pictureMode', 'pictureSize', 'expertPicture'],
    sound: ['output', 'soundMode', 'expertSound', 'bluetooth'],
    connection: ['wifi', 'networkStatus', 'deviceManager'],
    broadcast: ['autoTune', 'channelLock', 'expertBroadcast'],
    general: ['sleep', 'energy', 'language', 'privacy', 'parental'],
    access: ['accessibility', 'screenOff', 'voice', 'contrast'],
    support: ['update', 'deviceCare', 'diagnosis', 'manual', 'about']
  };
  var shortcuts = {
    wifi: ['Wi-Fi', {wifi: 'Настройки сети', networkStatus: 'Состояние сети'}],
    bluetooth: ['Bluetooth', {bluetooth: 'Динамики Bluetooth', output: 'Вывод звука'}],
    sound: ['Звук', {audio: 'Громкость телевизора', output: 'Вывод звука', soundMode: 'Режим звука'}],
    inputs: ['Источники', {inputs: 'Подключённые HDMI', deviceManager: 'Диспетчер устройств'}]
  };

  function nativeTitle(key) { return window.ClearLanguage.translate(native[key][native[key].length - 1]); }
  function nativePath(key) {
    var parts = native[key];
    return [groups[parts[0]][0]].concat(parts.slice(1)).map(function (part) { return window.ClearLanguage.translate(part); }).join('  ›  ');
  }

  window.SettingsCatalog = {
    groups: groups, sections: sections, nativeTitle: nativeTitle, nativePath: nativePath, shortcuts: shortcuts
  };
}());
