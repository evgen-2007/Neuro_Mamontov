(function () {
  'use strict';

  const LANGUAGE_KEY = 'neuro_guide_language';
  const LANGUAGES = {
    uk: { name: 'Українська' },
    en: { name: 'English' },
    pl: { name: 'Polski' }
  };
  const FLAG_SVGS = {
    uk: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="20" fill="#0057b8"/><rect y="20" width="60" height="20" fill="#ffd700"/></svg>',
    en: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#012169"/><path d="M0 0 60 40M60 0 0 40" stroke="#fff" stroke-width="9"/><path d="M0 0 60 40M60 0 0 40" stroke="#c8102e" stroke-width="4"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="14"/><path d="M30 0v40M0 20h60" stroke="#c8102e" stroke-width="8"/></svg>',
    pl: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="20" fill="#fff"/><rect y="20" width="60" height="20" fill="#dc143c"/></svg>'
  };

  let widgetLoading = false;
  let widgetReady = false;
  let pendingLanguage = null;

  function readLanguage() {
    try {
      const saved = localStorage.getItem(LANGUAGE_KEY);
      if (saved && Object.prototype.hasOwnProperty.call(LANGUAGES, saved)) return saved;
    } catch (_) {}
    const match = document.cookie.match(/(?:^|;\\s*)googtrans=([^;]+)/);
    if (match) {
      const language = decodeURIComponent(match[1]).split('/').pop();
      if (Object.prototype.hasOwnProperty.call(LANGUAGES, language)) return language;
    }
    return 'uk';
  }

  function renderFlag(container, language) {
    if (!container) return;
    const selected = Object.prototype.hasOwnProperty.call(FLAG_SVGS, language) ? language : 'uk';
    const flag = document.createElement('img');
    flag.className = 'language-flag';
    flag.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FLAG_SVGS[selected]);
    flag.alt = LANGUAGES[selected].name;
    flag.setAttribute('aria-hidden', 'true');
    flag.loading = 'eager';
    container.replaceChildren(flag);
    container.classList.add('has-language-flag');
  }

  function renderLanguage() {
    const language = readLanguage();
    document.querySelectorAll('[data-current-flag]').forEach(node => renderFlag(node, language));
    document.querySelectorAll('[data-translate-lang]').forEach(button => {
      const selected = button.getAttribute('data-translate-lang');
      button.setAttribute('aria-pressed', String(selected === language));
      renderFlag(button.querySelector('span[aria-hidden="true"]'), selected);
    });
  }

  function setSavedLanguage(language) {
    try { localStorage.setItem(LANGUAGE_KEY, language); } catch (_) {}
  }

  function setTranslationCookie(language) {
    const value = '/uk/' + language;
    document.cookie = 'googtrans=' + value + '; path=/; max-age=31536000; SameSite=Lax';
    document.cookie = 'googtrans=' + value + '; path=/; domain=' + location.hostname + '; max-age=31536000; SameSite=Lax';
  }

  function clearTranslationCookie() {
    const host = location.hostname;
    document.cookie = 'googtrans=; path=/; max-age=0; SameSite=Lax';
    document.cookie = 'googtrans=; path=/; domain=' + host + '; max-age=0; SameSite=Lax';
  }

  function runGTranslate(language) {
    if (typeof window.doGTranslate === 'function') {
      window.doGTranslate('uk|' + language);
      return true;
    }

    const selector = document.querySelector('#google_translate_element .gt_selector, .gt_selector');
    if (selector) {
      selector.value = 'uk|' + language;
      selector.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    }
    return false;
  }

  function applyLanguage(language, attempts) {
    if (language === 'uk') {
      if (typeof window.doGTranslate === 'function') {
        window.doGTranslate('uk|uk');
      } else {
        clearTranslationCookie();
        setSavedLanguage('uk');
        if (readLanguage() !== 'uk') window.location.reload();
      }
      return;
    }

    if (runGTranslate(language)) {
      setTranslationCookie(language);
      setSavedLanguage(language);
      renderLanguage();
      document.documentElement.removeAttribute('data-translation-error');
      return;
    }

    if (attempts < 40) {
      window.setTimeout(() => applyLanguage(language, attempts + 1), 250);
    } else {
      document.documentElement.setAttribute('data-translation-error', 'true');
    }
  }

  function loadGTranslate() {
    if (widgetLoading || widgetReady) return;
    const host = document.getElementById('google_translate_element');
    if (!host) {
      document.documentElement.setAttribute('data-translation-error', 'true');
      return;
    }

    widgetLoading = true;
    window.gtranslateSettings = {
      default_language: 'uk',
      languages: ['uk', 'en', 'pl'],
      wrapper_selector: '#google_translate_element'
    };

    const script = document.createElement('script');
    script.src = 'https://cdn.gtranslate.net/widgets/latest/dropdown.js';
    script.defer = true;
    script.onload = function () {
      widgetLoading = false;
      widgetReady = true;
      if (pendingLanguage) {
        const language = pendingLanguage;
        pendingLanguage = null;
        window.setTimeout(() => applyLanguage(language, 0), 300);
      }
    };
    script.onerror = function () {
      widgetLoading = false;
      document.documentElement.setAttribute('data-translation-error', 'true');
    };
    document.head.appendChild(script);
  }

  document.addEventListener('click', function (event) {
    const button = event.target.closest('[data-translate-lang]');
    if (!button) return;

    const language = button.getAttribute('data-translate-lang');
    if (!Object.prototype.hasOwnProperty.call(LANGUAGES, language)) return;

    event.preventDefault();
    const menu = button.closest('.language-switcher');
    if (menu) menu.open = false;
    if (language === readLanguage()) return;

    setSavedLanguage(language);
    renderLanguage();
    document.documentElement.removeAttribute('data-translation-error');

    if (language === 'uk') {
      applyLanguage('uk', 0);
      return;
    }

    pendingLanguage = language;
    loadGTranslate();
    if (widgetReady) {
      pendingLanguage = null;
      applyLanguage(language, 0);
    }
  });

  renderLanguage();

  // Initialize the translation engine only when a visitor chooses a language.
  // This keeps the original Ukrainian page lightweight for visitors who do not translate it.
  if (readLanguage() !== 'uk') {
    pendingLanguage = readLanguage();
    loadGTranslate();
  }
})();
