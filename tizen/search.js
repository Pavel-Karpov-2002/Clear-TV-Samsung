/* Search is local until the viewer chooses a service. */
(function () {
  'use strict';

  var language = window.ClearLanguage;
  var tr = language.translate;
  var layouts = {
    ru: ['йцукенгшщзхъ', 'фывапролджэ', 'ячсмитьбюё'],
    en: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'],
    tr: ['qwertyuıopğü', 'asdfghjklşi', 'zxcvbnmöç']
  };
  layouts.pl = layouts.en;
  var languageCodes = {eng: 'en', rus: 'ru', tur: 'tr', pol: 'pl', zho: 'zh', chi: 'zh'};
  var symbols = ['1234567890', '@#$%&-+()', '*"/:;!?'];
  var extraSymbols = ['~`|•√π÷×¶∆', '£¢€¥^°={}', '_©®™✓[]<>'];

  function keyboardLanguage(locale) {
    var code = locale.toLowerCase().split(/[-_]/)[0];
    return /^[a-z]{2,3}$/.test(code) ? (languageCodes[code] || code) : 'en';
  }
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
    var systemLayout = 'en';
    var layout = 'en';
    var shifted = false;
    var numbers = false;
    var alternate = false;
    var nativeButton = null;
    var cards = [];
    var version = 0;
    var layoutKey = screen.querySelector('[data-search-command=layout]');
    var shiftKey = screen.querySelector('[data-search-command=shift]');
    var numbersKey = screen.querySelector('[data-search-command=numbers]');
    var deleteKey = screen.querySelector('[data-search-command=delete]');
    var clearKey = screen.querySelector('[data-search-command=clear]');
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
      var source = numbers ? (alternate ? extraSymbols : symbols) : layouts[layout];
      var existing = Array.from(letters.querySelectorAll('[data-search-char]'));
      var focusedIndex = existing.indexOf(document.activeElement);
      existing.forEach(function (key) { key.remove(); });
      source.forEach(function (row, index) {
        var line = letters.children[index];
        if (numbers && !alternate && layout === 'pl' && index === 1) row = 'ąćęłńóśźż';
        if (shifted && !numbers) row = row.toLocaleUpperCase(layout);
        Array.from(row).forEach(function (character) {
          line.insertBefore(makeKey(character), index === 2 ? deleteKey : null);
        });
      });
      if (focusedIndex >= 0) {
        var keys = letters.querySelectorAll('[data-search-char]');
        keys[Math.min(focusedIndex, keys.length - 1)].focus();
      }
      if (systemLayout === 'en' && document.activeElement === layoutKey) numbersKey.focus();
      layoutKey.hidden = systemLayout === 'en';
      layoutKey.setAttribute('aria-label', tr(layouts[systemLayout] ? 'Раскладка' : 'Клавиатура Samsung'));
      numbersKey.textContent = numbers ? 'ABC' : '?123';
      numbersKey.setAttribute('aria-pressed', String(numbers));
      shiftKey.textContent = numbers ? '=\\<' : '⇧';
      shiftKey.setAttribute('aria-label', tr(numbers ? 'Символы' : 'Регистр'));
      shiftKey.setAttribute('aria-pressed', String(numbers ? alternate : shifted));
      letters.dataset.layout = layout;
    }

    function titleOf(card) { return card.getAttribute('aria-label') || card.textContent.trim(); }

    function renderResults() {
      clearKey.hidden = !input.value;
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
      systemLayout = keyboardLanguage(navigator.language || 'en');
      layout = layouts[systemLayout] ? systemLayout : 'en';
      shifted = numbers = alternate = false;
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
      options.systemLanguage(function (locale) {
        if (current !== version || screen.hidden) return;
        systemLayout = keyboardLanguage(locale);
        var supported = layouts[systemLayout] ? systemLayout : 'en';
        if (layout !== 'en' && layout !== supported) layout = 'en';
        if (!input.value && !numbers && !nativeButton) layout = supported;
        renderKeyboard();
      });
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
        if (!layouts[systemLayout]) startNative(button, false);
        else {
          layout = layout === 'en' ? systemLayout : 'en';
          numbers = shifted = alternate = false;
          renderKeyboard();
        }
      }
      if (command === 'numbers' || command === 'shift') {
        if (command === 'numbers') { numbers = !numbers; alternate = false; }
        else if (numbers) alternate = !alternate;
        else shifted = !shifted;
        renderKeyboard();
      }
      if (command === 'space') edit(input.value + ' ');
      if (command === 'delete') backspace();
      if (command === 'clear') { edit(''); letters.querySelector('button').focus(); }
      if (command === 'submit') {
        var result = resultsPane.querySelector('section:not([hidden]) button');
        if (result) result.focus();
      }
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
