(function () {
  'use strict';

  const LANGUAGE_KEY = 'neuro_guide_language';
  const FLAGS = { uk: '🇺🇦', en: '🇬🇧', pl: '🇵🇱' };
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

  function renderLanguage() {
    const language = readLanguage();
    document.querySelectorAll('[data-current-flag]').forEach(function (node) {
      node.textContent = FLAGS[language] || FLAGS.uk;
    });
    document.querySelectorAll('[data-translate-lang]').forEach(function (button) {
      const selected = button.getAttribute('data-translate-lang') === language;
      button.setAttribute('aria-pressed', String(selected));
    });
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
  if (readLanguage() !== 'uk') loadGoogleTranslate();
})();
