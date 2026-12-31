(function () {
  'use strict';

  const LANGUAGE_KEY = 'neuro_guide_language';
  const FLAGS = { uk: 'Українська', en: 'English', pl: 'Polski' };
  const FLAG_SVGS = {
    uk: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="20" fill="#0057b8"/><rect y="20" width="60" height="20" fill="#ffd700"/></svg>',
    en: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#012169"/><path d="M0 0 60 40M60 0 0 40" stroke="#fff" stroke-width="9"/><path d="M0 0 60 40M60 0 0 40" stroke="#c8102e" stroke-width="4"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="14"/><path d="M30 0v40M0 20h60" stroke="#c8102e" stroke-width="8"/></svg>',
    pl: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="20" fill="#fff"/><rect y="20" width="60" height="20" fill="#dc143c"/></svg>'
  };
  let googleScriptRequested = false;
  let translateInitialized = false;
  let languageApplyAttempts = 0;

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
    const selected = language in FLAG_SVGS ? language : 'uk';
    flag.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(FLAG_SVGS[selected]);
    flag.alt = FLAGS[selected];
    flag.setAttribute('aria-hidden', 'true');
    flag.loading = 'eager';
    container.replaceChildren(flag);
    container.classList.add('has-language-flag');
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
    const banners = document.querySelectorAll(
      'iframe.goog-te-banner-frame, iframe.skiptranslate, .goog-te-banner-frame, .goog-te-balloon-frame, #goog-gt-tt'
    );
    banners.forEach(function (element) {
      element.style.setProperty('display', 'none', 'important');
      element.style.setProperty('visibility', 'hidden', 'important');
      element.style.setProperty('height', '0', 'important');
      element.style.setProperty('width', '0', 'important');
      const wrapper = element.closest('body > .skiptranslate');
      if (wrapper) wrapper.remove();
      else if (element.matches('iframe.goog-te-banner-frame, .goog-te-banner-frame')) element.remove();
    });

    document.querySelectorAll('body > .skiptranslate').forEach(function (wrapper) {
      if (wrapper.querySelector('iframe.goog-te-banner-frame, iframe.skiptranslate, .goog-te-banner-frame')) {
        wrapper.remove();
      }
    });

    function setZero(element, property) {
      if (element.style.getPropertyValue(property) !== '0px' ||
          element.style.getPropertyPriority(property) !== 'important') {
        element.style.setProperty(property, '0px', 'important');
      }
    }
    if (document.body) {
      setZero(document.body, 'top');
      setZero(document.body, 'margin-top');
    }
    setZero(document.documentElement, 'top');
    setZero(document.documentElement, 'margin-top');
  }

  function watchGoogleBanner() {
    suppressGoogleBanner();
    const observer = new MutationObserver(function () {
      suppressGoogleBanner();
    });
    observer.observe(document.documentElement, {
      childList: true, subtree: true, attributes: true,
      attributeFilter: ['style', 'class']
    });
    window.addEventListener('load', suppressGoogleBanner);
    window.setInterval(suppressGoogleBanner, 700);
  }

  function applySelectedLanguage() {
    const language = readLanguage();
    if (language === 'uk') return;

    const combo = document.querySelector('.goog-te-combo');
    if (combo) {
      if (combo.value !== language) {
        combo.value = language;
        combo.dispatchEvent(new Event('change', { bubbles: true }));
      }
      languageApplyAttempts = 0;
      return;
    }

    if (languageApplyAttempts++ < 40) {
      window.setTimeout(applySelectedLanguage, 250);
    } else {
      document.documentElement.setAttribute('data-translation-error', 'true');
    }
  }

  function initGoogleTranslate() {
    if (!window.google || !window.google.translate || !window.google.translate.TranslateElement) return;
    if (!translateInitialized) {
      new window.google.translate.TranslateElement({
        pageLanguage: 'uk',
        includedLanguages: 'en,pl',
        autoDisplay: false
      }, 'google_translate_element');
      translateInitialized = true;
    }
    languageApplyAttempts = 0;
    window.setTimeout(applySelectedLanguage, 250);
  }

  window.googleTranslateElementInit = initGoogleTranslate;

  function loadGoogleTranslate() {
    if (window.google && window.google.translate && window.google.translate.TranslateElement) {
      initGoogleTranslate();
      return;
    }
    if (googleScriptRequested) return;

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

  function clearTranslationCookies() {
    const host = location.hostname;
    document.cookie = 'googtrans=; path=/; max-age=0; SameSite=Lax';
    document.cookie = 'googtrans=; path=/; domain=' + host + '; max-age=0; SameSite=Lax';
    try { localStorage.setItem(LANGUAGE_KEY, 'uk'); } catch (_) {}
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

    if (language === 'uk') {
      clearTranslationCookies();
      window.location.reload();
      return;
    }

    setTranslationCookie(language);
    renderLanguage();
    document.documentElement.removeAttribute('data-translation-error');
    languageApplyAttempts = 0;
    loadGoogleTranslate();
    applySelectedLanguage();
  });


  renderLanguage();
  watchGoogleBanner();
  if (readLanguage() !== 'uk') loadGoogleTranslate();
})();
