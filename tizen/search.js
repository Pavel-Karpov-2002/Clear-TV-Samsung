/* Search is local until the viewer chooses a service. */
(function () {
  'use strict';

  var language = window.ClearLanguage;
  var tr = language.translate;
  var layouts = {
    ru: 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя',
    en: 'abcdefghijklmnopqrstuvwxyz',
    tr: 'abcçdefgğhıijklmnoöprsştuüvyz',
    pl: 'aąbcćdeęfghijklłmnńoópqrsśtuvwxyzźż'
  };
  var layoutCodes = Object.keys(layouts);
  var aliases = {
    youtube: 'youtube tizen tube sponsorblock ютуб ютьюб ю туб',
    kinopoisk: 'kinopoisk кинопоиск',
    ivi: 'ivi иви',
    browser: 'horizon горизонт браузер browser'
  };
  var youtube = /(?:tizentube|you\s*tube|ют[ью]?уб[аеу]?|ю\s*туб[аеу]?)(?:['’](?:da|de|ta|te))?/i;
  var kinopoisk = /(?:kinopoisk|кинопоиск[аеу]?)(?:['’](?:da|de|ta|te))?/i;
  var comedy = /^(?:(?:фильмы(?:\s+жанра)?|кино)\s+)?комеди(?:я|и|й|ю)$|^(?:comedy(?:\s+movies?)?|comedies|komedi(?:\s+filmleri)?|komedi[aei]|喜剧(?:电影)?)$/i;

  function normalize(value) {
    return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/ł/g, 'l').replace(/ı/g, 'i');
  }

  function scopedQuery(query, service) {
    var localized = new RegExp('^(?:在)?' + service.source + '\\s*(?:上)?(?:搜索|找|[：:])?\\s*([\\u3400-\\u9fff].*)$', 'i').exec(query);
    if (localized) return localized[1].trim();
    var boundary = '[\\s,.:;!?«»“”"()\\-–—]';
    var mention = new RegExp('(^|' + boundary + ')' + service.source + '(?=$|' + boundary + ')', 'i');
    var match = mention.exec(query);
    if (!match) return null;
    var start = match.index + match[1].length;
    var prefix = query.slice(0, start).trim();
    var suffix = query.slice(start + match[0].length - match[1].length);
    prefix = prefix.replace(/(?:^|\s)(?:на|в|on|in|w|na)\s*$/i, '').trim();
    return (prefix + ' ' + suffix).replace(/^[\s,.:;!?«»“”"():\-–—]+|[\s,.:;!?«»“”"():\-–—]+$/g, '')
      .replace(/^(?:найди(?:те)?|поищи(?:те)?|покажи(?:те)?|search\s+for|find|show\s+me)\s+/i, '');
  }

  function routes(query) {
    var yt = scopedQuery(query, youtube);
    var kp = scopedQuery(query, kinopoisk);
    var results = [];
    if ((yt !== null && yt) || (yt === null && kp === null)) {
      var text = yt || query;
      var encoded = encodeURIComponent(text);
      var web = 'https://www.youtube.com/results?search_query=' + encoded;
      results.push({
        key: 'youtube', label: 'YouTube',
        detail: text,
        url: 'https://www.youtube.com/tv?launch=search&q=' + encoded.replace(/%20/g, '+'),
        web: web
      });
    }
    if ((kp !== null && kp) || (yt === null && kp === null)) {
      var title = kp || query;
      var genre = comedy.test(title);
      results.push({
        key: 'kinopoisk', label: 'Кинопоиск',
        detail: genre ? tr('Комедии') : title,
        web: genre ? 'https://www.kinopoisk.ru/lists/movies/genre--comedy/' + (/^фильмы\s|movies?$|电影$/i.test(title) ? '?b=films' : '')
          : 'https://www.kinopoisk.ru/index.php?kp_query=' + encodeURIComponent(title)
      });
    }
    return results;
  }

  function create(options) {
    var screen = document.getElementById('search-screen');
    var byId = function (id) { return document.getElementById(id); };
    var input = byId('search-query');
    var help = byId('search-voice-help');
    var letters = byId('search-letters');
    var appList = byId('search-apps');
    var content = byId('search-content');
    var layout = 'ru';
    var shifted = false;
    var numbers = false;
    var nativeButton = null;
    var cards = [];
    var version = 0;
    var keyboardSettings = screen.querySelector('.search-keyboard-tools');
    var resultsPane = byId('search-results');
    var hint = byId('search-hint');

    function makeKey(character) {
      var button = document.createElement('button');
      button.type = 'button';
      button.dataset.searchChar = character;
      button.textContent = character;
      return button;
    }

    function renderKeyboard() {
      var source = numbers ? '1234567890-_.@!?/,:#&+()' : layouts[layout];
      if (shifted && !numbers) source = source.toLocaleUpperCase(layout);
      var characters = Array.from(source);
      var middle = Math.ceil(characters.length / 2);
      var focusedIndex = Array.from(letters.querySelectorAll('button')).indexOf(document.activeElement);
      letters.textContent = '';
      [characters.slice(0, middle), characters.slice(middle)].forEach(function (row) {
        var line = document.createElement('div');
        line.className = 'search-keys';
        row.forEach(function (character) { line.appendChild(makeKey(character)); });
        letters.appendChild(line);
      });
      if (focusedIndex >= 0) letters.querySelectorAll('button')[focusedIndex].focus();
      keyboardSettings.querySelector('[data-search-command=layout]').textContent = layout.toUpperCase();
      keyboardSettings.querySelector('[data-search-command=numbers]').setAttribute('aria-pressed', String(numbers));
      keyboardSettings.querySelector('[data-search-command=shift]').setAttribute('aria-pressed', String(shifted));
    }

    function titleOf(card) { return card.getAttribute('aria-label') || card.textContent.trim(); }

    function renderResults() {
      var query = input.value.trim().replace(/\s+/g, ' ');
      var words = normalize(query).split(/\s+/);
      appList.textContent = '';
      content.textContent = '';
      var matches = cards.filter(function (card) {
        var name = normalize(titleOf(card) + ' ' + (aliases[card.dataset.app] || ''));
        return !query || words.every(function (word) { return name.indexOf(word) !== -1; });
      });
      matches.forEach(function (card) { appList.appendChild(card.cloneNode(true)); });

      var exactApp = matches.some(function (card) { return normalize(titleOf(card)) === normalize(query); });
      if (query && !exactApp) routes(query).forEach(function (route) {
        var row = document.createElement('div');
        var button = document.createElement('button');
        var name = document.createElement('strong');
        var detail = document.createElement('span');
        row.className = 'search-service';
        row.dataset.service = route.key;
        button.type = 'button';
        button.className = 'search-provider';
        button.dataset.searchUrl = route.url || route.web;
        button.dataset.searchTarget = route.url ? route.key : 'web';
        button.dataset.searchWeb = route.web;
        name.textContent = tr(route.label);
        detail.textContent = route.detail;
        button.appendChild(name);
        button.appendChild(detail);
        if (!route.url) {
          var destination = document.createElement('small');
          destination.textContent = tr('В браузере');
          button.appendChild(destination);
        }
        row.appendChild(button);
        if (route.url) {
          var web = document.createElement('button');
          web.type = 'button';
          web.className = 'search-tool';
          web.dataset.searchUrl = route.web;
          web.dataset.searchTarget = 'web';
          web.textContent = tr('В браузере');
          row.appendChild(web);
        }
        content.appendChild(row);
      });
      byId('search-app-section').hidden = !appList.children.length;
      byId('search-content-section').hidden = !content.children.length;
      hint.hidden = !!query && !!(appList.children.length || content.children.length);
      hint.textContent = query ? tr('Ничего не найдено') : tr('Введите название приложения или запрос, например «котики на YouTube».');
    }

    function start() {
      var current = ++version;
      layout = layouts[language.current()] ? language.current() : 'en';
      shifted = numbers = false;
      input.value = '';
      help.hidden = true;
      resultsPane.scrollTop = 0;
      renderKeyboard();
      cards = options.catalog();
      renderResults();
      options.installed(function (installed) {
        if (current !== version || screen.hidden) return;
        cards = cards.concat(installed);
        // Keep a result selected if the asynchronous list arrives while it has focus.
        var active = document.activeElement;
        var activeName = appList.contains(active) ? titleOf(active) : null;
        var route = content.contains(active) ? active.dataset.searchUrl : null;
        renderResults();
        var replacement = Array.from(resultsPane.querySelectorAll('button')).find(function (button) {
          return activeName ? titleOf(button) === activeName : route && button.dataset.searchUrl === route;
        });
        if (replacement) replacement.focus();
      });
      letters.querySelector('button').focus();
    }

    function endNative(restore) {
      if (!nativeButton) return;
      var button = nativeButton;
      nativeButton = null;
      input.blur();
      input.readOnly = true;
      help.hidden = true;
      if (restore) button.focus();
    }

    function startNative(button, voice) {
      nativeButton = button;
      input.readOnly = false;
      help.hidden = !voice;
      if (voice) help.textContent = tr(options.tv
        ? 'Удерживайте кнопку микрофона на пульте Samsung и произнесите запрос.'
        : 'Голосовой ввод доступен через клавиатуру Samsung на телевизоре.');
      input.focus();
      // A click is the Samsung IME activation gesture when focus alone is insufficient.
      if (options.tv && button !== input) input.click();
    }

    function edit(value) {
      input.value = value.slice(0, input.maxLength).replace(/[\uD800-\uDBFF]$/, '');
      resultsPane.scrollTop = 0;
      renderResults();
    }

    function backspace() {
      var characters = Array.from(input.value);
      characters.pop();
      edit(characters.join(''));
    }

    screen.addEventListener('click', function (event) {
      if (event.target === input && !nativeButton) {
        startNative(screen.querySelector('[data-search-command=native]'), false);
        return;
      }
      var button = event.target.closest('button');
      if (!button) return;
      var command = button.dataset.searchCommand;
      var character = button.dataset.searchChar;
      if (character) {
        edit(input.value + character);
        if (shifted && !numbers) {
          shifted = false;
          renderKeyboard();
        }
      }
      if (command === 'layout') {
        layout = layoutCodes[(layoutCodes.indexOf(layout) + 1) % layoutCodes.length];
        numbers = shifted = false;
        renderKeyboard();
      }
      if (command === 'numbers' || command === 'shift') {
        if (command === 'numbers') numbers = !numbers;
        else { shifted = !shifted; numbers = false; }
        renderKeyboard();
      }
      if (command === 'space') edit(input.value + ' ');
      if (command === 'delete') backspace();
      if (command === 'clear') edit('');
      if (command === 'native' || command === 'voice') startNative(button, command === 'voice');
      if (button.dataset.searchUrl) options.openUrl(button.dataset);
    });

    input.addEventListener('input', function () {
      resultsPane.scrollTop = 0;
      renderResults();
    });
    input.addEventListener('blur', function () { endNative(false); });

    function onKey(event) {
      if (document.activeElement === input) {
        var code = event.keyCode;
        if (event.isComposing || code === 229) return true;
        if (code === 65376 || code === 65385 || code === 27 || code === 10009 || (code === 13 && !options.tv)) {
          event.preventDefault();
          endNative(true);
        }
        return true;
      }
      if (event.key === 'Backspace') {
        event.preventDefault();
        backspace();
        return true;
      }
      if (event.key && event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        edit(input.value + event.key);
        return true;
      }
      return false;
    }

    return {
      start: start,
      onKey: onKey,
      leave: function () { version++; endNative(false); }
    };
  }

  window.ClearSearch = {create: create};
}());
