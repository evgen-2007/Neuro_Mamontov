(function () {
    const STORAGE_KEY = 'neuro_guide_theme';
    const ROOT = document.documentElement;
    const STYLE_ID = 'neuro-guide-theme-runtime';

    const THEME_CSS = `
        /* Theme switch icons: clear sun for light mode, clear crescent for dark mode. */
        .site-header .header-container .theme-toggle-btn {
            width: 46px !important; height: 46px !important; min-width: 46px !important; min-height: 46px !important;
            padding: 0 !important; display: grid !important; place-items: center !important;
            border-radius: 14px !important; overflow: hidden !important;
            background: #fff !important; border: 1px solid #dbe3ef !important;
            box-shadow: 0 2px 9px rgba(15,23,42,.09) !important;
            transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease !important;
        }
        .site-header .header-container .theme-toggle-btn:hover {
            transform: translateY(-2px) !important; border-color: #93c5fd !important;
            box-shadow: 0 7px 18px rgba(37,99,235,.17) !important;
        }
        .site-header .header-container .theme-toggle-icon {
            width: 28px !important; height: 28px !important; display: grid !important;
            place-items: center !important; font-size: 0 !important; line-height: 0 !important;
        }
        .site-header .header-container .theme-icon-svg { width: 28px !important; height: 28px !important; display: block !important; }
        .site-header .header-container .theme-icon-sun { color: #f59e0b !important; filter: drop-shadow(0 1px 1px rgba(180,83,9,.2)); }
        .site-header .header-container .theme-icon-moon { color: #818cf8 !important; filter: drop-shadow(0 1px 2px rgba(79,70,229,.24)); }
        html[data-theme="dark"] .site-header .header-container .theme-toggle-btn { background: #172338 !important; border-color: #475569 !important; }
        .site-header .header-container .theme-toggle-btn:active { transform: scale(.95) !important; }
        @media (prefers-reduced-motion: reduce) { .site-header .header-container .theme-toggle-btn { transition: none !important; } .site-header .header-container .theme-toggle-btn:hover { transform: none !important; } }


        /* Refined theme switch: a clean sun disc and a soft crescent, not text glyphs. */
        .theme-toggle-btn{display:grid!important;place-items:center;position:relative;overflow:hidden;min-width:42px;min-height:42px;border-radius:13px!important;border:1px solid var(--border-subtle,#cbd5e1)!important;background:var(--bg-surface,#fff)!important;color:var(--text-primary,#172554)!important;box-shadow:0 2px 8px rgba(15,23,42,.08);transition:transform .2s ease,background-color .2s ease,border-color .2s ease,box-shadow .2s ease}
        .theme-toggle-btn:hover{transform:translateY(-2px) rotate(-4deg);box-shadow:0 7px 16px rgba(37,99,235,.16);border-color:var(--accent-primary,#2563eb)!important}
        .theme-toggle-btn:active{transform:scale(.94)}.theme-toggle-btn:focus-visible{outline:3px solid color-mix(in srgb,var(--accent-primary,#2563eb) 48%,transparent);outline-offset:3px}
        .theme-toggle-icon{display:grid;place-items:center;width:23px;height:23px;line-height:1}.theme-icon-svg{display:block;width:23px;height:23px;overflow:visible;transition:transform .35s cubic-bezier(.2,.8,.2,1),filter .25s ease}.theme-toggle-btn:hover .theme-icon-sun{transform:rotate(22deg) scale(1.08);filter:drop-shadow(0 0 4px rgba(245,158,11,.4))}.theme-toggle-btn:hover .theme-icon-moon{transform:rotate(-13deg) scale(1.08);filter:drop-shadow(0 0 4px rgba(129,140,248,.42))}
        html[data-theme="dark"] .theme-toggle-btn{background:#172338!important;color:#c7d2fe!important;border-color:#475569!important}
        html[data-theme="light"] .theme-toggle-btn{background:#fff!important;color:#d97706!important}
        @media(prefers-reduced-motion:reduce){.theme-toggle-btn,.theme-icon-svg{transition:none!important}.theme-toggle-btn:hover{transform:none}}


        /* Contact intro intentionally mirrors the homepage hero, without its badge. */
        html[data-theme] .contacts-page-banner {
            display: block !important;
            box-sizing: border-box !important;
            padding: 2.25rem 2.25rem !important;
            margin-bottom: 1.75rem !important;
            border-radius: 14px !important;
            background: linear-gradient(135deg, #172554 0%, #1e3a8a 58%, #1d4ed8 100%) !important;
            color: #ffffff !important;
            box-shadow: 0 10px 25px -5px rgba(23, 37, 84, 0.22) !important;
            border: 1px solid rgba(147, 197, 253, 0.25) !important;
        }
        html[data-theme] .contacts-page-banner :is(h1, p, span, strong, small) {
            color: #ffffff !important;
            opacity: 1 !important;
        }
        html[data-theme] .contacts-page-banner p { color: #e2e8f0 !important; }
        html[data-theme] .contacts-page-banner .contacts-banner-eyebrow { display: none !important; }

        /* Keep the selected theme and native controls in sync on mobile browsers. */
        html[data-theme="light"] { color-scheme: light !important; }
        html[data-theme="dark"] { color-scheme: dark !important; }

        /* Homepage cards and search controls use a deliberate palette in both themes. */
        html[data-theme="light"] main .home-search-panel,
        html[data-theme="light"] main .home-stat,
        html[data-theme="light"] main .home-category-card,
        html[data-theme="light"] main .home-step {
            background: #ffffff !important;
            background-color: #ffffff !important;
            color: #0f172a !important;
            border-color: #cbd5e1 !important;
        }
        html[data-theme="light"] main .home-search-form input {
            background: #ffffff !important;
            background-color: #ffffff !important;
            color: #0f172a !important;
            border-color: #cbd5e1 !important;
            -webkit-text-fill-color: #0f172a !important;
        }
        html[data-theme="light"] main .home-search-form input::placeholder {
            color: #64748b !important;
            -webkit-text-fill-color: #64748b !important;
            opacity: 1 !important;
        }
        html[data-theme="light"] main :is(.home-search-panel, .home-stat, .home-category-card, .home-step) :is(h2, h3, p, strong, span) {
            color: inherit;
        }

        html[data-theme="dark"] main .home-search-panel,
        html[data-theme="dark"] main .home-stat,
        html[data-theme="dark"] main .home-category-card,
        html[data-theme="dark"] main .home-step {
            background: #1e293b !important;
            background-color: #1e293b !important;
            color: #f8fafc !important;
            border-color: #475569 !important;
        }
        html[data-theme="dark"] main .home-search-form input {
            background: #172338 !important;
            background-color: #172338 !important;
            color: #f8fafc !important;
            border-color: #475569 !important;
            -webkit-text-fill-color: #f8fafc !important;
        }
        html[data-theme="dark"] main .home-search-form input::placeholder {
            color: #cbd5e1 !important;
            -webkit-text-fill-color: #cbd5e1 !important;
            opacity: 1 !important;
        }
        html[data-theme="dark"] main :is(.home-search-panel, .home-stat, .home-category-card, .home-step) :is(h2, h3, p, strong, span) {
            color: inherit;
        }

        @media (max-width: 600px) {
            html[data-theme] .contacts-page-banner { padding: 1.5rem 1.25rem !important; }
        }

        /* =========================================================
           ФУТЕР, БАНЕРИ ТА КНОПКИ ДІЙ: ЗАВЖДИ ЧІТКИЙ БІЛИЙ ТЕКСТ
           ========================================================= */
        html[data-theme] footer,
        html[data-theme] footer *,
        html[data-theme] footer p,
        html[data-theme] footer a,
        html[data-theme] footer span,
        html[data-theme] footer small {
            color: #ffffff !important;
            opacity: 1 !important;
        }

        html[data-theme] .page-header-banner,
        html[data-theme] .page-header-banner *,
        html[data-theme] .page-header-banner h1,
        html[data-theme] .page-header-banner p,
        html[data-theme] .page-header-banner span {
            color: #ffffff !important;
            opacity: 1 !important;
        }

        /* Синій банер сторінки новин завжди має світлий текст
           незалежно від обраної теми сайту. */
        html[data-theme] .news-page-banner,
        html[data-theme] .news-page-banner *,
        html[data-theme] .news-page-banner h1,
        html[data-theme] .news-page-banner p,
        html[data-theme] .news-page-banner span {
            color: #ffffff !important;
            opacity: 1 !important;
        }

        /* Явно исключаем баннер новостей из общих правил светлой темы,
           которые иначе могут перекрашивать заголовок и описание в чёрный. */
        html[data-theme="light"] main .news-page-banner,
        html[data-theme="light"] main .news-page-banner :is(h1, p, span, strong) {
            color: #ffffff !important;
            opacity: 1 !important;
        }

        /* Текст на синих кнопках внешних книг всегда белый и видимый
           в обеих темах; общие правила ссылок не должны его перекрашивать. */
        html[data-theme] a.literature-single-btn,
        html[data-theme] a.literature-single-btn:visited,
        html[data-theme] a.literature-single-btn:hover,
        html[data-theme] a.literature-single-btn:focus,
        html[data-theme] a.literature-single-btn * {
            color: #ffffff !important;
            opacity: 1 !important;
            text-decoration: none !important;
        }

        html[data-theme] a.literature-cta-btn,
        html[data-theme] a.literature-cta-btn:hover,
        html[data-theme] a.literature-cta-btn:focus,
        html[data-theme] a.literature-cta-btn *,
        html[data-theme] #downloadSelectedBtn,
        html[data-theme] #downloadSelectedBtn *,
        html[data-theme] .lit-action-btn,
        html[data-theme] .lit-action-btn * {
            color: #ffffff !important;
            opacity: 1 !important;
        }

        /* =========================================================
           ПРИБИРАННЯ ЗАЙВОГО ПІДКРЕСЛЕННЯ З ТЕКСТУ КАРТОК І ПОСИЛАНЬ-КАРТОК
           ========================================================= */
        html[data-theme] a.card,
        html[data-theme] a.card:hover,
        html[data-theme] a.card:focus,
        html[data-theme] a.card *,
        html[data-theme] a.card:hover *,
        html[data-theme] a.card:focus * {
            text-decoration: none !important;
        }

        html[data-theme] a.card:hover .card-open-hint,
        html[data-theme] a.card:focus .card-open-hint {
            text-decoration: underline !important;
        }

        /* =========================================================
           СВІТЛА ТЕМА (data-theme="light")
           ========================================================= */
        html[data-theme="light"],
        html[data-theme="light"] body {
            background: #f8fafc !important;
            background-color: #f8fafc !important;
            color: #0f172a !important;
        }

        html[data-theme="light"] :is(main, .form-container-card) {
            color: #0f172a !important;
        }

        html[data-theme="light"] :is(
            .home-panel,
            .card,
            .group-card,
            .category-card,
            .content-card,
            .detail-article,
            .detail-card,
            .diagnosis-card,
            .info-card,
            .form-container-card,
            .contact-card,
            .definition-list,
            .faq-item,
            .breadcrumb-nav,
            .breadcrumbs,
            .table-responsive,
            .table-wrapper,
            .media-box,
            .about-content,
            .page-toc
        ) {
            background-color: #ffffff !important;
            color: #0f172a !important;
            border-color: #cbd5e1 !important;
        }

        html[data-theme="light"] :is(
            .callout-box,
            .note-box,
            .coding-note,
            .info-box,
            .ref-callout,
            [class*="note"],
            [class*="callout"]
        ):not(.callout-alert) {
            background-color: #f1f5f9 !important;
            color: #0f172a !important;
        }

        html[data-theme="light"] :is(
            .card-stats,
            .card-stat,
            .stat-box,
            .stats-box,
            [class*="stat"]
        ) {
            background-color: #f1f5f9 !important;
            color: #0f172a !important;
        }

        html[data-theme="light"] :is(
            .callout-alert,
            div[style*="background: #fef2f2"],
            div[style*="background-color: #fef2f2"]
        ) {
            background: #fef2f2 !important;
            background-color: #fef2f2 !important;
            color: #7f1d1d !important;
            border-left-color: #ef4444 !important;
        }

        html[data-theme="light"] :is(
            .callout-alert,
            div[style*="background: #fef2f2"],
            div[style*="background-color: #fef2f2"]
        ) h3 {
            color: #991b1b !important;
        }

        html[data-theme="light"] :is(
            .callout-alert,
            div[style*="background: #fef2f2"],
            div[style*="background-color: #fef2f2"]
        ) p {
            color: #7f1d1d !important;
        }

        html[data-theme="light"] :is(
            .icd-badge,
            [class*="badge"]:not(.hero-badge),
            span[style*="background: #e0f2fe"],
            span[style*="background-color: #e0f2fe"]
        ) {
            background: #e0f2fe !important;
            background-color: #e0f2fe !important;
            color: #0369a1 !important;
            text-decoration: none !important;
        }

        html[data-theme="light"] table,
        html[data-theme="light"] th,
        html[data-theme="light"] td,
        html[data-theme="light"] caption {
            background-color: #ffffff !important;
            color: #0f172a !important;
            border-color: #cbd5e1 !important;
        }

        html[data-theme="light"] thead th {
            background-color: #e2e8f0 !important;
            color: #0f172a !important;
        }

        html[data-theme="light"] :is(main, .form-container-card) :is(
            h1, h2, h3, h4, p, li, dt, dd, label, legend, summary, strong, span, data, time
        ):not(.hero-banner):not(.hero-banner *):not(.page-header-banner):not(.page-header-banner *):not(.news-page-banner):not(.news-page-banner *):not(.na-hero):not(.na-hero *):not(.hero-btn-primary):not(.hero-btn-secondary):not(.literature-cta-btn):not(.literature-cta-btn *):not(#downloadSelectedBtn):not(#downloadSelectedBtn *):not(.lit-action-btn):not(.lit-action-btn *) {
            color: #0f172a !important;
        }

        html[data-theme="light"] :is(main, .form-container-card) a:not(.card):not(.hero-btn-primary):not(.hero-btn-secondary):not(.literature-cta-btn) {
            color: #1d4ed8 !important;
        }

        html[data-theme="light"] :is(main, .form-container-card) :is(input, select, textarea):not(.site-header input):not(.na-options input) {
            background-color: #ffffff !important;
            color: #0f172a !important;
            border-color: #94a3b8 !important;
        }

        /* =========================================================
           ТЕМНА ТЕМА (data-theme="dark")
           ========================================================= */
        html[data-theme="dark"],
        html[data-theme="dark"] body {
            background: #0b1120 !important;
            background-color: #0b1120 !important;
            color: #ffffff !important;
        }

        html[data-theme="dark"] :is(main, .form-container-card) {
            color: #ffffff !important;
        }

        html[data-theme="dark"] :is(
            .home-panel,
            .card,
            .group-card,
            .category-card,
            .content-card,
            .detail-article,
            .detail-card,
            .diagnosis-card,
            .info-card,
            .form-container-card,
            .contact-card,
            .definition-list,
            .faq-item,
            .breadcrumb-nav,
            .breadcrumbs,
            .table-responsive,
            .table-wrapper,
            .media-box,
            .about-content,
            .page-toc
        ) {
            background: #111827 !important;
            background-color: #111827 !important;
            color: #ffffff !important;
            border-color: #334155 !important;
        }

        html[data-theme="dark"] :is(
            .callout-box,
            .note-box,
            .coding-note,
            .info-box,
            .ref-callout,
            [class*="note"],
            [class*="callout"]
        ):not(.callout-alert) {
            background: #162232 !important;
            background-color: #162232 !important;
            color: #ffffff !important;
        }

        html[data-theme="dark"] :is(
            .callout-box,
            .note-box,
            .coding-note,
            .info-box,
            .ref-callout,
            [class*="note"],
            [class*="callout"]
        ):not(.callout-alert) :is(h1, h2, h3, h4, h5, h6, p, li, span, strong, code) {
            color: #ffffff !important;
        }

        html[data-theme="dark"] :is(
            .card-stats,
            .card-stat,
            .stat-box,
            .stats-box,
            [class*="stat"]
        ) {
            background: #1e293b !important;
            background-color: #1e293b !important;
            color: #ffffff !important;
            border-color: #3b82f6 !important;
        }

        html[data-theme="dark"] :is(
            .callout-alert,
            div[style*="background: #fef2f2"],
            div[style*="background-color: #fef2f2"]
        ) {
            background: #2b1215 !important;
            background-color: #2b1215 !important;
            color: #ffffff !important;
            border-left-color: #ef4444 !important;
        }

        html[data-theme="dark"] :is(
            .callout-alert,
            div[style*="background: #fef2f2"],
            div[style*="background-color: #fef2f2"]
        ) :is(h1, h2, h3, h4, p, span, strong) {
            color: #ffffff !important;
        }

        html[data-theme="dark"] :is(
            .icd-badge,
            [class*="badge"]:not(.hero-badge),
            span[style*="background: #e0f2fe"],
            span[style*="background-color: #e0f2fe"]
        ) {
            background: #1e3a8a !important;
            background-color: #1e3a8a !important;
            color: #ffffff !important;
            text-decoration: none !important;
        }

        html[data-theme="dark"] table,
        html[data-theme="dark"] td,
        html[data-theme="dark"] caption {
            background: #111827 !important;
            background-color: #111827 !important;
            color: #ffffff !important;
            border-color: #334155 !important;
        }

        html[data-theme="dark"] th,
        html[data-theme="dark"] thead th,
        html[data-theme="dark"] tbody tr:nth-child(even) td {
            background: #1e293b !important;
            background-color: #1e293b !important;
            color: #ffffff !important;
        }

        html[data-theme="dark"] :is(main, .form-container-card) :is(
            h1, h2, h3, h4, p, li, dt, dd, label, legend, summary, strong, span, data, time
        ):not(.hero-banner):not(.hero-banner *):not(.page-header-banner):not(.page-header-banner *):not(.news-page-banner):not(.news-page-banner *):not(.na-hero):not(.na-hero *):not(.hero-btn-primary):not(.hero-btn-secondary):not(.literature-cta-btn):not(.literature-cta-btn *):not(#downloadSelectedBtn):not(#downloadSelectedBtn *):not(.lit-action-btn):not(.lit-action-btn *) {
            color: #ffffff !important;
        }

        html[data-theme="dark"] :is(main, .form-container-card) a:not(.card):not(.hero-btn-primary):not(.hero-btn-secondary):not(.literature-cta-btn) {
            color: #93c5fd !important;
        }

        html[data-theme="dark"] :is(main, .form-container-card) :is(input, select, textarea):not(.site-header input):not(.na-options input) {
            background: #1e293b !important;
            background-color: #1e293b !important;
            color: #ffffff !important;
            border-color: #475569 !important;
        }

        html[data-theme="dark"] .hero-banner .hero-btn-primary {
            background-color: #ffffff !important;
            color: #172554 !important;
        }

        /* Homepage assistant CTA: keep every glyph white against its blue surface,
           overriding broad light/dark theme link and span rules. */
        html[data-theme] main a.home-assistant-link,
        html[data-theme] main a.home-assistant-link:link,
        html[data-theme] main a.home-assistant-link:visited,
        html[data-theme] main a.home-assistant-link:hover,
        html[data-theme] main a.home-assistant-link:focus,
        html[data-theme] main a.home-assistant-link:active,
        html[data-theme] main a.home-assistant-link *,
        html[data-theme] main a.home-assistant-link:hover *,
        html[data-theme] main a.home-assistant-link:focus * {
            color: #ffffff !important;
            -webkit-text-fill-color: #ffffff !important;
            opacity: 1 !important;
            text-decoration: none !important;
        }
    `;

    let memoryTheme = null;

    function ensureRuntimeStyle() {
        if (document.getElementById(STYLE_ID)) return;
        const styleEl = document.createElement('style');
        styleEl.id = STYLE_ID;
        styleEl.textContent = THEME_CSS;
        (document.head || document.documentElement).appendChild(styleEl);
    }

    function readTheme() {
        if (memoryTheme === 'light' || memoryTheme === 'dark') {
            return memoryTheme;
        }

        try {
            const fromWindowName = window.name && window.name.match(/neuro_theme=(light|dark)/);
            if (fromWindowName && (fromWindowName[1] === 'light' || fromWindowName[1] === 'dark')) {
                memoryTheme = fromWindowName[1];
                return memoryTheme;
            }
        } catch (_) {}

        try {
            const stored = window.localStorage.getItem(STORAGE_KEY);
            if (stored === 'light' || stored === 'dark') {
                memoryTheme = stored;
                return stored;
            }
        } catch (_) {}

        try {
            const match = document.cookie.match(new RegExp('(?:^|; )' + STORAGE_KEY + '=([^;]*)'));
            if (match && (match[1] === 'light' || match[1] === 'dark')) {
                memoryTheme = match[1];
                return match[1];
            }
        } catch (_) {}

        try {
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                return 'dark';
            }
        } catch (_) {}

        return 'light';
    }

    function persistTheme(theme) {
        memoryTheme = theme;

        try {
            if (typeof window.name === 'string') {
                if (/neuro_theme=(light|dark)/.test(window.name)) {
                    window.name = window.name.replace(/neuro_theme=(light|dark)/, 'neuro_theme=' + theme);
                } else {
                    window.name = (window.name ? window.name + ';' : '') + 'neuro_theme=' + theme;
                }
            }
        } catch (_) {}

        try {
            window.localStorage.setItem(STORAGE_KEY, theme);
        } catch (_) {}

        try {
            document.cookie = STORAGE_KEY + '=' + theme + '; path=/; max-age=31536000; SameSite=Lax';
        } catch (_) {}
    }

    function updateButtons(theme) {
        const isDark = theme === 'dark';
        const buttons = document.querySelectorAll('[data-theme-toggle]');
        for (let i = 0; i < buttons.length; i++) {
            const btn = buttons[i];
            btn.setAttribute('aria-pressed', String(isDark));
            btn.dataset.activeTheme = theme;
            const icon = isDark
                ? '<svg class="theme-icon-svg theme-icon-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.3 15.25A8.7 8.7 0 0 1 8.75 3.7 8.9 8.9 0 1 0 20.3 15.25Z" fill="currentColor"/></svg>'
                : '<svg class="theme-icon-svg theme-icon-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.15" fill="none" stroke="currentColor" stroke-width="1.9"/><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/></g></svg>';
            btn.innerHTML = '<span class="theme-toggle-icon" aria-hidden="true">' + icon + '</span>';
            btn.title = isDark ? 'Темна тема увімкнена — натисніть для світлої' : 'Світла тема увімкнена — натисніть для темної';
            btn.setAttribute('aria-label', isDark ? 'Перемкнути на світлу тему' : 'Перемкнути на темну тему');
        }
    }

    function applyTheme(theme, shouldSave) {
        const resolved = theme === 'dark' ? 'dark' : 'light';
        ensureRuntimeStyle();
        ROOT.setAttribute('data-theme', resolved);
        if (document.body) {
            document.body.setAttribute('data-theme', resolved);
        }
        if (shouldSave) {
            persistTheme(resolved);
        }
        updateButtons(resolved);
    }

    function toggleTheme(event) {
        if (event && typeof event.preventDefault === 'function') {
            event.preventDefault();
        }
        const current = ROOT.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        applyTheme(next, true);
    }

    applyTheme(readTheme(), false);

    document.addEventListener(
        'click',
        function (event) {
            const target = event.target;
            const btn = target && typeof target.closest === 'function'
                ? target.closest('[data-theme-toggle]')
                : null;
            if (!btn) return;
            toggleTheme(event);
        },
        true
    );

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            applyTheme(readTheme(), false);
        });
    } else {
        updateButtons(ROOT.getAttribute('data-theme') || readTheme());
    }

    window.addEventListener('load', function () {
        applyTheme(readTheme(), false);
    });

    window.addEventListener('storage', function (event) {
        if (event && event.key === STORAGE_KEY) {
            memoryTheme = null;
            applyTheme(readTheme(), false);
        }
    });
})();


// Load shared motion feedback without creating global lexical bindings.
(function loadSharedMotionModule() {
    const scriptUrl = document.currentScript?.src ? new URL("motion.js", document.currentScript.src).href : null;
    if (scriptUrl) import(scriptUrl).catch(error => console.warn("Motion module unavailable:", error));
})();
