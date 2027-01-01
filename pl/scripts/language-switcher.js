(function () {
  'use strict';

  const flags = {
    uk: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" rx="7" fill="#fff"/><clipPath id="c"><rect width="60" height="40" rx="7"/></clipPath><g clip-path="url(#c)"><rect width="60" height="20" fill="#0057b8"/><rect y="20" width="60" height="20" fill="#ffd700"/></g><rect x="1" y="1" width="58" height="38" rx="6" fill="none" stroke="#fff" stroke-width="2"/></svg>',
    en: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><defs><clipPath id="c"><rect width="60" height="40" rx="7"/></clipPath></defs><g clip-path="url(#c)"><rect width="60" height="40" fill="#012169"/><path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="10"/><path d="M0 0L60 40M60 0L0 40" stroke="#c8102e" stroke-width="4"/><path d="M30 0V40M0 20H60" stroke="#fff" stroke-width="16"/><path d="M30 0V40M0 20H60" stroke="#c8102e" stroke-width="8"/></g><rect x="1" y="1" width="58" height="38" rx="6" fill="none" stroke="#fff" stroke-width="2"/></svg>',
    pl: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" rx="7" fill="#fff"/><path d="M0 20H60V40H0Z" fill="#dc143c"/><rect x="1" y="1" width="58" height="38" rx="6" fill="none" stroke="#fff" stroke-width="2"/></svg>'
  };

  const labels = {
    uk: ['uk', 'ua', 'українська', 'український', 'ukrainian', 'ukraiński', 'ukrainski'],
    en: ['en', 'english', 'англійська', 'английский'],
    pl: ['pl', 'polski', 'polish', 'польська', 'польский']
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
    if (repoIndex >= 0) return '/' + parts.slice(0, repoIndex + 1).join('/') + '/';
    return '/';
  }

  function relativePage(pathname) {
    const parts = pathname.split('/').filter(Boolean);
    const repoIndex = parts.lastIndexOf('Neuro_Mamontov');
    const relative = repoIndex >= 0 ? parts.slice(repoIndex + 1) : parts.slice();
    if (relative[0] === 'en' || relative[0] === 'pl') relative.shift();
    return relative.join('/') || 'index.html';
  }

  function identifyLanguage(button) {
    const flag = button.querySelector('[data-flag-code], img, span[aria-hidden="true"]');
    const explicit = flag && (flag.getAttribute('data-flag-code') || flag.getAttribute('alt') || flag.textContent || '');
    const content = (String(explicit) + ' ' + (button.getAttribute('aria-label') || '') + ' ' + button.textContent).toLowerCase();
    if (content.includes('🇺🇦') || content.includes('ukrain') || content.includes('україн') || content.includes('ukrai')) return 'uk';
    if (content.includes('🇬🇧') || content.includes('english') || content.includes('англій')) return 'en';
    if (content.includes('🇵🇱') || content.includes('polski') || content.includes('polish') || content.includes('поль')) return 'pl';
    const code = button.getAttribute('data-translate-lang');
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

  function decorateFlags(currentLanguage) {
    document.querySelectorAll('[data-current-flag]').forEach(element => {
      element.replaceChildren(sticker(currentLanguage));
      element.setAttribute('aria-hidden', 'true');
    });
    document.querySelectorAll('.language-options [data-translate-lang], [data-language-option]').forEach(button => {
      const language = identifyLanguage(button);
      if (!language) return;
      button.dataset.translateLang = language;
      button.replaceChildren(sticker(language), document.createTextNode(
        language === 'uk' ? 'Українська' : language === 'en' ? 'English' : 'Polski'
      ));
      button.setAttribute('aria-pressed', String(language === currentLanguage));
    });
  }

  function navigate(language) {
    const base = projectBase(location.pathname);
    const page = relativePage(location.pathname);
    const prefix = language === 'uk' ? '' : language + '/';
    try { localStorage.setItem('neuro_guide_language', language); } catch (_) {}
    location.assign(base + prefix + page + location.search + location.hash);
  }

  function init() {
    const language = localeFromPath(location.pathname);
    document.documentElement.lang = language;
    decorateFlags(language);

    document.addEventListener('click', function (event) {
      const target = event.target instanceof Element ? event.target : event.target && event.target.parentElement;
      const button = target && target.closest('.language-options button, [data-language-option]');
      if (!button) return;
      const nextLanguage = identifyLanguage(button);
      if (!nextLanguage) return;
      event.preventDefault();
      event.stopPropagation();
      navigate(nextLanguage);
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();