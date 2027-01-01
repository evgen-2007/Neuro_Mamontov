(function () {
  'use strict';

  const flags = {
    uk: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><defs><clipPath id="uk-clip"><rect width="60" height="40" rx="7"/></clipPath></defs><g clip-path="url(#uk-clip)"><rect width="60" height="20" fill="#0057b8"/><rect y="20" width="60" height="20" fill="#ffd700"/></g></svg>',
    en: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><defs><clipPath id="en-clip"><rect width="60" height="40" rx="7"/></clipPath></defs><g clip-path="url(#en-clip)"><rect width="60" height="40" fill="#012169"/><path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="10"/><path d="M0 0L60 40M60 0L0 40" stroke="#c8102e" stroke-width="4"/><path d="M30 0V40M0 20H60" stroke="#fff" stroke-width="16"/><path d="M30 0V40M0 20H60" stroke="#c8102e" stroke-width="8"/></g></svg>',
    pl: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><defs><clipPath id="pl-clip"><rect width="60" height="40" rx="7"/></clipPath></defs><g clip-path="url(#pl-clip)"><rect width="60" height="20" fill="#fff"/><rect y="20" width="60" height="20" fill="#dc143c"/></g></svg>'
  };

  function localeFromPath(pathname) {
    const parts = pathname.split('/').filter(Boolean);
    const repoIndex = parts.lastIndexOf('Neuro_Mamontov');
    const relative = repoIndex >= 0 ? parts.slice(repoIndex + 1) : parts;
    return relative[0] === 'en' || relative[0] === 'pl' ? relative[0] : 'uk';
  }

  function projectBase(pathname) {
    const parts = pathname.split('/').filter(Boolean);
    const repoIndex = parts.lastIndexOf('Neuro_Mamontov');
    return repoIndex >= 0 ? '/' + parts.slice(0, repoIndex + 1).join('/') + '/' : '/';
  }

  function relativePage(pathname) {
    const parts = pathname.split('/').filter(Boolean);
    const repoIndex = parts.lastIndexOf('Neuro_Mamontov');
    const relative = repoIndex >= 0 ? parts.slice(repoIndex + 1) : parts.slice();
    if (relative[0] === 'en' || relative[0] === 'pl') relative.shift();
    return relative.join('/') || 'index.html';
  }

  function languageFor(button) {
    const text = [
      button.getAttribute('data-locale') || '',
      button.getAttribute('aria-label') || '',
      button.textContent || '',
      button.querySelector('img')?.alt || ''
    ].join(' ').toLowerCase();

    if (/🇺🇦|ukrain|ukraiń|україн|украин/.test(text)) return 'uk';
    if (/🇬🇧|english|англій|англий/.test(text)) return 'en';
    if (/🇵🇱|polski|polish|польськ|польск/.test(text)) return 'pl';

    const code = button.getAttribute('data-translate-lang') || button.getAttribute('data-language-option');
    return ['uk', 'en', 'pl'].includes(code) ? code : null;
  }

  function sticker(language) {
    const image = document.createElement('img');
    image.className = 'language-flag-sticker';
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    image.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(flags[language]);
    image.width = 30;
    image.height = 20;
    return image;
  }

  function decorate(language) {
    document.querySelectorAll('[data-current-flag]').forEach(element => {
      element.replaceChildren(sticker(language));
      element.setAttribute('aria-hidden', 'true');
    });

    document.querySelectorAll('.language-options button, [data-language-option]').forEach(button => {
      const code = languageFor(button);
      if (!code) return;
      button.dataset.translateLang = code;
      button.dataset.locale = code;
      button.setAttribute('aria-label', code === 'uk' ? 'Українська' : code === 'en' ? 'English' : 'Polski');
      button.replaceChildren(
        sticker(code),
        document.createTextNode(code === 'uk' ? 'Українська' : code === 'en' ? 'English' : 'Polski')
      );
      button.setAttribute('aria-pressed', String(code === language));
    });
  }

  function navigate(language) {
    const base = projectBase(window.location.pathname);
    const page = relativePage(window.location.pathname);
    const prefix = language === 'uk' ? '' : language + '/';
    const destination = base + prefix + page + window.location.search + window.location.hash;
    window.location.href = destination;
  }

  function init() {
    const language = localeFromPath(window.location.pathname);
    document.documentElement.lang = language;
    decorate(language);

    document.addEventListener('click', function (event) {
      const target = event.target instanceof Element ? event.target : event.target && event.target.parentElement;
      const button = target && target.closest('.language-options button, [data-language-option]');
      if (!button) return;
      const next = languageFor(button);
      if (!next) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      navigate(next);
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();