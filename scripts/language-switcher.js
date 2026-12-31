(function () {
  'use strict';

  const supported = new Set(['uk', 'en', 'pl']);

  function getProjectBase(pathname) {
    const parts = pathname.split('/').filter(Boolean);
    const projectIndex = parts.lastIndexOf('Neuro_Mamontov');

    if (projectIndex !== -1) {
      return '/' + parts.slice(0, projectIndex + 1).join('/') + '/';
    }

    const languageIndex = parts.findIndex(part => part === 'en' || part === 'pl');
    if (languageIndex !== -1) {
      return '/' + parts.slice(0, languageIndex).join('/') + (languageIndex ? '/' : '');
    }

    return '/';
  }

  function getRelativePage(pathname) {
    const parts = pathname.split('/').filter(Boolean);
    const projectIndex = parts.lastIndexOf('Neuro_Mamontov');
    const relative = projectIndex !== -1 ? parts.slice(projectIndex + 1) : parts.slice();

    if (relative[0] === 'en' || relative[0] === 'pl') {
      relative.shift();
    }

    return relative.join('/');
  }

  function buildTarget(language) {
    const base = getProjectBase(window.location.pathname);
    const relative = getRelativePage(window.location.pathname);
    const languagePrefix = language === 'uk' ? '' : language + '/';
    return base + languagePrefix + relative + window.location.search + window.location.hash;
  }

  function handleLanguageClick(event) {
    const target = event.target && event.target.closest
      ? event.target.closest('[data-translate-lang]')
      : null;

    if (!target) return;

    const language = target.getAttribute('data-translate-lang');
    if (!supported.has(language)) return;

    event.preventDefault();
    event.stopPropagation();

    try {
      window.localStorage.setItem('neuro_guide_language', language);
    } catch (error) {
      // Language navigation must work even when storage is unavailable.
    }

    window.location.assign(buildTarget(language));
  }

  document.addEventListener('click', handleLanguageClick, true);

  const pathParts = window.location.pathname.split('/').filter(Boolean);
  const language = pathParts.includes('en') ? 'en' : pathParts.includes('pl') ? 'pl' : 'uk';

  document.documentElement.lang = language;
  document.querySelectorAll('[data-current-flag]').forEach(function (element) {
    element.textContent = language === 'en' ? '🇬🇧' : language === 'pl' ? '🇵🇱' : '🇺🇦';
  });
  document.querySelectorAll('[data-translate-lang]').forEach(function (button) {
    button.setAttribute('aria-pressed', String(button.getAttribute('data-translate-lang') === language));
  });
})();