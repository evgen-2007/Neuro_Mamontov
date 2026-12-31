(function () {
  'use strict';

  const LANGUAGE_KEY = 'neuro_guide_language';
  const FLAGS = { uk: 'Українська', en: 'English', pl: 'Polski' };
  const FLAG_BASE = new URL('../assets/flags/', document.currentScript.src);
  let googleScriptRequested = false;

  function readLanguage() {
    try {
      const saved = localStorage.getItem(LANGUAGE_KEY);
      if (saved && FLAGS[saved]) return saved;
    } catch (_) {}
    const match = document.cookie.match(/(?:^|; )googtrans=([^;]+)/);
    if (match) {
      const value = decodeURIComponent(match[1]);
      const language = value.split('/').pop();
      if (FLAGS[language]) return language;
    }
    return 'uk';
  }

  function setTranslationCookie(language) {
    const value = '/uk/' + language;
    document.cookie = 'googtrans=' + value + '; path=/; max-age=31536000; SameSite=Lax';
    document.cookie = 'googtrans=' + value + '; path=/; domain=' + location.hostname + '; max-age=31536000; SameSite=Lax';
    try { localStorage.setItem(LANGUAGE_KEY, language); } catch (_) {}
  }

  function renderFlag(container, language) {
    if (!container) return;
    const flag = document.createElement('img');
    flag.className = 'language-flag';
    flag.src = new URL((language in FLAGS ? language : 'uk') + '.svg', FLAG_BASE).href;
    flag.alt = '';
    flag.setAttribute('aria-hidden', 'true');
    container.replaceChildren(flag);
  }

  function renderLanguage() {
    const language = readLanguage();
    document.querySelectorAll('[data-current-flag]').forEach(function (node) {
      renderFlag(node, language);
    });
    document.querySelectorAll('[data-translate-lang]').forEach(function (button) {
      const selectedLanguage = button.getAttribute('data-translate-lang');
      button.setAttribute('aria-pressed', String(selectedLanguage === language));
      renderFlag(button.querySelector('span[aria-hidden="true"]'), selectedLanguage);
    });
  }

  function suppressGoogleBanner() {
    document.querySelectorAll('iframe.goog-te-banner-frame, .goog-te-banner-frame, .goog-te-balloon-frame, #goog-gt-tt')
      .forEach(function (element) { element.remove(); });
    function keepAtTop(element, property) {
      if (element.style.getPropertyValue(property) !== '0px' ||
          element.style.getPropertyPriority(property) !== 'important') {
        element.style.setProperty(property, '0px', 'important');
      }
    }
    if (document.body) {
      keepAtTop(document.body, 'top');
      keepAtTop(document.body, 'margin-top');
    }
    keepAtTop(document.documentElement, 'top');
    keepAtTop(document.documentElement, 'margin-top');
  }

  function watchGoogleBanner() {
    suppressGoogleBanner();
    const observer = new MutationObserver(suppressGoogleBanner);
    observer.observe(document.documentElement, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ['style', 'class']
    });
    window.addEventListener('load', suppressGoogleBanner);
    window.setTimeout(suppressGoogleBanner, 500);
    window.setTimeout(suppressGoogleBanner, 1500);
  }

  function initGoogleTranslate() {
    if (!window.google || !window.google.translate || !window.google.translate.TranslateElement) return;
    new window.google.translate.TranslateElement({
      pageLanguage: 'uk',
      includedLanguages: 'en,pl',
      autoDisplay: false,
      layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE
    }, 'google_translate_element');
  }

  window.googleTranslateElementInit = initGoogleTranslate;

  function loadGoogleTranslate() {
    if (googleScriptRequested || (window.google && window.google.translate)) {
      initGoogleTranslate();
      return;
    }
    googleScriptRequested = true;
    const script = document.createElement('script');
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    script.onerror = function () {
      googleScriptRequested = false;
      document.documentElement.setAttribute('data-translation-error', 'true');
    };
    document.head.appendChild(script);
  }

  document.addEventListener('click', function (event) {
    const button = event.target.closest('[data-translate-lang]');
    if (!button) return;
    const language = button.getAttribute('data-translate-lang');
    if (!FLAGS[language]) return;
    event.preventDefault();
    const details = button.closest('.language-switcher');
    if (details) details.open = false;
    if (language === readLanguage()) return;
    setTranslationCookie(language);
    renderLanguage();
    window.location.reload();
  });

  renderLanguage();
  watchGoogleBanner();
  if (readLanguage() !== 'uk') loadGoogleTranslate();
})();
