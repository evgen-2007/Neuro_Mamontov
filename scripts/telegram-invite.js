(() => {
  'use strict';
  if (document.querySelector('.neuro-telegram-widget')) return;

  const language = (document.documentElement.lang || 'uk').toLowerCase().slice(0,2);
  const copy = {
    uk: { title:'Нейроконсиліум', message:'Запрошуємо до групи та спілкування з колегами!', action:'Перейти до групи', close:'Закрити запрошення', open:'Відкрити запрошення до групи' },
    en: { title:'Neuroconsilium', message:'Join the group and connect with colleagues!', action:'Go to the group', close:'Close invitation', open:'Open group invitation' },
    pl: { title:'Neuroconsilium', message:'Dołącz do grupy i porozmawiaj z kolegami!', action:'Przejdź do grupy', close:'Zamknij zaproszenie', open:'Otwórz zaproszenie do grupy' }
  }[language] || {
    title:'Нейроконсиліум', message:'Запрошуємо до групи та спілкування з колегами!', action:'Перейти до групи', close:'Закрити запрошення', open:'Відкрити запрошення до групи'
  };

  const telegramIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M21.6 4.2 18.4 19c-.24 1.05-.86 1.31-1.75.82l-4.84-3.57-2.34 2.25c-.26.26-.48.48-.98.48l.35-4.93 8.97-8.1c.39-.35-.08-.55-.6-.2L6.12 12.9l-4.76-1.49c-1.04-.32-1.06-1.04.22-1.55L20.2 2.7c.86-.32 1.62.21 1.4 1.5Z"/></svg>';
  const closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m18 6-12 12M6 6l12 12"/></svg>';
  const widget = document.createElement('aside');
  widget.className = 'neuro-telegram-widget';
  widget.setAttribute('aria-label', copy.title);
  widget.innerHTML = `
    <section class="neuro-telegram-panel" id="neuroTelegramPanel" aria-labelledby="neuroTelegramTitle" aria-hidden="true">
      <div class="neuro-telegram-panel-head">
        <span class="neuro-telegram-panel-icon">${telegramIcon}</span>
        <h2 class="neuro-telegram-panel-title" id="neuroTelegramTitle"></h2>
        <button class="neuro-telegram-close" type="button"></button>
      </div>
      <p class="neuro-telegram-message"></p>
      <a class="neuro-telegram-link" href="https://t.me/+q7UxivW9ciA5ZjYy" target="_blank" rel="noopener noreferrer"></a>
    </section>
    <button class="neuro-telegram-launcher" type="button" aria-controls="neuroTelegramPanel" aria-expanded="false"></button>
  `;
  document.body.appendChild(widget);

  const panel = widget.querySelector('.neuro-telegram-panel');
  const launcher = widget.querySelector('.neuro-telegram-launcher');
  const close = widget.querySelector('.neuro-telegram-close');
  widget.querySelector('.neuro-telegram-panel-title').textContent = copy.title;
  widget.querySelector('.neuro-telegram-message').textContent = copy.message;
  widget.querySelector('.neuro-telegram-link').textContent = copy.action;
  close.innerHTML = closeIcon;
  close.setAttribute('aria-label', copy.close);
  launcher.innerHTML = telegramIcon;
  launcher.setAttribute('aria-label', copy.open);

  const setOpen = (open) => {
    widget.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', String(!open));
    launcher.setAttribute('aria-expanded', String(open));
  };
  launcher.addEventListener('click', () => setOpen(!widget.classList.contains('is-open')));
  close.addEventListener('click', () => {
    setOpen(false);
    launcher.focus();
    try { sessionStorage.setItem('neuroTelegramInviteDismissed', '1'); } catch (_) {}
  });

  window.setTimeout(() => {
    widget.classList.add('is-visible');
    let dismissed = false;
    try { dismissed = sessionStorage.getItem('neuroTelegramInviteDismissed') === '1'; } catch (_) {}
    if (!dismissed) window.setTimeout(() => setOpen(true), 650);
  }, 1100);
})();
