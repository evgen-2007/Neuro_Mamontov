(function () {
  'use strict';
  const dictionaries = {
    en: {
"← Назад до демієлінізуючих хвороб ЦНС": "← Back to CNS demyelinating diseases",
"← Назад до демієлінізуючих захворювань": "← Back to demyelinating diseases",
"← Назад до нейродегенеративних захворювань": "← Back to neurodegenerative diseases",
"← Назад до розладів з головним болем та епілепсії": "← Back to headache disorders and epilepsy",
"дисемінації у просторі (DIS)": "dissemination in space (DIS)",
"дисемінації у часі (DIT)": "dissemination in time (DIT)",
"демієлінізуючих вогнищ.": "of demyelinating lesions.",
"та": "and",
"або": "or",
"МКХ-11": "ICD-11",

"Українська": "Ukrainian",
"Визначення": "Definition",
"Механізм розвитку": "Mechanism",
"Основні клінічні прояви": "Main clinical features",
"Клінічні прояви": "Clinical manifestations",
"Діагностичний підхід": "Diagnostic approach",
"Причини та чинники ризику": "Causes and risk factors",
"Коли потрібне невідкладне дообстеження": "When urgent further investigation is needed",
"Код МКХ-11": "ICD-11 code",
"Важливо!": "Important!",
"Невідкладний стан!": "Medical emergency!",
"Лікування та клінічний менеджмент": "Treatment and clinical management",
"Увага: небезпека різкої відміни препаратів!": "Warning: abrupt medication withdrawal is dangerous!",
"Основні причини та чинники ризику": "Main causes and risk factors",
"Диференційна оцінка та тривожні ознаки": "Differential assessment and warning signs",
"Клінічні форми та перебіг": "Clinical forms and course",
"Етіологія та форми": "Aetiology and forms",
"Кардинальні моторні симптоми (типово асиметричний дебют):": "Cardinal motor symptoms (typically with asymmetric onset):",
"Продромальні та немоторні прояви (часто передують руховим на роки):": "Prodromal and non-motor manifestations (often preceding motor symptoms by years):",
"Пізні немоторні ускладнення:": "Late non-motor complications:",

      'Клінічний довідник: Неврологія (МКХ-11)': 'Clinical Neurology Guide (ICD-11)',
      'Головна': 'Home', 'Класифікації': 'Classifications', 'Новини': 'News',
      'Про проєкт': 'About', 'Література': 'Literature', 'Контакти': 'Contact',
      'Відкрити меню': 'Open menu', 'Основне меню': 'Main menu',
      'Змінити мову сторінки': 'Change page language', 'Перемкнути тему': 'Toggle theme',
      'Міжнародна класифікація хвороб • Блок 08 (МКХ-11)': 'International Classification of Diseases • Chapter 08 (ICD-11)',
      'НейроДовідник: клінічний довідник з неврології': 'NeuroGuide: Clinical Neurology Reference',
      'Навчальний клінічний каталог, побудований за логікою МКХ-11. На сайті доступні групи неврологічних захворювань, повна таблиця рубрик, аналітика та добірка корисної літератури з можливістю вибрати й завантажити потрібні матеріали.': 'An educational clinical catalogue structured according to ICD-11. The site provides groups of neurological disorders, a complete classification table, analytics, and a selection of useful literature that you can choose and download.',
      '📋 Повна таблиця МКХ-11 →': '📋 Full ICD-11 table →', '📰 Новини →': '📰 News →',
      '📊 Про проєкт та статистика →': '📊 About the project and statistics →', 'Контакти': 'Contact',
      'Стандарт МКХ-11': 'ICD-11 standard',
      'Систематизація за актуальними кодами та клінічними групами': 'Organisation by current codes and clinical groups',
      'Повна таблиця МКХ-11': 'Complete ICD-11 table',
      'Зведений перелік неврологічних станів із пошуком і фільтром за розділом': 'A consolidated list of neurological conditions with search and chapter filters',
      'Окремий каталог': 'Dedicated catalogue',
      '6 груп захворювань зібрані на сторінці «Класифікації»': 'Six disease groups are available on the Classifications page',
      '📚 Корисна література': '📚 Useful literature',
      'Навчальні файли на сайті з вибором одразу кількох матеріалів для завантаження': 'Educational files available on the site, with the option to select several items for download',
      'Новини неврології • автоматичне оновлення': 'Neurology news • automatic updates',
      'Наукові публікації та клінічні оновлення': 'Scientific publications and clinical updates',
      'Завантаження найновіших наукових публікацій…': 'Loading the latest scientific publications…',
      'Попередня новина': 'Previous news', 'Наступна новина': 'Next news',
      'Джерело: JAMA Neurology': 'Source: JAMA Neurology',
      'Читати новину на сайті →': 'Read the news on this site →',
      '📚 Корисна література →': '📚 Useful literature →',
      'Пошук у каталозі': 'Search the catalogue',
      'Назва, код МКХ-11 або ключове слово': 'Name, ICD-11 code or keyword',
      'Очистити пошук': 'Clear search', 'Повторити': 'Retry',
      'Схожі позиції': 'Related entries', 'Додаткова інформація': 'Additional information',
      '← До каталогу': '← Back to catalogue',
      'Цереброваскулярні захворювання': 'Cerebrovascular diseases',
      'Демієлінізуючі захворювання': 'Demyelinating diseases',
      'Нейродегенеративні захворювання': 'Neurodegenerative diseases',
      'Травматичні ураження ЦНС': 'Traumatic disorders of the CNS',
      'Інфекційні захворювання ЦНС': 'Infectious diseases of the CNS',
      'Розлади з головним болем та епілепсія': 'Headache disorders and epilepsy',
      'Код МКХ-11:': 'ICD-11 code:', 'Перевірено:': 'Reviewed:',
      'Позицію додано': 'Entry added', 'Зміни збережено': 'Changes saved',
      'Позицію видалено': 'Entry deleted'
    },
    pl: {
"← Назад до демієлінізуючих хвороб ЦНС": "← Wróć do chorób demielinizacyjnych OUN",
"← Назад до демієлінізуючих захворювань": "← Wróć do chorób demielinizacyjnych",
"← Назад до нейродегенеративних захворювань": "← Wróć do chorób neurodegeneracyjnych",
"← Назад до розладів з головним болем та епілепсії": "← Wróć do bólów głowy i padaczki",
"дисемінації у просторі (DIS)": "rozsianie w przestrzeni (DIS)",
"дисемінації у часі (DIT)": "rozsianie w czasie (DIT)",
"демієлінізуючих вогнищ.": "ognisk demielinizacyjnych.",
"та": "i",
"або": "lub",
"МКХ-11": "ICD-11",

      'Клінічний довідник: Неврологія (МКХ-11)': 'Kliniczny poradnik neurologiczny (ICD-11)',
      'Головна': 'Strona główna', 'Класифікації': 'Klasyfikacje', 'Новини': 'Aktualności',
      'Про проєкт': 'O projekcie', 'Література': 'Literatura', 'Контакти': 'Kontakt',
      'Відкрити меню': 'Otwórz menu', 'Основне меню': 'Menu główne',
      'Змінити мову сторінки': 'Zmień język strony', 'Перемкнути тему': 'Zmień motyw',
      'Міжнародна класифікація хвороб • Блок 08 (МКХ-11)': 'Międzynarodowa Klasyfikacja Chorób • Rozdział 08 (ICD-11)',
      'НейроДовідник: клінічний довідник з неврології': 'NeuroPoradnik: kliniczny poradnik neurologiczny',
      'Навчальний клінічний каталог, побудований за логікою МКХ-11. На сайті доступні групи неврологічних захворювань, повна таблиця рубрик, аналітика та добірка корисної літератури з можливістю вибрати й завантажити потрібні матеріали.': 'Edukacyjny katalog kliniczny opracowany zgodnie ze strukturą ICD-11. Serwis zawiera grupy chorób neurologicznych, pełną tabelę kategorii, analizy oraz wybór przydatnej literatury, którą można wybrać i pobrać.',
      '📋 Повна таблиця МКХ-11 →': '📋 Pełna tabela ICD-11 →', '📰 Новини →': '📰 Aktualności →',
      '📊 Про проєкт та статистика →': '📊 O projekcie i statystyki →', 'Контакти': 'Kontakt',
      'Стандарт МКХ-11': 'Standard ICD-11',
      'Систематизація за актуальними кодами та клінічними групами': 'Podział według aktualnych kodów i grup klinicznych',
      'Повна таблиця МКХ-11': 'Pełna tabela ICD-11',
      'Зведений перелік неврологічних станів із пошуком і фільтром за розділом': 'Zbiorczy wykaz chorób neurologicznych z wyszukiwaniem i filtrowaniem według rozdziału',
      'Окремий каталог': 'Osobny katalog',
      '6 груп захворювань зібрані на сторінці «Класифікації»': 'Sześć grup chorób znajduje się na stronie „Klasyfikacje”',
      '📚 Корисна література': '📚 Przydatna literatura',
      'Навчальні файли на сайті з вибором одразу кількох матеріалів для завантаження': 'Materiały edukacyjne dostępne w serwisie; można wybrać kilka plików do pobrania',
      'Новини неврології • автоматичне оновлення': 'Wiadomości neurologiczne • automatyczna aktualizacja',
      'Наукові публікації та клінічні оновлення': 'Publikacje naukowe i aktualności kliniczne',
      'Завантаження найновіших наукових публікацій…': 'Ładowanie najnowszych publikacji naukowych…',
      'Попередня новина': 'Poprzednia wiadomość', 'Наступна новина': 'Następna wiadomość',
      'Джерело: JAMA Neurology': 'Źródło: JAMA Neurology',
      'Читати новину на сайті →': 'Czytaj wiadomość w serwisie →',
      '📚 Корисна література →': '📚 Przydatna literatura →',
      'Пошук у каталозі': 'Szukaj w katalogu',
      'Назва, код МКХ-11 або ключове слово': 'Nazwa, kod ICD-11 lub słowo kluczowe',
      'Очистити пошук': 'Wyczyść wyszukiwanie', 'Повторити': 'Ponów',
      'Схожі позиції': 'Podobne pozycje', 'Додаткова інформація': 'Dodatkowe informacje',
      '← До каталогу': '← Powrót do katalogu',
      'Цереброваскулярні захворювання': 'Choroby naczyniowe mózgu',
      'Демієлінізуючі захворювання': 'Choroby demielinizacyjne',
      'Нейродегенеративні захворювання': 'Choroby neurodegeneracyjne',
      'Травматичні ураження ЦНС': 'Urazy ośrodkowego układu nerwowego',
      'Інфекційні захворювання ЦНС': 'Zakażenia ośrodkowego układu nerwowego',
      'Розлади з головним болем та епілепсія': 'Bóle głowy i padaczka',
      'Код МКХ-11:': 'Kod ICD-11:', 'Перевірено:': 'Zweryfikowano:',
      'Позицію додано': 'Dodano pozycję', 'Зміни збережено': 'Zapisano zmiany',
      'Позицію видалено': 'Usunięto pozycję'
    }
  };

  function projectBase(pathname) {
    const parts = pathname.split('/').filter(Boolean);
    const index = parts.lastIndexOf('Neuro_Mamontov');
    if (index >= 0) return '/' + parts.slice(0, index + 1).join('/') + '/';
    const langIndex = parts.findIndex(part => part === 'en' || part === 'pl');
    if (langIndex >= 0) return '/' + parts.slice(0, langIndex).join('/') + (langIndex ? '/' : '');
    return '/';
  }

  function relativePage(pathname) {
    const parts = pathname.split('/').filter(Boolean);
    const index = parts.lastIndexOf('Neuro_Mamontov');
    const relative = index >= 0 ? parts.slice(index + 1) : parts.slice();
    if (relative[0] === 'en' || relative[0] === 'pl') relative.shift();
    return relative.join('/');
  }

  function navigate(language) {
    const base = projectBase(location.pathname);
    const page = relativePage(location.pathname);
    const prefix = language === 'uk' ? '' : language + '/';
    try { localStorage.setItem('neuro_guide_language', language); } catch (_) {}
    location.assign(base + prefix + page + location.search + location.hash);
  }

  function translatePage(language) {
    const dictionary = dictionaries[language];
    if (!dictionary) return;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const original = node.nodeValue;
      const trimmed = original.trim();
      if (trimmed.startsWith('МКХ-11:')) {
        node.nodeValue = original.replace('МКХ-11:', 'ICD-11:');
        continue;
      }
      if (Object.prototype.hasOwnProperty.call(dictionary, trimmed)) {
        node.nodeValue = original.replace(trimmed, dictionary[trimmed]);
      }
    }
    const attrs = ['aria-label', 'title', 'placeholder', 'alt'];
    document.querySelectorAll('*').forEach(element => {
      for (const attr of attrs) {
        const value = element.getAttribute(attr);
        if (value && Object.prototype.hasOwnProperty.call(dictionary, value)) {
          element.setAttribute(attr, dictionary[value]);
        }
      }
    });
    if (document.title && dictionary[document.title]) document.title = dictionary[document.title];
  }

  const parts = location.pathname.split('/').filter(Boolean);
  const localeIndex = parts.findIndex(part => part === 'en' || part === 'pl');
  const language = localeIndex >= 0 ? parts[localeIndex] : 'uk';

  // Restore canonical language codes from the visible flag. Locale generation
  // may translate button attributes, so the flag is the stable identifier.
  const flagToLanguage = { '🇺🇦': 'uk', '🇬🇧': 'en', '🇵🇱': 'pl' };
  document.querySelectorAll('[data-translate-lang]').forEach(button => {
    const flag = button.querySelector('span[aria-hidden="true"]');
    const detected = flag && flagToLanguage[flag.textContent.trim()];
    if (detected) button.setAttribute('data-translate-lang', detected);
  });

  document.addEventListener('click', event => {
    const target = event.target instanceof Element ? event.target : event.target.parentElement;
    const button = target && target.closest('[data-translate-lang]');
    if (!button) return;
    const nextLanguage = button.getAttribute('data-translate-lang');
    if (!['uk', 'en', 'pl'].includes(nextLanguage)) return;
    event.preventDefault();
    event.stopPropagation();
    navigate(nextLanguage);
  }, true);

  document.documentElement.lang = language;
  document.querySelectorAll('[data-current-flag]').forEach(element => {
    element.textContent = language === 'en' ? '🇬🇧' : language === 'pl' ? '🇵🇱' : '🇺🇦';
    element.setAttribute('aria-hidden', 'true');
  });
  document.querySelectorAll('[data-translate-lang]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.getAttribute('data-translate-lang') === language));
  });
  if (language !== 'uk') {
    const applyTranslation = () => translatePage(language);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', applyTranslation, { once: true });
    } else {
      applyTranslation();
    }
  }
})();